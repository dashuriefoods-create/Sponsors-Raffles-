import webpush from 'web-push';
import {getStore} from '@netlify/blobs';
export const config={path:'/api/push'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const who=pin=>{const e=process.env;if(e.ADMIN_PIN&&pin===e.ADMIN_PIN)return{role:'org',name:e.ORGANISER||'Organiser'};
 for(const p of (e.SPONSOR_PINS||'').split(',')){const[n,k]=p.split(':');if(n&&k&&k.trim()===pin)return{role:'sp',name:n.trim()}}return null};
const pf=a=>Array.isArray(a)?a.slice(0,50).map(x=>String(x).slice(0,80)):[];
export default async req=>{
 if(req.method==='GET')return J({key:process.env.VAPID_PUBLIC,sponsors:[process.env.ORGANISER||'Organiser',...(process.env.SPONSOR_PINS||'').split(',').map(p=>p.split(':')[0].trim()).filter(Boolean)]});
 const b=await req.json().catch(()=>({})),st=getStore('subs');
 if(b.a==='sub'&&b.uid&&b.sub?.endpoint){await st.setJSON(String(b.uid),{sub:b.sub,prefs:pf(b.prefs)});return J({ok:1})}
 if(b.a==='prefs'&&b.uid){const o=await st.get(String(b.uid),{type:'json'});if(o){await st.setJSON(String(b.uid),{sub:o.sub||o,prefs:pf(b.prefs)})}return J({ok:1})}
 const w=who(String(b.pin||''));if(!w)return J({error:'bad pin'},401);
 if(b.a==='auth')return J(w);
 if(b.a==='send'){if(b.to&&w.role!=='org')return J({error:'forbidden'},403);
  webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:admin@example.com',process.env.VAPID_PUBLIC,process.env.VAPID_PRIVATE);
  const keys=b.to?[b.to]:(await st.list()).blobs.map(x=>x.key),data=JSON.stringify({title:String(b.title||'').slice(0,80),body:String(b.body||'').slice(0,160),url:b.url||'/'});let sent=0;
  await Promise.all(keys.map(async k=>{const o=await st.get(k,{type:'json'});if(!o)return;const s=o.sub||o;if(!b.to&&!(o.prefs||[]).includes(w.name))return;
   try{await webpush.sendNotification(s,data);sent++}catch(e){if(e.statusCode===404||e.statusCode===410)await st.delete(k)}}));
  return J({sent})}
 return J({error:'bad request'},400)};

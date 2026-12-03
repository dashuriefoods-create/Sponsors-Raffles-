import webpush from 'web-push';
import {getStore} from '@netlify/blobs';

export const config={path:'/api/push'};
const VAPID_PUBLIC=process.env.VAPID_PUBLIC_KEY||'BFivL9UOpPgt_JHYl5XStioAAwxUocCM_9v-jDrZKrBAUiXAOyJGsjptAajELftgPHaxVyI8D17JC9oSFH5Vml0';
const VAPID_PRIVATE=process.env.VAPID_PRIVATE_KEY||'vcTVow8STgnu1KdHS5L0kQ3PflicSlHD1u-2y3ZS6To';
const VAPID_SUBJECT=(process.env.VAPID_SUBJECT||'').trim();
const subjOk=/^(mailto:[^@\s]+@(?!example\.)[^@\s]+\.[^@\s]+|https:\/\/\S+)$/.test(VAPID_SUBJECT);
const ADMIN_PIN=process.env.ADMIN_PIN||'';
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const who=pin=>{const e=process.env;if(ADMIN_PIN&&pin===ADMIN_PIN)return{role:'org',name:e.ORGANISER||'Organiser'};
 for(const p of (e.SPONSOR_PINS||'').split(',')){const[n,k]=p.split(':');if(n&&k&&k.trim()===pin)return{role:'sp',name:n.trim()}}return null};
const pf=a=>Array.isArray(a)?a.slice(0,50).map(x=>String(x).slice(0,80)):[];
const store=()=>getStore('subs');

export default async req=>{
 try{
  if(req.method==='GET'){
   if(!VAPID_PUBLIC)return J({error:'VAPID_PUBLIC_KEY is not configured in Netlify'},503);
   return J({key:VAPID_PUBLIC,sponsors:[process.env.ORGANISER||'Organiser',...(process.env.SPONSOR_PINS||'').split(',').map(p=>p.split(':')[0].trim()).filter(Boolean)]});
  }
  if(req.method!=='POST')return J({error:'method not allowed'},405);
  const b=await req.json().catch(()=>({}));
  if(b.a==='sub'&&b.uid&&b.sub?.endpoint){
   const st=store();await st.setJSON(String(b.uid),{sub:b.sub,prefs:pf(b.prefs)});
   return J({ok:1});
  }
  if(b.a==='prefs'&&b.uid){
   const st=store(),o=await st.get(String(b.uid),{type:'json'});
   if(o)await st.setJSON(String(b.uid),{sub:o.sub||o,prefs:pf(b.prefs)});
   return J({ok:1});
  }
  if(b.a==='test'&&b.uid){
   if(!VAPID_PUBLIC||!VAPID_PRIVATE)return J({error:'VAPID keys are not configured in Netlify'},503);
   if(!subjOk)return J({error:'VAPID_SUBJECT must be mailto:you@realdomain.co.za (not example.com) or an https URL'},503);
   webpush.setVapidDetails(VAPID_SUBJECT,VAPID_PUBLIC,VAPID_PRIVATE);
   const st=store(),o=await st.get(String(b.uid),{type:'json'});if(!o)return J({sent:0,error:'No saved subscription for this device'});
   try{await webpush.sendNotification(o.sub||o,JSON.stringify({title:'Free Raffle',body:'Notifications are working.',url:'/'}));return J({sent:1})}
   catch(e){if(e.statusCode===404||e.statusCode===410)await st.delete(String(b.uid));console.error('Test push failed',e.statusCode,e.body);return J({sent:0,error:'Push service said '+(e.statusCode||'')+' '+String(e.body||e.message).slice(0,120)})}
  }
  const w=who(String(b.pin||''));if(!w)return J({error:'bad pin'},401);
  if(b.a==='auth')return J(w);
  if(b.a==='send'){
   if(b.to&&w.role!=='org')return J({error:'forbidden'},403);
   if(!VAPID_PUBLIC||!VAPID_PRIVATE)return J({error:'VAPID keys are not configured in Netlify'},503);
   if(!subjOk)return J({error:'VAPID_SUBJECT must be mailto:you@realdomain.co.za (not example.com) or an https URL'},503);
   webpush.setVapidDetails(VAPID_SUBJECT,VAPID_PUBLIC,VAPID_PRIVATE);
   const st=store(),keys=b.to?[String(b.to)]:(await st.list()).blobs.map(x=>x.key);
   const data=JSON.stringify({title:String(b.title||'').slice(0,80),body:String(b.body||'').slice(0,160),url:b.url||'/'});
   let sent=0,failed=0;
   await Promise.all(keys.map(async k=>{const o=await st.get(k,{type:'json'});if(!o)return;const sub=o.sub||o;if(!b.to&&!(o.prefs||[]).includes(w.name))return;
    try{await webpush.sendNotification(sub,data);sent++}catch(e){failed++;console.error('Push failed',e.statusCode,e.body);if(e.statusCode===404||e.statusCode===410)await st.delete(k)}
   }));
   return J({sent,failed});
  }
  return J({error:'bad request'},400);
 }catch(e){console.error('Push function error:',e);return J({error:e.message||'Push service error'},500)}
};

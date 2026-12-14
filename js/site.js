/* Public site: loads saved content, receives contact messages, records anonymous visit statistics. */
(function(){
 const CFG=window.SITE_CONFIG||{};
 const live=!!(CFG.SUPABASE_URL&&!/YOUR_/.test(CFG.SUPABASE_URL)&&window.supabase);
 const sb=live?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY):null;
 let content=clone(DEFAULTS),owner=false;
 const seen=new Set();let io=null;

 /* ---- tracking: anonymous, no cookies, no IP; skipped for the owner and for Do-Not-Track ---- */
 const params=new URLSearchParams(location.search);
 try{if(params.get("notrack")==="1")localStorage.setItem("ol_notrack","1")}catch(e){}
 let optOut=navigator.doNotTrack==="1";try{optOut=optOut||localStorage.getItem("ol_notrack")==="1"}catch(e){}
 let sid;try{sid=sessionStorage.getItem("ol_sid");if(!sid){sid=Math.random().toString(36).slice(2,10)+Date.now().toString(36);sessionStorage.setItem("ol_sid",sid)}}catch(e){sid=Math.random().toString(36).slice(2,10)}
 const device=/iPad|Tablet/i.test(navigator.userAgent)?"tablet":/Mobi|Android/i.test(navigator.userAgent)?"mobile":"desktop";
 function source(){const r=params.get("ref");if(r)return r.toLowerCase().slice(0,60);try{if(document.referrer){const u=new URL(document.referrer);if(u.hostname!==location.hostname)return u.hostname.replace(/^www\./,"").slice(0,80)}}catch(e){}return""}
 const src=source();
 function track(type,label){
  if(!sb||owner||optOut)return;
  let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
  sb.from("events").insert({type,label:label||null,path:location.pathname.slice(0,120),referrer:src,lang:S.lang,device,tz:tz.slice(0,60),screen:innerWidth+"x"+innerHeight,sid}).then(()=>{},()=>{})}
 function observe(){
  if(!("IntersectionObserver"in window))return;
  if(io)io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen.has(e.target.id)){seen.add(e.target.id);track("section",e.target.id.replace("sec-",""))}}),{threshold:.35});
  document.querySelectorAll("[id^=sec-]").forEach(el=>io.observe(el))}
 document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-track]");if(a)track("click",a.getAttribute("data-track"))});

 /* ---- contact form ---- */
 document.addEventListener("submit",async e=>{
  if(!e.target||e.target.id!=="cform")return;e.preventDefault();
  const f=e.target,st=$("#fstatus"),say=(m,ok)=>{st.textContent=m;st.className="fs "+(ok?"ok":"err")};
  const v=n=>(f.elements[n].value||"").trim();
  if(v("website"))return;                                   /* honeypot: bots fill this hidden field */
  const name=v("name"),email=v("email"),message=v("message");
  if(!name||!message||!mailOk(email)){say(L("fBad"));return}
  try{const last=+localStorage.getItem("ol_last_msg")||0;if(Date.now()-last<30000){say(L("fWait"));return}}catch(err){}
  const btn=f.querySelector("button[type=submit]");btn.disabled=true;say(L("sending"),true);
  const {error}=await sb.from("messages").insert({name:name.slice(0,100),email:email.slice(0,200),message:message.slice(0,4000)});
  btn.disabled=false;
  if(error){say(L("fail"));return}
  try{localStorage.setItem("ol_last_msg",String(Date.now()))}catch(err){}
  f.reset();say(L("sent"),true);track("click","message_sent")});

 /* ---- render + boot ---- */
 function render(){applyChrome(content);renderNav(content);renderSite(content,{form:!!sb});observe()}
 window.onUiChange=render;
 render();
 if(!sb)return;
 (async()=>{
  try{const {data}=await sb.auth.getSession();owner=!!(data&&data.session)}catch(e){}
  track("view");
  try{const r=await sb.from("site_content").select("data").eq("id",1).maybeSingle();
   if(r.data&&r.data.data){content=Object.assign(clone(DEFAULTS),r.data.data);render()}}catch(e){}
 })();
})();

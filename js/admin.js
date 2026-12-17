/* Admin dashboard: email login (magic link), content editor, inbox, visit analytics. */
const CFG=window.SITE_CONFIG||{};
const configured=!!(CFG.SUPABASE_URL&&!/YOUR_/.test(CFG.SUPABASE_URL)&&window.supabase);
const sb=configured?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,detectSessionInUrl:true}}):null;
const A={session:null,content:clone(DEFAULTS),draft:null,dirty:false,tab:"inbox",msgs:[],events:[],range:30,msgErr:null,evErr:null,evLoaded:false};
const app=$("#admin");
const dayKey=d=>{d=new Date(d);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())};
const fmtDate=d=>new Date(d).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});

/* ============ start + login gate ============ */
async function start(){
 applyChrome(A.content);
 if(!sb){app.replaceChildren(h("div",{class:"it"},h("h2",null,"Setup needed"),h("p",{class:"tip"},"This dashboard isn't connected to Supabase yet. Open config.js, fill in SUPABASE_URL and SUPABASE_ANON_KEY, and publish again. The steps are in README-AR.md.")));return}
 const {data}=await sb.auth.getSession();A.session=data.session;
 sb.auth.onAuthStateChange((ev,s)=>{const had=!!A.session;A.session=s;if(!!s!==had)gate()});
 gate()}
function gate(){
 if(!A.session)return renderLogin();
 const email=(A.session.user.email||"").toLowerCase();
 if(email!==String(CFG.ADMIN_EMAIL).toLowerCase()){A.session=null;sb.auth.signOut();return renderLogin("This account isn't allowed to open the dashboard.")}
 Promise.all([loadContent(),loadMsgs()]).then(()=>{renderShell();loadEvents().then(()=>{if(A.tab==="analytics")renderBody()});setInterval(pollMsgs,60000)})}
function renderLogin(err){
 const msg=h("p",{class:"st"+(err?" err":"")},err||"");
 const email=h("input",{type:"text",inputmode:"email",autocomplete:"email",placeholder:"you@example.com",value:CFG.ADMIN_EMAIL||""});
 const btn=h("button",{class:"b p",type:"submit"},"Send me a login link");
 const form=h("form",{class:"it",style:"max-width:440px;margin:12vh auto",onsubmit:async e=>{e.preventDefault();btn.disabled=true;msg.className="st";msg.textContent="Sending…";
   const {error}=await sb.auth.signInWithOtp({email:email.value.trim(),options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:false}});
   btn.disabled=false;
   if(error){msg.className="st err";msg.textContent=/rate|limit/i.test(error.message)?"Too many emails were sent recently. Wait a few minutes and try again.":"Couldn't send the link: "+error.message}
   else{msg.className="st ok";msg.textContent="Check your inbox and open the link on this device."}}},
  h("h2",{style:"margin:0 0 6px"},"⚙ Dashboard login"),h("p",{class:"tip"},"Enter the admin email. You'll get a one-time login link; no password needed."),
  h("label",{class:"fl"},"Email",email),btn,msg);
 app.replaceChildren(form)}

/* ============ data ============ */
async function loadContent(){const r=await sb.from("site_content").select("data").eq("id",1).maybeSingle();A.content=Object.assign(clone(DEFAULTS),(r.data&&r.data.data)||{});A.content.profile=Object.assign(clone(DEFAULTS.profile),A.content.profile);A.draft=clone(A.content);A.dirty=false}
async function loadMsgs(){const r=await sb.from("messages").select("*").order("created_at",{ascending:false}).limit(300);A.msgs=r.data||[];A.msgErr=r.error}
async function pollMsgs(){if(document.hidden||!A.session)return;await loadMsgs();renderSide();if(A.tab==="inbox")renderBody()}
async function loadEvents(){
 const since=new Date(Date.now()-90*864e5).toISOString(),all=[];A.evErr=null;
 for(let i=0;i<30;i++){const r=await sb.from("events").select("type,label,referrer,lang,device,tz,sid,created_at").gte("created_at",since).order("created_at",{ascending:false}).range(i*1000,i*1000+999);
  if(r.error){A.evErr=r.error;break}all.push(...r.data);if(r.data.length<1000)break}
 A.events=all;A.evLoaded=true}

/* ============ shell ============ */
function setStatus(m,c){const s=$("#astatus");if(s){s.textContent=m;s.className="st "+(c||"")}}
function markDirty(){A.dirty=true;const b=$("#savebtn");if(b)b.disabled=false;setStatus("Unsaved changes")}
addEventListener("beforeunload",e=>{if(A.dirty){e.preventDefault();e.returnValue=""}});
function renderShell(){
 app.hidden=false;
 app.replaceChildren(
  h("div",{class:"top"},h("h1",null,"⚙ Dashboard"),h("span",{class:"st",id:"astatus"},A.session.user.email),
   h("button",{class:"b",onclick:preview},"Preview"),h("button",{class:"b",onclick:backupDialog},"Backup"),
   h("button",{class:"b p",id:"savebtn",disabled:!A.dirty,onclick:save},"Save changes"),
   h("button",{class:"b",onclick:async()=>{await sb.auth.signOut()}},"Sign out")),
  h("div",{class:"lay"},h("div",{class:"side",id:"side"}),h("div",{id:"abody"})));
 renderSide();renderBody()}
function renderSide(){
 const un=A.msgs.filter(m=>!m.is_read).length,side=$("#side");if(!side)return;
 const btn=(key,label,extra)=>h("button",{class:A.tab===key?"on":"",onclick:()=>{A.tab=key;renderSide();renderBody();if(key==="analytics"&&!A.evLoaded)refreshEvents()}},label,extra||null);
 side.replaceChildren(btn("inbox","✉ Messages",un?h("span",{class:"badge"},un):null),btn("analytics","📊 Analytics"),h("hr"),...SCHEMA.map(s=>btn(s.key,s.icon+" "+s.label)))}
function renderBody(){
 const box=$("#abody");if(!box)return;box.replaceChildren();
 if(A.tab==="inbox")return renderInbox(box);
 if(A.tab==="analytics")return renderAnalytics(box);
 renderEditor(box)}
async function refreshEvents(){await loadEvents();if(A.tab==="analytics")renderBody()}

/* ============ inbox ============ */
function renderInbox(box){
 const un=A.msgs.filter(m=>!m.is_read).length;
 box.append(h("div",{class:"ith"},h("h2",{style:"margin:0 auto 0 0"},"✉ Messages"+(un?" · "+un+" new":"")),h("button",{class:"b",onclick:async()=>{await loadMsgs();renderSide();renderBody()}},"Refresh")));
 if(A.msgErr)box.append(h("p",{class:"st err"},"Couldn't load messages: "+A.msgErr.message));
 if(!A.msgs.length&&!A.msgErr)box.append(h("p",{class:"tip"},"No messages yet. They appear here when someone uses the contact form on your site."));
 A.msgs.forEach(m=>{
  const reply=mailOk(m.email)?h("a",{class:"b",href:"mailto:"+m.email+"?subject="+encodeURIComponent("Re: your message to Oday Lubbad")},"Reply"):null;
  box.append(h("div",{class:"it msg"+(m.is_read?"":" new")},
   h("div",{class:"ith"},h("strong",null,m.name),h("span",{class:"st"},m.email+" · "+fmtDate(m.created_at))),
   h("p",{class:"mtext"},m.message),
   h("div",{class:"ith"},reply,
    h("button",{class:"b",onclick:async()=>{const v=!m.is_read;const r=await sb.from("messages").update({is_read:v}).eq("id",m.id);if(!r.error){m.is_read=v;renderSide();renderBody()}}},m.is_read?"Mark unread":"Mark read"),
    h("button",{class:"b d",onclick:async()=>{if(!m._c){m._c=1;renderBody();return}const r=await sb.from("messages").delete().eq("id",m.id);if(!r.error){A.msgs=A.msgs.filter(x=>x.id!==m.id);renderSide();renderBody()}}},m._c?"Click again to delete":"Delete"))))})}

/* ============ analytics ============ */
const SECTIONS=["about","experience","projects","skills","services","testimonials","credentials","contact"];
const CLICK_LABELS={whatsapp:"WhatsApp",email:"Email button",linkedin:"LinkedIn",github:"GitHub",project:"Project link",message_sent:"Contact form sent",cv:"CV download"};
function srcName(r){if(!r)return"Direct / unknown";r=r.toLowerCase();
 const m=[["linkedin","LinkedIn"],["lnkd","LinkedIn"],["github","GitHub"],["google.","Google"],["t.co","X (Twitter)"],["twitter","X (Twitter)"],["x.com","X (Twitter)"],["facebook","Facebook"],["fb.","Facebook"],["whatsapp","WhatsApp"],["wa.me","WhatsApp"],["t.me","Telegram"],["telegram","Telegram"],["gazaskygeeks","Gaza Sky Geeks"],["instagram","Instagram"],["bing","Bing"],["duckduckgo","DuckDuckGo"],["mail.","Email"],["outlook","Email"],["cv","CV"]];
 for(const[k,v]of m)if(r.includes(k))return v;return r}
function aggregate(days){
 const since=Date.now()-days*864e5,ev=A.events.filter(x=>x.sid&&new Date(x.created_at)>=since),ses=new Map(),perDay=new Map();
 for(const x of ev){
  let s=ses.get(x.sid);if(!s){s={views:0,sections:new Set(),clicks:new Set(),src:"",device:"",lang:"",tz:""};ses.set(x.sid,s)}
  if(x.type==="view"){s.views++;if(!s.src)s.src=x.referrer||"";s.device=s.device||x.device||"";s.lang=s.lang||x.lang||"";s.tz=s.tz||x.tz||"";const k=dayKey(x.created_at);(perDay.get(k)||perDay.set(k,new Set()).get(k)).add(x.sid)}
  else if(x.type==="section")s.sections.add(x.label);
  else if(x.type==="click")s.clicks.add(x.label)}
 const vs=[...ses.values()].filter(s=>s.views>0);
 const engaged=s=>s.sections.size>=4||s.clicks.size>0;
 const count=(fn)=>{const m=new Map();vs.forEach(s=>{const k=fn(s);m.set(k,(m.get(k)||0)+1)});return[...m].sort((a,b)=>b[1]-a[1])};
 const bySrc=new Map();vs.forEach(s=>{const k=srcName(s.src),o=bySrc.get(k)||{n:0,e:0};o.n++;if(engaged(s))o.e++;bySrc.set(k,o)});
 const clicks=new Map();vs.forEach(s=>s.clicks.forEach(c=>clicks.set(c,(clicks.get(c)||0)+1)));
 const reach=SECTIONS.map(id=>[id,vs.filter(s=>s.sections.has(id)).length]);
 const series=[];for(let i=days-1;i>=0;i--){const k=dayKey(Date.now()-i*864e5);series.push({d:k,v:(perDay.get(k)||new Set()).size})}
 return{visitors:vs.length,views:ev.filter(x=>x.type==="view").length,engaged:vs.filter(engaged).length,
  contact:vs.filter(s=>s.clicks.has("email")||s.clicks.has("message_sent")).length,
  sources:[...bySrc].map(([k,o])=>({k,n:o.n,e:o.e})).sort((a,b)=>b.n-a.n),
  devices:count(s=>s.device||"unknown"),langs:count(s=>s.lang==="ar"?"Arabic":s.lang==="en"?"English":"unknown"),tz:count(s=>s.tz||"unknown").slice(0,8),
  clicks:[...clicks].sort((a,b)=>b[1]-a[1]),reach,series}}
const SVGNS="http://www.w3.org/2000/svg";
function svgEl(tag,attrs,...kids){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);kids.forEach(c=>e.append(c));return e}
function barChart(series){
 const W=720,H=180,m={l:30,r:6,t:10,b:24},max=Math.max(1,...series.map(x=>x.v)),bw=(W-m.l-m.r)/series.length,ih=H-m.t-m.b;
 const svg=svgEl("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Visitors per day"});
 [0,.5,1].forEach(f=>{const y=m.t+ih*(1-f);svg.append(svgEl("line",{x1:m.l,x2:W-m.r,y1:y,y2:y,stroke:"var(--line)","stroke-width":1}),
  Object.assign(svgEl("text",{x:m.l-6,y:y+4,"text-anchor":"end",fill:"var(--mut)","font-size":10}),{textContent:String(Math.round(max*f))}))});
 series.forEach((d,i)=>{const bh=Math.max(d.v?2:0,ih*d.v/max),x=m.l+i*bw+bw*.2,w=Math.max(2,bw*.6);
  const r=svgEl("rect",{x,y:m.t+ih-bh,width:w,height:bh,rx:Math.min(3,w/2),fill:"var(--acc)"});
  r.append(Object.assign(svgEl("title",{}),{textContent:d.d+": "+d.v+" visitor"+(d.v===1?"":"s")}));svg.append(r)});
 [0,Math.floor((series.length-1)/2),series.length-1].forEach((i,j)=>{if(series[i])svg.append(Object.assign(svgEl("text",{x:m.l+i*bw+bw/2,y:H-6,"text-anchor":j===0?"start":j===2?"end":"middle",fill:"var(--mut)","font-size":10}),{textContent:series[i].d.slice(5)}))});
 return svg}
function barList(title,rows,total,note){
 const max=Math.max(1,...rows.map(r=>r[1]));
 return h("div",{class:"it"},h("h3",{class:"eyebrow mono",style:"margin:0 0 10px"},title),
  rows.length?rows.map(([k,n])=>h("div",{class:"bl"},h("span",null,k),h("i",null,h("b",{style:"width:"+Math.round(n/max*100)+"%"})),h("em",null,n+(total?" · "+Math.round(n/total*100)+"%":"")))):h("p",{class:"tip"},"No data yet."),
  note?h("p",{class:"tip",style:"margin:8px 0 0"},note):null)}
function renderAnalytics(box){
 box.append(h("div",{class:"ith"},h("h2",{style:"margin:0 auto 0 0"},"📊 Analytics"),
  [7,30,90].map(n=>h("button",{class:"b"+(A.range===n?" p":""),onclick:()=>{A.range=n;renderBody()}},"Last "+n+" days")),
  h("button",{class:"b",onclick:()=>{A.evLoaded=false;box.append(h("p",{class:"st"},"Loading…"));refreshEvents()}},"Refresh")));
 if(A.evErr){box.append(h("p",{class:"st err"},"Couldn't load statistics: "+A.evErr.message));return}
 if(!A.evLoaded){box.append(h("p",{class:"st"},"Loading…"));return}
 const g=aggregate(A.range),pct=(a,b)=>b?Math.round(a/b*100)+"%":"–";
 box.append(h("p",{class:"tip"},"Anonymous statistics: no cookies and no IP addresses are stored. Your own visits are skipped while you're signed in. Add ?ref=linkedin (or any word) to a link you share to see where each visit came from."),
  h("div",{class:"kpis"},
   [["Visitors",g.visitors],["Page views",g.views],["Engaged visitors",g.engaged+" · "+pct(g.engaged,g.visitors)],["Reached out",g.contact]].map(([l,v])=>h("div",{class:"stat"},h("b",null,v),h("span",null,l)))),
  h("p",{class:"tip"},"Engaged = scrolled through 4+ sections or clicked email, LinkedIn, GitHub or a project. Reached out = clicked the email button or sent the form."),
  h("div",{class:"it"},h("h3",{class:"eyebrow mono",style:"margin:0 0 10px"},"Visitors per day"),barChart(g.series),
   h("details",null,h("summary",{class:"st"},"Show as table"),h("table",{class:"tbl"},h("tbody",null,g.series.filter(x=>x.v).map(x=>h("tr",null,h("td",null,x.d),h("td",null,x.v))))))));
 box.append(h("div",{class:"it"},h("h3",{class:"eyebrow mono",style:"margin:0 0 4px"},"Who is likely interested? (by source)"),
  h("p",{class:"tip"},"These are aggregate signals, not identities. Sources with a high engaged rate (for example LinkedIn or Gaza Sky Geeks) show where serious readers come from."),
  g.sources.length?h("table",{class:"tbl"},h("thead",null,h("tr",null,["Source","Visitors","Engaged","Rate"].map(x=>h("th",null,x)))),
   h("tbody",null,g.sources.slice(0,10).map(s=>h("tr",null,h("td",null,s.k),h("td",null,s.n),h("td",null,s.e),h("td",null,pct(s.e,s.n)))))):h("p",{class:"tip"},"No visits recorded yet.")));
 box.append(h("div",{class:"two"},
  barList("Sections reached",g.reach.map(([k,n])=>[k[0].toUpperCase()+k.slice(1),n]),g.visitors),
  barList("Clicks",g.clicks.map(([k,n])=>[CLICK_LABELS[k]||k,n]),g.visitors)),
  h("div",{class:"two"},barList("Devices",g.devices,g.visitors),barList("Language chosen",g.langs,g.visitors)),
  barList("Time zones (approximate location)",g.tz,g.visitors,"Taken from the visitor's browser clock, e.g. Asia/Gaza or Europe/Berlin. It is not a precise location."))}

/* ============ content editor ============ */
const BI=(k,label,area,ph)=>({k,kind:area?"bia":"bi",label,ph}),TX=(k,label,area)=>({k,kind:area?"area":"text",label});
const SCHEMA=[
 {key:"profile",label:"Profile",icon:"👤",type:"object",tip:"Your name, headline and links. Every text field has an English and an Arabic version.",fields:[
  BI("name","Name"),BI("title","Headline (role)"),BI("tagline","Hero tagline",1),BI("about","About (one paragraph per line)",1),BI("location","Location"),BI("modes","Work modes"),BI("languages","Languages spoken"),
  {k:"available",kind:"bool",label:"Show the “Available now” badge"},TX("openTo","Open to roles (comma separated)"),
  TX("email","Public email (leave empty to hide)"),TX("linkedin","LinkedIn URL (https://…)"),TX("github","GitHub URL (https://…)"),{k:"photoUrl",kind:"photo",label:"Profile photo"},{k:"cvUrl",kind:"cv",label:"CV (PDF, shown as a Download CV button)"},
  BI("roles","Rotating job titles (one per line, shown under your name and on the photo)",1),TX("whatsapp","WhatsApp number with country code, digits only, e.g. 970599123456 (leave empty to hide the floating button)"),BI("waMsg","WhatsApp first message (optional)")]},
 {key:"stats",label:"Highlights",icon:"📈",type:"list",tip:"The number tiles under the hero.",title:i=>i.value+" · "+tt(i.label,"en"),blank:()=>({value:"",label:{en:"",ar:""},hidden:false}),fields:[TX("value","Value (e.g. 4+)"),BI("label","Label")]},
 {key:"experience",label:"Experience",icon:"💼",type:"list",tip:"Newest first. One bullet per line. Use Hide to keep an item without showing it.",title:i=>tt(i.role,"en")+" · "+tt(i.org,"en"),blank:()=>({role:{en:"",ar:""},org:{en:"",ar:""},period:{en:"",ar:""},bullets:{en:"",ar:""},hidden:false}),fields:[BI("role","Role"),BI("org","Organization"),BI("period","Period"),BI("bullets","Bullets (one per line)",1)]},
 {key:"projects",label:"Projects",icon:"🧩",type:"list",title:i=>i.name,blank:()=>({name:"",desc:{en:"",ar:""},tech:"",link:"",priv:false,hidden:false}),fields:[TX("name","Project name"),BI("desc","Description",1),TX("tech","Technologies (comma separated)"),TX("link","Link (https://…, optional)"),{k:"img",kind:"projimg",label:"Project image / screenshot (shown under the description)"},{k:"priv",kind:"bool",label:"Mark as private / internal"}]},
 {key:"skills",label:"Skills",icon:"🛠",type:"list",title:i=>tt(i.group,"en"),blank:()=>({group:{en:"",ar:""},items:"",hidden:false}),fields:[BI("group","Group name"),TX("items","Skills (comma separated)",1)]},
 {key:"services",label:"Services",icon:"🧰",type:"list",tip:"What you offer. Shown as a numbered grid. Hide all to remove the section.",title:i=>tt(i.title,"en"),blank:()=>({title:{en:"",ar:""},desc:{en:"",ar:""},hidden:false}),fields:[BI("title","Title"),BI("desc","Description",1)]},
 {key:"testimonials",label:"Testimonials",icon:"💬",type:"list",tip:"Add real feedback only, with the person's permission. The section appears on the site once you add one.",title:i=>(i.name||"(untitled)")+" · "+tt(i.quote,"en").slice(0,40),blank:()=>({quote:{en:"",ar:""},name:"",role:{en:"",ar:""},hidden:false}),fields:[BI("quote","Quote",1),TX("name","Person's name"),BI("role","Role / company")]},
 {key:"education",label:"Education",icon:"🎓",type:"list",title:i=>tt(i.degree,"en"),blank:()=>({degree:{en:"",ar:""},school:{en:"",ar:""},period:{en:"",ar:""},hidden:false}),fields:[BI("degree","Degree"),BI("school","School"),BI("period","Period / grade")]},
 {key:"certs",label:"Certificates",icon:"🏅",type:"list",title:i=>i.name,blank:()=>({name:"",issuer:"",date:{en:"",ar:""},hidden:false}),fields:[TX("name","Certificate name"),TX("issuer","Issuer"),BI("date","Date")]},
 {key:"labels",label:"Button texts",icon:"🔘",type:"object",tip:"Change the wording of buttons and menu items. Each box starts with the current text. Only the ones you actually change are saved; the rest keep following the default.",fields:[
  BI("em","Email button",0,1),BI("cv","CV button (an arrow is added automatically)",0,1),BI("wa","WhatsApp button",0,1),BI("lin","LinkedIn button",0,1),BI("gh","GitHub button",0,1),BI("send","Send message button (contact form)",0,1),
  BI("about","Menu: About",0,1),BI("experience","Menu: Experience",0,1),BI("projects","Menu: Projects",0,1),BI("skills","Menu: Skills",0,1),BI("services","Menu: Services",0,1),BI("testimonials","Menu: Testimonials",0,1),BI("credentials","Menu: Education & Credentials",0,1),BI("contact","Menu: Contact",0,1)]},
 {key:"settings",label:"Look & feel",icon:"🎨",type:"settings"}
];
const SWATCH=["#ff8a4c","#38bdf8","#a78bfa","#f472b6","#fbbf24","#34d399","#fb7185"];
function biField(obj,f){const o=obj[f.k]||(obj[f.k]={en:"",ar:""});const mk=l=>{const el=h(f.kind==="bia"?"textarea":"input",{type:"text",dir:l==="ar"?"rtl":"ltr","aria-label":f.label+" "+l.toUpperCase(),oninput:e=>{const v=e.target.value,d=f.ph?(UI[l][f.k]||""):null;o[l]=(d!==null&&v.trim()===d)?"":v;markDirty()}});el.value=o[l]||(f.ph?(UI[l][f.k]||""):"");return h("div",null,h("span",{class:"mono"},l==="en"?"EN":"AR"),el)};
 return h("label",{class:"fl"},f.label,h("div",{class:"bi"},mk("en"),mk("ar")))}
function field(obj,f){
 if(f.kind==="bi"||f.kind==="bia")return biField(obj,f);
 if(f.kind==="bool")return h("label",{class:"fl"},h("input",{type:"checkbox",checked:!!obj[f.k],onchange:e=>{obj[f.k]=e.target.checked;markDirty()}})," "+f.label);
 if(f.kind==="photo")return photoField(obj,f);
 if(f.kind==="projimg")return projImgField(obj,f);
 if(f.kind==="cv")return cvField(obj,f);
 const el=h(f.kind==="area"?"textarea":"input",{type:"text",oninput:e=>{obj[f.k]=e.target.value;markDirty()}});el.value=obj[f.k]||"";
 return h("label",{class:"fl"},f.label,el)}
function projImgField(obj,f){
 const eff=()=>obj.img!==undefined?obj.img:(PRJ_IMG[obj.name]||"");
 const info=h("span",{class:"st"},eff()?"Image set":"No image");
 const inp=h("input",{type:"file",accept:"image/png,image/jpeg,image/webp",style:"display:none",onchange:async e=>{
  const file=e.target.files[0];if(!file)return;
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>3*1024*1024){info.textContent="Use a PNG, JPG or WebP under 3 MB.";info.className="st err";return}
  info.className="st";info.textContent="Uploading…";
  try{const ext={"image/png":"png","image/jpeg":"jpg","image/webp":"webp"}[file.type],path="project-"+Date.now()+"."+ext;
   const up=await sb.storage.from("site").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});if(up.error)throw up.error;
   obj.img=sb.storage.from("site").getPublicUrl(path).data.publicUrl;info.textContent="Uploaded. Press Save changes to publish it.";markDirty()}
  catch(err){info.textContent="Upload failed: "+(err.message||"error");info.className="st err"}}});
 return h("div",{class:"fl"},f.label,h("div",{style:"display:flex;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap"},h("button",{class:"b",onclick:()=>inp.click()},"Upload image"),
  h("button",{class:"b d",onclick:()=>{obj.img="";info.textContent="Image removed. Press Save changes.";markDirty()}},"Remove"),info,inp))}
function photoField(obj,f){
 const info=h("span",{class:"st"},obj.photoUrl?"Photo set":"No photo (the hero is shown without one)");
 const inp=h("input",{type:"file",accept:"image/png,image/jpeg,image/webp",style:"display:none",onchange:async e=>{
  const file=e.target.files[0];if(!file)return;
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>3*1024*1024){info.textContent="Use a PNG, JPG or WebP under 3 MB.";info.className="st err";return}
  info.className="st";info.textContent="Uploading…";
  try{const ext={"image/png":"png","image/jpeg":"jpg","image/webp":"webp"}[file.type],path="profile-"+Date.now()+"."+ext;
   const up=await sb.storage.from("site").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});if(up.error)throw up.error;
   obj.photoUrl=sb.storage.from("site").getPublicUrl(path).data.publicUrl;info.textContent="Uploaded. Press Save changes to publish it.";markDirty()}
  catch(err){info.textContent="Upload failed: "+(err.message||"error");info.className="st err"}}});
 return h("div",{class:"fl"},f.label,h("div",{style:"display:flex;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap"},h("button",{class:"b",onclick:()=>inp.click()},"Upload photo"),
  h("button",{class:"b d",onclick:()=>{obj.photoUrl="";info.textContent="Photo removed. Press Save changes.";markDirty()}},"Remove"),info,inp))}
function cvField(obj,f){
 const info=h("span",{class:"st"},obj.cvUrl?"CV attached":"No CV (the Download CV button is hidden)");
 const inp=h("input",{type:"file",accept:"application/pdf",style:"display:none",onchange:async e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.type!=="application/pdf"||file.size>8*1024*1024){info.textContent="Use a PDF under 8 MB.";info.className="st err";return}
  info.className="st";info.textContent="Uploading…";
  try{const path="cv-"+Date.now()+".pdf";
   const up=await sb.storage.from("site").upload(path,file,{cacheControl:"3600",upsert:false,contentType:"application/pdf"});if(up.error)throw up.error;
   obj.cvUrl=sb.storage.from("site").getPublicUrl(path).data.publicUrl;info.textContent="Uploaded. Press Save changes to publish it.";markDirty()}
  catch(err){info.textContent="Upload failed: "+(err.message||"error");info.className="st err"}}});
 return h("div",{class:"fl"},f.label,h("div",{style:"display:flex;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap"},h("button",{class:"b",onclick:()=>inp.click()},"Upload CV"),
  h("button",{class:"b d",onclick:()=>{obj.cvUrl="";info.textContent="CV removed. Press Save changes.";markDirty()}},"Remove"),info,inp))}
function renderEditor(box){
 const s=SCHEMA.find(x=>x.key===A.tab),d=A.draft;
 box.append(h("h2",{style:"margin:0 0 6px"},s.icon+" "+s.label));
 if(s.tip)box.append(h("p",{class:"tip"},s.tip));
 if(s.type==="object"){s.fields.forEach(f=>box.append(field(d[s.key],f)));return}
 if(s.type==="settings"){const cur=d.settings=d.settings||{};
  const col=h("input",{type:"color",value:hexOk(cur.accent)?cur.accent:"#ff8a4c",oninput:e=>{cur.accent=e.target.value;markDirty()}});
  box.append(h("label",{class:"fl"},h("input",{type:"checkbox",checked:cur.effects!==false,onchange:e=>{cur.effects=e.target.checked;markDirty()}})," Interactive effects (typing job titles, photo tilt, hover flash)"),h("p",{class:"tip"},"Accent colour used for highlights, buttons and the timeline."),h("div",{class:"sw"},SWATCH.map(c=>h("button",{style:"background:"+c,"aria-label":c,class:cur.accent===c?"on":"",onclick:()=>{cur.accent=c;col.value=c;markDirty();renderBody()}})),col));return}
 const arr=d[s.key];
 const mv=(i,dx)=>{const j=i+dx;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];markDirty();renderBody()};
 arr.forEach((it,i)=>box.append(h("div",{class:"it"+(it.hidden?" off":"")},
  h("div",{class:"ith"},h("strong",null,(s.title(it)||"(untitled)")+(it.hidden?"  · hidden":"")),
   h("button",{class:"b","aria-label":"Move up",onclick:()=>mv(i,-1)},"↑"),h("button",{class:"b","aria-label":"Move down",onclick:()=>mv(i,1)},"↓"),
   h("button",{class:"b",onclick:()=>{it.hidden=!it.hidden;markDirty();renderBody()}},it.hidden?"Show":"Hide"),
   h("button",{class:"b d",onclick:()=>{if(it._c){arr.splice(i,1);markDirty();renderBody()}else{it._c=1;renderBody()}}},it._c?"Click again to delete":"Delete")),
  s.fields.map(f=>field(it,f)))));
 box.append(h("button",{class:"b p",onclick:()=>{arr.push(s.blank());markDirty();renderBody()}},"+ Add"))}
function clean(o){return JSON.parse(JSON.stringify(o,(k,v)=>k==="_c"?undefined:v))}
async function save(){
 const b=$("#savebtn");b.disabled=true;setStatus("Saving…");
 const data=clean(A.draft);
 const {error}=await sb.from("site_content").upsert({id:1,data,updated_at:new Date().toISOString()});
 if(error){b.disabled=false;setStatus("Couldn't save: "+error.message,"err");return}
 A.content=clone(data);A.dirty=false;setStatus("Saved ✓ The live site is updated","ok")}
function preview(){
 const pv=$("#pv"),c=clean(A.draft);
 const show=()=>{applyChrome(c);renderNav(c);renderSite(c,{preview:true,form:false,onBack:()=>{pv.hidden=true;app.hidden=false;window.onUiChange=null;applyChrome(A.content);scrollTo(0,0)}})};
 window.onUiChange=show;app.hidden=true;pv.hidden=false;show();scrollTo(0,0)}
function backupDialog(){
 const ta=h("textarea",{style:"min-height:240px;font-family:'JetBrains Mono',monospace;font-size:.8rem",spellcheck:"false"});ta.value=JSON.stringify(clean(A.draft),null,2);
 const msg=h("span",{class:"st"});
 const dlg=h("dialog",null,h("h3",{style:"margin:0 0 8px"},"Backup / restore"),h("p",{class:"tip"},"Copy this text to keep a backup. To restore, paste a backup here and press Load."),ta,
  h("div",{style:"display:flex;gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap"},
   h("button",{class:"b",onclick:async()=>{try{await navigator.clipboard.writeText(ta.value);msg.textContent="Copied"}catch(e){ta.select();msg.textContent="Select all and copy manually"}}},"Copy"),
   h("button",{class:"b p",onclick:()=>{try{const o=JSON.parse(ta.value);if(!o||typeof o!=="object"||!o.profile)throw 0;A.draft=Object.assign(clone(DEFAULTS),o);A.draft.profile=Object.assign(clone(DEFAULTS.profile),A.draft.profile);markDirty();renderBody();dlg.close()}catch(e){msg.textContent="That isn't a valid backup";msg.className="st err"}}},"Load into editor"),
   h("button",{class:"b",onclick:()=>dlg.close()},"Close"),msg));
 document.body.append(dlg);dlg.addEventListener("close",()=>dlg.remove());dlg.showModal()}

start();

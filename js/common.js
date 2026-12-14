/* Shared by the public site and the admin preview: helpers, labels, and the page renderer. */
const $=s=>document.querySelector(s);
const clone=o=>JSON.parse(JSON.stringify(o));
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in(attrs||{})){const v=attrs[k];if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?"":v)}for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}return e}
const safeUrl=u=>/^https:\/\//i.test(u||"")?u:null;
const lines=s=>String(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
const csv=s=>String(s||"").split(",").map(x=>x.trim()).filter(Boolean);
const hexOk=c=>/^#[0-9a-f]{6}$/i.test(c||"");
const mailOk=e=>/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e||"");

const S={lang:"en",theme:null};
try{S.lang=localStorage.getItem("ol_lang")||((navigator.language||"").startsWith("ar")?"ar":"en");S.theme=localStorage.getItem("ol_theme")}catch(e){}
const tt=(o,l)=>o?(o[l||S.lang]||o.en||o.ar||""):"";

const UI={
en:{about:"About",experience:"Experience",projects:"Projects",skills:"Skills",credentials:"Education & Credentials",contact:"Contact",avail:"Available now",edu:"Education",certs:"Certificates",langs:"Languages",hire:"Let's work together",hireP:"Open to full-time, contract and remote roles. Send a message or reach out through any of the links below.",priv:"Private project (internal)",lin:"LinkedIn",gh:"GitHub",em:"Email me",view:"View my work",theme:"Theme",prev:"Draft preview, not saved",back:"Back to editor",
 fName:"Your name",fEmail:"Your email",fMsg:"Message",send:"Send message",sending:"Sending…",sent:"Thank you! Your message was sent.",fail:"Couldn't send. Please try again or email me directly.",fBad:"Please fill in your name, a valid email and a message.",fWait:"Please wait a moment before sending another message.",privacy:"Anonymous visit statistics, no cookies.",wa:"WhatsApp",waTip:"Chat on WhatsApp"},
ar:{about:"نبذة",experience:"الخبرات",projects:"المشاريع",skills:"المهارات",credentials:"التعليم والشهادات",contact:"تواصل",avail:"متاح الآن",edu:"التعليم",certs:"الشهادات",langs:"اللغات",hire:"لنعمل معاً",hireP:"متاح للعمل بدوام كامل أو بعقود أو عن بُعد. أرسل رسالة أو تواصل معي عبر أي من الروابط أدناه.",priv:"مشروع خاص (داخلي)",lin:"لينكدإن",gh:"جيتهب",em:"راسلني",view:"شاهد أعمالي",theme:"المظهر",prev:"معاينة المسودة، غير محفوظة",back:"العودة للمحرر",
 fName:"اسمك",fEmail:"بريدك الإلكتروني",fMsg:"الرسالة",send:"إرسال الرسالة",sending:"جارٍ الإرسال…",sent:"شكراً لك! وصلتني رسالتك.",fail:"تعذّر الإرسال. حاول مرة أخرى أو راسلني مباشرة بالبريد.",fBad:"يرجى كتابة اسمك وبريد صحيح ورسالة.",fWait:"يرجى الانتظار قليلاً قبل إرسال رسالة أخرى.",privacy:"إحصاءات زيارات مجهولة، بدون ملفات تعريف ارتباط.",wa:"واتساب",waTip:"راسلني على واتساب"}};
const L=k=>UI[S.lang][k];

function applyChrome(c){
 const r=document.documentElement;r.lang=S.lang;r.dir=S.lang==="ar"?"rtl":"ltr";
 r.dataset.theme=S.theme||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
 if(hexOk(c.settings&&c.settings.accent))r.style.setProperty("--accent",c.settings.accent);
 document.title=tt(c.profile.name)+" | "+tt(c.profile.title)}
function go(id){const el=document.getElementById("sec-"+id);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
function renderNav(c){
 const ids=["about","experience","projects","skills","credentials","contact"];
 $("#nav").replaceChildren(h("div",{class:"in"},
  h("button",{class:"brand",onclick:()=>scrollTo({top:0,behavior:"smooth"})},h("span",{class:"dot"}),tt(c.profile.name)),
  h("nav",{class:"links"},ids.map(i=>h("button",{onclick:()=>go(i)},L(i)))),
  h("div",{class:"tools"},
   h("button",{title:L("theme"),"aria-label":L("theme"),onclick:()=>{S.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("ol_theme",S.theme)}catch(e){}window.onUiChange&&window.onUiChange()}},document.documentElement.dataset.theme==="dark"?"☀":"☾"),
   h("button",{onclick:()=>{S.lang=S.lang==="en"?"ar":"en";try{localStorage.setItem("ol_lang",S.lang)}catch(e){}window.onUiChange&&window.onUiChange()}},S.lang==="en"?"العربية":"EN"))))}
function linkBtn(url,label,primary,track){const u=safeUrl(url);return u?h("a",{class:"btn"+(primary?" p":""),href:u,target:"_blank",rel:"noopener noreferrer","data-track":track},label):null}
function section(id,title,eyebrow,...kids){return h("section",{class:"blk",id:"sec-"+id},h("p",{class:"eyebrow mono"},eyebrow),h("h2",{class:"t"},title),kids)}
function fld(name,label,type,max){const el=type==="area"?h("textarea",{name,required:true,maxlength:max,rows:5}):h("input",{name,type,required:true,maxlength:max,autocomplete:name});return h("label",{class:"fld"},h("span",null,label),el)}
function contactForm(){
 return h("form",{id:"cform",class:"form",novalidate:true},
  h("input",{type:"text",name:"website",tabindex:"-1",autocomplete:"off",class:"hp","aria-hidden":"true"}),
  h("div",{class:"fr"},fld("name",L("fName"),"text",100),fld("email",L("fEmail"),"email",200)),
  fld("message",L("fMsg"),"area",4000),
  h("button",{class:"btn p",type:"submit"},L("send")),h("p",{class:"fs",id:"fstatus",role:"status"}))}


const NEWP=()=>({roles:DEFAULTS.profile.roles,waMsg:DEFAULTS.profile.waMsg,whatsapp:""});
function waLink(p){const d=String(p.whatsapp||"").replace(/\D/g,"").replace(/^00/,"");if(d.length<7||d.length>15)return null;const m=tt(p.waMsg);return "https://wa.me/"+d+(m?"?text="+encodeURIComponent(m):"")}
function waIcon(){const ns="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);return e};
 const s=mk("svg",{viewBox:"0 0 24 24","aria-hidden":"true",width:"30",height:"30"});
 s.append(mk("path",{d:"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z",fill:"none",stroke:"#fff","stroke-width":"1.8","stroke-linejoin":"round"}));
 const g=mk("g",{transform:"translate(7.1 7) scale(.4)"});
 g.append(mk("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",fill:"#fff"}));
 s.append(g);return s}
function startFx(roles,on){
 if(window.__fx){window.__fx();window.__fx=null}
 const typed=$(".typed"),bd=$(".phbadge"),pw=$(".phw");
 const still=!on||matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(still||roles.length<2){if(typed)typed.textContent=roles[0]||"";if(bd)bd.textContent=roles[0]||"";if(still)return}
 const timers=[];let off=()=>{};
 if(typed&&roles.length>1){let ri=0,ci=0,del=false,t;const w=roles.map(x=>Array.from(x));
  const tick=()=>{const a=w[ri];ci+=del?-1:1;typed.textContent=a.slice(0,ci).join("");let d=del?32:68;
   if(!del&&ci>=a.length){del=true;d=1700}else if(del&&ci<=0){del=false;ri=(ri+1)%w.length;d=380}t=setTimeout(tick,d)};
  tick();timers.push(()=>clearTimeout(t))}
 if(bd&&roles.length>1){let k=0;bd.textContent=roles[0];const iv=setInterval(()=>{bd.classList.add("sw");setTimeout(()=>{k=(k+1)%roles.length;bd.textContent=roles[k];bd.classList.remove("sw")},260)},3000);timers.push(()=>clearInterval(iv))}
 if(pw&&matchMedia("(hover:hover) and (pointer:fine)").matches){let raf=0;
  const mv=e=>{const r=pw.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{pw.style.setProperty("--ry",(x*14).toFixed(2)+"deg");pw.style.setProperty("--rx",(-y*14).toFixed(2)+"deg")})};
  const lv=()=>{cancelAnimationFrame(raf);pw.style.setProperty("--ry","0deg");pw.style.setProperty("--rx","0deg")};
  pw.addEventListener("pointermove",mv);pw.addEventListener("pointerleave",lv)}
 window.__fx=()=>timers.forEach(f=>f())}

function renderSite(c,opts){
 opts=opts||{};const p=Object.assign(NEWP(),c.profile),vis=a=>(a||[]).filter(x=>!x.hidden);
 const photoUrl=safeUrl(p.photoUrl);
 const roles=lines(tt(p.roles)).length?lines(tt(p.roles)):[tt(p.title)];const fx=!(c.settings&&c.settings.effects===false);document.documentElement.dataset.fx=fx?"on":"off";
 const photo=photoUrl?h("div",{class:"phw"},h("div",{class:"ph"},h("img",{src:photoUrl,alt:tt(p.name)})),h("span",{class:"phbadge",role:"text"},roles[0])):null;
 const wa=waLink(p);
 const hasMail=mailOk(p.email);
 const waBtn=()=>wa?h("a",{class:"btn wab",href:wa,target:"_blank",rel:"noopener noreferrer","data-track":"whatsapp"},L("wa")):null;
 const emailBtn=()=>hasMail?h("a",{class:"btn p",href:"mailto:"+p.email,"data-track":"email"},L("em")):null;
 const stats=vis(c.stats);
 const nodes=[
  opts.preview?h("div",{class:"banner"},L("prev"),h("button",{onclick:opts.onBack},L("back"))):null,
  h("div",{class:"hero"+(photo?" hasph":"")},
   h("div",null,
    p.available?h("span",{class:"pill"},h("i"),L("avail")," · ",tt(p.modes)," · ",tt(p.location)):null,
    h("h1",null,tt(p.name)),h("p",{class:"role","aria-label":tt(p.title)},h("span",{class:"typed"},roles[0]),h("i",{class:"caret","aria-hidden":"true"})),h("p",{class:"tag"},tt(p.tagline)),
    h("div",{class:"btns"},emailBtn(),waBtn(),linkBtn(p.linkedin,L("lin"),!hasMail,"linkedin"),linkBtn(p.github,L("gh"),false,"github"),h("button",{class:"btn",onclick:()=>go("projects")},L("view")))),
   photo),
  stats.length?h("div",{class:"stats"},stats.map(s=>h("div",{class:"stat"},h("b",null,s.value),h("span",null,tt(s.label))))):null,
  section("about",L("about"),"01 / "+L("about"),h("div",{class:"about"},lines(tt(p.about)).map(x=>h("p",null,x)))),
  section("experience",L("experience"),"02 / "+L("experience"),h("div",{class:"tl"},vis(c.experience).map(j=>h("div",{class:"job"},
    h("div",{class:"mono",style:"color:var(--mut)"},tt(j.period)),h("h3",null,tt(j.role)),h("div",{class:"org"},tt(j.org)),
    h("ul",null,lines(tt(j.bullets)).map(b=>h("li",null,b))))))),
  section("projects",L("projects"),"03 / "+L("projects"),h("div",{class:"grid"},vis(c.projects).map(pr=>{const u=safeUrl(pr.link);
    return h("div",{class:"card"},h("h3",null,u?h("a",{href:u,target:"_blank",rel:"noopener noreferrer","data-track":"project"},pr.name+" ↗"):pr.name),
     pr.priv?h("div",{class:"lock"},"🔒 "+L("priv")):null,h("p",null,tt(pr.desc)),h("div",{class:"chips"},csv(pr.tech).map(t=>h("span",{class:"chip"},t))))}))),
  section("skills",L("skills"),"04 / "+L("skills"),h("div",{class:"skills"},vis(c.skills).map(g=>h("div",{class:"card"},h("h3",null,tt(g.group)),h("div",{class:"chips",style:"margin:0"},csv(g.items).map(t=>h("span",{class:"chip big"},t))))))),
  section("credentials",L("credentials"),"05 / "+L("credentials"),h("div",{class:"two"},
    h("div",null,h("h3",{class:"eyebrow mono"},L("edu")),vis(c.education).map(e=>h("div",{class:"row"},h("b",null,tt(e.degree)),h("span",null,tt(e.school)+" · "+tt(e.period))))),
    h("div",null,h("h3",{class:"eyebrow mono"},L("certs")),vis(c.certs).map(e=>h("div",{class:"row"},h("b",null,e.name),h("span",null,e.issuer+" · "+tt(e.date)))),
     h("h3",{class:"eyebrow mono",style:"margin-top:22px"},L("langs")),h("div",{class:"row"},h("span",null,tt(p.languages)))))),
  h("section",{class:"contact",id:"sec-contact"},h("h2",null,L("hire")),h("p",null,L("hireP")),
   csv(p.openTo).length?h("div",{class:"chips"},csv(p.openTo).map(t=>h("span",{class:"chip big"},t))):null,
   opts.form?contactForm():null,
   h("div",{class:"btns"},emailBtn(),waBtn(),linkBtn(p.linkedin,L("lin"),!hasMail,"linkedin"),linkBtn(p.github,L("gh"),false,"github"))),
  h("footer",{class:"f"},h("span",null,"© "+new Date().getFullYear()+" "+tt(p.name)),h("span",null,L("privacy"))),
  wa?h("a",{class:"wa",href:wa,target:"_blank",rel:"noopener noreferrer","aria-label":L("waTip"),"data-track":"whatsapp"},waIcon(),h("span",{class:"watip"},L("waTip"))):null
 ];
 $("#site").replaceChildren(...nodes.filter(Boolean));startFx(roles,fx)}

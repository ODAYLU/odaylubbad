/* Shared by the public site and the admin preview: helpers, labels, and the page renderer. */
const $=s=>document.querySelector(s);
const clone=o=>JSON.parse(JSON.stringify(o));
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in(attrs||{})){const v=attrs[k];if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?"":v)}for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}return e}
const ROOT=(document.currentScript&&document.currentScript.src||"").replace(/js\/common\.js.*$/,"");
const PRJ_IMG={"Amlack":"assets/projects/amlack.jpg","Smart Store":"assets/projects/smart-store.jpg"};
const PRJ_LINK={"Shary":"https://shary.ps/","Istaqrar":"https://play.google.com/store/apps/details?id=com.astqrar.com&hl=ar"};
const imgUrl=u=>{u=String(u||"");return /^https:\/\//i.test(u)?u:(/^assets\/[\w\/.-]+$/.test(u)?ROOT+u:null)};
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
 fName:"Your name",fEmail:"Your email",fMsg:"Message",send:"Send message",sending:"Sending…",sent:"Thank you! Your message was sent.",fail:"Couldn't send. Please try again or email me directly.",fBad:"Please fill in your name, a valid email and a message.",fWait:"Please wait a moment before sending another message.",privacy:"Anonymous visit statistics, no cookies.",wa:"WhatsApp",waTip:"Chat on WhatsApp",services:"Services",testimonials:"Kind words",cv:"Download CV",loc:"Based in",work:"Works",openTo:"Open to",scroll:"Scroll"},
ar:{about:"نبذة",experience:"الخبرات",projects:"المشاريع",skills:"المهارات",credentials:"التعليم والشهادات",contact:"تواصل",avail:"متاح الآن",edu:"التعليم",certs:"الشهادات",langs:"اللغات",hire:"لنعمل معاً",hireP:"متاح للعمل بدوام كامل أو بعقود أو عن بُعد. أرسل رسالة أو تواصل معي عبر أي من الروابط أدناه.",priv:"مشروع خاص (داخلي)",lin:"لينكدإن",gh:"جيتهب",em:"راسلني",view:"شاهد أعمالي",theme:"المظهر",prev:"معاينة المسودة، غير محفوظة",back:"العودة للمحرر",
 fName:"اسمك",fEmail:"بريدك الإلكتروني",fMsg:"الرسالة",send:"إرسال الرسالة",sending:"جارٍ الإرسال…",sent:"شكراً لك! وصلتني رسالتك.",fail:"تعذّر الإرسال. حاول مرة أخرى أو راسلني مباشرة بالبريد.",fBad:"يرجى كتابة اسمك وبريد صحيح ورسالة.",fWait:"يرجى الانتظار قليلاً قبل إرسال رسالة أخرى.",privacy:"إحصاءات زيارات مجهولة، بدون ملفات تعريف ارتباط.",wa:"واتساب",waTip:"راسلني على واتساب",services:"الخدمات",testimonials:"آراء وتجارب",cv:"تحميل السيرة الذاتية",loc:"المكان",work:"نمط العمل",openTo:"مفتوح لـ",scroll:"مرّر"}};
const L=k=>{const o=S.labels&&S.labels[k],v=o&&String(o[S.lang]||"").trim();return v||UI[S.lang][k]};

function applyChrome(c){
 S.labels=(c&&c.labels)||{};
 const r=document.documentElement;r.lang=S.lang;r.dir=S.lang==="ar"?"rtl":"ltr";
 r.dataset.theme=S.theme||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
 if(hexOk(c.settings&&c.settings.accent))r.style.setProperty("--accent",c.settings.accent);
 document.title=tt(c.profile.name)+" | "+tt(c.profile.title)}
function go(id){const el=document.getElementById("sec-"+id);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
function brandMark(){const ns="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);return e};
 const s=mk("svg",{viewBox:"0 0 100 100","aria-hidden":"true",class:"bm"});
 s.append(mk("circle",{cx:"38",cy:"50",r:"25.5",fill:"none",stroke:"currentColor","stroke-width":"11"}),mk("rect",{x:"68",y:"20",width:"11",height:"60",rx:"2",fill:"currentColor"}),mk("rect",{x:"68",y:"69",width:"27",height:"11",rx:"2",fill:"var(--acc)"}));return s}
function renderNav(c){
 const vis=a=>(a||[]).filter(x=>!x.hidden).length;
 const ids=["about","experience","projects","skills"];if(vis(c.services))ids.push("services");if(vis(c.testimonials))ids.push("testimonials");ids.push("credentials","contact");
 $("#nav").replaceChildren(h("i",{class:"prog","aria-hidden":"true"}),h("div",{class:"in"},
  h("button",{class:"brand","aria-label":tt(c.profile.name),onclick:()=>scrollTo({top:0,behavior:"smooth"})},brandMark(),h("span",{class:"bn"},tt(c.profile.name),h("i",{class:"us","aria-hidden":"true"}))),
  h("nav",{class:"links"},ids.map(i=>h("button",{"data-go":i,onclick:()=>go(i)},L(i)))),
  h("div",{class:"tools"},
   h("button",{title:L("theme"),"aria-label":L("theme"),onclick:()=>{S.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("ol_theme",S.theme)}catch(e){}window.onUiChange&&window.onUiChange()}},document.documentElement.dataset.theme==="dark"?"☀":"☾"),
   h("button",{onclick:()=>{S.lang=S.lang==="en"?"ar":"en";try{localStorage.setItem("ol_lang",S.lang)}catch(e){}window.onUiChange&&window.onUiChange()}},S.lang==="en"?"العربية":"EN"))))}
function linkBtn(url,label,primary,track){const u=safeUrl(url);return u?h("a",{class:"btn"+(primary?" p":""),href:u,target:"_blank",rel:"noopener noreferrer","data-track":track},label):null}
const pad2=n=>String(n).padStart(2,"0");
const R=(i,cls)=>({class:"rv"+(cls?" "+cls:""),style:"--d:"+Math.min(i,9)*80+"ms"});
function section(id,num,title,...kids){return h("section",{class:"blk",id:"sec-"+id},h("div",R(0,"sh"),h("span",{class:"sn"},num),h("h2",{class:"t"},title)),h("div",{class:"sb"},kids))}
function fld(name,label,type,max){const el=type==="area"?h("textarea",{name,required:true,maxlength:max,rows:5}):h("input",{name,type,required:true,maxlength:max,autocomplete:name});return h("label",{class:"fld"},h("span",null,label),el)}
function contactForm(){
 return h("form",{id:"cform",class:"form",novalidate:true},
  h("input",{type:"text",name:"website",tabindex:"-1",autocomplete:"off",class:"hp","aria-hidden":"true"}),
  h("div",{class:"fr"},fld("name",L("fName"),"text",100),fld("email",L("fEmail"),"email",200)),
  fld("message",L("fMsg"),"area",4000),
  h("button",{class:"btn p",type:"submit"},L("send")),h("p",{class:"fs",id:"fstatus",role:"status"}))}



const NEWP=()=>({roles:DEFAULTS.profile.roles,waMsg:DEFAULTS.profile.waMsg,whatsapp:"",cvUrl:""});
function waLink(p){const d=String(p.whatsapp||"").replace(/\D/g,"").replace(/^00/,"");if(d.length<7||d.length>15)return null;const m=tt(p.waMsg);return "https://wa.me/"+d+(m?"?text="+encodeURIComponent(m):"")}
function waIcon(){const ns="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);return e};
 const s=mk("svg",{viewBox:"0 0 24 24","aria-hidden":"true",width:"30",height:"30"});
 s.append(mk("path",{d:"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z",fill:"none",stroke:"#fff","stroke-width":"1.8","stroke-linejoin":"round"}));
 const g=mk("g",{transform:"translate(7.1 7) scale(.4)"});
 g.append(mk("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",fill:"#fff"}));
 s.append(g);return s}
/* count-up for numbers like 4+ or 1.4M+ ; values with arrows or long text stay static */
function countUp(root){root.querySelectorAll(".cnt").forEach(el=>{const to=parseFloat(el.dataset.to),dec=+el.dataset.dec||0,suf=el.dataset.suf||"",t0=performance.now(),D=1400;
 const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=(to*e).toFixed(dec)+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
/* scroll progress bar, nav highlight, reveal-on-scroll */
function setupScroll(animate){
 const root=document.documentElement,offs=[],bar=$(".prog");root.classList.remove("rvon");
 let raf=0;const upd=()=>{raf=0;const m=root.scrollHeight-innerHeight;if(bar)bar.style.transform="scaleX("+(m>0?Math.min(1,scrollY/m):0).toFixed(4)+")"};
 const onS=()=>{if(!raf)raf=requestAnimationFrame(upd)};addEventListener("scroll",onS,{passive:true});upd();offs.push(()=>removeEventListener("scroll",onS));
 if("IntersectionObserver"in window){
  const btns=[...document.querySelectorAll("#nav [data-go]")];
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=e.target.id.replace("sec-","");btns.forEach(b=>b.classList.toggle("on",b.dataset.go===id))}}),{rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("section[id^=sec-]").forEach(s=>spy.observe(s));offs.push(()=>spy.disconnect());
  if(animate){root.classList.add("rvon");
   const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);countUp(e.target)}}),{threshold:.1,rootMargin:"0px 0px -5% 0px"});
   document.querySelectorAll(".rv").forEach(el=>io.observe(el));offs.push(()=>io.disconnect())}}
 return()=>offs.forEach(f=>f())}
function startFx(roles,on){
 if(window.__fx){window.__fx();window.__fx=null}
 const typed=$(".typed"),bd=$(".phbadge"),pw=$(".phw");
 const still=!on||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const timers=[];
 if(still||roles.length<2){if(typed)typed.textContent=roles[0]||"";if(bd)bd.textContent=roles[0]||""}
 if(!still&&roles.length>1){
  if(typed){let ri=0,ci=0,del=false,t;const w=roles.map(x=>Array.from(x));
   const tick=()=>{const a=w[ri];ci+=del?-1:1;typed.textContent=a.slice(0,ci).join("");let d=del?32:68;
    if(!del&&ci>=a.length){del=true;d=1700}else if(del&&ci<=0){del=false;ri=(ri+1)%w.length;d=380}t=setTimeout(tick,d)};
   tick();timers.push(()=>clearTimeout(t))}
  if(bd){let k=0;bd.textContent=roles[0];const iv=setInterval(()=>{bd.classList.add("sw");setTimeout(()=>{k=(k+1)%roles.length;bd.textContent=roles[k];bd.classList.remove("sw")},260)},3000);timers.push(()=>clearInterval(iv))}}
 if(!still&&pw&&matchMedia("(hover:hover) and (pointer:fine)").matches){let raf=0;
  const mv=e=>{const r=pw.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{pw.style.setProperty("--ry",(x*14).toFixed(2)+"deg");pw.style.setProperty("--rx",(-y*14).toFixed(2)+"deg")})};
  const lv=()=>{cancelAnimationFrame(raf);pw.style.setProperty("--ry","0deg");pw.style.setProperty("--rx","0deg")};
  pw.addEventListener("pointermove",mv);pw.addEventListener("pointerleave",lv)}
 timers.push(setupScroll(!still));
 window.__fx=()=>timers.forEach(f=>f())}

function renderSite(c,opts){
 S.labels=(c&&c.labels)||{};
 opts=opts||{};const p=Object.assign(NEWP(),c.profile),vis=a=>(a||[]).filter(x=>!x.hidden);
 const photoUrl=safeUrl(p.photoUrl);
 const roles=lines(tt(p.roles)).length?lines(tt(p.roles)):[tt(p.title)];const fx=!(c.settings&&c.settings.effects===false);document.documentElement.dataset.fx=fx?"on":"off";
 const photo=photoUrl?h("div",R(3,"phw"),h("div",{class:"ph"},h("img",{src:photoUrl,alt:tt(p.name)})),h("span",{class:"phbadge",role:"text"},roles[0])):null;
 const wa=waLink(p),cv=safeUrl(p.cvUrl),hasMail=mailOk(p.email);
 const waBtn=()=>wa?h("a",{class:"btn wab",href:wa,target:"_blank",rel:"noopener noreferrer","data-track":"whatsapp"},L("wa")):null;
 const emailBtn=()=>hasMail?h("a",{class:"btn p",href:"mailto:"+p.email,"data-track":"email"},L("em")):null;
 const cvBtn=()=>cv?h("a",{class:"btn cvb",href:cv,target:"_blank",rel:"noopener noreferrer","data-track":"cv"},L("cv")+" ↓"):null;
 const stats=vis(c.stats),svcs=vis(c.services),tms=vis(c.testimonials);
 const nameWords=tt(p.name).split(/\s+/).filter(Boolean);
 const seen=new Set(),mq=[];vis(c.skills).forEach(g=>csv(g.items).forEach(t=>{const k=t.toLowerCase();if(!seen.has(k)&&mq.length<30){seen.add(k);mq.push(t)}}));
 const fig=(s,i)=>{const m=/^(\d+(?:\.\d+)?)([A-Za-z+%×]{0,3})$/.exec(String(s.value).trim());
  const v=h("div",{class:"fv"+(m?"":" txt")},s.value);if(m){v.classList.add("cnt");v.dataset.to=m[1];v.dataset.dec=(m[1].split(".")[1]||"").length;v.dataset.suf=m[2]}
  return h("div",R(i,"fig"),v,h("span",{class:"fl2"},tt(s.label)))};
 const facts=[[L("loc"),tt(p.location)],[L("work"),tt(p.modes)],[L("langs"),tt(p.languages)]].filter(f=>f[1]);
 const aboutLines=lines(tt(p.about));
 const secs=[];
 secs.push(["about",L("about"),[h("div",{class:"about"},aboutLines.map((x,i)=>h("p",R(i,i===0?"lead":""),x))),facts.length?h("dl",R(2,"facts"),facts.map(f=>h("div",null,h("dt",{class:"mono"},f[0]),h("dd",null,f[1])))):null]]);
 secs.push(["experience",L("experience"),[h("div",{class:"tl"},vis(c.experience).map((j,i)=>h("article",R(Math.min(i,3),"job"),
    h("div",{class:"jp mono"},tt(j.period)),h("div",{class:"jm"},h("h3",null,tt(j.role)),h("div",{class:"org"},tt(j.org)),
    h("ul",null,lines(tt(j.bullets)).map(b=>h("li",null,b)))))))]]);
 secs.push(["projects",L("projects"),[h("div",{class:"plist"},vis(c.projects).map((pr,i)=>{const u=safeUrl(pr.link||PRJ_LINK[pr.name]);
    return h("article",R(Math.min(i,3),"prj"+(u?" lnk":"")),h("span",{class:"pn mono"},pad2(i+1)),
     h("div",{class:"pb"},h("h3",null,u?h("a",{href:u,target:"_blank",rel:"noopener noreferrer","data-track":"project"},pr.name):pr.name),
      pr.priv?h("div",{class:"lock"},"🔒 "+L("priv")):null,h("p",null,tt(pr.desc)),h("div",{class:"chips"},csv(pr.tech).map(t=>h("span",{class:"chip"},t))),
      (()=>{const im=imgUrl(pr.img!==undefined?pr.img:PRJ_IMG[pr.name]);return im?h("figure",{class:"pimg"},h("img",{src:im,alt:pr.name+" screenshot",loading:"lazy"})):null})()),
     u?h("span",{class:"pa","aria-hidden":"true"},"↗"):h("span",null))}))]]);
 secs.push(["skills",L("skills"),[h("div",{class:"sklist"},vis(c.skills).map((g,i)=>h("div",R(Math.min(i,3),"sk"),h("h3",null,tt(g.group)),h("div",{class:"chips",style:"margin:0"},csv(g.items).map(t=>h("span",{class:"chip big"},t))))))]]);
 if(svcs.length)secs.push(["services",L("services"),[h("div",{class:"svcs"},svcs.map((s,i)=>h("div",R(Math.min(i,3),"svc"),h("span",{class:"mono sx"},pad2(i+1)),h("h3",null,tt(s.title)),h("p",null,tt(s.desc)))))]]);
 if(tms.length)secs.push(["testimonials",L("testimonials"),[h("div",{class:"tms"},tms.map((t,i)=>h("figure",R(Math.min(i,3),"tm"),h("blockquote",null,tt(t.quote)),h("figcaption",null,h("b",null,t.name),tt(t.role)?" · "+tt(t.role):""))))]]);
 secs.push(["credentials",L("credentials"),[h("div",{class:"cred"},
    h("div",null,h("h3",{class:"eyebrow mono"},L("edu")),vis(c.education).map(e=>h("div",{class:"row"},h("b",null,tt(e.degree)),h("span",null,tt(e.school)+" · "+tt(e.period))))),
    h("div",null,h("h3",{class:"eyebrow mono"},L("certs")),vis(c.certs).map(e=>h("div",{class:"row"},h("b",null,e.name),h("span",null,e.issuer+" · "+tt(e.date)))),
     h("h3",{class:"eyebrow mono",style:"margin-top:26px"},L("langs")),h("div",{class:"row"},h("span",null,tt(p.languages)))))]]);
 const cn=pad2(secs.length+1);
 const nodes=[
  opts.preview?h("div",{class:"banner"},L("prev"),h("button",{onclick:opts.onBack},L("back"))):null,
  h("div",{class:"hero"+(photo?" hasph":"")},
   h("div",{class:"hl"},
    p.available?h("span",R(0,"pill"),h("i"),L("avail")," · ",tt(p.modes)," · ",tt(p.location)):null,
    h("h1",R(1),nameWords.map((w,i)=>h("span",{class:"w"+(i===nameWords.length-1&&nameWords.length>1?" last":"")},w))),
    h("p",R(2,"role"),h("span",{class:"typed","aria-label":tt(p.title)},roles[0]),h("i",{class:"caret","aria-hidden":"true"})),
    h("p",R(3,"tag"),tt(p.tagline)),
    h("div",R(4,"btns"),emailBtn(),cvBtn(),waBtn(),linkBtn(p.linkedin,L("lin"),!hasMail&&!cv,"linkedin"),linkBtn(p.github,L("gh"),false,"github"))),
   photo),
  mq.length?h("div",{class:"mq","aria-hidden":"true"},h("div",{class:"mqt"},[0,1].flatMap(()=>mq.map(t=>h("span",null,t))))):null,
  stats.length?h("div",{class:"figs"},stats.map(fig)):null,
  ...secs.map((s,i)=>section(s[0],pad2(i+1),s[1],...s[2])),
  h("section",{class:"blk contact",id:"sec-contact"},h("div",R(0,"sh"),h("span",{class:"sn"},cn),h("h2",{class:"t"},L("contact"))),
   h("div",{class:"sb"},h("h3",R(0,"cbig"),L("hire")),h("p",R(1,"lede"),L("hireP")),
    csv(p.openTo).length?h("div",R(2,"chips"),csv(p.openTo).map(t=>h("span",{class:"chip big"},t))):null,
    hasMail?h("div",null,h("a",Object.assign(R(3,"mail"),{href:"mailto:"+p.email,"data-track":"email"}),p.email)):null,
    opts.form?contactForm():null,
    h("div",R(4,"btns"),emailBtn(),cvBtn(),waBtn(),linkBtn(p.linkedin,L("lin"),!hasMail&&!cv,"linkedin"),linkBtn(p.github,L("gh"),false,"github")))),
  h("footer",{class:"f"},h("span",null,"© "+new Date().getFullYear()+" "+tt(p.name)),h("span",null,L("privacy"))),
  wa?h("a",{class:"wa",href:wa,target:"_blank",rel:"noopener noreferrer","aria-label":L("waTip"),"data-track":"whatsapp"},waIcon(),h("span",{class:"watip"},L("waTip"))):null
 ];
 $("#site").replaceChildren(...nodes.filter(Boolean));startFx(roles,fx)}

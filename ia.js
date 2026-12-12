/* Assistant IA du cours : bouton en bas à droite, panneau de discussion, boutons « Expliquer » et « Indice ».
   La recherche des passages pertinents se fait ici, dans le navigateur, sur le contenu du poly (contenu.json) ;
   le Worker Cloudflare (dossier worker/) ne reçoit que la question, l'historique récent et ces extraits. */
(function(){
"use strict";
const meta=document.querySelector('meta[name="ia-endpoint"]');
let EP="";try{EP=localStorage.getItem("sto-ia-url")||""}catch(e){}
EP=(EP||meta?.content||"").trim().replace(/\/+$/,"");
if(!EP){window.IA={decorate(){},enabled:false};return}

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CALM=matchMedia("(prefers-reduced-motion: reduce)");
const SVG=(d,c="")=>`<svg class="${c}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
 bubble:'<path d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M8.2 8.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.3M10 13.2v.1"/>',
 close:'<path d="M5 5l10 10M15 5 5 15"/>',
 send:'<path d="M10 16V4M5 9l5-5 5 5"/>',
 stop:'<rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="currentColor" stroke="none"/>',
 fresh:'<path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5"/>',
 spark:'<path d="M10 3v3M10 14v3M3 10h3M14 10h3M5.6 5.6l1.8 1.8M12.6 12.6l1.8 1.8M5.6 14.4l1.8-1.8M12.6 7.4l1.8-1.8"/>',
 bulb:'<path d="M7.5 14.5h5M8 17h4M10 2.8a5 5 0 0 0-3 9c.6.5 1 1.2 1 2V14h4v-.2c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z"/>'};

/* ------------------------------------------------------------ texte avec LaTeX d'un bloc déjà rendu */
function texOf(el){
 const c=el.cloneNode(true);
 $$(".ia-x,.stat,button,.fig",c).forEach(x=>x.remove());
 $$(".katex-display",c).forEach(k=>{const a=k.querySelector('annotation[encoding="application/x-tex"]');k.replaceWith(a?`\n$$${a.textContent}$$\n`:k.textContent)});
 $$(".katex",c).forEach(k=>{const a=k.querySelector('annotation[encoding="application/x-tex"]');k.replaceWith(a?`$${a.textContent}$`:k.textContent)});
 $$("p,li,div,h3,h4,br",c).forEach(x=>x.append("\n"));
 return c.textContent.replace(/[ \t]+/g," ").replace(/\n\s*\n+/g,"\n").trim();
}

/* ------------------------------------------------------------ recherche dans le poly (BM25 simple) */
const STOP=new Set("le la les un une des de du d l et ou en a au aux est sont on que qui quoi dans pour par sur avec sans ce cette ces se sa son ses il elle ils nous vous je tu me te ne pas plus moins comme mais donc car si alors tout tous toute toutes etre avoir fait faire peut quel quelle quels quelles comment pourquoi quand y c s n qu j m t est-ce cest explique expliquer moi difference entre veut dire".split(" "));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const toks=s=>norm(s).replace(/\\([a-z]+)/g," $1 ").split(/[^a-z0-9.]+/).map(t=>t.replace(/^\.+|\.+$/g,"")).filter(t=>t.length>1&&!STOP.has(t)).map(t=>/^\d/.test(t)?t:t.length>5?t.slice(0,t.length-(/s$/.test(t)?1:0)):t);
let KB=null;
function kb(){
 if(KB)return KB;
 const pages=window.STO?.pages?.()||[];if(!pages.length)return null;
 const parser=new DOMParser(),docs=[];
 const push=(o)=>{o.text=o.text.replace(/[ \t]+/g," ").replace(/\n\s*\n+/g,"\n").trim();if(o.text.length<40)return;o.tk=toks(o.label+" "+o.label+" "+o.text);docs.push(o)};
 for(const p of pages){
  const d=parser.parseFromString(`<div>${p.html}</div>`,"text/html").body.firstChild,ptitle=p.titre||p.id;
  let sec="",buf="",secLabel="";
  const flush=()=>{if(buf)push({page:p.id,label:secLabel||ptitle,where:ptitle,text:buf.slice(0,2400),kind:"sec"});buf=""};
  for(const n of [...d.children]){
   if(n.matches("h2,h3")){flush();sec=n.textContent.trim();secLabel=`§ ${sec}`;continue}
   if(n.matches(".box")){
    const b=n.querySelector(".bh b")?.textContent.trim()||"",s=n.querySelector(".bh span")?.textContent.trim()||"";
    $$("p,li,br",n).forEach(x=>x.append("\n"));
    push({page:p.id,label:[b,s].filter(Boolean).join(" · ")||sec,where:ptitle,box:b,text:(sec?`(${sec}) `:"")+n.textContent,kind:"box"});continue}
   if(n.matches("article.exo")){
    const h=n.querySelector("header"),lab=[h?.querySelector(".exl")?.textContent,h?.querySelector("h3")?.textContent].filter(Boolean).join(" · ");
    const en=n.querySelector(".enonce"),co=n.querySelector(".corr");
    [en,co].forEach(x=>x&&$$("p,li,br",x).forEach(y=>y.append("\n")));
    push({page:p.id,id:n.id,label:lab||"Exercice",where:ptitle,text:`Énoncé : ${en?.textContent||""}\nCorrigé : ${co?.textContent||""}`.slice(0,3200),kind:"exo"});continue}
   $$("p,li,br",n).forEach(x=>x.append("\n"));
   buf+=n.textContent+"\n";if(buf.length>2000){flush()}
  }
  flush();
 }
 const df=new Map();docs.forEach(x=>new Set(x.tk).forEach(t=>df.set(t,(df.get(t)||0)+1)));
 const avg=docs.reduce((a,x)=>a+x.tk.length,0)/docs.length;
 docs.forEach(x=>{const tf=new Map();x.tk.forEach(t=>tf.set(t,(tf.get(t)||0)+1));x.tf=tf});
 KB={docs,df,avg,N:docs.length};return KB;
}
function search(q,{k=5,page=null,exclude=null}={}){
 const K=kb();if(!K)return[];
 const qt=[...new Set(toks(q))];if(!qt.length)return[];
 const nums=(q.match(/\b\d\.\d{1,2}\b/g)||[]);
 const res=K.docs.map(x=>{
  if(exclude&&x.id===exclude)return null;
  let s=0;for(const t of qt){const f=x.tf.get(t);if(!f)continue;const idf=Math.log(1+(K.N-K.df.get(t)+.5)/(K.df.get(t)+.5));s+=idf*f*2.2/(f+1.2*(.25+.75*x.tk.length/K.avg))}
  if(!s)return null;
  for(const n of nums)if(x.label.includes(n))s*=2.5;
  if(x.kind==="box")s*=1.25;
  if(page&&x.page===page)s*=1.3;
  if(/^(cours|fiche|formulaire)/.test(x.page))s*=1.1;
  return{x,s};
 }).filter(Boolean).sort((a,b)=>b.s-a.s);
 const out=[],seen=new Set();
 for(const r of res){const key=r.x.page+"|"+r.x.label;if(seen.has(key))continue;seen.add(key);out.push(r.x);if(out.length>=k)break}
 return out;
}

/* ------------------------------------------------------------ markdown minimal + maths */
function md(src,srcs){
 const keep=[];const hold=s=>`\u0000${keep.push(s)-1}\u0000`;
 let s=String(src).replace(/\r/g,"");
 s=s.replace(/```[a-z]*\n?([\s\S]*?)(```|$)/g,(_,c)=>hold(`<pre>${esc(c)}</pre>`));
 s=s.replace(/\$\$([\s\S]+?)\$\$/g,(_,m)=>hold(`\\[${esc(m)}\\]`)).replace(/\\\[([\s\S]+?)\\\]/g,(_,m)=>hold(`\\[${esc(m)}\\]`))
    .replace(/\\\(([\s\S]+?)\\\)/g,(_,m)=>hold(`$${esc(m)}$`)).replace(/\$([^$\n]+?)\$/g,(_,m)=>hold(`$${esc(m)}$`));
 s=esc(s);
 s=s.replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>");
 s=s.replace(/\[([^\]\n]{3,80})\]/g,(m,l)=>{const hit=(srcs||[]).findIndex(x=>norm(x.label).includes(norm(l).replace(/^§\s*/,""))||norm(l).includes(norm(x.box||"~~")));return hit>=0?`<a class="ia-cite" href="#${srcs[hit].page}" data-src="${hit}">${l}</a>`:`<span class="ia-cite x">${l}</span>`});
 const blocks=s.split(/\n{2,}/),html=[];
 for(const b of blocks){
  const lines=b.split("\n");
  if(lines.every(l=>/^\s*([-*•]|\d+[.)])\s+/.test(l)||!l.trim())){
   const ol=/^\s*\d/.test(lines[0]),st=ol?parseInt(lines[0]):1;html.push(`<${ol?"ol":"ul"}${ol&&st>1?` start="${st}"`:""}>${lines.filter(l=>l.trim()).map(l=>`<li>${l.replace(/^\s*([-*•]|\d+[.)])\s+/,"")}</li>`).join("")}</${ol?"ol":"ul"}>`);continue}
  const h=b.match(/^#{1,4}\s+(.*)$/);if(h&&lines.length===1){html.push(`<p class="ia-h">${h[1]}</p>`);continue}
  let out="",list=null;
  for(const l of lines){
   const li=l.match(/^\s*([-*•]|\d+[.)])\s+(.*)$/);
   if(li){if(!list){list=/\d/.test(li[1])?"ol":"ul";const st=parseInt(li[1]);out+=`<${list}${list==="ol"&&st>1?` start="${st}"`:""}>`}out+=`<li>${li[2]}</li>`;continue}
   if(list){out+=`</${list}>`;list=null}
   const hh=l.match(/^#{1,4}\s+(.*)$/);
   out+=hh?`<p class="ia-h">${hh[1]}</p>`:(l.trim()?`<p>${l}</p>`:"");
  }
  if(list)out+=`</${list}>`;
  html.push(out);
 }
 return html.join("").replace(/\u0000(\d+)\u0000/g,(_,i)=>keep[+i]);
}
const MAC={"\\E":"\\mathbb E","\\P":"\\mathbb P","\\F":"\\mathcal F","\\G":"\\mathcal G","\\Hc":"\\mathcal H","\\N":"\\mathcal N","\\Pt":"\\widetilde{\\mathbb P}","\\Et":"\\widetilde{\\mathbb E}","\\Wt":"\\widetilde W","\\ind":"\\mathbf 1","\\indep":"\\perp\\!\\!\\!\\perp","\\eqdef":"\\mathrel{:=}","\\Var":"\\operatorname{Var}","\\Cov":"\\operatorname{Cov}","\\cond":"\\,\\middle|\\,"};
const mathIn=el=>{if(window.renderMathInElement)try{renderMathInElement(el,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"$",right:"$",display:false}],macros:MAC,throwOnError:false})}catch(e){}};

/* ------------------------------------------------------------ état */
const KEY="sto-ia-chat";
let MSG=[];try{MSG=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){MSG=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(MSG.slice(-30)))}catch(e){}};
let ctrl=null,busy=false;

/* ------------------------------------------------------------ interface */
const fab=document.createElement("button");
fab.className="ia-fab";fab.type="button";fab.setAttribute("aria-haspopup","dialog");fab.setAttribute("aria-expanded","false");fab.setAttribute("aria-controls","ia-panel");
fab.innerHTML=`${SVG(IC.bubble)}<span>Demander à l'IA</span>`;
const panel=document.createElement("section");
panel.className="ia-panel";panel.id="ia-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Assistant du cours");panel.hidden=true;
panel.innerHTML=`<header class="ia-head"><div><b>Assistant du cours</b><small>Répond d'après ton poly · peut se tromper, vérifie</small></div>
 <button type="button" class="ia-ib" data-a="new" title="Nouvelle conversation" aria-label="Nouvelle conversation">${SVG(IC.fresh)}</button>
 <button type="button" class="ia-ib" data-a="close" title="Fermer (Échap)" aria-label="Fermer l'assistant">${SVG(IC.close)}</button></header>
 <div class="ia-log" role="log" aria-live="polite"></div>
 <form class="ia-form"><label class="sr" for="ia-in">Ta question</label><textarea id="ia-in" rows="1" maxlength="1500" placeholder="Pose ta question sur le cours…"></textarea>
 <button type="submit" class="ia-send" aria-label="Envoyer">${SVG(IC.send)}</button></form>`;
const log=$(".ia-log",panel),inp=$("#ia-in",panel),form=$(".ia-form",panel),sendB=$(".ia-send",panel);

function suggestions(){
 const id=(location.hash.slice(1).split("@")[0])||"";const k=(id.match(/-(\d)$/)||[])[1];
 const S={"1":["C'est quoi intuitivement E[X | G] ?","Pourquoi E[X | Y] est une fonction de Y ?"],
  "2":["Qu'est-ce qu'un temps d'arrêt, avec un exemple ?","Pourquoi le théorème d'arrêt demande des hypothèses ?"],
  "3":["Pourquoi le brownien n'est pas dérivable ?","Comment montrer que W² − t est une martingale ?"],
  "4":["Pourquoi on prend le point gauche dans l'intégrale d'Itô ?","C'est quoi l'isométrie d'Itô ?"],
  "5":["Comment appliquer la formule d'Itô à f(t, Wₜ) ?","D'où vient le terme −σ²/2 du brownien géométrique ?"],
  "6":["À quoi sert le changement de probabilité de Girsanov ?","Pourquoi le prix actualisé est une martingale sous ℙ̃ ?"]};
 return (S[k]||["Résume-moi la formule d'Itô","Différence entre martingale et sous-martingale ?","Comment calculer une espérance conditionnelle ?"]).slice(0,3);
}
function empty(){
 log.innerHTML=`<div class="ia-empty"><p>Pose une question sur le cours : une définition, un théorème, une étape de corrigé. Je cherche les passages du poly qui s'y rapportent et je réponds en les citant.</p>
 <div class="ia-sugg">${suggestions().map(q=>`<button type="button">${esc(q)}</button>`).join("")}</div>
 <p class="ia-fine">Astuce : le bouton « Expliquer » sur chaque définition et théorème, « Indice » sur chaque exercice.</p></div>`;
 $$(".ia-sugg button",log).forEach(b=>b.addEventListener("click",()=>ask({q:b.textContent})));
}
function bubble(m,i){
 const d=document.createElement("div");d.className="ia-m "+(m.role==="user"?"me":"ai")+(m.err?" err":"");
 if(m.role==="user")d.innerHTML=`<div class="ia-b">${m.tag?`<span class="ia-tag">${esc(m.tag)}</span>`:""}${esc(m.show||m.content)}</div>`;
 else{d.innerHTML=`<div class="ia-b"></div>`;paint(d,m)}
 return d;
}
function paint(d,m){
 const b=d.querySelector(".ia-b");
 b.innerHTML=m.err?`<p>${esc(m.content)}</p><button type="button" class="ia-retry">Réessayer</button>`:md(m.content,m.src)+(m.src?.length&&!m.live?`<div class="ia-src"><span>D'après</span>${m.src.map((x,j)=>`<a href="#${x.page}" data-src="${j}" title="${esc(x.where)}">${esc(x.label.length>46?x.label.slice(0,44)+"…":x.label)}</a>`).join("")}</div>`:"");
 if(!m.live)mathIn(b);
 $$("[data-src]",b).forEach(a=>a.addEventListener("click",e=>{e.preventDefault();goTo(m.src[+a.dataset.src])}));
 b.querySelector(".ia-retry")?.addEventListener("click",()=>{const u=MSG.at(-2);MSG.splice(-2,2);save();render();if(u)ask({q:u.content,show:u.show,tag:u.tag,mode:u.mode,focus:u.focus,exclude:u.exclude})});
}
function render(){
 if(!MSG.length){empty();return}
 log.innerHTML="";MSG.forEach((m,i)=>log.appendChild(bubble(m,i)));log.scrollTop=log.scrollHeight;
}
function goTo(src){
 if(innerWidth<640)close();
 const find=()=>{
  let el=null;
  if(src.id)el=document.getElementById(src.id);
  if(!el&&src.kind==="box")el=$$("#doc .box").find(b=>{const t=[b.querySelector(".bh b")?.textContent.trim(),b.querySelector(".bh span")?.textContent.trim()].filter(Boolean).join(" · ");return t===src.label});
  if(el){el.scrollIntoView({behavior:CALM.matches?"auto":"smooth",block:"center"});el.classList.remove("ia-flash");void el.offsetWidth;el.classList.add("ia-flash")}
 };
 const id=(location.hash.slice(1).split("@")[0]);
 if(id===src.page)find();else{location.hash="#"+src.page;setTimeout(find,450)}
}

let lastFocus=null;
function open(){
 if(!panel.hidden)return;
 lastFocus=document.activeElement;
 panel.hidden=false;fab.setAttribute("aria-expanded","true");document.body.classList.add("ia-open");
 render();
 if(!CALM.matches)panel.animate([{opacity:0,transform:"translateY(10px) scale(.97)"},{opacity:1,transform:"none"}],{duration:220,easing:"cubic-bezier(.23,1,.32,1)"});
 setTimeout(()=>inp.focus({preventScroll:true}),30);
}
function close(){
 if(panel.hidden)return;
 const done=()=>{panel.hidden=true;fab.setAttribute("aria-expanded","false");document.body.classList.remove("ia-open")};
 if(CALM.matches)done();else panel.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(8px) scale(.98)"}],{duration:140,easing:"ease-in"}).onfinish=done;
 if(lastFocus&&document.contains(lastFocus))lastFocus.focus({preventScroll:true});else fab.focus({preventScroll:true});
}
fab.addEventListener("click",()=>panel.hidden?open():close());
panel.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(a==="close")close();if(a==="new"){ctrl?.abort();MSG=[];save();render();inp.focus()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){e.stopPropagation();close()}},true);
const grow=()=>{inp.style.height="auto";inp.style.height=Math.min(140,inp.scrollHeight)+"px"};
inp.addEventListener("input",grow);
inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
form.addEventListener("submit",e=>{e.preventDefault();if(busy){ctrl?.abort();return}const q=inp.value.trim();if(!q)return;inp.value="";grow();ask({q})});
const setBusy=b=>{busy=b;sendB.innerHTML=SVG(b?IC.stop:IC.send);sendB.setAttribute("aria-label",b?"Arrêter la réponse":"Envoyer");sendB.classList.toggle("stop",b)};

/* ------------------------------------------------------------ envoi */
async function ask({q,show,tag,mode="chat",focus=null,exclude=null}){
 if(busy)ctrl?.abort();
 open();
 const page=(location.hash.slice(1).split("@")[0])||null;
 const prevUser=MSG.filter(m=>m.role==="user").slice(-1)[0];
 let found=search(q+(focus?" "+focus.label+" "+focus.text.slice(0,400):"")+(mode==="chat"&&prevUser&&q.length<60?" "+prevUser.content:""),{k:focus?4:5,page,exclude});
 const src=[];
 if(focus)src.push({page,label:focus.label,where:focus.where||"",kind:focus.kind||"box",id:focus.id,text:focus.text});
 for(const f of found)if(!src.some(s=>s.label===f.label&&s.page===f.page))src.push(f);
 const ctx=src.slice(0,5).map(s=>({label:`${s.label}${s.where?" — "+s.where:""}`,text:(s.text||"").slice(0,s===src[0]?2600:1700)}));
 const u={role:"user",content:q,show,tag,mode,focus,exclude};MSG.push(u);
 const a={role:"assistant",content:"",src:src.slice(0,5).map(({page,label,where,kind,id,box})=>({page,label,where,kind,id,box})),live:true};MSG.push(a);
 render();
 const node=log.lastElementChild;node.classList.add("live");
 const b=node.querySelector(".ia-b");b.innerHTML=`<span class="ia-dots" aria-label="Réponse en cours"><i></i><i></i><i></i></span>`;
 setBusy(true);ctrl=new AbortController();
 const history=MSG.slice(0,-1).filter(m=>!m.err).slice(-7).map(m=>({role:m.role,content:m.content}));
 let lastPaint=0,raf=0;
 const stick=()=>log.scrollHeight-log.scrollTop-log.clientHeight<80;
 const repaint=(final)=>{const st=stick();paint(node,a);if(final||performance.now()-lastPaint>350){mathIn(b);lastPaint=performance.now()}if(st)log.scrollTop=log.scrollHeight};
 try{
  const r=await fetch(EP+"/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode,messages:history,context:ctx}),signal:ctrl.signal});
  if(!r.ok){let m="";try{m=(await r.json()).error}catch(e){}throw new Error(m||`Erreur ${r.status}`)}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf="";
  for(;;){
   const{done,value}=await rd.read();if(done)break;
   buf+=dec.decode(value,{stream:true});
   let i;while((i=buf.indexOf("\n"))>=0){
    const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
    if(!line.startsWith("data:"))continue;const data=line.slice(5).trim();if(data==="[DONE]")continue;
    try{const j=JSON.parse(data);const t=j.response??j.choices?.[0]?.delta?.content??"";if(t){a.content+=t;if(!raf)raf=requestAnimationFrame(()=>{raf=0;repaint(false)})}}catch(e){}
   }
  }
  if(!a.content.trim())throw new Error("Réponse vide. Réessaie.");
 }catch(e){
  if(e.name==="AbortError"){if(!a.content.trim()){MSG.splice(-2,2);save();render();setBusy(false);return}a.content+=" …";}
  else{a.err=true;a.content=/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"Impossible de joindre l'assistant. Vérifie ta connexion.":e.message}
 }
 cancelAnimationFrame(raf);a.live=false;node.classList.remove("live");if(a.err)node.classList.add("err");
 paint(node,a);if(stick())log.scrollTop=log.scrollHeight;
 save();setBusy(false);
 if(window.STO?.touchDay)window.STO.touchDay();
}

/* ------------------------------------------------------------ boutons dans les pages */
const EXPL=/^(défi|théor|propos|lemme|corol|méthode|exemple|l'essentiel|à retenir)/i;
function decorate(doc,p){
 if(!doc)return;
 $$(".box",doc).forEach(box=>{
  const bh=box.querySelector(".bh"),b=bh?.querySelector("b");if(!b||bh.querySelector(".ia-x"))return;
  if(!(box.matches(".defi,.thm,.meth,.exemple,.essentiel")||EXPL.test(b.textContent.trim())))return;
  if(box.closest("article.exo"))return;
  const btn=document.createElement("button");btn.type="button";btn.className="ia-x";btn.innerHTML=`${SVG(IC.spark)}Expliquer`;
  const label=[b.textContent.trim(),bh.querySelector("span")?.textContent.trim()].filter(Boolean).join(" · ");
  btn.setAttribute("aria-label",`Demander à l'IA d'expliquer : ${label}`);
  btn.addEventListener("click",()=>{
   const text=texOf(box);
   ask({q:`Explique-moi « ${label} » : ce que ça dit, l'intuition, un exemple.\n\n${text}`,show:`Explique-moi ${label}`,tag:"Expliquer",mode:"explain",focus:{label,text,where:p.titre||"",kind:"box"}});
  });
  bh.appendChild(btn);
 });
 $$("article.exo",doc).forEach(art=>{
  const head=art.querySelector("header");if(!head||head.querySelector(".ia-x"))return;
  const en=art.querySelector(".enonce");if(!en)return;
  const label=[head.querySelector(".exl")?.textContent,head.querySelector("h3")?.textContent].filter(Boolean).join(" · ")||"cet exercice";
  const btn=document.createElement("button");btn.type="button";btn.className="ia-x";btn.innerHTML=`${SVG(IC.bulb)}Indice IA`;
  btn.setAttribute("aria-label",`Demander un indice à l'IA, sans la solution : ${label}`);
  btn.addEventListener("click",()=>{
   const text=texOf(en);
   ask({q:`Je bloque sur l'exercice « ${label} ». Donne-moi un indice, pas la solution.\n\nÉnoncé : ${text}`,show:`Un indice pour ${label}, sans la solution`,tag:"Indice",mode:"hint",focus:{label:`${label} (énoncé)`,text:`Énoncé : ${text}`,where:p.titre||"",kind:"exo",id:art.id},exclude:art.id});
  });
  const stat=head.querySelector(".stat");stat?head.insertBefore(btn,stat):head.appendChild(btn);
 });
}

/* pas d'assistant pendant l'examen blanc */
const route=()=>{const id=location.hash.slice(1).split("@")[0];const off=id==="examen-blanc";fab.hidden=off;if(off)close()};
addEventListener("hashchange",route);
const mount=()=>{document.body.append(fab,panel);route()};
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",mount):mount();

window.IA={decorate,ask,open,close,search,enabled:true};
})();

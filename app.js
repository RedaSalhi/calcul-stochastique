/* Calcul stochastique · préparation à l'examen
   Site statique : contenu.json (cours, fiches, méthodes, exercices, annales, généré par construire_site.py),
   flashcards.json, quiz.json, credits.json. Progression enregistrée dans localStorage (préfixe « sto- »). */
(() => {
"use strict";

/* =========================================================== données fixes */
const CH=[null,
 {t:"Information et espérance conditionnelle",c:"Information",d:"La meilleure prévision sachant ce qu'on sait : tribus, mesurabilité, $\\E[X\\mid\\G]$.",img:"ch1",leg:"Le parquet du Chicago Board of Trade : là où l'information devient un prix."},
 {t:"Martingales en temps discret",c:"Martingales",d:"Le jeu équitable, les temps d'arrêt et le théorème d'arrêt.",img:"ch2",leg:"Le casino de Monte-Carlo : la « martingale » vient des stratégies de joueurs."},
 {t:"Le mouvement brownien",c:"Brownien",d:"Le hasard continu : accroissements gaussiens indépendants, martingales browniennes.",img:"ch3",leg:"Grains de pollen au microscope : en 1827, Robert Brown les voit danser dans l'eau."},
 {t:"L'intégrale stochastique",c:"Intégrale",d:"Les gains d'une stratégie : $\\int H\\,dW$, isométrie d'Itô.",img:"ch4",leg:"Écrans de cotation : les gains d'une stratégie s'accumulent au fil des cours."},
 {t:"Le calcul d'Itô",c:"Itô",d:"Dériver une fonction du brownien : $(dW)^2=dt$, EDS, Black–Scholes.",img:"ch5",leg:"Planches de Galton : des billes qui rebondissent au hasard dessinent une gaussienne."},
 {t:"Girsanov et évaluation",c:"Girsanov",d:"Changer de probabilité pour rendre les prix équitables : le monde risque-neutre.",img:"ch6",leg:"Le palais Brongniart, ancienne Bourse de Paris, où Bachelier observait les cours."}];
const HIST={1:{img:"bayes",n:"Thomas Bayes et Andreï Kolmogorov",p:"Bayes (essai publié en 1763) apprend à renverser un conditionnement. Kolmogorov (1933) donne les axiomes des probabilités et la définition moderne de l'espérance conditionnelle."},
 2:{img:"doob",n:"Joseph Doob",p:"Le mot « martingale » entre en mathématiques avec Jean Ville en 1939. Paul Lévy les étudie, et Doob en fait la théorie générale dans Stochastic Processes (1953) : décomposition, théorèmes d'arrêt et de convergence."},
 3:{img:"brown",n:"De Brown à Wiener",p:"Robert Brown (ci-contre) observe le pollen en 1827, Einstein explique le phénomène en 1905, Jean Perrin le mesure en 1908, et Norbert Wiener construit l'objet mathématique en 1923."},
 4:{img:"ito",n:"Kiyosi Itô",p:"En 1944, Itô définit l'intégrale par rapport au brownien en n'autorisant que des stratégies qui ne voient pas le futur : c'est exactement la condition « $H$ adapté »."},
 5:{img:"ito",n:"Le lemme d'Itô",p:"En 1951, Itô publie la formule de changement de variable qui porte son nom. Le terme $\\tfrac12f''\\,dt$ qu'elle ajoute au calcul ordinaire est la trace de $(dW)^2=dt$."},
 6:{img:"scholes",n:"Bachelier, Black, Scholes et Merton",p:"Louis Bachelier modélise la Bourse de Paris par un brownien dès sa thèse de 1900. En 1973, Black, Scholes et Merton publient la formule d'évaluation des options ; Scholes et Merton reçoivent le prix Nobel d'économie en 1997."}};
const FACES=[["brown","Robert Brown","1827","Botaniste écossais. Au microscope, il voit des grains issus du pollen s'agiter sans fin dans l'eau."],
 ["bachelier","Louis Bachelier","1900","Sa thèse « Théorie de la spéculation » modélise les cours de la Bourse de Paris par un mouvement brownien, cinq ans avant Einstein."],
 ["einstein","Albert Einstein","1905","Explique le mouvement brownien par les chocs des molécules d'eau : le déplacement quadratique moyen croît comme le temps."],
 ["perrin","Jean Perrin","1908","Mesure ces trajectoires au microscope et confirme Einstein ; prix Nobel de physique en 1926."],
 ["wiener","Norbert Wiener","1923","Construit rigoureusement le mouvement brownien : on l'appelle aussi processus de Wiener, d'où la lettre $W$."],
 ["kolmogorov","Andreï Kolmogorov","1933","Pose les axiomes modernes des probabilités, tribus et espérance conditionnelle comprises."],
 ["levy","Paul Lévy","1930–48","Étudie finement le brownien et les martingales ; sa caractérisation du brownien est un outil du chapitre 6."],
 ["doob","Joseph Doob","1953","Fait des martingales une théorie complète : décomposition de Doob, théorèmes d'arrêt."],
 ["ito","Kiyosi Itô","1944–51","Invente l'intégrale stochastique et la formule de changement de variable : le calcul d'Itô."],
 ["scholes","Myron Scholes","1973","Co-auteur, avec Fischer Black et Robert Merton, de la formule d'évaluation des options ; Nobel 1997."]];
const FIL=[["Information","la meilleure prévision, $\\E[X\\mid\\G]$"],["Martingales","le jeu équitable"],["Brownien","le hasard continu"],["Intégrale","les gains d'une stratégie, $\\int H\\,dW$"],["Itô","dériver une fonction du brownien"],["Girsanov","le monde risque-neutre et le prix"]];
const PLAN=[
 {d:"Veille",t:"Les prérequis",m:[["prerequis","Relire la fiche des prérequis"]],a:[["flashcards-0","Flashcards : prérequis"],["quiz-0","Quiz : prérequis"]],s:[["plan","Préparer son espace de travail"]]},
 ...[1,2,3,4,5,6].map(k=>({d:"J"+k,t:CH[k].t,m:[["cours-"+k,"Cours du chapitre "+k]],a:[["methodes-"+k,"Méthodes"],["exos-"+k,"Exercices corrigés"]],s:[["fiche-"+k,"Fiche, réécrite de mémoire"],["flashcards-"+k,"Flashcards du chapitre "+k],["quiz-"+k,"Quiz du chapitre "+k]]})),
 {d:"J7",t:"Examen blanc et révision ciblée",exam:1,m:[["examen-2026","Examen 2026 en 3 h, corrigé caché"]],a:[["examen-2026","Corriger avec le corrigé détaillé"],["anciens","Anciens examens"]],s:[["formulaire","Formulaire"],["flashcards","Toutes les flashcards à revoir"],["quiz","Quiz sur tout le cours : mes erreurs"]]}];
const TYPES={cours:"Cours",fiche:"Fiche",methodes:"Méthodes",exos:"Exercices"};
const MAC={"\\E":"\\mathbb E","\\P":"\\mathbb P","\\F":"\\mathcal F","\\G":"\\mathcal G","\\Hc":"\\mathcal H","\\N":"\\mathcal N","\\Pt":"\\widetilde{\\mathbb P}","\\Et":"\\widetilde{\\mathbb E}","\\Wt":"\\widetilde W","\\ind":"\\mathbf 1","\\indep":"\\perp\\!\\!\\!\\perp","\\eqdef":"\\mathrel{:=}","\\Var":"\\operatorname{Var}","\\Cov":"\\operatorname{Cov}","\\cond":"\\,\\middle|\\,"};
/* les sujets d'annales : la durée de l'examen 2026 est celle du plan en 7 jours ; pour les anciens sujets, l'étudiant la choisit */
const PAPERS={
 "examen-2026":{t:"Examen 2026",d:"Sujet réel du cours : six questions de cours puis trois exercices.",min:180,fixed:true},
 "anciens":{t:"Anciens examens",d:"Questions réelles d'anciens sujets : quatre questions courtes et deux exercices longs (la variante « pour s'entraîner » est exclue).",min:120,fixed:false},
 "qcm":{t:"QCM chronométré",d:"20 questions tirées du quiz, en priorité celles jamais faites ou ratées. Entraînement : ce n'est pas un sujet d'examen.",min:25,fixed:false}};

/* =========================================================== utilitaires */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("sto-"+k);return v!=null?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("sto-"+k,JSON.stringify(v))}catch(e){toast("Impossible d'enregistrer : le stockage du navigateur est plein ou désactivé.")}}};
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const dayOf=iso=>{const[y,m,d]=iso.split("-").map(Number);return Math.floor(Date.UTC(y,m-1,d)/864e5)};
const fmtDay=n=>new Date(n*864e5).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
const pct=(a,b)=>b?Math.round(100*a/b):0;
const plural=(n,s,p)=>n+" "+(n>1?(p||s+"s"):s);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mmss=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+":"+String(m).padStart(2,"0"):String(m).padStart(2,"0"))+":"+String(x).padStart(2,"0")};
const minTxt=m=>m>=60?Math.floor(m/60)+" h"+(m%60?" "+String(m%60).padStart(2,"0"):""):m+" min";
const strip=h=>{const d=document.createElement("div");d.innerHTML=h;return d.textContent.replace(/\s+/g," ").trim()};
const math=el=>{if(el&&window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"$",right:"$",display:false}],macros:MAC,throwOnError:false,ignoredClasses:["corr","lazy"]})};
const mathAll=el=>{if(el&&window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"$",right:"$",display:false}],macros:MAC,throwOnError:false})};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let toastT=0;
const CALM=matchMedia("(prefers-reduced-motion: reduce)");
/* chiffres qui se comptent à l'arrivée d'une vue (rare : une fois par vue) */
function countUp(root){if(CALM.matches)return;$$("[data-count]",root).forEach(el=>{const n=+el.dataset.count;if(!(n>0))return;const t0=performance.now(),d=Math.min(900,380+n*6);el.textContent="0";const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(n*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
/* rejoue une animation CSS sur un élément */
function replay(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function toast(msg){const t=$("#toast");t.textContent=msg;t.removeAttribute("data-hide");clearTimeout(toastT);toastT=setTimeout(()=>t.setAttribute("data-hide",""),2600)}
const I={
 dash:'<path d="M3 3h6v8H3zM11 3h6v5h-6zM11 10h6v7h-6zM3 13h6v4H3z"/>',
 plan:'<path d="M4 4h12v13H4zM4 8h12M8 2v4M12 2v4"/>',
 ex:'<path d="M5 3h10v14H5zM8 7h4M8 10h4M8 13h2"/>',
 exam:'<circle cx="10" cy="11" r="6"/><path d="M10 8v3l2 1.5M8 2h4"/>',
 cards:'<path d="M3 6h11v11H3z"/><path d="M6 3h11v11"/>',
 quiz:'<path d="M4 10.5 8 14l8-9"/>',
 labo:'<path d="M2 15c2-6 3.5-1 5-6s3 3 4.5-2 3 4 6.5-3"/><path d="M2 18h16"/>',
 book:'<path d="M4 3h9a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3z"/><path d="M4 14a3 3 0 0 1 3-3h9"/>',
 arrow:'<path d="M4 10h12M11 5l5 5-5 5"/>',
 back:'<path d="M16 10H4M9 5l-5 5 5 5"/>',
 flag:'<path d="M5 18V3M5 3h10l-2 4 2 4H5"/>',
 info:'<circle cx="10" cy="10" r="7.5"/><path d="M10 9v5M10 6.2v.1"/>',
 sun:'<circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4"/>',
 chev:'<path d="M7 4l6 6-6 6"/>',
 refresh:'<path d="M16 10a6 6 0 1 1-2-4.5M16 3v4h-4"/>',
 play:'<path d="M7 4.5v11l9-5.5z"/>'};
const ico=(n,cls="")=>`<svg class="${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* =========================================================== état persistant */
let PAGES=[],BY={},CARDS=[],CRED=[],QUIZ=[],EXI=[],EXBY={},TOC={},IDX=[];
const READ=new Set(store.get("read",[]));
const TASKS=new Set(store.get("tasks",[]));
let QRES=store.get("quiz",{});
let QLOG=store.get("qlog",[]);
let EX=store.get("ex",null);
if(!EX){EX={};for(const id of store.get("exdone",[]))EX[id]={s:"ok",t:Date.now(),n:1};store.set("ex",EX)}
let SRS=store.get("srs",null);
if(!SRS){SRS={};const t=today();for(const id of store.get("known",[]))SRS[id]={reps:1,ivl:1,ef:2.5,due:t,lapses:0,last:t};store.set("srs",SRS)}
let EXAM=store.get("exam",{cur:null,hist:[]});
const saveEx=()=>store.set("ex",EX),saveSrs=()=>store.set("srs",SRS),saveExam=()=>store.set("exam",EXAM),saveRead=()=>store.set("read",[...READ]);
/* jours d'activité : pour la série « jours d'affilée » */
let DAYS=new Set(store.get("days",[]));
const touchDay=()=>{const t=today();if(DAYS.has(t))return;DAYS.add(t);store.set("days",[...DAYS].sort((a,b)=>a-b).slice(-120))};
const streak=()=>{let t=today(),n=0;if(!DAYS.has(t))t--;while(DAYS.has(t)){n++;t--}return n};
window.STO={math:el=>math(el),store,touchDay,pages:()=>PAGES};
const logQuiz=(id,ok)=>{touchDay();QRES[id]=ok?1:0;store.set("quiz",QRES);QLOG.push([Date.now(),ok?1:0]);if(QLOG.length>2000)QLOG=QLOG.slice(-2000);store.set("qlog",QLOG)};

/* =========================================================== index des exercices */
function chaptersOf(src){const m=strip(src).match(/chap\.?\s*([\d,\set]+)/);return m?[...new Set(m[1].match(/\d/g).map(Number))].filter(k=>k>=1&&k<=6):[]}
function buildIndex(){
 const d=document.createElement("div");
 IDX=[];EXI=[];
 for(const p of PAGES){
  d.innerHTML=p.html;TOC[p.id]=tocOf(d,p);
  IDX.push({id:p.id,t:title(p.id),x:(p.titre+" "+d.textContent).replace(/\s+/g," ")});
  if(p.type!=="exos"&&p.type!=="annales")continue;
  for(const a of d.querySelectorAll("article.exo")){
   const src=a.querySelector(".src")?.innerHTML||"",corr=a.querySelector(".corr");
   const kind=p.type==="exos"?"cours":p.id==="externes"?"externe":"annale";
   const ch=kind==="cours"?[p.chap]:chaptersOf(src);
   const stars=(strip(src).match(/★/g)||[]).length||(src.match(/\\star/g)||[]).length;
   const steps=corr?[...corr.children].reduce((s,el)=>s+(el.matches("ol,ul")&&el.children.length>1?el.children.length:1),0):0;
   const idee=corr?.querySelector(":scope>p.idee");
   const notion=corr?.querySelector(".box.lecours .bb>p");
   const e={id:a.id,page:p.id,kind,ch,stars,steps,label:strip(a.querySelector(".exl")?.innerHTML||""),title:a.querySelector("h3")?.innerHTML||"",src,
    variante:/Variante/.test(a.querySelector(".exl")?.textContent||""),
    enonce:a.querySelector(".enonce")?.innerHTML||"",corr:corr?.innerHTML||"",
    hints:[idee&&{t:"Indice 1 · l'idée",h:idee.innerHTML.replace(/^\s*<b>Idée\.<\/b>\s*/,"")},notion&&{t:(idee?"Indice 2":"Indice 1")+" · la notion du cours",h:notion.innerHTML.replace(/^\s*<b class="lab">Notion\.<\/b>\s*/,"")}].filter(Boolean)};
   e.len=steps<=3?1:steps<=6?2:3;
   EXI.push(e);EXBY[e.id]=e;
  }
 }
}
function anchorsOf(root,p){
 if(p.type==="cours")return[...root.querySelectorAll("h3")];
 if(p.type==="formulaire")return[...root.querySelectorAll("h4")];
 if(p.type==="exos"||p.type==="annales")return[...root.querySelectorAll("h2.part, article.exo")];
 return[...root.querySelectorAll(".box")].filter(b=>!b.parentElement.closest(".box"));
}
const tagAnchors=(root,p)=>anchorsOf(root,p).map((el,i)=>{if(!el.id)el.id=p.id+"--"+(i+1);return el});
function tocOf(root,p){
 const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim();
 return tagAnchors(root,p).map(el=>{
  if(el.matches("h2.part"))return{id:el.id,grp:1,t:txt(el)};
  if(el.matches("article.exo"))return{id:el.id,x:txt(el.querySelector(".exl")).replace(/^Exercice\s*/,"").replace(/^Question\s*/,"Q").replace(/^Variante.*/,"Var."),t:txt(el.querySelector("h3"))};
  if(el.matches(".box"))return{id:el.id,x:txt(el.querySelector(".bh b")),t:txt(el.querySelector(".bh span"))||txt(el.querySelector(".bh b"))};
  return{id:el.id,t:txt(el)};
 });
}

/* =========================================================== mesures de progression */
const exOf=k=>EXI.filter(e=>e.kind==="cours"&&e.ch[0]===k);
const exStat=id=>EX[id]?.s||null;
const quizOf=k=>QUIZ.filter(q=>k==null||q.ch===k);
const cardsOf=k=>CARDS.filter(c=>k==null||c.ch===k);
const seenCard=c=>!!SRS[c.id];
function chapterMeasure(k){
 const r=["cours","fiche","methodes","exos"].filter(t=>READ.has(t+"-"+k)).length;
 const ex=exOf(k),eo=ex.filter(e=>exStat(e.id)==="ok").length,em=ex.filter(e=>exStat(e.id)==="mid").length,et=ex.filter(e=>exStat(e.id)).length;
 const qz=quizOf(k),qo=qz.filter(q=>QRES[q.id]===1).length;
 const cs=cardsOf(k),cv=cs.filter(seenCard).length;
 const m=Math.round(100*((r/4)+(ex.length?(eo+em/2)/ex.length:0)+(qz.length?qo/qz.length:0)+(cs.length?cv/cs.length:0))/4);
 return{r,ex:ex.length,eo,em,et,qz:qz.length,qo,cs:cs.length,cv,m};
}
const READABLE=()=>PAGES.filter(p=>["cours","fiche","methodes","exos","prerequis","formulaire"].includes(p.type)).map(p=>p.id);
function globalMeasure(){
 const rd=READABLE(),r=rd.filter(i=>READ.has(i)).length;
 const eo=EXI.filter(e=>exStat(e.id)==="ok").length,et=EXI.filter(e=>exStat(e.id)).length;
 const qa=QUIZ.filter(q=>q.id in QRES).length,qo=QUIZ.filter(q=>QRES[q.id]===1).length;
 const cv=CARDS.filter(seenCard).length,due=dueCards().length;
 return{rd:rd.length,r,eo,et,ex:EXI.length,qa,qo,qz:QUIZ.length,cv,cs:CARDS.length,due};
}
function dueCards(k){const t=today();return CARDS.filter(c=>(k==null||c.ch===k)&&SRS[c.id]&&SRS[c.id].due<=t)}
function weakTopics(){
 const out=[];
 const grp={};for(const q of QUIZ){const key=q.ch+"|"+(q.s||"");(grp[key]??={ch:q.ch,s:q.s||CH[q.ch]?.c||"Prérequis",n:0,a:0,o:0}).n++;if(q.id in QRES){grp[key].a++;if(QRES[q.id]===1)grp[key].o++}}
 for(const g of Object.values(grp))if(g.a>=2&&g.o/g.a<.7)out.push({score:g.o/g.a,t:g.s,small:`Quiz · ${g.o}/${g.a} bonnes réponses`,href:"#quiz-"+g.ch,val:pct(g.o,g.a)+" %"});
 for(const e of EXI)if(exStat(e.id)==="ko")out.push({score:.2,t:e.label+" · "+strip(e.title),small:"Exercice marqué « à revoir »",href:"#"+e.page+"@"+e.id,val:"à revoir"});
 const last=EXAM.hist[EXAM.hist.length-1];
 if(last)for(const[k,[g,m]]of Object.entries(last.topics||{}))if(m&&g/m<.5)out.push({score:g/m,t:k==="0"?"Prérequis":"Chapitre "+k+" · "+CH[k].c,small:`Dernier examen blanc : ${pct(g,m)} % des points`,href:k==="0"?"#prerequis":"#fiche-"+k,val:pct(g,m)+" %"});
 const hard={};for(const c of CARDS){const s=SRS[c.id];if(s&&(s.lapses>=2||s.ef<1.9))hard[c.ch]=(hard[c.ch]||0)+1}
 for(const[k,n]of Object.entries(hard))if(n>=2)out.push({score:.5,t:(k==="0"?"Prérequis":"Chapitre "+k+" · "+CH[k].c),small:`${n} flashcards difficiles`,href:"#flashcards-"+k,val:n+" cartes"});
 return out.sort((a,b)=>a.score-b.score);
}
/* temps estimé d'une activité, en minutes (estimation affichée comme telle) */
function estimate(id){
 if(/^cours-/.test(id)||id==="prerequis")return 60;
 if(/^fiche-/.test(id)||id==="formulaire")return 20;
 if(/^methodes-/.test(id))return 30;
 const m=id.match(/^exos-(\d)$/);if(m){const left=exOf(+m[1]).filter(e=>exStat(e.id)!=="ok").length;return Math.max(15,left*12)}
 if(/^flashcards/.test(id)){const k=id.split("-")[1];return Math.max(5,Math.round((k==null?dueCards().length:cardsOf(+k).filter(c=>!seenCard(c)).length+dueCards(+k).length)*.4))}
 if(/^quiz/.test(id)){const k=id.split("-")[1];return Math.max(5,Math.round(quizOf(k==null?null:+k).filter(q=>QRES[q.id]!==1).length*.6))}
 if(id==="examen-2026")return 180;
 if(id==="anciens")return 120;
 return 15;
}
/* tâches du plan : cochées à la main, ou détectées automatiquement */
function autoDone(target){
 if(BY[target]&&["cours","fiche","methodes","prerequis","formulaire"].includes(BY[target].type))return READ.has(target);
 let m=target.match(/^exos-(\d)$/);if(m){const ex=exOf(+m[1]);return ex.length>0&&ex.every(e=>exStat(e.id))}
 m=target.match(/^flashcards(?:-(\d))?$/);if(m){if(m[1]==null)return CARDS.length>0&&dueCards().length===0&&CARDS.every(seenCard);const cs=cardsOf(+m[1]);return cs.length>0&&cs.every(seenCard)}
 m=target.match(/^quiz(?:-(\d))?$/);if(m){if(m[1]==null)return QUIZ.every(q=>q.id in QRES)&&!QUIZ.some(q=>QRES[q.id]===0);const qs=quizOf(+m[1]);return qs.length>0&&qs.every(q=>q.id in QRES)}
 if(target==="examen-2026"||target==="anciens")return EXAM.hist.some(h=>h.paper===target);
 return false;
}
const taskKey=(day,x)=>day.d+":"+x[0].replace(/^flashcards-\d$/,"flashcards")+":"+x[1];
const taskDone=(day,x)=>TASKS.has(taskKey(day,x))||autoDone(x[0]);
const dayTasks=d=>[...d.m,...d.a,...d.s];
function planDays(){
 const ed=store.get("examDate",null),t=today();
 return PLAN.map((d,i)=>{const date=ed?dayOf(ed)-8+i:null;const ts=dayTasks(d),done=ts.filter(x=>taskDone(d,x)).length;return{...d,i,date,n:ts.length,done}});
}
function currentDay(days){
 const t=today();
 if(days[0].date!=null){const i=days.findIndex(d=>d.date===t);if(i>=0)return i;if(t<days[0].date)return 0;if(t>days[days.length-1].date)return days.length-1}
 const i=days.findIndex(d=>d.done<d.n);return i<0?days.length-1:i;
}
function nextStep(){
 if(EXAM.cur){const s=EXAM.cur,left=Math.max(0,Math.round((s.start+s.dur*60000-Date.now())/60000));return{ico:"exam",why:"Examen blanc en cours",t:"Reprendre : "+PAPERS[s.paper].t,s:left?"Il reste "+minTxt(left)+" au chronomètre":"Temps écoulé : corrige ta copie",min:left,href:"#examen-blanc"}}
 const due=dueCards().length;
 if(due>=15)return{ico:"cards",why:"Répétition espacée",t:`Revoir ${due} flashcards dues`,s:"Les cartes difficiles passent en premier",min:Math.round(due*.4),href:"#flashcards"};
 const ko=EXI.filter(e=>exStat(e.id)==="ko").sort((a,b)=>(EX[b.id].t||0)-(EX[a.id].t||0))[0];
 if(ko)return{ico:"ex",why:"Refaire une erreur",t:ko.label+" · "+strip(ko.title),s:"Marqué « à revoir » : refais-le sans le corrigé",min:20,href:"#"+ko.page+"@"+ko.id};
 const days=planDays(),ci=currentDay(days);
 for(let i=0;i<days.length;i++){const d=days[(ci+i)%days.length];const x=dayTasks(d).find(x=>!taskDone(d,x)&&x[0]!=="plan");if(x)return{ico:/^exos|examen|anciens/.test(x[0])?"ex":/^flash/.test(x[0])?"cards":/^quiz/.test(x[0])?"quiz":"book",why:"Plan · "+d.d+" · "+d.t,t:x[1],s:title(x[0]),min:estimate(x[0]),href:"#"+x[0]}}
 if(due)return{ico:"cards",why:"Répétition espacée",t:`Revoir ${due} flashcards dues`,s:"",min:Math.max(5,Math.round(due*.4)),href:"#flashcards"};
 return{ico:"exam",why:"Tout le plan est fait",t:"Repasser un examen blanc",s:"Le meilleur test : le sujet complet, chronométré",min:180,href:"#examen-blanc"};
}

/* =========================================================== titres et navigation */
const title=id=>{
 const p=BY[id];
 const fixed={accueil:"Tableau de bord",plan:"Plan en 7 jours",cours:"Le cours",exercices:"Exercices","examen-blanc":"Examen blanc",labo:"Laboratoire",credits:"Crédits photos"};
 if(fixed[id])return fixed[id];
 if(/^bilan-\d+$/.test(id))return"Bilan d'examen blanc";
 const tm=id.match(/^(flashcards|quiz)(?:-(\d))?$/);if(tm)return(tm[1]==="quiz"?"Quiz":"Flashcards")+(tm[2]!=null?" · "+(tm[2]==="0"?"Prérequis":"Chapitre "+tm[2]):"");
 if(!p)return id;
 if(p.chap&&TYPES[p.type])return TYPES[p.type]+" · "+p.chap+". "+CH[p.chap].c;
 return p.titre;
};
const ORDER=()=>{const o=["prerequis"];for(let k=1;k<=6;k++)o.push("cours-"+k,"fiche-"+k,"methodes-"+k,"exos-"+k);o.push("formulaire","anciens","examen-2026","externes");return o};
const cur=()=>decodeURIComponent((location.hash||"#accueil").slice(1)).split("@")[0]||"accueil";
const ancOn=()=>decodeURIComponent(location.hash.split("@")[1]||"");
const OPEN=new Set(store.get("navopen",[]));
function drawNav(id){
 const g=globalMeasure(),due=g.due;
 const chOf=id.match(/^(cours|fiche|methodes|exos)-(\d)$/);
 const L=(href,txt,k,c,on,hot)=>`<a class="nl${on?" on":""}" href="#${href}"${on?' aria-current="page"':""}><span class="k">${k}</span><span>${txt}</span>${c!=null?`<span class="c${hot?" hot":""}">${c}</span>`:""}</a>`;
 let h=`<h6>Réviser</h6>`+L("accueil","Tableau de bord",ico("dash"),null,id==="accueil")+L("plan","Plan en 7 jours",ico("plan"),planDays().reduce((s,d)=>s+d.done,0)+"/"+planDays().reduce((s,d)=>s+d.n,0),id==="plan");
 h+=`<h6>S'entraîner</h6>`+L("exercices","Exercices",ico("ex"),g.eo+"/"+g.ex,id==="exercices")+L("examen-blanc","Examen blanc",ico("exam"),EXAM.cur?"en cours":null,id==="examen-blanc"||/^bilan-/.test(id),!!EXAM.cur)
  +L("flashcards","Flashcards",ico("cards"),due?due+" dues":null,id.startsWith("flashcards"),due>0)+L("quiz","Quiz",ico("quiz"),g.qo+"/"+g.qz,id.startsWith("quiz"))+L("labo","Laboratoire",ico("labo"),null,id==="labo");
 h+=`<h6>Le cours</h6>`+L("cours","Vue d'ensemble",ico("book"),null,id==="cours")+L("prerequis","Prérequis","0",READ.has("prerequis")?"lu":null,id==="prerequis");
 for(let k=1;k<=6;k++){
  const m=chapterMeasure(k),on=chOf&&+chOf[2]===k,open=on||OPEN.has(k);
  h+=`<div class="chrow">${L("cours-"+k,CH[k].c,k,m.m+" %",on)}<button class="tg" data-k="${k}" aria-expanded="${open}" aria-label="${open?"Replier":"Déplier"} le chapitre ${k}">${ico("chev")}</button></div>
  <div class="sub${open?" open":""}"><div><div class="in">${Object.entries(TYPES).map(([t,l])=>{const pid=t+"-"+k,isOn=id===pid;return`<a href="#${pid}" class="${isOn?"on":""}">${l}${t==="exos"?" · "+(BY[pid]?.nb||0):""}${READ.has(pid)?'<span class="d">lu</span>':""}</a>${isOn&&TOC[pid]?.length?`<div class="toc">${TOC[pid].map(e=>`<a href="#${pid}@${e.id}" data-a="${e.id}" class="${e.grp?"grp":""}">${e.x&&e.x!==e.t?`<span class="mono">${esc(e.x)}</span> `:""}${esc(e.t)}</a>`).join("")}</div>`:""}`}).join("")}</div></div></div>`;
 }
 h+=L("formulaire","Formulaire","Σ",READ.has("formulaire")?"lu":null,id==="formulaire");
 h+=`<h6>Annales</h6>`+L("examen-2026","Examen 2026","E",BY["examen-2026"]?.nb,id==="examen-2026")+L("anciens","Anciens examens","A",BY.anciens?.nb,id==="anciens")+L("externes","Exercices externes","L",BY.externes?.nb,id==="externes");
 $("#navlist").innerHTML=h;
 mathAll($("#navlist"));
 $("#sideprog").textContent=`${g.r}/${g.rd} pages lues · ${g.eo} exercices réussis`;
}
$("#navlist").addEventListener("click",e=>{
 const t=e.target.closest(".tg");
 if(t){e.preventDefault();const k=+t.dataset.k,sub=t.closest(".chrow").nextElementSibling,o=!sub.classList.contains("open");sub.classList.toggle("open",o);t.setAttribute("aria-expanded",o);o?OPEN.add(k):OPEN.delete(k);store.set("navopen",[...OPEN]);return}
 if(e.target.closest("a"))openNav(false);
});

/* tiroir (mobile) */
const body=document.body,burger=$("#burger");
function openNav(o){body.classList.toggle("open",o);burger.setAttribute("aria-expanded",o);burger.setAttribute("aria-label",o?"Fermer le menu":"Ouvrir le menu");if(o)setTimeout(()=>$("#q").focus({preventScroll:true}),320)}
burger.addEventListener("click",()=>openNav(!body.classList.contains("open")));
$("#scrim").addEventListener("click",()=>openNav(false));

/* thème */
const setThemeIcon=()=>{const dark=document.documentElement.dataset.theme==="dark";$("#theme-ico").setAttribute("d",dark?"M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4":"M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7z");$("#theme").setAttribute("aria-label",dark?"Passer en thème clair":"Passer en thème sombre");$$('meta[name="theme-color"]').forEach(m=>m.content=dark?"#101218":"#FAFBFE")};
$("#theme").addEventListener("click",()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;store.set("theme",t);setThemeIcon();window.dispatchEvent(new Event("themechange"))});
setThemeIcon();

/* compte à rebours de l'examen */
function drawCountdown(){
 const ed=store.get("examDate",null),el=$("#countdown");
 if(!ed){el.hidden=true;return}
 const n=dayOf(ed)-today();
 el.hidden=false;el.innerHTML=n>0?`<span>Examen</span><b>J−${n}</b>`:n===0?`<b>Examen aujourd'hui</b>`:`<span>Examen passé</span>`;
 el.setAttribute("aria-label",n>0?`Examen dans ${n} jours`:n===0?"Examen aujourd'hui":"Date d'examen passée");
}

/* =========================================================== recherche */
function search(q){
 if(q.trim().length<2){drawNav(cur());return}
 const n=q.trim().normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
 const res=[];for(const p of IDX){const x=p.x.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();let i=x.indexOf(n),c=0;const first=i;while(i>=0&&c<50){c++;i=x.indexOf(n,i+1)}if(c)res.push({p,c,first})}
 res.sort((a,b)=>b.c-a.c);
 const ql=q.trim().length;
 $("#navlist").innerHTML=`<div class="results"><h6>${res.length?plural(res.length,"page"):"Aucun résultat"}</h6>${res.slice(0,16).map(r=>{const s=Math.max(0,r.first-50),sn=r.p.x.slice(s,r.first+90);return`<a href="#${r.p.id}"><b>${esc(r.p.t)} · ${r.c}×</b>…${esc(sn.slice(0,r.first-s))}<mark>${esc(sn.slice(r.first-s,r.first-s+ql))}</mark>${esc(sn.slice(r.first-s+ql))}…</a>`}).join("")}${res.length?"":`<p class="empty" style="padding:0 10px">Essaie un autre mot : « martingale », « Itô », « tribu »…</p>`}</div>`;
}
for(const inp of [$("#q"),$("#q-top")]){
 inp.addEventListener("input",e=>search(e.target.value));
 inp.addEventListener("keydown",e=>{if(e.key==="Escape"){e.target.value="";search("");e.target.blur()}if(e.key==="Enter"){const a=$("#navlist .results a");if(a){location.hash=a.getAttribute("href");e.target.value="";openNav(false)}}});
}

/* =========================================================== routeur */
let SHOWN=null,SPY=[],CLEAN=[],KEYS=null;
const onCleanup=f=>CLEAN.push(f);
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&body.classList.contains("open")){openNav(false);return}
 if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();(matchMedia("(max-width:1079px)").matches?(openNav(true),$("#q")):$("#q-top")).focus();return}
 if(KEYS&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.metaKey&&!e.ctrlKey&&!e.altKey)KEYS(e);
});
function go(){
 const id=cur(),a=ancOn(),m=$("#main");
 if(a&&id===SHOWN&&BY[id]){toAnchor(a);return}
 CLEAN.forEach(f=>{try{f()}catch(e){}});CLEAN=[];KEYS=null;SPY=[];
 const p=BY[id],fresh=id!==SHOWN;
 if(id==="accueil")viewDash(m);
 else if(id==="plan")viewPlan(m);
 else if(id==="cours")viewCourseHub(m);
 else if(id==="exercices")viewExHub(m);
 else if(id==="examen-blanc")viewExam(m);
 else if(/^bilan-\d+$/.test(id))viewBilan(m,+id.split("-")[1]);
 else if(/^flashcards(-\d)?$/.test(id))viewCards(m,id.split("-")[1]);
 else if(/^quiz(-\d)?$/.test(id))viewQuiz(m,id.split("-")[1]);
 else if(id==="labo")viewLabo(m);
 else if(id==="credits")viewCredits(m);
 else if(p)viewPage(m,p);
 else{location.replace("#accueil");return}
 $("#crumb").textContent=id==="accueil"?"":title(id);
 document.title=(id==="accueil"?"":title(id)+" · ")+"Calcul stochastique";
 SHOWN=id;
 if(fresh){replay(m,"enter");countUp(m)}
 if(!["accueil","credits","plan"].includes(id)&&!/^bilan/.test(id))store.set("last",id);
 $("#q").value="";$("#q-top").value="";drawNav(id);drawCountdown();
 if(!(a&&toAnchor(a)))window.scrollTo(0,0);
 if(document.activeElement&&document.activeElement!==document.body&&!$("#main").contains(document.activeElement)&&!$("#side").contains(document.activeElement))$("#main").focus({preventScroll:true});
}
function toAnchor(a){
 const el=document.getElementById(a);if(!el)return false;
 if(el.matches("article.exo")){$$(".exo.focus").forEach(x=>x.classList.remove("focus"));el.classList.add("focus")}
 el.scrollIntoView({block:"start"});return true;
}
window.addEventListener("hashchange",go);
/* table « sur cette page » + surlignage de la section lue */
let spyRaf=0;
window.addEventListener("scroll",()=>{if(spyRaf||!SPY.length)return;spyRaf=requestAnimationFrame(()=>{spyRaf=0;
 let id=null;for(const el of SPY){if(el.getBoundingClientRect().top<160)id=el.id;else break}
 $$(".onpage a.on, #navlist .toc a.on").forEach(a=>{if(a.dataset.a!==id)a.classList.remove("on")});
 if(id)$$(`.onpage a[data-a="${CSS.escape(id)}"], #navlist .toc a[data-a="${CSS.escape(id)}"]`).forEach(a=>a.classList.add("on"))})},{passive:true});

/* =========================================================== composants */
const track=(v,cls="")=>`<div class="track ${cls}" role="img" aria-label="${clamp(v,0,100)} %"><i style="width:${clamp(v,0,100)}%"></i></div>`;
const mark=s=>`<span class="mk${s==="ok"?" full":s==="mid"?" half":s==="ko"?" ko":""}" aria-hidden="true"></span>`;
const statTxt={ok:"Réussi",mid:"En partie",ko:"À revoir"};
const pageHead=(h1,p,acts="")=>`<div class="page-h"><div><h1>${h1}</h1>${p?`<p>${p}</p>`:""}</div>${acts?`<div class="acts">${acts}</div>`:""}</div>`;
function traceSVG(points,w=560,h=180){
 /* points : [{x:label, y:0..100}] tracés comme sur une planche : segments droits entre des mesures */
 const L=34,R=14,T=14,B=26,iw=w-L-R,ih=h-T-B,n=points.length;
 const X=i=>L+(n<2?iw/2:iw*i/(n-1)),Y=v=>T+ih*(1-v/100);
 let s=`<svg class="trace" viewBox="0 0 ${w} ${h}" role="img" aria-label="Pourcentage de bonnes réponses au quiz, un point par jour d'activité">`;
 for(const v of[0,50,100])s+=`<line class="ax" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"${v===50?' stroke-dasharray="3 4"':""}/><text x="${L-8}" y="${Y(v)+3.5}" text-anchor="end">${v}</text>`;
 s+=`<polyline class="pl" points="${points.map((p,i)=>X(i)+","+Y(p.y)).join(" ")}"/>`;
 points.forEach((p,i)=>{s+=`<circle class="pt" cx="${X(i)}" cy="${Y(p.y)}" r="${i===n-1?4.5:3.5}"><title>${esc(p.x)} : ${p.y} %</title></circle>`;if(i===0||i===n-1)s+=`<text x="${X(i)}" y="${h-8}" text-anchor="${i===0&&n>1?"start":"end"}">${esc(p.x)}</text>`});
 return s+"</svg>";
}
function quizTrace(){
 const by={};for(const[t,ok]of QLOG){const d=Math.floor((t-new Date(t).getTimezoneOffset()*60000)/864e5);(by[d]??=[0,0])[0]+=ok;by[d][1]++}
 return Object.keys(by).map(Number).sort((a,b)=>a-b).slice(-14).map(d=>({x:fmtDay(d),y:pct(by[d][0],by[d][1])}));
}

/* =========================================================== tableau de bord */
function viewDash(m){
 const g=globalMeasure(),nx=nextStep(),days=planDays(),ci=currentDay(days),weak=weakTopics().slice(0,5),tr=quizTrace(),ed=store.get("examDate",null),last=store.get("last",null);
 const overall=Math.round((pct(g.r,g.rd)+pct(g.eo,g.ex)+pct(g.qo,g.qz)+pct(g.cv,g.cs))/4);
 const dleft=ed?dayOf(ed)-today():null;
 const dateH=new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
 m.innerHTML=`<div class="wrap">
 ${pageHead(`<span class="date-h">${dateH.charAt(0).toUpperCase()+dateH.slice(1)}</span>`,(streak()>=2?`<span class="streak">${streak()} jours d'affilée</span> `:"")+ed?(dleft>0?`Examen dans <b>${plural(dleft,"jour")}</b>. Progression estimée : <b>${overall} %</b>.`:dleft===0?"<b>L'examen, c'est aujourd'hui.</b> Relis le formulaire et les pièges des fiches.":"La date d'examen enregistrée est passée."):`Progression estimée : <b>${overall} %</b>.`,last&&BY[last]?`<a class="btn" href="#${last}">${ico("back")}Reprendre : ${esc(title(last))}</a>`:"")}
 <div class="dash">
  <a class="next span-12" href="${nx.href}"><span class="ico">${ico(nx.ico)}</span><span><span class="why">À faire maintenant · ${esc(nx.why)}</span><b>${esc(nx.t)}</b>${nx.s?`<small>${esc(nx.s)}</small>`:""}</span><span class="min" title="Durée estimée">≈ ${minTxt(nx.min)}</span><span class="arrow">${ico("arrow")}</span></a>
  <div class="releve sheet span-12">
  <a class="measure" href="#cours"><span class="l">Cours lu</span><span class="v"><span data-count="${pct(g.r,g.rd)}">${pct(g.r,g.rd)}</span><small>%</small></span><span class="l tnum">${g.r} pages sur ${g.rd}</span><div class="plot">${track(pct(g.r,g.rd))}</div></a>
  <a class="measure" href="#exercices"><span class="l">Exercices réussis</span><span class="v"><span data-count="${g.eo}">${g.eo}</span><small>/ ${g.ex}</small></span><span class="l tnum">${g.et} tentés · ${EXI.filter(e=>exStat(e.id)==="ko").length} à revoir</span><div class="plot">${track(pct(g.eo,g.ex))}</div></a>
  <a class="measure" href="#quiz"><span class="l">Quiz</span><span class="v">${g.qa?`<span data-count="${pct(g.qo,g.qa)}">${pct(g.qo,g.qa)}</span>`:"–"}<small>${g.qa?"% juste":""}</small></span><span class="l tnum">${g.qa} faites sur ${g.qz}</span><div class="plot">${track(pct(g.qo,g.qz))}</div></a>
  <a class="measure" href="#flashcards"><span class="l">Flashcards vues</span><span class="v"><span data-count="${g.cv}">${g.cv}</span><small>/ ${g.cs}</small></span><span class="l tnum">${g.due?`<b style="color:var(--acc-ink)">${g.due} à revoir aujourd'hui</b>`:"rien à revoir aujourd'hui"}</span><div class="plot">${track(pct(g.cv,g.cs))}</div></a>
  </div>
  <div class="span-7 col">  <section class="sheet panel span-7"><div class="sec-t"><h2>Les six chapitres</h2><span title="Moyenne de quatre parts : pages lues, exercices réussis (en partie = ½), questions de quiz réussies, flashcards vues.">maîtrise · 1 carreau = 1 %</span></div>
   <div class="chrows">${[1,2,3,4,5,6].map(k=>{const c=chapterMeasure(k);return`<a class="chr" href="#cours-${k}"><span class="k">${k}</span><span class="t">${CH[k].t}<small>Cours ${c.r}/4 · exos ${c.eo}/${c.ex} · quiz ${c.qo}/${c.qz} · cartes ${c.cv}/${c.cs}</small></span>${track(c.m)}<span class="p">${c.m} %</span></a>`}).join("")}</div></section>
  <section class="sheet panel"><div class="sec-t"><h2>Ta courbe au quiz</h2><span>un point par jour d'activité</span></div>
   ${tr.length>=2?`<div class="grid-paper" style="border:1px solid var(--sheet-line);padding:6px 4px 0">${traceSVG(tr)}</div>`:`<p class="empty">Elle se trace dès ton deuxième jour de quiz. <a href="#quiz">Faire une série</a></p>`}</section>
  </div><div class="span-5 col">  <section class="sheet panel"><div class="sec-t"><h2>Points faibles</h2></div>
   ${weak.length?`<div class="weak">${weak.map(w=>`<a href="${w.href}"><span>${esc(w.t)}</span><span class="s">${esc(w.val)}</span><small>${esc(w.small)}</small></a>`).join("")}</div>`:`<p class="empty">Rien pour l'instant : ils apparaissent après quelques quiz, un exercice « à revoir » ou un examen blanc.</p>`}</section>
  ${(()=>{const L=window.EXEMPLES?.list||[],kk=Math.min(6,Math.max(1,ci)),e=L.find(x=>x.ch===kk)||L.find(x=>x.ch>kk)||L[L.length-1];if(!e)return"";const pr=store.get("pred",{});return`<a class="sheet panel xp-day" href="#labo@${e.id}"><span class="cap">Exemple animé · chapitre ${e.ch}</span><b>${e.t}</b><small>${e.s}</small><span class="xp-day-go">${e.id in pr?"Revoir":"Deviner, puis regarder"} ${ico("arrow")}</span></a>`})()}
  <section class="sheet panel" id="examdate"><div class="sec-t"><h2>Plan en 7 jours</h2><a href="#plan">ouvrir le plan</a></div>
   <div class="days7">${days.map((d,i)=>`<a href="#plan@day-${i}" class="${i===ci?"cur":""}${d.done===d.n?" done":""}" title="${esc(d.t)}"><b>${d.d==="Veille"?"V":d.d}</b>${mark(d.done===d.n?"ok":d.done?"mid":null)}<span class="tnum">${d.done}/${d.n}</span></a>`).join("")}</div>
   <div class="exdate" style="margin-top:16px"><label class="field" style="flex:1;min-width:160px">Date de l'examen (J7 = la veille)<input type="date" id="exd" value="${ed||""}"></label>${ed?`<button class="btn ghost" id="exd-clear">Effacer</button>`:""}</div></section>
  </div>
 </div></div>`;
 math(m);
 $("#exd").addEventListener("change",e=>{if(e.target.value){store.set("examDate",e.target.value);toast("Date d'examen enregistrée")}go()});
 $("#exd-clear")?.addEventListener("click",()=>{store.set("examDate",null);go()});
}

/* =========================================================== le cours (vue d'ensemble) */
function viewCourseHub(m){
 m.innerHTML=`<div class="wrap">${pageHead("Le cours","Six chapitres qui se suivent : chaque chapitre se travaille dans le même ordre, le cours, la fiche, les méthodes, puis les exercices.",`<a class="btn" href="#formulaire">Σ Formulaire</a><a class="btn" href="#prerequis">Prérequis</a>`)}
 <div class="chap-cards">${[1,2,3,4,5,6].map(k=>{const c=chapterMeasure(k);return`<a class="chap-card sheet" href="#cours-${k}"><span class="k">Chapitre ${k}</span><h3>${CH[k].t}</h3><p>${CH[k].d}</p>${track(c.m,"sm")}<span class="mute tnum" style="font-size:12.5px">${c.m} % · ${c.r}/4 étapes · ${c.ex} exercices</span></a>`}).join("")}</div>
 <section style="margin-top:36px"><div class="sec-t"><h2>Le fil rouge</h2><span>chaque chapitre sert au suivant</span></div>
 <div class="sheet panel"><ol style="margin:0;padding-left:22px;display:grid;gap:6px">${FIL.map(x=>`<li><b>${x[0]}</b> · <span class="mute">${x[1]}</span></li>`).join("")}</ol></div></section>
 <section style="margin-top:36px"><div class="sec-t"><h2>Ceux qui ont apprivoisé le hasard</h2><span>d'un grain de pollen à Black–Scholes</span></div>
 <div class="faces">${FACES.map(f=>`<figure class="face sheet" style="margin:0"><img src="img/${f[0]}.jpg" alt="Portrait : ${esc(f[1])}" loading="lazy"><em>${f[2]}</em><b>${f[1]}</b><p>${f[3]}</p></figure>`).join("")}</div>
 <figure class="sheet" style="margin:16px 0 0;padding:12px;max-width:560px"><img src="img/perrin_plot.jpg" alt="Trajectoires de grains relevées au microscope par Jean Perrin" loading="lazy"><figcaption class="mute" style="font-size:13px;margin-top:8px">Trajectoires de grains relevées au microscope par Jean Perrin, vers 1909 : un point toutes les 30 secondes, reliés par des segments.</figcaption></figure></section></div>`;
 math(m);
}

/* =========================================================== pages de contenu */
function viewPage(m,p){
 const k=p.chap,isCh=k&&TYPES[p.type],isEx=p.type==="exos"||p.type==="annales";
 const kick=isCh?`<b>${k}</b>Chapitre ${k} · ${TYPES[p.type]}${p.nb?" · "+p.nb+" exercices":""}`:p.type==="prerequis"?"<b>0</b>Avant de commencer":p.type==="formulaire"?"<b>Σ</b>Synthèse":p.id==="externes"?`<b>L</b>${p.nb} exercices adaptés de Lamberton et Lapeyre`:`<b>${p.id==="anciens"?"A":"E"}</b>Annales · sujet réel du cours · ${p.nb} questions`;
 const img=isCh?CH[k].img:null;
 let h=`<div class="ch-head"><div><div class="kick">${kick}</div><h1>${isCh?CH[k].t:esc(p.titre)}</h1>${p.intro?`<p>${p.intro}</p>`:""}</div>${img?`<figure><img src="img/${img}.jpg" alt="" loading="lazy"><figcaption>${esc(CH[k].leg)}</figcaption></figure>`:""}</div>`;
 if(isCh)h+=`<nav class="tabs" aria-label="Étapes du chapitre">${Object.entries(TYPES).map(([t,l])=>`<a href="#${t}-${k}" class="${p.type===t?"on":""}"${p.type===t?' aria-current="page"':""}>${READ.has(t+"-"+k)?mark("ok"):mark(null)}${l}</a>`).join("")}<a href="#flashcards-${k}">${ico("cards")}Flashcards</a><a href="#quiz-${k}">${ico("quiz")}Quiz</a></nav>`;
 h+=`<div class="layout-read"><div class="read doc sheet page-sheet" id="doc">`;
 if(p.type==="cours"&&HIST[k])h+=`<div class="history sheet"><img src="img/${HIST[k].img}.jpg" alt="Portrait : ${esc(HIST[k].n)}" loading="lazy"><div><b>${HIST[k].n}</b><p>${HIST[k].p}</p></div></div>`;
 if(isEx){
  const pap=PAPERS[p.id];
  h+=`<div class="toolbar">${pap?`<a class="btn primary" href="#examen-blanc" data-start="${p.id}">${ico("exam")}Passer ce sujet en examen blanc</a>`:""}<button class="btn" id="openall">Tout dévoiler (relecture)</button><span class="mute" id="exstat"></span></div>
  <p class="ex-intro">Cherche d'abord seul. Si tu bloques, demande un indice : ${p.type==="exos"?"l'idée de départ, puis la notion du cours":"ils viennent du corrigé"}. Le corrigé se dévoile ensuite une étape à la fois. À la fin, note-toi honnêtement : c'est ce qui alimente tes points faibles.</p>`;
 }
 h+=p.html;
 if(p.type==="cours"){
  const pieges=$$(".box.piege",Object.assign(document.createElement("div"),{innerHTML:(BY["fiche-"+k]?.html||"")+(BY["methodes-"+k]?.html||"")}));
  if(pieges.length)h+=`<h3 id="pieges-${k}">Pièges d'examen du chapitre</h3><p class="mute">Repris de la fiche et des méthodes du chapitre ${k}.</p>${pieges.map(b=>b.outerHTML).join("")}`;
  const ex=exOf(k),ann=EXI.filter(e=>e.kind!=="cours"&&e.ch.includes(k)&&!e.variante);
  h+=`<div class="related"><h3 id="lies-${k}">Pour s'entraîner sur ce chapitre</h3><div class="sheet xlist">${[...ex,...ann].map(xrow).join("")}</div></div>`;
 }
 if(isCh){const nc=cardsOf(k).length,nq=quizOf(k).length;h+=`<div class="readbar sheet"><p>Tester le chapitre ${k} : <a href="#flashcards-${k}">${nc} flashcards</a> · <a href="#quiz-${k}">quiz de ${nq} questions</a></p></div>`}
 const o=ORDER(),i=o.indexOf(p.id),pv=o[i-1],nx=o[i+1];
 if(p.type!=="annales")h+=`<div class="readbar sheet"><p>${READ.has(p.id)?"Page marquée comme lue.":"Une fois la page comprise, marque-la : elle compte dans ta progression."}</p><button class="btn ${READ.has(p.id)?"":"primary"}" id="markread">${READ.has(p.id)?"Marquer comme non lue":"J'ai fini cette page"}</button></div>`;
 h+=`<nav class="pager" aria-label="Pages voisines">${pv?`<a href="#${pv}"><small>Précédent</small><b>${esc(title(pv))}</b></a>`:""}${nx?`<a class="nx" href="#${nx}"><small>Suivant</small><b>${esc(title(nx))}</b></a>`:""}</nav></div>`;
 h+=`<aside class="onpage" aria-label="Sur cette page"><span class="cap">Sur cette page</span><div id="onpage"></div></aside></div>`;
 m.innerHTML=h;
 const doc=$("#doc");
 SPY=tagAnchors(doc,p);
 $("#onpage").innerHTML=(TOC[p.id]||[]).map(e=>`<a href="#${p.id}@${e.id}" data-a="${e.id}" class="${e.grp?"grp":""}">${e.x&&e.x!==e.t&&!e.grp?`<span class="mono">${esc(e.x)}</span> `:""}${esc(e.t)}</a>`).join("");
 math(m);
 if(p.type==="cours"){demos(doc,k);if(window.FIGURES)onCleanup(window.FIGURES.place(doc,p.id))}
 if(isEx){
  doc.querySelectorAll("article.exo").forEach(trainer);
  const exstat=()=>{const all=$$("article.exo",doc),ok=all.filter(e=>exStat(e.id)==="ok").length,tt=all.filter(e=>exStat(e.id)).length;$("#exstat").textContent=`${ok} réussis · ${tt} tentés sur ${all.length}`};exstat();
  doc.addEventListener("exgrade",exstat);
  $("#openall").addEventListener("click",e=>{const all=$$("article.exo",doc),open=!all.every(a=>a._open);all.forEach(a=>open?a._reveal(true):a._hide());e.currentTarget.textContent=open?"Tout masquer":"Tout dévoiler (relecture)"});
  $("[data-start]",m)?.addEventListener("click",e=>{e.preventDefault();startExam(e.currentTarget.dataset.start)});
 }
 window.IA?.decorate(doc,p);
 $("#markread")?.addEventListener("click",()=>{if(READ.has(p.id)){READ.delete(p.id);saveRead();go()}else{READ.add(p.id);saveRead();toast("Page marquée comme lue");if(nx)location.hash="#"+nx;else go()}});
}
const lenTxt=["","court","moyen","long"];
/* exemples animés et simulations, posés à la fin de la section du cours qu'ils illustrent */
const LAB_AT=[{ch:3,sec:"3.2",lab:"bm"},{ch:4,sec:"4.3",lab:"qv"},{ch:4,sec:"4.5",lab:"ito"},{ch:5,sec:"5.2",lab:"gbm"}];
function demos(doc,k){
 const hs=$$("h3",doc),at=sec=>{const i=hs.findIndex(h=>h.textContent.trim().startsWith(sec+" "));return i<0?null:{next:hs[i+1]||null,h:hs[i]}};
 const put=(sec,node)=>{const p=at(sec);if(!p)return;if(p.next)p.next.before(node);else p.h.parentNode.appendChild(node)};
 (window.EXEMPLES?.list||[]).filter(e=>e.ch===k).forEach(e=>{
  const d=document.createElement("div");d.className="demo";
  d.innerHTML=`<button type="button" class="demo-btn" aria-expanded="false"><span class="demo-ic" aria-hidden="true">${ico("play")}</span><span><span class="cap">Exemple animé · §${e.sec}</span><b>${e.t}</b><small>${e.s}</small></span><span class="demo-go">Voir en action</span></button><div class="demo-body" hidden></div>`;
  put(e.sec,d);math(d);
  let kill=null;const b=d.querySelector(".demo-btn"),body=d.querySelector(".demo-body");
  b.addEventListener("click",()=>{const o=body.hidden;body.hidden=!o;b.setAttribute("aria-expanded",o);d.classList.toggle("open",o);b.querySelector(".demo-go").textContent=o?"Refermer":"Voir en action";if(o&&!kill)kill=window.EXEMPLES.mount(body,e.id,{inline:true});else if(!o){kill?.();kill=null;body.innerHTML=""}});
  onCleanup(()=>kill?.());
 });
 LAB_AT.filter(x=>x.ch===k).forEach(x=>{const L=LABS.find(l=>l.id===x.lab);if(!L)return;const d=document.createElement("div");d.className="demo";
  d.innerHTML=`<a class="demo-btn" href="#labo@${L.id}"><span class="demo-ic" aria-hidden="true">${ico("labo")}</span><span><span class="cap">Simulation · §${x.sec}</span><b>${L.t}</b><small>${L.s}</small></span><span class="demo-go">Ouvrir au labo</span></a>`;put(x.sec,d);math(d)});
}
function xrow(e){
 const s=exStat(e.id);
 return`<a class="xrow" href="#${e.page}@${e.id}">${mark(s)}<span class="l">${esc(e.label)}</span><span class="t">${e.title}<small>${e.kind==="cours"?"Chapitre "+e.ch[0]:e.kind==="annale"?(e.page==="examen-2026"?"Examen 2026":"Ancien examen")+" · chap. "+e.ch.join(", "):"Lamberton–Lapeyre · chap. "+e.ch.join(", ")}${e.stars?" · "+"★".repeat(e.stars):""}</small></span><span class="len" title="Longueur du corrigé : ${e.steps} étapes">${[1,2,3].map(i=>`<i class="${i<=e.len?"f":""}"></i>`).join("")} ${lenTxt[e.len]}</span><span class="when">${s?statTxt[s]:"à faire"}</span></a>`;
}

/* =========================================================== l'entraîneur d'exercice */
function trainer(art){
 const e=EXBY[art.id];if(!e)return;
 const det=art.querySelector("details.sol"),corr=det.querySelector(".corr");
 det.remove();
 const head=art.querySelector("header");
 const chip=document.createElement("span");chip.className="stat";head.appendChild(chip);
 const hints=document.createElement("div");hints.className="hints";
 const bar=document.createElement("div");bar.className="trainer";
 const gate=document.createElement("div");gate.className="gate";gate.hidden=true;
 const sol=document.createElement("div");sol.className="sol";sol.hidden=true;sol.appendChild(corr);
 const grade=document.createElement("div");grade.className="selfgrade";grade.hidden=true;
 art.append(hints,bar,gate,sol,grade);
 let shown=0,stepped=false;
 const drawChip=()=>{const s=exStat(e.id);chip.innerHTML=s?`<span class="chip ${s==="ok"?"ok":s==="mid"?"mid":"ko"}">${mark(s)}${statTxt[s]}</span>`:""};
 const drawBar=()=>{
  bar.innerHTML=`${shown<e.hints.length?`<button class="btn sm" data-a="hint">${ico("info")}${shown?"Indice suivant":"Un indice"}</button>`:""}${art._open?`<button class="btn sm ghost" data-a="hide">Masquer le corrigé</button>`:`<button class="btn sm ${shown>=e.hints.length?"primary":""}" data-a="reveal">Voir le corrigé</button>`}${shown?`<button class="btn sm ghost" data-a="togglehints" aria-expanded="${!hints.hidden}">${hints.hidden?`Revoir ${shown>1?"les indices":"l'indice"}`:`Masquer ${shown>1?"les indices":"l'indice"}`}</button>`:""}${exStat(e.id)&&art._open?`<button class="btn sm ghost" data-a="retry">${ico("refresh")}Refaire sans le corrigé</button>`:""}<span class="hint-n">${e.hints.length?`indices ${shown}/${e.hints.length}`:"pas d'indice pour cette question"}</span>`;
 };
 const showHint=()=>{const hn=e.hints[shown];if(!hn)return;hints.hidden=false;const d=document.createElement("div");d.className="hint";d.innerHTML=`<span class="cap">${esc(hn.t)}</span><p>${hn.h}</p>`;hints.appendChild(d);mathAll(d);shown++;drawBar();gate.hidden=true};
 art._reveal=(direct)=>{
  gate.hidden=true;
  if(!corr.dataset.r){corr.dataset.r=1;mathAll(corr);stepper(sol,corr)}
  if(direct)sol._all?.();
  sol.hidden=false;art._open=true;
  EX[e.id]={...(EX[e.id]||{}),h:Math.max(shown,EX[e.id]?.h||0),seen:Date.now(),s:EX[e.id]?.s};if(!EX[e.id].s)delete EX[e.id].s;
  drawGrade();grade.hidden=false;drawBar();
 };
 art._hide=()=>{sol.hidden=true;grade.hidden=true;gate.hidden=true;art._open=false;drawBar()};
 const drawGrade=()=>{const s=exStat(e.id);grade.innerHTML=`<span>Ton résultat :</span>${[["ok","Réussi seul"],["mid","En partie"],["ko","À revoir"]].map(([v,l])=>`<button class="btn sm" data-g="${v}" aria-pressed="${s===v}">${mark(v)}${l}</button>`).join("")}`};
 bar.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const a=b.dataset.a;
  if(a==="hint")showHint();
  else if(a==="reveal"){if(shown===0&&!exStat(e.id)&&e.hints.length){gate.hidden=false;gate.innerHTML=`<p><b>As-tu vraiment cherché ?</b> Un corrigé lu trop tôt donne l'impression de comprendre sans apprendre à trouver. ${e.hints.length>1?"Deux indices sont disponibles.":"Un indice est disponible."}</p><div class="row"><button class="btn sm primary" data-a="hint">Un indice d'abord</button><button class="btn sm" data-a="force">Voir le corrigé quand même</button><button class="btn sm ghost" data-a="cancel">Annuler</button></div>`;gate.querySelector("[data-a=hint]").focus()}else art._reveal()}
  else if(a==="hide")art._hide();
  else if(a==="togglehints"){hints.hidden=!hints.hidden;drawBar();bar.querySelector("[data-a=togglehints]")?.focus()}
  else if(a==="retry"){art._hide();hints.innerHTML="";hints.hidden=false;shown=0;corr.querySelectorAll(".st").forEach((el,i)=>el.classList.toggle("hid",i>0));sol._reset?.();drawBar();art.scrollIntoView({block:"start",behavior:"smooth"})}
 });
 gate.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.a==="hint")showHint();if(b.dataset.a==="force")art._reveal();if(b.dataset.a==="cancel"){gate.hidden=true;bar.querySelector("[data-a=reveal]")?.focus()}});
 grade.addEventListener("click",ev=>{const b=ev.target.closest("[data-g]");if(!b)return;const v=b.dataset.g;
  EX[e.id]={...(EX[e.id]||{}),s:v,t:Date.now(),n:(EX[e.id]?.n||0)+1};saveEx();touchDay();drawGrade();drawChip();drawBar();
  art.closest(".doc")?.dispatchEvent(new Event("exgrade"));
  chip.firstElementChild?.classList.add(v==="ok"?"stamped":"pop");
  toast(v==="ok"?"Noté : réussi":v==="mid"?"Noté : en partie":"Noté : à revoir · il reviendra dans tes points faibles")});
 drawChip();drawBar();
}
/* corrigé étape par étape (repris de la première version du site) */
function stepper(sol,corr){
 const st=[];
 for(const el of corr.children){const lis=el.matches("ol,ul")?[...el.children].filter(x=>x.tagName==="LI"):[];if(lis.length>1){el.classList.add("stl");lis.forEach(li=>st.push(li))}else st.push(el)}
 st.forEach((el,i)=>{el.classList.add("st");
  const lab=el.classList.contains("idee")?"Étape "+(i+1)+" · l'idée":el.classList.contains("lecours")?"Pour comprendre":el.classList.contains("retenir")?"À retenir":"Étape "+(i+1);
  if(el.tagName==="LI"){const s=document.createElement("span");s.className="stn";s.textContent=lab;el.prepend(s)}else el.dataset.step=lab;
  if(i>0)el.classList.add("hid")});
 const bar=document.createElement("div");bar.className="stepbar";
 bar.innerHTML=`<button class="btn sm primary nxt">Étape suivante <span class="kbd">→</span></button><button class="btn sm all">Tout afficher</button><span class="count"></span>`;
 sol.appendChild(bar);
 let k=1;const upd=()=>{bar.querySelector(".count").textContent=`étape ${Math.min(k,st.length)} / ${st.length}`;bar.querySelectorAll("button").forEach(b=>b.hidden=k>=st.length)};
 bar.querySelector(".nxt").addEventListener("click",()=>{const el=st[k];if(!el)return;el.classList.remove("hid");el.classList.add("new-step");k++;upd();el.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
 bar.querySelector(".all").addEventListener("click",()=>{st.forEach(e=>e.classList.remove("hid"));k=st.length;upd()});
 sol._all=()=>{st.forEach(e=>e.classList.remove("hid"));k=st.length;upd()};
 sol._reset=()=>{k=1;upd()};
 upd();
}

/* =========================================================== hub des exercices */
const XF={ch:"all",src:"all",st:"all",len:"all"};
function viewExHub(m){
 const g=globalMeasure(),ko=EXI.filter(e=>exStat(e.id)==="ko").length,mid=EXI.filter(e=>exStat(e.id)==="mid").length;
 m.innerHTML=`<div class="wrap">${pageHead("Exercices",`${EXI.length} exercices corrigés pas à pas : ${EXI.filter(e=>e.kind==="cours").length} du cours, ${EXI.filter(e=>e.kind==="annale").length} questions d'annales réelles, ${EXI.filter(e=>e.kind==="externe").length} exercices de Lamberton–Lapeyre. Indices, corrigé étape par étape, puis auto-évaluation.`,`<button class="btn primary" id="retry-ko"${ko+mid?"":" disabled"}>${ico("refresh")}Refaire mes erreurs · ${ko+mid}</button>`)}
 <div class="filters sheet" role="group" aria-label="Filtres">
  <span class="lbl">Chapitre</span><div class="seg scroller" data-f="ch">${[["all","Tous"],...[1,2,3,4,5,6].map(k=>[String(k),k])].map(([v,l])=>`<button data-v="${v}" aria-pressed="${XF.ch===v}">${l}</button>`).join("")}</div>
  <span class="lbl">Source</span><div class="seg" data-f="src">${[["all","Toutes"],["cours","Cours"],["annale","Annales"],["externe","Externes"]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${XF.src===v}">${l}</button>`).join("")}</div>
  <span class="lbl">Statut</span><div class="seg" data-f="st">${[["all","Tous"],["todo","À faire"],["ko","À revoir"],["mid","En partie"],["ok","Réussis"]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${XF.st===v}">${l}</button>`).join("")}</div>
  <span class="lbl">Corrigé</span><div class="seg" data-f="len">${[["all","Tous"],["1","court"],["2","moyen"],["3","long"]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${XF.len===v}">${l}</button>`).join("")}</div>
 </div>
 <p class="mute" style="font-size:13px;margin:-4px 0 12px">Le cours ne note pas la difficulté de ses exercices : la longueur indique le nombre d'étapes du corrigé (court ≤ 3, moyen ≤ 6, long au-delà). Les étoiles des exercices externes viennent de Lamberton–Lapeyre.</p>
 <div class="sheet xlist" id="xl"></div></div>`;
 const draw=()=>{
  const L=EXI.filter(e=>(XF.ch==="all"||e.ch.includes(+XF.ch))&&(XF.src==="all"||e.kind===XF.src)&&(XF.len==="all"||e.len===+XF.len)&&(XF.st==="all"||(XF.st==="todo"?!exStat(e.id):exStat(e.id)===XF.st)));
  const groups=[];for(const e of L){const gk=e.kind==="cours"?"Chapitre "+e.ch[0]+" · "+CH[e.ch[0]].t:e.kind==="annale"?(e.page==="examen-2026"?"Examen 2026":"Anciens examens"):"Exercices externes · Lamberton–Lapeyre";let gr=groups.find(x=>x.k===gk);if(!gr)groups.push(gr={k:gk,l:[]});gr.l.push(e)}
  $("#xl").innerHTML=L.length?groups.map(gr=>`<div class="xgroup">${esc(gr.k)} · ${gr.l.length}</div>${gr.l.map(xrow).join("")}`).join(""):`<p class="empty" style="padding:16px">Aucun exercice ne correspond à ces filtres. ${XF.st==="ko"?"Aucun exercice marqué « à revoir » : bien joué.":""}</p>`;
  math($("#xl"));
 };
 $(".filters",m).addEventListener("click",ev=>{const b=ev.target.closest("button[data-v]");if(!b)return;const f=b.closest("[data-f]").dataset.f;XF[f]=b.dataset.v;$$(`[data-f=${f}] button`,m).forEach(x=>x.setAttribute("aria-pressed",x===b));draw()});
 $("#retry-ko").addEventListener("click",()=>{XF.st=ko?"ko":"mid";$$("[data-f=st] button",m).forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===XF.st));draw()});
 draw();
}

/* =========================================================== examen blanc */
function paperItems(pid){
 if(pid==="qcm"){
  const w=q=>!(q.id in QRES)?3:QRES[q.id]===0?4:1;
  const pool=QUIZ.map(q=>({q,k:Math.random()**(1/w(q))})).sort((a,b)=>b.k-a.k).slice(0,20).map(x=>x.q.id);
  return pool;
 }
 return EXI.filter(e=>e.page===pid&&!e.variante).map(e=>e.id);
}
function startExam(pid,dur){
 if(EXAM.cur&&!confirm("Un examen blanc est déjà en cours. L'abandonner pour commencer celui-ci ?"))return location.hash="#examen-blanc";
 const P=PAPERS[pid];
 EXAM.cur={paper:pid,start:Date.now(),dur:dur||P.min,items:paperItems(pid),i:0,flags:[],ans:{},notes:{},spent:{},mark:Date.now(),phase:"run"};
 saveExam();
 if(cur()==="examen-blanc")go();else location.hash="#examen-blanc";
}
function viewExam(m){
 const s=EXAM.cur;
 if(s&&s.phase==="run")return examRun(m);
 if(s&&s.phase==="grade")return examGrade(m);
 const hist=EXAM.hist.slice().reverse();
 m.innerHTML=`<div class="wrap">${pageHead("Examen blanc","Le sujet complet, corrigé caché, chronomètre lancé. Tu navigues librement entre les questions, tu en marques pour y revenir, puis tu rends ta copie et tu la corriges toi-même avec le corrigé détaillé.")}
 <div class="papers">${["examen-2026","anciens","qcm"].map(pid=>{const P=PAPERS[pid],n=paperItems(pid).length;return`<section class="paper sheet"><div class="meta">${pid==="qcm"?`<span class="chip">Entraînement</span>`:`<span class="chip or">Sujet réel</span>`}<span class="chip">${pid==="qcm"?"20 questions":plural(n,"question")}</span></div><h2>${P.t}</h2><p>${P.d}</p>
  ${pid!=="qcm"?`<ul>${EXI.filter(e=>e.page===pid&&!e.variante).map(e=>`<li>${esc(e.label)} · ${e.title}</li>`).join("")}</ul>`:""}
  <div class="go">${P.fixed?`<span class="chip">${minTxt(P.min)}</span>`:`<label class="field" style="min-width:120px">Durée<select data-dur="${pid}">${(pid==="qcm"?[15,25,40]:[90,120,180]).map(x=>`<option value="${x}"${x===P.min?" selected":""}>${minTxt(x)}</option>`).join("")}</select></label>`}<button class="btn primary" data-go="${pid}">Commencer</button></div>
  ${pid==="anciens"?`<p style="font-size:12.5px">La durée de ces anciens sujets n'est pas indiquée : choisis-la.</p>`:""}${pid==="examen-2026"?`<p style="font-size:12.5px">Durée reprise du plan en 7 jours.</p>`:""}</section>`}).join("")}</div>
 <section class="sheet panel" style="margin-top:20px"><div class="sec-t"><h2>Mes examens blancs</h2><span>${plural(hist.length,"copie")}</span></div>
 ${hist.length?`<div class="hist">${hist.map(h=>`<a href="#bilan-${EXAM.hist.indexOf(h)}"><span>${esc(PAPERS[h.paper].t)} · <span class="mute">${new Date(h.date).toLocaleDateString("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</span></span><span class="mute tnum">${minTxt(Math.round(h.used/60))}</span><span class="s">${h.pct} %</span></a>`).join("")}</div>`:`<p class="empty">Aucune copie pour l'instant. Commence par l'examen 2026 : c'est le sujet réel le plus récent.</p>`}</section>
 <p class="note" style="margin-top:16px">Le score d'un sujet écrit est indicatif : tu notes toi-même chaque question (juste, en partie, faux) à partir du corrigé. Il n'y a pas de barème officiel dans les sources du cours ; chaque question compte pour un point.</p></div>`;
 math(m);
 $$("[data-go]",m).forEach(b=>b.addEventListener("click",()=>{const pid=b.dataset.go,sel=$(`[data-dur="${pid}"]`,m);startExam(pid,sel?+sel.value:PAPERS[pid].min)}));
}
function examItem(s,i){const id=s.items[i];return s.paper==="qcm"?{qcm:QUIZ.find(q=>q.id===id)}:{ex:EXBY[id]}}
function examRun(m){
 const s=EXAM.cur,P=PAPERS[s.paper],end=s.start+s.dur*60000;
 const tick=()=>{const now=Date.now();s.spent[s.i]=(s.spent[s.i]||0)+(now-s.mark)/1000;s.mark=now};
 const save=()=>{tick();saveExam()};
 const render=()=>{
  const it=examItem(s,s.i),n=s.items.length,fl=s.flags.includes(s.i);
  let q="";
  if(it.ex){const e=it.ex;q=`<article class="exo" style="margin:0"><header><span class="exl">${esc(e.label)}</span><span class="src">${e.src}</span><h3>${e.title}</h3></header><div class="enonce">${e.enonce}</div></article>`}
  else{const x=it.qcm,a=s.ans[s.i];q=`<div class="qcard sheet"><span class="cap">Question ${s.i+1} · ${x.ch?"Chapitre "+x.ch:"Prérequis"}</span><div class="qq">${x.q}</div><div class="qch${x.c.length===2&&x.c[0]==="Vrai"?" vf":""}">${x.c.map((c,j)=>`<button data-j="${j}" aria-pressed="${a===j}" style="${a===j?"border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)":""}"><i>${"ABCD"[j]}</i><span>${c}</span></button>`).join("")}</div><p class="mute" style="font-size:13px;margin:12px 0 0">Tu peux changer d'avis jusqu'à la remise de la copie. Touches <span class="kbd">1</span>–<span class="kbd">4</span>.</p></div>`}
  $("#exq").innerHTML=`<div class="exam-q"><div>${q}<div class="exam-foot"><button class="btn" data-nav="-1"${s.i?"":" disabled"}>${ico("back")}Précédente</button><button class="btn ${s.i<n-1?"primary":""}" data-nav="1"${s.i<n-1?"":" disabled"}>Suivante${ico("arrow")}</button></div></div>
  <div class="exam-side">${it.ex?`<div class="panel sheet"><label class="field" for="draft">Brouillon (optionnel, enregistré)</label><textarea id="draft" placeholder="Plan de réponse, calculs, résultat…">${esc(s.notes[s.i]||"")}</textarea>
   <label class="task" style="margin-top:8px"><input type="checkbox" id="done"${s.ans[s.i]?" checked":""}><span>J'ai traité cette question</span></label></div>`:""}
   <div class="panel sheet"><button class="btn flagbtn" id="flag" aria-pressed="${fl}" style="width:100%">${ico("flag")}${fl?"Marquée pour plus tard":"Marquer pour y revenir"}</button><p class="mute" style="font-size:12.5px;margin:8px 0 0">Temps passé sur cette question : <span class="mono" id="qt">${mmss(s.spent[s.i]||0)}</span></p></div>
   ${it.ex?`<p class="note">Rédige sur papier comme le jour de l'examen : justifie chaque étape, « chaque justification manquante, ce sont des points perdus ».</p>`:""}</div></div>`;
  $("#qnav").innerHTML=s.items.map((_,j)=>{const ex=examItem(s,j).ex;return`<button aria-current="${j===s.i}" class="${s.ans[j]!=null&&s.ans[j]!==false?"ans":""}" data-q="${j}" aria-label="Question ${j+1}${s.flags.includes(j)?", marquée":""}${s.ans[j]!=null&&s.ans[j]!==false?", traitée":""}">${ex?esc(ex.label.replace(/^Exercice\s*/,"Ex. ").replace(/^Question\s*/,"Q")):j+1}${s.flags.includes(j)?'<span class="fl"></span>':""}</button>`}).join("");
  mathAll($("#exq"));
  $("#draft")?.addEventListener("input",ev=>{s.notes[s.i]=ev.target.value;clearTimeout(save.t);save.t=setTimeout(save,400)});
  $("#done")?.addEventListener("change",ev=>{s.ans[s.i]=ev.target.checked;save();renderNavOnly()});
  $("#flag").addEventListener("click",()=>{const k=s.flags.indexOf(s.i);k<0?s.flags.push(s.i):s.flags.splice(k,1);save();render()});
  $$("[data-nav]",m).forEach(b=>b.addEventListener("click",()=>goQ(s.i+ +b.dataset.nav)));
  $$(".qch button",m).forEach(b=>b.addEventListener("click",()=>{s.ans[s.i]=+b.dataset.j;save();render()}));
 };
 const renderNavOnly=()=>$$("#qnav button").forEach((b,j)=>b.classList.toggle("ans",s.ans[j]!=null&&s.ans[j]!==false));
 const goQ=j=>{if(j<0||j>=s.items.length)return;tick();s.i=j;saveExam();render();window.scrollTo({top:0})};
 m.innerHTML=`<div class="exam-bar" role="region" aria-label="Chronomètre"><span class="ttl">${esc(P.t)} · ${s.paper==="qcm"?"QCM":"sujet réel"}</span><span class="clock" id="clock" role="timer" aria-live="off"></span><button class="btn line" id="quit">Abandonner</button><button class="btn primary" id="submit">Rendre la copie</button></div>
 <nav class="qnav" id="qnav" aria-label="Questions"></nav><div id="exq"></div>
 <dialog id="dlg"><h2>Rendre la copie ?</h2><p id="dlg-p"></p><div class="modal-ok"><button class="btn primary" id="dlg-ok">Rendre</button><button class="btn" id="dlg-no">Continuer l'examen</button></div></dialog>`;
 render();
 $("#qnav").addEventListener("click",ev=>{const b=ev.target.closest("[data-q]");if(b)goQ(+b.dataset.q)});
 const clock=$("#clock");let warned=false;
 const t=setInterval(()=>{const left=(end-Date.now())/1000;clock.textContent=mmss(left);clock.classList.toggle("low",left<600);const qt=$("#qt");if(qt)qt.textContent=mmss((s.spent[s.i]||0)+(Date.now()-s.mark)/1000);
  if(left<=0&&!warned){warned=true;toast("Temps écoulé : rends ta copie et passe à la correction.");clock.textContent="00:00"}
  if(left<=600&&left>598)toast("Plus que 10 minutes");},500);
 clock.textContent=mmss((end-Date.now())/1000);
 onCleanup(()=>{clearInterval(t);if(EXAM.cur===s)save()});
 const onHide=()=>{if(document.hidden)save();else s.mark=Date.now()};document.addEventListener("visibilitychange",onHide);onCleanup(()=>document.removeEventListener("visibilitychange",onHide));
 const dlg=$("#dlg");
 $("#submit").addEventListener("click",()=>{const n=s.items.length,done=s.items.filter((_,j)=>s.ans[j]!=null&&s.ans[j]!==false).length;$("#dlg-p").textContent=`${done} question${done>1?"s":""} traitée${done>1?"s":""} sur ${n}${s.flags.length?", "+plural(s.flags.length,"question marquée","questions marquées")+" pour plus tard":""}. ${s.paper==="qcm"?"La correction est immédiate.":"Tu corriges ensuite chaque question avec le corrigé détaillé."}`;dlg.showModal()});
 $("#dlg-no").addEventListener("click",()=>dlg.close());
 $("#dlg-ok").addEventListener("click",()=>{dlg.close();tick();s.used=Math.min(s.dur*60,(Date.now()-s.start)/1000);if(s.paper==="qcm")finishQcm();else{s.phase="grade";s.grades={};saveExam();go()}});
 $("#quit").addEventListener("click",()=>{if(confirm("Abandonner cet examen blanc ? Il ne sera pas enregistré.")){EXAM.cur=null;saveExam();go()}});
 KEYS=e=>{if(e.key==="ArrowRight"&&e.altKey===false&&s.paper==="qcm")goQ(s.i+1);else if(e.key==="ArrowLeft"&&s.paper==="qcm")goQ(s.i-1);else if(s.paper==="qcm"){const n="1234".indexOf(e.key);if(n>=0&&n<examItem(s,s.i).qcm.c.length){s.ans[s.i]=n;save();render()}}};
}
function topicsAdd(T,chs,g,mx){for(const k of chs.length?chs:[0]){(T[k]??=[0,0]);T[k][0]+=g/(chs.length||1);T[k][1]+=mx/(chs.length||1)}}
function finishQcm(){
 const s=EXAM.cur,T={},items=[];let got=0;
 s.items.forEach((id,j)=>{const q=QUIZ.find(x=>x.id===id),ok=s.ans[j]===q.r;if(s.ans[j]!=null)logQuiz(q.id,ok);got+=ok?1:0;topicsAdd(T,[q.ch].filter(Boolean),ok?1:0,1);items.push({id,g:ok?1:0,a:s.ans[j]??null,t:Math.round(s.spent[j]||0)})});
 saveHist(s,got,s.items.length,T,items);
}
function saveHist(s,got,max,T,items){
 for(const k in T)T[k]=[Math.round(T[k][0]*100)/100,Math.round(T[k][1]*100)/100];
 EXAM.hist.push({paper:s.paper,date:s.start,dur:s.dur,used:Math.round(s.used||0),score:got,max,pct:pct(got,max),topics:T,items,flags:s.flags});
 EXAM.cur=null;saveExam();location.hash="#bilan-"+(EXAM.hist.length-1);
}
function examGrade(m){
 const s=EXAM.cur,P=PAPERS[s.paper];
 m.innerHTML=`<div class="wrap read">${pageHead("Corriger ta copie · "+esc(P.t),"Pour chaque question, ouvre le corrigé détaillé, compare-le à ta copie et note-toi. Sois strict : une justification manquante coûte des points.")}
 <div class="sheet panel" id="grades">${s.items.map((id,j)=>{const e=EXBY[id],g=s.grades[j];return`<div class="grade-row"><div class="t">${esc(e.label)} · ${e.title}<small>${s.ans[j]?"traitée":"non traitée"} · ${mmss(s.spent[j]||0)}${s.flags.includes(j)?" · marquée":""}</small></div>
  <div class="seg" role="group" aria-label="Note de ${esc(e.label)}">${[["1","Juste"],["0.5","En partie"],["0","Faux"]].map(([v,l])=>`<button data-j="${j}" data-v="${v}" aria-pressed="${String(g)===v}">${l}</button>`).join("")}</div>
  <details style="grid-column:1/-1" data-j="${j}"><summary class="btn sm ghost" style="list-style:none;display:inline-flex">Voir l'énoncé et le corrigé</summary><div class="lazy" style="padding-top:8px"><div class="enonce">${e.enonce}</div>${s.notes[j]?`<div class="note" style="white-space:pre-wrap;margin:8px 0"><b>Ton brouillon :</b> ${esc(s.notes[j])}</div>`:""}<div class="corr doc" style="font-size:16px">${e.corr}</div></div></details></div>`}).join("")}</div>
 <div class="readbar sheet"><p id="gleft"></p><button class="btn primary" id="gdone">Voir mon bilan</button></div></div>`;
 const upd=()=>{const left=s.items.filter((_,j)=>s.grades[j]==null).length;$("#gleft").textContent=left?`Encore ${plural(left,"question")} à noter.`:"Toutes les questions sont notées.";$("#gdone").disabled=left>0};
 $("#grades").addEventListener("click",ev=>{const b=ev.target.closest("button[data-v]");if(!b)return;s.grades[b.dataset.j]=+b.dataset.v;saveExam();$$(`button[data-j="${b.dataset.j}"]`,m).forEach(x=>x.setAttribute("aria-pressed",x===b));upd()});
 $$("details[data-j]",m).forEach(d=>d.addEventListener("toggle",()=>{if(d.open&&!d.dataset.r){d.dataset.r=1;mathAll(d)}}));
 $("#gdone").addEventListener("click",()=>{const T={},items=[];let got=0;s.items.forEach((id,j)=>{const e=EXBY[id],g=s.grades[j];got+=g;topicsAdd(T,e.ch,g,1);items.push({id,g,t:Math.round(s.spent[j]||0)});EX[id]={...(EX[id]||{}),s:g===1?"ok":g===.5?"mid":"ko",t:Date.now(),n:(EX[id]?.n||0)+1}});saveEx();saveHist(s,got,s.items.length,T,items)});
 upd();
}
function viewBilan(m,i){
 const h=EXAM.hist[i];if(!h){location.replace("#examen-blanc");return}
 const P=PAPERS[h.paper],isQ=h.paper==="qcm";
 const topics=Object.entries(h.topics).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
 m.innerHTML=`<div class="wrap">${pageHead("Bilan · "+esc(P.t),new Date(h.date).toLocaleString("fr-FR",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})+` · ${minTxt(Math.round(h.used/60))} utilisées sur ${minTxt(h.dur)}`,`<a class="btn" href="#examen-blanc">${ico("back")}Examens blancs</a>`)}
 <div class="dash">
  <section class="sheet panel span-5"><span class="cap">${isQ?"Score":"Score auto-évalué"}</span><div class="score-big" style="margin:8px 0 6px">${Number.isInteger(h.score)?`<span data-count="${h.score}">${h.score}</span>`:String(h.score).replace(".",",")}<small> / ${h.max}</small></div>${track(h.pct)}<p class="mute" style="font-size:13.5px;margin:10px 0 0">${h.pct>=75?"Solide : vise maintenant les questions de cours au mot près.":h.pct>=50?"La moitié est là. Les chapitres en bas de la liste sont ceux qui coûtent des points.":"Reprends les fiches des chapitres faibles, puis refais les questions ratées sans le corrigé."}${isQ?"":" Note indicative, un point par question : pas de barème officiel."}</p></section>
  <section class="sheet panel span-7"><div class="sec-t"><h2>Par chapitre</h2><span>part des points obtenus</span></div><div class="topics">${topics.map(([k,[g,mx]])=>`<div class="topic"><a href="${k==="0"?"#prerequis":"#fiche-"+k}">${k==="0"?"Prérequis":k+". "+CH[k].c}</a>${track(pct(g,mx))}<b>${pct(g,mx)} %</b></div>`).join("")}</div><p class="mute" style="font-size:12.5px;margin:10px 0 0">Une question qui touche plusieurs chapitres partage son point entre eux.</p></section>
  <section class="sheet panel span-12"><div class="sec-t"><h2>Question par question</h2><span>temps passé · note</span></div>
  <div class="hist">${h.items.map((it,j)=>{if(isQ){const q=QUIZ.find(x=>x.id===it.id);if(!q)return"";return`<div style="grid-template-columns:minmax(0,1fr) auto auto"><span><b class="mono">${j+1}.</b> ${q.q}<br><span class="mute" style="font-size:13.5px">${it.a==null?"Sans réponse. ":it.g?"":"Ta réponse : "+q.c[it.a]+". "}Bonne réponse : <b>${q.c[q.r]}</b>. ${q.e}</span></span><span class="mono mute">${mmss(it.t)}</span>${mark(it.g?"ok":"ko")}</div>`}const e=EXBY[it.id];return e?`<a href="#${e.page}@${e.id}"><span>${esc(e.label)} · ${e.title}</span><span class="mono mute">${mmss(it.t)}</span><span class="s">${String(it.g).replace(".",",")} / 1</span></a>`:""}).join("")}</div></section>
 </div></div>`;
 mathAll(m);
}

/* =========================================================== quiz */
let QZ={ch:store.get("qz-ch","all"),mode:"ordre",order:[],i:0,ok:0,done:0};
function viewQuiz(m,chArg){
 if(chArg!=null){QZ.ch=chArg;store.set("qz-ch",chArg)}else if(cur()==="quiz"){QZ.ch="all"}
 const opts=[["all","Tout"],["0","Prérequis"],...[1,2,3,4,5,6].map(k=>[String(k),k+". "+CH[k].c])];
 const MODES=[["ordre","Dans l'ordre"],["hasard","Au hasard"],["nouvelles","Jamais faites"],["erreurs","Mes erreurs"]];
 const pool=()=>QUIZ.filter(q=>QZ.ch==="all"||String(q.ch)===QZ.ch);
 m.innerHTML=`<div class="wrap qz-wrap">${pageHead("Quiz",`${QUIZ.length} QCM et vrai/faux sur chaque notion du cours, correction expliquée aussitôt. Touches <span class="kbd">1</span>–<span class="kbd">4</span> pour répondre, <span class="kbd">Entrée</span> pour continuer, <span class="kbd">←</span> pour revenir.`)}
 <div class="seg scroller" id="qchips" style="margin-bottom:8px;max-width:100%"></div><div class="seg" id="qmodes"></div>
 <div class="qprog"><div class="track sm" style="flex:1"><i id="qbar" style="width:0"></i></div><span id="qzpos"></span></div><div id="qz"></div>
 <div class="fc-meta"><span id="qstat"></span><button id="qreset">Effacer mes résultats de cette sélection</button></div></div>`;
 const draw=()=>{
  $("#qchips").innerHTML=opts.map(([v,l])=>{const P=QUIZ.filter(q=>v==="all"||String(q.ch)===v),ok=P.filter(q=>QRES[q.id]===1).length;return`<button data-v="${v}" aria-pressed="${QZ.ch===v}">${l}<span class="n">${ok}/${P.length}</span></button>`}).join("");
  const P=pool(),err=P.filter(q=>QRES[q.id]===0).length,neu=P.filter(q=>!(q.id in QRES)).length;
  $("#qmodes").innerHTML=MODES.map(([v,l])=>`<button data-m="${v}" aria-pressed="${QZ.mode===v}">${l}${v==="erreurs"?`<span class="n">${err}</span>`:v==="nouvelles"?`<span class="n">${neu}</span>`:""}</button>`).join("");
  $("#qzpos").textContent=QZ.order.length?`${Math.min(QZ.i+1,QZ.order.length)} / ${QZ.order.length} · ${QZ.ok} bonne${QZ.ok>1?"s":""} sur ${QZ.done}`:"";
  $("#qbar").style.width=(QZ.order.length?100*QZ.done/QZ.order.length:0)+"%";
  const a=P.filter(q=>q.id in QRES).length;$("#qstat").textContent=`Sélection : ${P.filter(q=>QRES[q.id]===1).length} réussies, ${err} ratées, ${neu} jamais faites`;
 };
 const build=()=>{let P=pool();if(QZ.mode==="erreurs")P=P.filter(q=>QRES[q.id]===0);if(QZ.mode==="nouvelles")P=P.filter(q=>!(q.id in QRES));QZ.order=P.map(q=>q.id);if(QZ.mode==="hasard")shuffle(QZ.order);QZ.i=0;QZ.ans={};QZ.ok=0;QZ.done=0;show()};
 const show=()=>{
  const box=$("#qz"),id=QZ.order[QZ.i],q=QUIZ.find(x=>x.id===id);
  if(!q){const pc=QZ.done?Math.round(100*QZ.ok/QZ.done):0;
   box.innerHTML=`<div class="qcard sheet qend">${QZ.done?`<span class="cap">Série terminée</span><div class="score-big" style="margin:10px 0"><span data-count="${QZ.ok}">${QZ.ok}</span><small> / ${QZ.done}</small></div><p class="mute">${pc>=80?"Acquis : passe au chapitre suivant ou aux flashcards.":pc>=50?"Bien : revois les erreurs, puis refais la série.":"Relis la fiche du chapitre, puis retente les erreurs."}</p>`:`<span class="cap">Rien à faire ici</span><p class="mute">${QZ.mode==="erreurs"?"Aucune erreur enregistrée dans cette sélection.":QZ.mode==="nouvelles"?"Tu as déjà fait toutes les questions de cette sélection.":"Aucune question dans cette sélection."}</p>`}
   <div class="cta">${QZ.done?`<button class="btn ghost" id="qprev">${ico("back")}Revoir la dernière</button>`:""}<button class="btn primary" id="qagain">Recommencer</button>${pool().some(x=>QRES[x.id]===0)?`<button class="btn" id="qerr">Revoir mes erreurs</button>`:""}</div></div>`;countUp(box);
   $("#qagain").onclick=()=>{if(QZ.mode!=="hasard")QZ.mode="ordre";build()};$("#qerr")&&($("#qerr").onclick=()=>{QZ.mode="erreurs";build()});$("#qprev")&&($("#qprev").onclick=back);draw();return}
  const past=QZ.ans?.[QZ.i],vf=q.c.length===2&&q.c[0]==="Vrai",perm=past?past.perm:vf?[0,1]:shuffle(q.c.map((_,i)=>i));
  box.innerHTML=`<div class="qcard sheet">${QZ.i>0?`<button class="qback" id="qback" aria-label="Question précédente">${ico("back")}Précédente</button>`:""}<span class="cap">${q.ch?"Chapitre "+q.ch+" · "+(q.s||CH[q.ch].c):"Prérequis"}${q.id in QRES?(QRES[q.id]?" · déjà réussie":" · ratée la dernière fois"):""}</span>
   <div class="qq">${q.q}</div><div class="qch${vf?" vf":""}">${perm.map((j,n)=>`<button data-j="${j}"><i>${vf?(j?"F":"V"):"ABCD"[n]}</i><span>${q.c[j]}</span></button>`).join("")}</div>
   <div class="qexp" hidden></div><div class="qnext" hidden><span class="mute"><span class="kbd">Entrée</span> pour continuer</span><button class="btn primary" id="qnx">${QZ.i+1<QZ.order.length?"Question suivante":"Voir mon score"}${ico("arrow")}</button></div></div>`;
  mathAll(box);draw();
  $("#qback")?.addEventListener("click",back);
  if(past){paintAns(q,past.j,true);return}
  $$(".qch button",box).forEach(b=>b.addEventListener("click",()=>answer(q,+b.dataset.j,perm)));
 };
 const back=()=>{if(QZ.i<=0)return;QZ.i--;show();$("#qz").scrollIntoView({block:"nearest"})};
 const answer=(q,j,perm)=>{
  const box=$("#qz");if(box.querySelector(".qch button:disabled"))return;
  const good=j===q.r;(QZ.ans??={})[QZ.i]={j,perm};
  logQuiz(q.id,good);QZ.done++;if(good)QZ.ok++;QZ.streak=good?(QZ.streak||0)+1:0;
  if(good&&[3,5,10,15,20,30].includes(QZ.streak))toast(`${QZ.streak} bonnes réponses d'affilée`);
  paintAns(q,j,false);
 };
 const paintAns=(q,j,review)=>{
  const box=$("#qz"),good=j===q.r;
  $$(".qch button",box).forEach(b=>{const k=+b.dataset.j;b.disabled=true;b.classList.add(k===q.r?"ok":k===j?"ko":"dim");if(review)b.classList.add("still")});
  const ex=$(".qexp",box);ex.hidden=false;ex.className="qexp "+(good?"good":"bad");
  ex.innerHTML=`<b>${good?"Bonne réponse":"Pas tout à fait"}</b>${good?"":"La bonne réponse : <strong>"+q.c[q.r]+"</strong>. "}${q.e}`;mathAll(ex);
  $(".qnext",box).hidden=false;$("#qnx").onclick=()=>{QZ.i++;show();$("#qz").scrollIntoView({block:"nearest"})};if(!review)$("#qnx").focus({preventScroll:true});
  draw();
 };
 $("#qchips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;QZ.ch=b.dataset.v;store.set("qz-ch",QZ.ch);history.replaceState(null,"","#quiz"+(QZ.ch==="all"?"":"-"+QZ.ch));$("#crumb").textContent=title(cur());build()});
 $("#qmodes").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;QZ.mode=b.dataset.m;build()});
 $("#qreset").addEventListener("click",()=>{if(!confirm("Effacer tes résultats de quiz pour cette sélection ?"))return;pool().forEach(q=>delete QRES[q.id]);store.set("quiz",QRES);build()});
 KEYS=e=>{if(e.key==="ArrowLeft"&&QZ.i>0){back();return}if(e.key==="ArrowRight"&&$("#qnx")&&!$("#qz .qnext").hidden){$("#qnx").click();return}const bs=$$("#qz .qch button");const n="1234".indexOf(e.key);if(n>=0&&bs[n]&&!bs[n].disabled){bs[n].click();return}if(e.key==="Enter"&&$("#qnx")&&!$("#qz .qnext").hidden){e.preventDefault();$("#qnx").click()}};
 build();
}

/* =========================================================== flashcards : répétition espacée */
/* SM-2 simplifié : « À revoir » remet la carte dans la séance ; les intervalles grandissent avec la facilité (ef). */
function schedule(id,r){
 const t=today(),s=SRS[id]?{...SRS[id]}:{reps:0,ivl:0,ef:2.5,due:t,lapses:0};
 if(r===0){if(s.reps>0){s.lapses++;s.ef=Math.max(1.3,s.ef-.2)}s.ivl=0;s.due=t}
 else if(r===1){s.ivl=s.reps?Math.max(1,Math.round(s.ivl*1.2)):1;s.ef=Math.max(1.3,s.ef-.15)}
 else if(r===2){s.ivl=s.reps?Math.max(s.ivl+1,Math.round(Math.max(1,s.ivl)*s.ef)):1}
 else{s.ivl=s.reps?Math.max(s.ivl+2,Math.round(Math.max(1,s.ivl)*s.ef*1.3)):4;s.ef+=.15}
 if(r>0){s.reps++;s.due=t+s.ivl}
 s.last=t;return s;
}
const ivlTxt=s=>s.ivl===0?"< 10 min":s.ivl===1?"1 j":s.ivl<30?s.ivl+" j":Math.round(s.ivl/30)+" mois";
let FC={ch:store.get("fc-ch","all"),mode:"jour"};
function viewCards(m,chArg){
 if(chArg!=null){FC.ch=chArg;store.set("fc-ch",chArg)}else if(cur()==="flashcards")FC.ch="all";
 const inCh=c=>FC.ch==="all"||String(c.ch)===FC.ch;
 const opts=[["all","Toutes"],["0","Prérequis"],...[1,2,3,4,5,6].map(k=>[String(k),k+". "+CH[k].c])];
 let queue=[],pos=0,flipped=false,doneN=0;
 const hardOf=c=>{const s=SRS[c.id];return s&&(s.lapses>=1||s.ef<2.2)};
 const build=()=>{
  const t=today(),D=CARDS.filter(inCh);
  if(FC.mode==="jour"){const due=D.filter(c=>SRS[c.id]&&SRS[c.id].due<=t).sort((a,b)=>SRS[a.id].ef-SRS[b.id].ef||SRS[a.id].due-SRS[b.id].due);const neu=D.filter(c=>!SRS[c.id]).slice(0,15);queue=[...due,...neu].map(c=>c.id)}
  else if(FC.mode==="dur")queue=D.filter(hardOf).sort((a,b)=>SRS[a.id].ef-SRS[b.id].ef).map(c=>c.id);
  else queue=D.map(c=>c.id);
  pos=0;doneN=0;show();
 };
 m.innerHTML=`<div class="wrap fc">${pageHead("Flashcards",`${CARDS.length} cartes qui suivent le cours section par section. Réponds dans ta tête, retourne la carte, puis dis honnêtement comment ça s'est passé : les cartes difficiles reviennent plus tôt, les faciles s'espacent.`)}
 <div class="fc-stats sheet" id="fcs"></div>
 <div class="seg scroller" id="fcch" style="margin-bottom:8px;max-width:100%"></div><div class="seg" id="fcmode" style="margin-bottom:14px"></div>
 <div id="fcbox"></div>
 <div class="fc-meta"><span id="fcpos"></span><span><span class="kbd">Espace</span> retourner · <span class="kbd">1</span>–<span class="kbd">4</span> noter · <button id="fcreset">Réinitialiser cette sélection</button></span></div></div>`;
 const drawTop=()=>{
  const t=today(),D=CARDS.filter(inCh),due=D.filter(c=>SRS[c.id]&&SRS[c.id].due<=t).length,neu=D.filter(c=>!SRS[c.id]).length,learned=D.filter(c=>SRS[c.id]&&SRS[c.id].ivl>=7).length,hard=D.filter(hardOf).length;
  $("#fcs").innerHTML=`<div><b>${due}</b><span>à revoir aujourd'hui</span></div><div><b>${neu}</b><span>jamais vues</span></div><div><b>${hard}</b><span>difficiles</span></div><div><b>${learned}</b><span>solides (≥ 7 jours)</span></div>`;
  $("#fcch").innerHTML=opts.map(([v,l])=>{const n=CARDS.filter(c=>v==="all"||String(c.ch)===v),d=n.filter(c=>SRS[c.id]&&SRS[c.id].due<=t).length;return`<button data-v="${v}" aria-pressed="${FC.ch===v}">${l}<span class="n">${d?d+" dues":n.length}</span></button>`}).join("");
  $("#fcmode").innerHTML=[["jour","Séance du jour"],["dur","Cartes difficiles"],["tout","Tout parcourir"]].map(([v,l])=>`<button data-m="${v}" aria-pressed="${FC.mode===v}">${l}</button>`).join("");
 };
 const show=()=>{
  drawTop();flipped=false;
  const id=queue[pos],c=CARDS.find(x=>x.id===id),box=$("#fcbox");
  if(!c){box.innerHTML=`<div class="sheet qend"><span class="cap">${doneN?"Séance terminée":"Rien à revoir"}</span><p style="font-size:18px;margin:10px 0 4px">${doneN?plural(doneN,"carte revue","cartes revues")+". ":""}${FC.mode==="jour"?"Plus aucune carte due dans cette sélection.":FC.mode==="dur"?"Aucune carte difficile ici : continue la séance du jour.":"Paquet parcouru."}</p><p class="mute">Les prochaines reviendront à la date prévue. Tu peux aussi parcourir tout le paquet.</p><div class="cta"><button class="btn" id="fcall">Tout parcourir</button><a class="btn primary" href="#quiz${FC.ch==="all"?"":"-"+FC.ch}">Passer au quiz</a></div></div>`;$("#fcpos").textContent="";$("#fcall").onclick=()=>{FC.mode="tout";build()};return}
  const s=SRS[c.id];
  const prev=[0,1,2,3].map(r=>ivlTxt(schedule(c.id,r)));
  box.innerHTML=`<button class="card sheet" id="card" aria-label="Carte : appuie pour voir la réponse"><span class="cap"><span>${c.ch?"Chapitre "+c.ch+" · "+(c.s||CH[c.ch].c):"Prérequis"}</span><span>${s?(s.lapses?plural(s.lapses,"oubli"):"revue")+" · dans "+ivlTxt(s):"nouvelle"}</span></span><div class="q">${c.q}</div><div class="a">${c.a}</div><span class="tap">toucher pour retourner</span></button>
  <div id="fcact"><button class="btn primary flipbtn" id="flip">Voir la réponse <span class="kbd">Espace</span></button></div>`;
  mathAll(box);
  const card=$("#card"),act=$("#fcact");
  const flip=()=>{if(flipped)return;flipped=true;if(!CALM.matches){card.classList.add("turning");setTimeout(()=>{card.classList.add("flip");card.classList.remove("turning");card.classList.add("turned")},140)}else card.classList.add("flip");card.setAttribute("aria-label","Carte retournée");act.innerHTML=`<div class="rate" role="group" aria-label="Comment c'était ?">${[["again","À revoir"],["hard","Difficile"],["good","Bien"],["easy","Facile"]].map(([k,l],r)=>`<button class="${k}" data-r="${r}">${l}<small>${r+1} · ${prev[r]}</small></button>`).join("")}</div>`;act.querySelector("[data-r='2']").focus({preventScroll:true})};
  card.addEventListener("click",flip);$("#flip").addEventListener("click",flip);
  act.addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(b)rate(+b.dataset.r)});
  $("#fcpos").textContent=`Carte ${pos+1} sur ${queue.length}`;
  show.flip=flip;
 };
 const rate=r=>{const id=queue[pos];if(!id||!flipped||rate.busy)return;SRS[id]=schedule(id,r);saveSrs();doneN++;touchDay();
  if(r===0&&FC.mode!=="tout"){queue.splice(pos,1);queue.splice(Math.min(queue.length,pos+4),0,id)}else pos++;
  const card=$("#card");if(card&&!CALM.matches){rate.busy=true;card.classList.add(r===0?"out-back":"out");setTimeout(()=>{rate.busy=false;if(card.isConnected)show()},170)}else show()};
 $("#fcch").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;FC.ch=b.dataset.v;store.set("fc-ch",FC.ch);history.replaceState(null,"","#flashcards"+(FC.ch==="all"?"":"-"+FC.ch));$("#crumb").textContent=title(cur());build()});
 $("#fcmode").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;FC.mode=b.dataset.m;build()});
 $("#fcreset").addEventListener("click",()=>{if(!confirm("Effacer l'historique de révision des cartes de cette sélection ?"))return;CARDS.filter(inCh).forEach(c=>delete SRS[c.id]);saveSrs();build()});
 KEYS=e=>{if(e.key===" "||e.key==="Enter"){if(!flipped&&queue[pos]){e.preventDefault();show.flip?.()}return}const n="1234".indexOf(e.key);if(n>=0&&flipped){e.preventDefault();rate(n)}};
 build();
}

/* =========================================================== laboratoire */
function rngOf(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gaussOf(r){let spare=null;return()=>{if(spare!=null){const s=spare;spare=null;return s}let u=0,v=0;while(!u)u=r();v=r();const R=Math.sqrt(-2*Math.log(u));spare=R*Math.sin(2*Math.PI*v);return R*Math.cos(2*Math.PI*v)}}
const Phi=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989422804014327*Math.exp(-x*x/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p};
const fx=(x,d=3)=>Number.isFinite(x)?x.toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
const LABS=[
 ...(window.EXEMPLES?.list||[]).map(e=>({id:e.id,t:e.t,s:e.s,ch:e.ch,kind:"ex"})),
 {id:"bm",t:"Trajectoires browniennes",s:"Loi de $W_T$, enveloppe $\\pm2\\sqrt t$",ch:3},
 {id:"qv",t:"Variation quadratique",s:"$\\sum(\\Delta W)^2\\to T$ : la règle $(dW)^2=dt$",ch:"3 et 4"},
 {id:"ito",t:"Itô ou Stratonovich",s:"$\\int_0^T W\\,dW$ : point gauche ou milieu",ch:"4 et 5"},
 {id:"gbm",t:"Black–Scholes et Monte-Carlo",s:"Brownien géométrique, prix sous $\\Pt$",ch:"5 et 6"}];
let LAB={id:LABS[0].id,seed:store.get("labseed",20261),p:{}};
function viewLabo(m){
 const a=ancOn();if(a&&LABS.some(l=>l.id===a))LAB.id=a;
 const btn=l=>`<button type="button" data-l="${l.id}" aria-pressed="${LAB.id===l.id}"><b>${l.t}</b><small>${l.s} · chap. ${l.ch}</small></button>`;
 m.innerHTML=`<div class="wrap">${pageHead("Laboratoire","Des exemples animés pour voir ce que disent les énoncés du cours : devine d'abord, puis regarde. Et des simulations à graine fixe, pour expérimenter.")}
 <div class="labs"><div class="lab-list" aria-label="Exemples et simulations"><span class="cap lab-g">Exemples animés</span>${LABS.filter(l=>l.kind==="ex").map(btn).join("")}<span class="cap lab-g">Simulations</span>${LABS.filter(l=>l.kind!=="ex").map(btn).join("")}</div>
 <section class="labp sheet" id="lab" aria-live="polite"></section></div></div>`;
 math($(".lab-list",m));
 $(".lab-list",m).addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(!b)return;LAB.id=b.dataset.l;history.replaceState(null,"","#labo@"+LAB.id);$$(".lab-list button",m).forEach(x=>x.setAttribute("aria-pressed",x===b));drawLab();if(matchMedia("(max-width:1079px)").matches)$("#lab").scrollIntoView({block:"start",behavior:CALM.matches?"auto":"smooth"})});
 onCleanup(()=>{LAB.kill?.();LAB.kill=null});
 drawLab();
}
function drawLab(){
 const box=$("#lab"),L=LABS.find(l=>l.id===LAB.id)||LABS[0];
 LAB.kill?.();LAB.kill=null;
 if(L.kind==="ex"){LAB.kill=window.EXEMPLES.mount(box,L.id);return}
 const R=(k,label,min,max,step,val,fmt=v=>v)=>{LAB.p[L.id+k]??=val;return`<label class="rng"><span>${label}<output id="o-${k}">${fmt(LAB.p[L.id+k])}</output></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${LAB.p[L.id+k]}"></label>`};
 const seedCtl=`<label class="field" style="width:120px">Graine<input type="number" id="seed" value="${LAB.seed}" min="1" max="999999"></label><button class="btn" id="reseed">${ico("refresh")}Nouveau tirage</button>`;
 const desc={
  bm:{w:`Chaque courbe est une trajectoire simulée de $W$ sur $[0,1]$ : des accroissements $W_{t+h}-W_t\\sim\\N(0,h)$ indépendants, mis bout à bout. À droite, l'histogramme des points d'arrivée $W_1$ est comparé à la densité de $\\N(0,1)$.`,c:R("n","Trajectoires",1,400,1,60)+R("N","Pas de temps",20,1000,10,250),th:`<p><b>Ce que dit le cours (chap. 3).</b> $W_t\\sim\\N(0,t)$, donc $\\E W_t=0$ et $\\Var W_t=t$ : environ 95 % des trajectoires sont dans $\\pm2\\sqrt t$ à chaque instant. $W_t^2-t$ est une martingale, donc $\\E[W_1^2-1]=0$.</p>`},
  qv:{w:`Une seule trajectoire, découpée en $n$ intervalles égaux de $[0,T]$ avec $T=1$. On calcule la somme des carrés des accroissements et la somme de leurs valeurs absolues.`,c:R("n","Nombre d'intervalles n",4,20000,4,64),th:`<p><b>Ce que dit le cours (chap. 3 et 4).</b> $\\sum_i(W_{t_{i+1}}-W_{t_i})^2\\to T$ quand le pas tend vers 0 : c'est la variation quadratique, qu'on écrit $(dW)^2=dt$. La variation totale $\\sum|\\Delta W|$, elle, explose : c'est pourquoi l'intégrale de Stieltjes ne suffit pas.</p>`},
  ito:{w:`On approche $\\int_0^1W\\,dW$ par des sommes de Riemann sur une même trajectoire : en évaluant $W$ au point gauche de chaque intervalle (Itô) ou à la moyenne des deux bouts (Stratonovich, exercice 1 des anciens examens).`,c:R("n","Nombre d'intervalles n",8,20000,8,512),th:`<p><b>Ce que dit le cours.</b> Point gauche : $\\sum W_{t_i}\\Delta W_i\\to\\frac{W_1^2-1}2=\\int_0^1W\\,dW$ (formule d'Itô). Moyenne des bouts : la somme vaut exactement $\\frac{W_1^2}2$ (somme télescopique). L'écart, $\\frac12$, est la moitié de la variation quadratique.</p>`},
  gbm:{w:`$S_t=S_0e^{\\sigma W_t+(\\mu-\\sigma^2/2)t}$ sous $\\P$ (courbes fines), comparé à la moyenne théorique $S_0e^{\\mu t}$. Puis on estime le prix d'un call de strike $K$ par Monte-Carlo sous $\\Pt$, où $S_T=S_0e^{\\sigma\\Wt_T-\\sigma^2T/2}$ (taux nul, comme dans le cours).`,c:R("mu","Rendement μ",-0.3,0.5,0.01,0.1,v=>fx(+v,2))+R("sig","Volatilité σ",0.05,0.8,0.01,0.25,v=>fx(+v,2))+R("K","Strike K (S₀ = 100)",60,160,1,100)+R("n","Tirages Monte-Carlo",500,50000,500,10000),th:`<p><b>Ce que dit le cours (chap. 5 et 6).</b> $\\E S_t=S_0e^{\\mu t}$. Sous $\\Pt$ (Girsanov avec $\\lambda=-\\mu/\\sigma$), $S$ est une martingale et le prix vaut $\\Et[h(S_T)]$ : le rendement $\\mu$ n'intervient pas. Fais varier $\\mu$ : le prix Monte-Carlo ne bouge pas, la moyenne sous $\\P$ si.</p><p class="mute" style="font-size:13.5px">Comparaison : la formule fermée de Black–Scholes avec $r=0$, $C=S_0\\Phi(d_1)-K\\Phi(d_2)$, $d_{1,2}=\\frac{\\ln(S_0/K)\\pm\\sigma^2T/2}{\\sigma\\sqrt T}$. Le poly dit que ce calcul « donne la formule de Black–Scholes » sans l'écrire : elle est rappelée ici comme référence.</p>`}}[L.id];
 box.innerHTML=`<h2>${L.t}</h2><p class="what">${desc.w}</p><div class="ctrls">${desc.c}${seedCtl}</div><div class="plotbox grid-paper"><canvas id="cv" role="img" aria-label="${esc(L.t)} : simulation"></canvas></div><div class="readout" id="ro"></div><div class="theory">${desc.th}</div>
 <p class="disclaim">${ico("info")}<span>Simulation numérique : elle illustre un résultat du cours, elle ne le démontre pas. Les écarts aux valeurs théoriques viennent du nombre fini de tirages et du pas de temps.</span></p>`;
 math(box);
 const run=()=>simulate(L.id);
 box.querySelectorAll("input[type=range]").forEach(inp=>inp.addEventListener("input",()=>{LAB.p[L.id+inp.dataset.k]=+inp.value;const o=$("#o-"+inp.dataset.k);o.textContent=inp.dataset.k==="mu"||inp.dataset.k==="sig"?fx(+inp.value,2):inp.value;cancelAnimationFrame(run.r);run.r=requestAnimationFrame(run)}));
 $("#seed").addEventListener("change",e=>{LAB.seed=clamp(Math.round(+e.target.value)||1,1,999999);store.set("labseed",LAB.seed);run()});
 $("#reseed").addEventListener("click",()=>{LAB.seed=1+Math.floor(Math.random()*999998);$("#seed").value=LAB.seed;store.set("labseed",LAB.seed);run();if(!CALM.matches)$("#cv").animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:650,easing:"cubic-bezier(.23,1,.32,1)"})});
 run();
 const ro=new ResizeObserver(()=>{cancelAnimationFrame(run.r);run.r=requestAnimationFrame(run)});ro.observe($("#cv"));onCleanup(()=>ro.disconnect());
 const th=()=>run();window.addEventListener("themechange",th);onCleanup(()=>window.removeEventListener("themechange",th));
}
function simulate(id){
 const cv=$("#cv");if(!cv)return;
 const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;
 const x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 const cs=getComputedStyle(document.documentElement),C=k=>cs.getPropertyValue(k).trim();
 const ink=C("--ink"),or=C("--acc"),mute=C("--ink-3"),red=C("--red");
 const g=gaussOf(rngOf(LAB.seed)),P=k=>LAB.p[id+k];
 x.font="500 11px JetBrains Mono, monospace";x.lineJoin="round";
 const ro=$("#ro"),cell=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`;
 const pad={l:40,r:16,t:16,b:28};
 const axes=(x0,x1,y0,y1,X,Y,xl,yl)=>{x.strokeStyle=mute;x.globalAlpha=.6;x.lineWidth=1;x.beginPath();x.moveTo(X(x0),Y(y0));x.lineTo(X(x1),Y(y0));x.moveTo(X(x0),Y(y0));x.lineTo(X(x0),Y(y1));x.stroke();x.globalAlpha=1;x.fillStyle=mute;x.textAlign="right";x.textBaseline="middle";yl.forEach(v=>x.fillText(fx(v,v%1?1:0),X(x0)-6,Y(v)));x.textAlign="center";x.textBaseline="top";xl.forEach(v=>x.fillText(fx(v,v%1?1:0),X(v),Y(y0)+6))};
 if(id==="bm"){
  const n=P("n"),N=P("N"),hw=Math.min(150,W*.22),pw=W-pad.l-pad.r-hw-14;
  const X=t=>pad.l+pw*t,Y=w=>pad.t+(H-pad.t-pad.b)*(.5-w/7);
  x.fillStyle=or;x.globalAlpha=.1;x.beginPath();for(let i=0;i<=60;i++)x.lineTo(X(i/60),Y(2*Math.sqrt(i/60)));for(let i=60;i>=0;i--)x.lineTo(X(i/60),Y(-2*Math.sqrt(i/60)));x.fill();x.globalAlpha=1;
  x.setLineDash([4,4]);x.strokeStyle=or;x.lineWidth=1.2;for(const sg of[1,-1]){x.beginPath();for(let i=0;i<=60;i++)x.lineTo(X(i/60),Y(sg*2*Math.sqrt(i/60)));x.stroke()}x.setLineDash([]);
  axes(0,1,-3.5,3.5,X,Y,[0,.5,1],[-3,-2,-1,0,1,2,3]);x.strokeStyle=mute;x.globalAlpha=.35;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(1),Y(0));x.stroke();x.globalAlpha=1;
  const ends=[],inside=[];let sq=0;
  x.lineWidth=n>60?.7:1.1;x.strokeStyle=ink;x.globalAlpha=n>100?.25:n>20?.45:.8;
  for(let p=0;p<n;p++){let w=0,ok=true;x.beginPath();x.moveTo(X(0),Y(0));for(let i=1;i<=N;i++){w+=g()/Math.sqrt(N);x.lineTo(X(i/N),Y(clamp(w,-3.4,3.4)));if(Math.abs(w)>2*Math.sqrt(i/N))ok=false}x.stroke();ends.push(w);sq+=w*w;inside.push(Math.abs(w)<=2)}
  x.globalAlpha=1;
  const hx=pad.l+pw+14,nb=28,bw=7/nb,cnt=new Array(nb).fill(0);for(const e of ends){const j=Math.floor((e+3.5)/bw);if(j>=0&&j<nb)cnt[j]++}
  const full=hw*1.9;x.fillStyle=or;cnt.forEach((c,j)=>{const d=c/(n*bw),y1=Y(-3.5+(j+1)*bw),h=Y(-3.5+j*bw)-y1;x.fillRect(hx,y1+.5,Math.min(hw,d*full),Math.max(1,h-1))});
  x.strokeStyle=ink;x.lineWidth=1.6;x.beginPath();for(let i=0;i<=80;i++){const w=-3.5+7*i/80;x.lineTo(hx+Math.exp(-w*w/2)/Math.sqrt(2*Math.PI)*full,Y(w))}x.stroke();
  x.fillStyle=mute;x.textAlign="left";x.textBaseline="top";x.fillText("loi de W₁",hx,pad.t-12>0?pad.t-12:2);
  const mean=ends.reduce((a,b)=>a+b,0)/n,v=ends.reduce((a,b)=>a+(b-mean)**2,0)/Math.max(1,n-1);
  ro.innerHTML=cell("Moyenne de W₁ (théorie : 0)",fx(mean))+cell("Variance de W₁ (théorie : 1)",fx(v))+cell("Moyenne de W₁² − 1 (théorie : 0)",fx(sq/n-1))+cell("Part avec |W₁| ≤ 2 (théorie ≈ 95,4 %)",fx(100*inside.filter(Boolean).length/n,1)+" %");
 }
 else if(id==="qv"){
  const n=P("n"),dW=[];let w=0;const path=[0];for(let i=0;i<n;i++){const d=g()/Math.sqrt(n);dW.push(d);w+=d;path.push(w)}
  const qv=[0],tv=[0];for(let i=0;i<n;i++){qv.push(qv[i]+dW[i]**2);tv.push(tv[i]+Math.abs(dW[i]))}
  const ymax=Math.max(1.6,...path.map(Math.abs))*1.1;
  const X=t=>pad.l+(W-pad.l-pad.r)*t,Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v+ymax)/(2*ymax));
  axes(0,1,-ymax,ymax,X,Y,[0,.5,1],[-1,0,1]);
  x.setLineDash([3,4]);x.strokeStyle=mute;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(1),Y(1));x.stroke();x.setLineDash([]);
  x.strokeStyle=ink;x.lineWidth=1;x.globalAlpha=.55;x.beginPath();path.forEach((v,i)=>x.lineTo(X(i/n),Y(v)));x.stroke();x.globalAlpha=1;
  x.strokeStyle=or;x.lineWidth=2.2;x.beginPath();qv.forEach((v,i)=>x.lineTo(X(i/n),Y(v)));x.stroke();
  x.fillStyle=or;x.textAlign="left";x.textBaseline="bottom";x.fillText("Σ(ΔW)² jusqu'à t",X(.04),Y(Math.min(ymax*.9,1.15)));x.fillStyle=mute;x.fillText("droite y = t",X(.66),Y(.62));x.fillStyle=ink;x.fillText("W_t",X(.02),Y(path[Math.round(n*.06)]||0)-6);
  ro.innerHTML=cell("Σ (ΔW)² (théorie : T = 1)",fx(qv[n]))+cell("Σ |ΔW| (variation totale)",fx(tv[n],2))+cell("Σ |ΔW| / √n (≈ √(2/π) ≈ 0,798)",fx(tv[n]/Math.sqrt(n)))+cell("n intervalles",n.toLocaleString("fr-FR"));
 }
 else if(id==="ito"){
  const n=P("n");let w=0;const Wp=[0];for(let i=0;i<n;i++){w+=g()/Math.sqrt(n);Wp.push(w)}
  const left=[0],mid=[0];for(let i=0;i<n;i++){const d=Wp[i+1]-Wp[i];left.push(left[i]+Wp[i]*d);mid.push(mid[i]+(Wp[i]+Wp[i+1])/2*d)}
  const ito=Wp.map((v,i)=>(v*v-i/n)/2),str=Wp.map(v=>v*v/2);
  const all=[...left,...mid,...ito,...Wp];const lo=Math.min(-.6,...all)*1.1,hi=Math.max(.8,...all)*1.1;
  const X=t=>pad.l+(W-pad.l-pad.r)*t,Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-lo)/(hi-lo));
  axes(0,1,lo,hi,X,Y,[0,.5,1],[Math.ceil(lo),0,Math.floor(hi)].filter((v,i,a)=>a.indexOf(v)===i));
  x.strokeStyle=mute;x.globalAlpha=.4;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(1),Y(0));x.stroke();x.globalAlpha=1;
  const line=(arr,col,wd,dash)=>{x.setLineDash(dash||[]);x.strokeStyle=col;x.lineWidth=wd;x.beginPath();arr.forEach((v,i)=>x.lineTo(X(i/n),Y(v)));x.stroke();x.setLineDash([])};
  x.globalAlpha=.35;line(Wp,ink,1);x.globalAlpha=1;
  line(mid,ink,2);line(left,or,2.2);line(ito,or,1.2,[4,3]);
  const lbl=(t,v,txt,col)=>{x.fillStyle=col;x.textAlign="right";x.textBaseline="bottom";x.fillText(txt,X(t),Y(v)-5)};
  lbl(1,mid[n],"Stratonovich (milieu)",ink);lbl(1,left[n]-(Math.abs(left[n]-mid[n])<.15?.25:0),"Itô (point gauche)",or);
  ro.innerHTML=cell("Somme au point gauche",fx(left[n]))+cell("(W₁² − 1) / 2  (Itô)",fx(ito[n]))+cell("Somme au milieu",fx(mid[n]))+cell("W₁² / 2  (Stratonovich)",fx(str[n]))+cell("Écart des deux sommes (→ 1/2)",fx(mid[n]-left[n]));
 }
 else{
  const mu=P("mu"),sg=P("sig"),K=P("K"),nmc=P("n"),S0=100,T=1,N=200,np=40;
  const paths=[];let mx=S0*1.3,mn=S0*.7;
  for(let p=0;p<np;p++){let w=0;const a=[S0];for(let i=1;i<=N;i++){w+=g()/Math.sqrt(N);const t=i/N,s=S0*Math.exp(sg*w+(mu-sg*sg/2)*t);a.push(s)}paths.push(a);for(const v of a){if(v>mx)mx=v;if(v<mn)mn=v}}
  mx=Math.min(mx,S0*3.2);mn=Math.max(mn,S0*.2);
  const X=t=>pad.l+(W-pad.l-pad.r)*t,Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-mn)/(mx-mn));
  axes(0,1,mn,mx,X,Y,[0,.5,1],[Math.round(mn/10)*10,100,Math.round(mx/10)*10].filter((v,i,a)=>v>=mn&&v<=mx&&a.indexOf(v)===i));
  x.strokeStyle=ink;x.lineWidth=.8;x.globalAlpha=.3;for(const a of paths){x.beginPath();a.forEach((v,i)=>x.lineTo(X(i/N),Y(clamp(v,mn,mx))));x.stroke()}x.globalAlpha=1;
  x.strokeStyle=or;x.lineWidth=2.4;x.beginPath();for(let i=0;i<=N;i++)x.lineTo(X(i/N),Y(clamp(S0*Math.exp(mu*i/N),mn,mx)));x.stroke();
  x.setLineDash([5,4]);x.strokeStyle=red;x.lineWidth=1.2;x.beginPath();x.moveTo(X(0),Y(clamp(K,mn,mx)));x.lineTo(X(1),Y(clamp(K,mn,mx)));x.stroke();x.setLineDash([]);
  x.fillStyle=or;x.textAlign="left";x.textBaseline="bottom";x.fillText("S₀ e^{μt}",X(.02),Y(clamp(S0*Math.exp(mu*.02),mn,mx))-8);x.fillStyle=red;x.textAlign="right";x.fillText("K",X(1)-4,Y(clamp(K,mn,mx))-4);
  let sP=0,sQ=0,sQ2=0;for(let i=0;i<nmc;i++){const z=g();sP+=S0*Math.exp(sg*z*Math.sqrt(T)+(mu-sg*sg/2)*T);const pay=Math.max(0,S0*Math.exp(sg*z*Math.sqrt(T)-sg*sg*T/2)-K);sQ+=pay;sQ2+=pay*pay}
  const price=sQ/nmc,se=Math.sqrt(Math.max(0,sQ2/nmc-price*price)/nmc),d1=(Math.log(S0/K)+sg*sg*T/2)/(sg*Math.sqrt(T)),bs=S0*Phi(d1)-K*Phi(d1-sg*Math.sqrt(T));
  ro.innerHTML=cell("E[S₁] sous P, estimé",fx(sP/nmc,2))+cell("S₀ e^{μ} (cours)",fx(S0*Math.exp(mu),2))+cell("Prix du call, Monte-Carlo sous P̃",fx(price,3)+" ± "+fx(1.96*se,3))+cell("Formule fermée (r = 0), référence",fx(bs,3));
 }
}

/* =========================================================== plan en 7 jours */
function viewPlan(m){
 const days=planDays(),ci=currentDay(days),ed=store.get("examDate",null),t=today();
 const tot=days.reduce((s,d)=>s+d.n,0),done=days.reduce((s,d)=>s+d.done,0);
 const T=(d,x)=>{const key=taskKey(d,x),auto=autoDone(x[0]),ok=TASKS.has(key)||auto;return`<label class="task${ok?" ok":""}"><input type="checkbox" data-k="${esc(key)}"${ok?" checked":""}${auto?" disabled":""}><span><a class="lnk" href="#${x[0]}">${x[1]}</a>${auto?`<span class="auto" title="Détecté automatiquement à partir de ta progression">auto</span>`:x[0]!=="plan"&&!ok?` <span class="mute mono" style="font-size:11.5px">≈ ${minTxt(estimate(x[0]))}</span>`:""}</span></label>`};
 m.innerHTML=`<div class="wrap">${pageHead("Plan en 7 jours","Un chapitre par jour : le cours le matin, méthodes et exercices l'après-midi, la fiche de mémoire le soir. J7, l'examen blanc. La plupart des tâches se cochent seules.")}
 <div class="sheet panel" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center"><div style="flex:1;min-width:220px"><span class="cap">Avancement</span><div style="display:flex;gap:12px;align-items:center;margin-top:6px"><div style="flex:1">${track(pct(done,tot))}</div><b class="mono">${done}/${tot}</b></div></div>
 <span class="mute" style="font-size:14px">${ed?`Calé sur l'examen du ${new Date(dayOf(ed)*864e5).toLocaleDateString("fr-FR",{day:"numeric",month:"long",timeZone:"UTC"})}.`:`Pas de date d'examen : <a href="#accueil@examdate">l'indiquer</a> pour dater chaque jour.`}</span></div>
 <div class="plan">${days.map((d,i)=>{const late=d.date!=null&&d.date<t&&d.done<d.n;const weakHere=i>0&&i<7?weakTopics().filter(w=>w.href.endsWith("-"+i)||w.t.startsWith("Chapitre "+i)).slice(0,2):[];
  return`<section class="day sheet${i===ci?" cur":""}" id="day-${i}">${d.n&&d.done===d.n?`<span class="stamp" aria-hidden="true">Bouclé</span>`:""}<div class="d"><b>${d.d}</b><small>${d.date!=null?fmtDay(d.date):d.exam?"tout le cours":d.d==="Veille"?"une heure":"une journée"}${i===ci?" · aujourd'hui":""}</small>${track(pct(d.done,d.n),"sm")}</div>
  <div><h3>${d.t}</h3><div class="slots"><div class="slot"><span class="cap">Matin</span>${d.m.map(x=>T(d,x)).join("")}</div><div class="slot"><span class="cap">Après-midi</span>${d.a.map(x=>T(d,x)).join("")}</div><div class="slot"><span class="cap">Soir</span>${d.s.map(x=>T(d,x)).join("")}</div></div>
  ${late?`<p class="lag">${plural(d.n-d.done,"tâche non faite","tâches non faites")} ce jour-là : à rattraper.</p>`:""}${weakHere.length?`<p class="mute" style="font-size:13px;margin:8px 0 0">À reprendre : ${weakHere.map(w=>`<a href="${w.href}">${esc(w.t)}</a>`).join(" · ")}</p>`:""}</div></section>`}).join("")}</div></div>`;
 math(m);
 $$(".task input",m).forEach(c=>c.addEventListener("change",()=>{const k=c.dataset.k,was=c.closest(".day").querySelector(".stamp");c.checked?(TASKS.add(k),touchDay()):TASKS.delete(k);store.set("tasks",[...TASKS]);go();
  const nc=$$(".task input",m).find(x=>x.dataset.k===k);if(nc?.checked){nc.closest(".task").classList.add("just");const st=nc.closest(".day").querySelector(".stamp");if(st&&!was)st.classList.add("just")}}));
}

/* =========================================================== crédits */
function viewCredits(m){
 m.innerHTML=`<div class="wrap read">${pageHead("Crédits","")}<p>Toutes les images viennent de Wikimedia Commons, sous licence libre ou dans le domaine public.</p><ul class="credits">${CRED.map(c=>`<li><b>${esc(c.legende)}</b> · ${esc(c.auteur)} · ${esc(c.licence)} · <a href="${esc(c.source)}">source</a></li>`).join("")}</ul><p class="mute">Contenu mathématique : d'après le poly « Calcul stochastique pour la finance », ses exercices corrigés et les annales. Les exercices externes sont adaptés de D. Lamberton et B. Lapeyre, <em>Introduction au calcul stochastique appliqué à la finance</em>.</p>
 <h2 style="font-size:18px;margin:32px 0 8px">Tes données</h2><p class="mute">Ta progression est enregistrée uniquement dans ce navigateur. Tu peux l'exporter pour la transférer sur un autre appareil.</p><div class="toolbar"><button class="btn" id="exp">Exporter ma progression</button><label class="btn" style="cursor:pointer">Importer<input type="file" id="imp" accept="application/json" hidden></label><button class="btn ghost" id="wipe">Tout effacer</button></div></div>`;
 $("#exp").addEventListener("click",()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("sto-"))o[k]=localStorage.getItem(k)}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));a.download="calcul-sto-progression.json";a.click()});
 $("#imp").addEventListener("change",async e=>{try{const o=JSON.parse(await e.target.files[0].text());for(const[k,v]of Object.entries(o))if(k.startsWith("sto-"))localStorage.setItem(k,v);toast("Progression importée");setTimeout(()=>location.reload(),600)}catch(err){toast("Fichier illisible : choisis un export de ce site.")}});
 $("#wipe").addEventListener("click",()=>{if(confirm("Effacer toute ta progression sur cet appareil ? C'est définitif.")){Object.keys(localStorage).filter(k=>k.startsWith("sto-")).forEach(k=>localStorage.removeItem(k));location.reload()}});
}

/* =========================================================== chargement */
async function getJSON(url,label){
 const r=await fetch(url);if(!r.ok)throw new Error(url);
 if(!label||!r.body||!r.body.getReader)return r.json();
 const total=+r.headers.get("content-length")||0,rd=r.body.getReader();let n=0;const parts=[];
 for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;const el=$("#loading");if(el)el.textContent=total?`Chargement du cours… ${pct(n,total)} %`:`Chargement du cours… ${Math.round(n/1024)} Ko`}
 const b=new Uint8Array(n);let o=0;for(const p of parts){b.set(p,o);o+=p.length}
 return JSON.parse(new TextDecoder().decode(b));
}
Promise.all([getJSON("contenu.json",1),getJSON("flashcards.json"),getJSON("credits.json").catch(()=>[]),getJSON("quiz.json").catch(()=>[])]).then(([p,c,cr,qz])=>{
 PAGES=p;CARDS=c;CRED=cr;QUIZ=qz;PAGES.forEach(x=>BY[x.id]=x);buildIndex();
 const wait=(n=0)=>window.renderMathInElement||n>100?go():setTimeout(()=>wait(n+1),50);wait();
}).catch(()=>{const el=$("#loading");if(el)el.innerHTML=`Le cours n'a pas pu se charger. Vérifie ta connexion puis <a href="">recharge la page</a>.`});
})();

/* Figures du cours.
   Chaque figure est posée juste sous la définition ou la proposition qu'elle illustre (repérée par l'intitulé de
   l'encadré) et ne dit rien de plus que l'énoncé : les valeurs « d'exemple » sont annoncées comme telles.
   Les figures sont en SVG, dessinées à la largeur réelle de la colonne, et ne se calculent qu'en arrivant à l'écran.
   Dépend de window.STO (app.js) pour le rendu KaTeX des légendes. */
(()=>{
"use strict";
const CALM=matchMedia("(prefers-reduced-motion: reduce)");
let UID=0;
const uid=()=>"fg"+(++UID);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let s=null;return()=>{if(s!=null){const v=s;s=null;return v}let u=0;while(!u)u=r();const v=r(),R=Math.sqrt(-2*Math.log(u));s=R*Math.sin(2*Math.PI*v);return R*Math.cos(2*Math.PI*v)}}
const newSeed=()=>1+Math.floor(Math.random()*999998);
const fr=(v,d=2)=>{if(!isFinite(v))return"–";const r=Math.round(v*10**d)/10**d;return(Object.is(r,-0)?0:r).toLocaleString("fr-FR",{maximumFractionDigits:d})};
const fx=(v,d=2)=>(Math.round(v*10**d)/10**d).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});
const ease=k=>1-Math.pow(1-k,3);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function tween(ms,fn,done){if(CALM.matches){fn(1);done&&done();return()=>{}}let id,t0;const step=t=>{t0??=t;const k=Math.min(1,(t-t0)/ms);fn(ease(k));if(k<1)id=requestAnimationFrame(step);else done&&done()};id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id)}
function bm(n,T,seed){const g=gauss(rng(seed)),s=Math.sqrt(T/n),w=[0];for(let i=0;i<n;i++)w.push(w[i]+g()*s);return w}
function walk(n,p,r){const v=[0];for(let i=0;i<n;i++)v.push(v[i]+(r()<p?1:-1));return v}
const nd=(x,m=0,v=1)=>Math.exp(-((x-m)**2)/(2*v))/Math.sqrt(2*Math.PI*v);

/* repère : X, Y envoient les valeurs dans le dessin */
function frame(x,y,w,h,x0,x1,y0,y1){return{x,y,w,h,x0,x1,y0,y1,X:v=>x+w*(v-x0)/(x1-x0),Y:v=>y+h*(1-(v-y0)/(y1-y0))}}
function axes(f,{xt=[],yt=[],zero=false,xd=2,yd=2}={}){
 let s=`<line class="ax" x1="${f.x}" x2="${f.x+f.w}" y1="${f.y+f.h}" y2="${f.y+f.h}"/><line class="ax" x1="${f.x}" x2="${f.x}" y1="${f.y}" y2="${f.y+f.h}"/>`;
 if(zero&&f.y0<0&&f.y1>0)s+=`<line class="ax0" x1="${f.x}" x2="${f.x+f.w}" y1="${f.Y(0)}" y2="${f.Y(0)}"/>`;
 yt.forEach(v=>s+=`<text class="tk" x="${f.x-5}" y="${f.Y(v)+3.5}" text-anchor="end">${fr(v,yd)}</text>`);
 xt.forEach(v=>s+=`<text class="tk" x="${f.X(v)}" y="${f.y+f.h+13}" text-anchor="middle">${fr(v,xd)}</text>`);
 return s;
}
const P=(f,arr,xs)=>arr.map((v,i)=>(i?"L":"M")+f.X(xs(i)).toFixed(1)+" "+f.Y(v).toFixed(1)).join("");
/* une courbe ; « dr » : elle se trace à l'arrivée */
const curve=(f,arr,xs,cls,d=0,draw=true)=>`<path class="${cls}${draw?" dr":""}" ${draw?'pathLength="1"':""} style="--d:${d}s" d="${P(f,arr,xs)}"/>`;
const stairs=(f,arr,xs,cls,d=0)=>{let s="";arr.forEach((v,i)=>{s+=i?`L${f.X(xs(i)).toFixed(1)} ${f.Y(arr[i-1]).toFixed(1)}L${f.X(xs(i)).toFixed(1)} ${f.Y(v).toFixed(1)}`:`M${f.X(xs(0)).toFixed(1)} ${f.Y(v).toFixed(1)}`});return`<path class="${cls} dr" pathLength="1" style="--d:${d}s" d="${s}"/>`};
const clip=(f,id)=>`<clipPath id="${id}"><rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}"/></clipPath>`;
const txt=(x,y,s,cls="lb",anchor="start",d=null)=>`<text class="${cls}${d!=null?" fi":""}"${d!=null?` style="--d:${d}s"`:""} x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const svg=(W,H,label,body)=>`<svg class="fg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">${body}</svg>`;
const seg=(name,opts,cur)=>`<div class="seg" role="group" aria-label="${name}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join("")}</div>`;
const segOn=(root,fn)=>root.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b)return;root.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b.dataset.v)});
const range=(k,label,min,max,step,val,fmt=v=>v)=>`<label class="rng"><span>${label}<output data-o="${k}">${fmt(val)}</output></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const btnNew=`<button type="button" class="btn sm ghost" data-a="new">Nouveau tirage</button>`;
const onNew=(ctrl,st,redraw)=>ctrl.querySelector("[data-a=new]")?.addEventListener("click",()=>{st.seed=newSeed();st.cache=null;redraw(true)});

/* sondes : ce que le curseur peut lire sur une figure.
   probe(st, zone, repère-des-x, nom-de-x, séries, lignes-en-plus) ; une série porte son propre repère (figures à étages). */
const probe=(st,a,fx,xl,series,extra)=>{(st.pr??=[]).push({a,fx,xl,s:series,extra})};
const sr=(n,f,xs,ys,c,o={})=>({n,f,xs,ys,c,...o});
const SF=(n,f,fn,c,o={})=>({n,f,fn,c,...o});
const nl="&#10;";
function valAt(s,x){
 if(s.fn)return s.fn(x);
 const xs=s.xs,ys=s.ys,n=xs.length;if(!n)return null;
 if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];
 let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(xs[m]<=x)lo=m;else hi=m}
 if(s.step)return ys[lo];
 const k=(x-xs[lo])/(xs[hi]-xs[lo]);return ys[lo]+(ys[hi]-ys[lo])*k;
}
const COLV={ink:"var(--ink)",acc:"var(--acc)",red:"var(--red)",mute:"var(--ink-3)",green:"var(--green)"};
function hover(art,st,spec){
 let raf=0,last=null;
 const tip=()=>{let t=art.querySelector(".fg-tip");if(!t){t=document.createElement("div");t.className="fg-tip";t.setAttribute("aria-hidden","true");art.appendChild(t)}return t};
 const hide=()=>{art.querySelector(".fg-hov")?.remove();const t=art.querySelector(".fg-tip");if(t)t.classList.remove("show")};
 const place=(t,e)=>{const r=art.getBoundingClientRect();let x=e.clientX-r.left+14,y=e.clientY-r.top+14;t.classList.add("show");const tw=t.offsetWidth,th=t.offsetHeight;if(x+tw>r.width-4)x=e.clientX-r.left-tw-14;if(x<0)x=4;if(y+th>r.height)y=Math.max(0,e.clientY-r.top-th-12);t.style.transform=`translate(${x}px,${y}px)`};
 const show=e=>{
  const svgEl=art.querySelector("svg.fg");if(!svgEl)return;
  const el=e.target.closest?.("[data-tip]");
  if(el&&art.contains(el)){art.querySelector(".fg-hov")?.remove();const t=tip();t.innerHTML=el.dataset.tip.split("\n").map((l,i)=>i?`<span>${l}</span>`:`<b>${l}</b>`).join("");place(t,e);return}
  const r=svgEl.getBoundingClientRect(),W=+svgEl.getAttribute("width"),H=+svgEl.getAttribute("height"),sx=(e.clientX-r.left)*W/r.width,sy=(e.clientY-r.top)*H/r.height;
  const p=(st.pr||[]).find(p=>sx>=p.a.x-2&&sx<=p.a.x+p.a.w+2&&sy>=p.a.y-8&&sy<=p.a.y+p.a.h+8);
  if(!p){hide();return}
  const f=p.fx;let xv=clamp(f.x0+(sx-f.x)/f.w*(f.x1-f.x0),Math.min(f.x0,f.x1),Math.max(f.x0,f.x1));if(p.xd===0)xv=Math.round(xv);const X=f.X(xv);
  let g=`<line class="hx" x1="${X}" x2="${X}" y1="${p.a.y}" y2="${p.a.y+p.a.h}"/>`,rows="";
  p.s.forEach(s=>{const y=valAt(s,xv);if(y==null||!isFinite(y))return;
   if(!s.nodot&&y>=Math.min(s.f.y0,s.f.y1)&&y<=Math.max(s.f.y0,s.f.y1))g+=`<circle class="hd" cx="${X}" cy="${s.f.Y(y)}" r="4" style="fill:${COLV[s.c]||COLV.ink}"/>`;
   rows+=`<span><i style="background:${COLV[s.c]||COLV.ink}"></i>${s.n}<em>${s.fmt?s.fmt(y):fx(y,s.d??2)}</em></span>`});
  (p.extra?.(xv)||[]).forEach(l=>rows+=`<span class="x">${l}</span>`);
  let h=svgEl.querySelector(".fg-hov");if(!h){h=document.createElementNS("http://www.w3.org/2000/svg","g");h.setAttribute("class","fg-hov");svgEl.appendChild(h)}h.innerHTML=g;
  const t=tip();t.innerHTML=`<b>${p.xl} = ${p.xfmt?p.xfmt(xv):fx(xv,p.xd??2)}</b>${rows}`;place(t,e);
 };
 const move=e=>{last=e;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(last)show(last)})};
 art.addEventListener("pointermove",move);art.addEventListener("pointerdown",move);
 art.addEventListener("pointerleave",()=>{last=null;hide()});
 return hide;
}

const LIST=[];
const add=(page,box,o)=>LIST.push({page,box,...o});

/* ==================================================================== chapitre 1 */
add("cours-1","Définition 1.1",{alt:"Probabilité conditionnelle : on ne garde que B",
 cap:"Dans le premier cadre, $\\P(A\\cap B)$ est la part de $\\Omega$ occupée par la zone bleue. Sachant $B$, on ne regarde plus que $B$, qu'on agrandit pour qu'il pèse 1 : la même zone pèse alors $\\frac{\\P(A\\cap B)}{\\P(B)}=\\P(A\\mid B)$.",
 draw(W){
  const nar=W<540,pw=nar?W-20:(W-70)/2,ph=170,H=nar?2*ph+44:ph+30,cid=uid();
  const cx=10+pw/2,cy=14+ph/2,a={x:cx-38,rx:Math.min(80,pw*.3),ry:56},b={x:cx+38,rx:Math.min(72,pw*.27),ry:52};
  const shapes=`<ellipse class="ea" data-tip="A${nl}sa part de Ω : ℙ(A)" cx="${a.x}" cy="${cy}" rx="${a.rx}" ry="${a.ry}"/><ellipse class="eb" data-tip="B${nl}sa part de Ω : ℙ(B)${nl}sachant B, c'est le nouvel univers" cx="${b.x}" cy="${cy}" rx="${b.rx}" ry="${b.ry}"/><ellipse class="eab" data-tip="A ∩ B${nl}part de Ω : ℙ(A ∩ B)${nl}part de B : ℙ(A | B)" clip-path="url(#${cid})" cx="${a.x}" cy="${cy}" rx="${a.rx}" ry="${a.ry}"/>`;
  let s=`<defs><clipPath id="${cid}"><ellipse cx="${b.x}" cy="${cy}" rx="${b.rx}" ry="${b.ry}"/></clipPath></defs>`;
  s+=`<rect class="omega" x="10" y="14" width="${pw}" height="${ph-10}" rx="3"/>`+shapes+txt(18,32,"Ω","lb it")+txt(a.x-a.rx*.55,cy-a.ry*.5,"A","lb it")+txt(b.x+b.rx*.45,cy-b.ry*.5,"B","lb it");
  const p2x=nar?10:pw+60,p2y=nar?ph+30:14,k=Math.min((pw-30)/(2*b.rx),(ph-30)/(2*b.ry)),tx=p2x+pw/2-k*b.x,ty=p2y+(ph-10)/2-k*cy;
  if(!nar)s+=`<g class="fi" style="--d:.35s"><path class="arrow" d="M${pw+18} ${cy} L${pw+48} ${cy}"/><path class="arrowh" d="M${pw+42} ${cy-5} L${pw+49} ${cy} L${pw+42} ${cy+5}"/>${txt(pw+33,cy-10,"÷ ℙ(B)","tk","middle")}</g>`;
  else s+=txt(W/2,ph+20,"↓ on ne garde que B, renormalisé par ℙ(B)","tk","middle",.35);
  s+=`<g class="fi" style="--d:.5s"><rect class="omega2" x="${p2x}" y="${p2y}" width="${pw}" height="${ph-10}" rx="3"/><g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(3)})"><ellipse class="eb2" data-tip="B, agrandi${nl}il pèse maintenant 1" vector-effect="non-scaling-stroke" cx="${b.x}" cy="${cy}" rx="${b.rx}" ry="${b.ry}"/><ellipse class="eab" clip-path="url(#${cid})" cx="${a.x}" cy="${cy}" rx="${a.rx}" ry="${a.ry}"/></g>${txt(p2x+8,p2y+18,"Sachant B : B pèse 1","lb")}</g>`;
  return svg(W,H,this.alt,s);
 }});

add("cours-1","Proposition 1.3",{alt:"Probabilités totales et Bayes en mosaïque",
 cap:"Valeurs d'exemple. Chaque colonne est un $B_i$, de largeur $\\P(B_i)$ ; sa partie colorée a pour hauteur $\\P(A\\mid B_i)$, donc pour aire $\\P(A\\mid B_i)\\P(B_i)$. La somme des aires colorées est $\\P(A)$ ; la part d'une colonne dans ce total est $\\P(B_j\\mid A)$. Touche une colonne.",
 init:()=>({sel:2}),
 draw(W,st){
  const PB=[.4,.3,.2,.1],PA=[.2,.5,.7,.9],j=st.sel,tot=PB.reduce((s,b,i)=>s+b*PA[i],0);
  const side=W>=460,mw=side?W-150:W-50,H=250,f={x:36,y:14,w:mw,h:170};
  let s=`<line class="ax" x1="${f.x}" x2="${f.x}" y1="${f.y}" y2="${f.y+f.h}"/>`+txt(f.x-5,f.y+4,"1","tk","end")+txt(f.x-5,f.y+f.h,"0","tk","end");
  let x=f.x+2;
  PB.forEach((b,i)=>{const w=b*(mw-2)-3,hA=PA[i]*f.h,on=i===j;
   s+=`<g class="col" data-i="${i}" tabindex="0" role="button" aria-label="B${i+1}" data-tip="B${["₁","₂","₃","₄"][i]}${nl}ℙ(B) = ${fr(b,1)}${nl}ℙ(A | B) = ${fr(PA[i],1)}${nl}aire ℙ(A ∩ B) = ${fr(b*PA[i],2)}"><rect class="cell${on?" on":""}" x="${x}" y="${f.y}" width="${w}" height="${f.h}"/><rect class="pa gr${on?" on":""}" style="--d:${.1+i*.1}s" x="${x}" y="${f.y+f.h-hA}" width="${w}" height="${hA}"/>`
    +txt(x+w/2,f.y+f.h+15,`B${["₁","₂","₃","₄"][i]}`,"lb it","middle")+txt(x+w/2,f.y+f.h+29,fr(b,1),"tk","middle")
    +(w>34?txt(x+w/2,f.y+f.h-hA-6,fr(PA[i],1),"tk","middle"):"")+`</g>`;x+=w+3});
  if(side){const bx=W-80,g=f.h;let y=f.y+f.h;s+=txt(bx+16,f.y+10,"ℙ(A)","lb","middle");
   PB.forEach((b,i)=>{const h=b*PA[i]*g;y-=h;s+=`<rect class="pa gr${i===j?" on":""}" style="--d:${.6+i*.1}s" x="${bx}" y="${y}" width="32" height="${h}"/>`});
   s+=txt(bx+16,y-6,fx(tot,2),"tk","middle")}
  s+=txt(f.x,H-8,`ℙ(B${["₁","₂","₃","₄"][j]} | A) = ${fx(PB[j]*PA[j],2)} / ${fx(tot,2)} = ${fx(PB[j]*PA[j]/tot,2)}`,"lb acc");
  return svg(W,H,this.alt,s);
 },
 after(art,st,W,redraw){art.querySelectorAll(".col").forEach(g=>{const go=()=>{st.sel=+g.dataset.i;redraw(false)};g.addEventListener("click",go);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}})})}});

add("cours-1","Définition 1.10",{alt:"Densité conditionnelle : une tranche de la densité jointe",
 cap:"Exemple : un couple gaussien centré réduit de corrélation 0,6. On coupe la densité jointe à la hauteur $Y=y$ (trait rouge). En pointillés, la tranche $x\\mapsto f_{X,Y}(x,y)$ ; en trait plein, la même tranche divisée par $f_Y(y)$ pour avoir une aire 1 : c'est $f_X(x\\mid Y=y)$, de moyenne $\\E(X\\mid Y=y)$. Les pointillés sur la carte tracent $y\\mapsto\\E(X\\mid Y=y)$.",
 init:()=>({y:.8}),
 ctrl:st=>range("y","Valeur observée $y$",-2,2,.05,st.y,v=>fx(+v,2)),
 bindCtrl(c,st,redraw){const i=c.querySelector("input");i.addEventListener("input",()=>{st.y=+i.value;c.querySelector("[data-o=y]").textContent=fx(st.y,2);redraw(false)});st.setY=y=>{y=clamp(Math.round(y*20)/20,-2,2);if(y===st.y)return;st.y=y;i.value=y;c.querySelector("[data-o=y]").textContent=fx(y,2);redraw(false)}},
 after(art,st){if(st.bound)return;st.bound=1;let down=false;const at=e=>{const sv=art.querySelector("svg.fg"),f=st.map;if(!sv||!f)return;const r=sv.getBoundingClientRect(),W=+sv.getAttribute("width"),sx=(e.clientX-r.left)*W/r.width,sy=(e.clientY-r.top)*W/r.width;if(sx<f.x||sx>f.x+f.w||sy<f.y||sy>f.y+f.h)return;st.setY(f.y0+(1-(sy-f.y)/f.h)*(f.y1-f.y0))};
  art.addEventListener("pointerdown",e=>{down=true;at(e)});art.addEventListener("pointermove",e=>{if(down||e.pointerType==="mouse")at(e)});addEventListener("pointerup",()=>down=false)},
 draw(W,st){
  const r=.6,j=(x,y)=>Math.exp(-(x*x-2*r*x*y+y*y)/(2*(1-r*r)))/(2*Math.PI*Math.sqrt(1-r*r));
  const nar=W<560,sz=nar?Math.min(W-60,260):Math.min(260,W*.42),H=nar?sz+230:sz+40;
  const f=frame(36,10,sz,sz,-3,3,-3,3),xs=[];for(let i=0;i<=120;i++)xs.push(-3+6*i/120);
  const slice=y=>xs.map(x=>j(x,y)),fy=y=>{let s=0;const d=6/120;xs.forEach(x=>s+=j(x,y)*d);return s},cm=y=>{const sl=slice(y),Z=fy(y);let m=0;xs.forEach((x,i)=>m+=x*sl[i]/Z*(6/120));return m};
  let s="",n=30,c=6/n,mx=j(0,0);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){const x=-3+(a+.5)*c,y=-3+(b+.5)*c,v=j(x,y)/mx;if(v<.02)continue;s+=`<rect class="hm" x="${f.X(x-c/2).toFixed(1)}" y="${f.Y(y+c/2).toFixed(1)}" width="${(f.w/n+.4).toFixed(1)}" height="${(f.h/n+.4).toFixed(1)}" fill-opacity="${(v*.8).toFixed(2)}"/>`}
  s+=axes(f,{xt:[-2,0,2],yt:[-2,0,2]})+txt(f.x+f.w,f.y+f.h+26,"x","tk it","end")+txt(f.x-22,f.y+8,"y","tk it");
  const reg=[];for(let i=0;i<=40;i++){const y=-2.6+5.2*i/40;reg.push([cm(y),y])}
  s+=`<path class="mute dash" d="${reg.map((p,i)=>(i?"L":"M")+f.X(p[0]).toFixed(1)+" "+f.Y(p[1]).toFixed(1)).join("")}"/>`;
  const y=st.y,m=cm(y),Zy=fy(y);
  s+=`<line class="red w2" x1="${f.x}" x2="${f.x+f.w}" y1="${f.Y(y)}" y2="${f.Y(y)}"/><circle class="dot" cx="${f.X(m)}" cy="${f.Y(y)}" r="4.5"/>`;
  const g=nar?frame(36,sz+50,W-56,140,-3,3,0,.75):frame(sz+90,10,W-sz-110,sz-30,-3,3,0,.75);
  const sl=slice(y),cond=sl.map(v=>v/Zy);
  s+=axes(g,{xt:[-2,0,2],yt:[0,.25,.5],yd:2});
  s+=`<path class="mute dash" d="${P(g,sl,i=>xs[i])}"/>`+`<path class="acc w2" d="${P(g,cond,i=>xs[i])}"/>`+`<line class="ink dash" x1="${g.X(m)}" x2="${g.X(m)}" y1="${g.y}" y2="${g.y+g.h}"/>`;
  probe(st,g,g,"x",[sr("densité de X | Y = y",g,xs,cond,"acc",{d:3}),sr("densité jointe f(x, y)",g,xs,sl,"mute",{d:3})]);st.map=f;
  s+=`<rect class="maphit" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}"/>`;
  s+=txt(g.x+4,g.y+g.h+30,`densité de Y en ${fr(y,2)} : ${fx(Zy,3)}  ·  E(X | Y = ${fr(y,2)}) = ${fx(m,2)}`,"lb");
  return svg(W,H,this.alt,s);
 }});

const FLIPS=["PPP","PPF","PFP","PFF","FPP","FPF","FFP","FFF"];
const ZS={un:{t:"le 1ᵉʳ lancer",f:w=>w[0]},nb:{t:"le nombre de Pile",f:w=>[...w].filter(c=>c==="P").length},deux:{t:"les deux premiers",f:w=>w.slice(0,2)},rien:{t:"une constante",f:()=>"c"},tous:{t:"les trois",f:w=>w}};
add("cours-1","Définition 1.18",{alt:"Tribu engendrée : les blocs de l'information apportée par Z",
 cap:"$\\Omega$ : trois lancers de pièce, huit issues. Les blocs sont les $Z^{-1}(\\{z\\})$ : les issues qu'on ne sait pas distinguer en observant $Z$. $\\sigma(Z)$ est formée de toutes les unions de blocs ; plus $Z$ en dit, plus les blocs sont fins.",
 init:()=>({z:"nb",pos:null}),
 ctrl:st=>`<div><span class="cap">On observe $Z$ =</span>${seg("Variable observée",Object.entries(ZS).map(([k,v])=>[k,v.t]),st.z)}</div>`,
 bindCtrl(c,st,redraw){segOn(c.querySelector(".seg"),v=>{st.z=v;redraw(false)})},
 draw(W,st){
  const Z=ZS[st.z],groups=[];FLIPS.forEach(w=>{const k=String(Z.f(w));let g=groups.find(x=>x.k===k);if(!g)groups.push(g={k,ws:[]});g.ws.push(w)});
  groups.sort((a,b)=>a.k<b.k?-1:1);
  const cw=W<420?34:44,ch=30,gap=W<420?10:16;let x=10,y=16,lines=[];const pos={};
  groups.forEach(g=>{const gw=g.ws.length*(cw+3)-3;if(x+gw>W-10){x=10;y+=ch+44}g.x=x;g.y=y;g.w=gw;g.ws.forEach((w,i)=>pos[w]=[x+i*(cw+3),y]);x+=gw+gap});
  const H=y+ch+56;
  let s="";
  groups.forEach((g,i)=>{s+=`<rect class="blk${i%2?" alt":""}" x="${g.x-4}" y="${g.y-4}" width="${g.w+8}" height="${ch+8}" rx="3"/>`+txt(g.x+g.w/2,g.y+ch+18,st.z==="rien"?"Z = c":`Z = ${g.k}`,"tk","middle")});
  FLIPS.forEach(w=>{const [px,py]=pos[w];s+=`<g class="cellg" data-w="${w}" data-tip="issue ${w}${nl}Z = ${st.z==="rien"?"c (constante)":Z.f(w)}${nl}bloc de ${groups.find(g=>g.ws.includes(w)).ws.length} issue(s)" style="transform:translate(${px}px,${py}px)"><rect class="cell" width="${cw}" height="${ch}" rx="2"/>${txt(cw/2,ch/2+4,w,"tk ink","middle")}</g>`});
  s+=txt(10,H-8,`${groups.length} bloc${groups.length>1?"s":""} : σ(Z) contient 2${String(groups.length).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("")} = ${2**groups.length} événements`,"lb acc");
  st.newpos=pos;
  return svg(W,H,this.alt,s);
 },
 after(art,st){
  if(st.pos&&!CALM.matches){art.querySelectorAll(".cellg").forEach(g=>{const o=st.pos[g.dataset.w],n=st.newpos[g.dataset.w];g.style.transition="none";g.style.transform=`translate(${o[0]}px,${o[1]}px)`;void g.getBoundingClientRect();g.style.transition="";g.style.transform=`translate(${n[0]}px,${n[1]}px)`})}
  st.pos=st.newpos;
 }});

add("cours-1","Définition 1.23",{alt:"Une filtration : des partitions de plus en plus fines",
 cap:"Trois lancers de pièce ; $\\F_n$ est ce que l'on sait après $n$ lancers. Chaque ligne coupe en deux les blocs de la précédente : $\\F_0\\subseteq\\F_1\\subseteq\\F_2\\subseteq\\F_3$. Le nombre de Pile $X_n$ parmi les $n$ premiers lancers est constant sur chaque bloc de $\\F_n$ (valeur inscrite) : il est $\\F_n$-mesurable, le processus est adapté.",
 draw(W){
  const L=38,uw=(W-L-10)/8,rh=34,gap=22,H=4*(rh+gap)+6;let s="";
  for(let n=0;n<=3;n++){const sz=2**(3-n),y=8+n*(rh+gap);s+=`<g class="fi" style="--d:${.15+n*.28}s">`+txt(6,y+rh/2+5,`ℱ${"₀₁₂₃"[n]}`,"lb it");
   for(let b=0;b<2**n;b++){const x=L+b*sz*uw,w=sz*uw-4,pre=FLIPS[b*sz].slice(0,n),xn=[...pre].filter(c=>c==="P").length;
    s+=`<rect class="blk${b%2?" alt":""}" data-tip="${n?`après ${n} lancer${n>1?"s":""} : ${pre.split("").join(" ")}`:"avant tout lancer"}${nl}${sz} issue${sz>1?"s":""} indistinguable${sz>1?"s":""}${nl}X${"₀₁₂₃"[n]} = ${xn} sur tout le bloc" x="${x}" y="${y}" width="${w}" height="${rh}" rx="3"/>`+(w>58?txt(x+w/2,y+14,n?pre.split("").join(" ")+" ·":"Ω","tk","middle"):"")+txt(x+w/2,y+(w>58?28:22),n?(w>58?`X${"₀₁₂₃"[n]} = ${xn}`:String(xn)):"X₀ = 0","lb acc","middle");
    if(n<3){const cy=y+rh,ny=cy+gap,half=sz/2;[0,1].forEach(k=>{const cx=x+w/2,nx=L+(b*sz+k*half)*uw+(half*uw-4)/2;s+=`<path class="faint dr" pathLength="1" style="--d:${.3+n*.28}s" d="M${cx} ${cy} L${nx} ${ny}"/>`})}}
   s+=`</g>`}
  return svg(W,H,this.alt,s);
 }});

add("cours-1","Proposition",{sub:"Le cas fini",alt:"Espérance conditionnelle : la moyenne sur chaque bloc",
 cap:"Douze issues de même probabilité, réparties en trois blocs qui engendrent $\\G$. $\\E[X\\mid\\G]$ remplace $X$ par sa moyenne sur chaque bloc : une variable constante par bloc, donc $\\G$-mesurable, qui garde la même aire sur chaque bloc ($\\E[X\\ind_{B_j}]=\\E[Y\\ind_{B_j}]$, la condition (ii)).",
 init:()=>({m:0,cur:null}),
 ctrl:()=>`<button type="button" class="btn sm" data-a="avg">Remplacer $X$ par la moyenne de chaque bloc</button>`,
 bindCtrl(c,st,redraw){const b=c.querySelector("button");b.addEventListener("click",()=>{st.m=1-st.m;b.innerHTML=st.m?"Revenir à $X$":"Remplacer $X$ par la moyenne de chaque bloc";window.STO.math(b);st.go?.()})},
 draw(W,st){
  const X=[3,7,4,6,1,2,5,2,1,8,6,7],B=[4,5,3],H=220,f=frame(30,12,W-44,170,0,12,0,9),bw=f.w/12;
  const means=[];let k=0;B.forEach(n=>{let s=0;for(let i=0;i<n;i++)s+=X[k+i];means.push(s/n);k+=n});
  const Y=[];k=0;B.forEach((n,j)=>{for(let i=0;i<n;i++)Y.push(means[j]);k+=n});
  st.X=X;st.Y=Y;st.cur??=X.slice();
  let s=axes(f,{yt:[0,3,6,9],yd:0});k=0;
  B.forEach((n,j)=>{const x=f.x+k*bw;s+=`<rect class="blk${j%2?" alt":""}" data-tip="bloc B${"₁₂₃"[j]} : ${n} issues${nl}somme de X = ${fr(means[j]*n,1)}${nl}moyenne = ${fr(means[j],2)}" x="${x+1}" y="${f.y}" width="${n*bw-2}" height="${f.h}"/>`+txt(x+n*bw/2,f.y+f.h+15,`B${"₁₂₃"[j]}`,"lb it","middle")+`<line class="red dash" x1="${x+2}" x2="${x+n*bw-2}" y1="${f.Y(means[j])}" y2="${f.Y(means[j])}"/>`+txt(x+n*bw-4,f.Y(means[j])-5,"moy. "+fr(means[j],2),"tk red halo","end");k+=n});
  const bj=[];B.forEach((n,j)=>{for(let q=0;q<n;q++)bj.push(j)});
  st.cur.forEach((v,i)=>{s+=`<rect class="bar gr" data-i="${i}" data-tip="ω${i+1} : X = ${X[i]}${nl}bloc B${"₁₂₃"[bj[i]]}, moyenne ${fr(means[bj[i]],2)}${nl}E[X | G](ω${i+1}) = ${fr(means[bj[i]],2)}" style="--d:${.05*i}s" x="${f.x+i*bw+bw*.18}" y="${f.Y(v)}" width="${bw*.64}" height="${f.Y(0)-f.Y(v)}"/>`});
  st.f=f;
  return svg(W,H,this.alt,s);
 },
 after(art,st){
  const bars=[...art.querySelectorAll(".bar")],f=st.f;
  st.go=()=>{const from=st.cur.slice(),to=st.m?st.Y:st.X;st.kill?.();st.kill=tween(650,k=>{st.cur=from.map((v,i)=>v+(to[i]-v)*k);bars.forEach((b,i)=>{b.setAttribute("y",f.Y(st.cur[i]));b.setAttribute("height",f.Y(0)-f.Y(st.cur[i]))})})};
 }});

/* ==================================================================== chapitre 2 */
add("cours-2","Définition 2.1",{alt:"Martingale, surmartingale, sous-martingale",
 cap:"Marches de pas $\\pm1$ : pas équilibrés, plutôt à la baisse, plutôt à la hausse. Le trait épais est $\\E[M_n]$ : constant pour une martingale (proposition 2.3), décroissant pour une surmartingale, croissant pour une sous-martingale.",
 init:()=>({seed:11}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const nar=W<600,N=30,ps=[[.5,"martingale"],[.36,"surmartingale"],[.64,"sous-martingale"]],pw=nar?W-50:(W-60)/3-14,ph=nar?130:170,H=nar?3*(ph+40):ph+46,r=rng(st.seed);let s="";
  ps.forEach(([p,t],k)=>{const f=nar?frame(36,10+k*(ph+40),pw,ph,0,N,-16,16):frame(36+k*(pw+24),10,pw,ph,0,N,-16,16),id=uid();
   s+=`<defs>${clip(f,id)}</defs>`+axes(f,{yt:k===0||nar?[-10,0,10]:[],xt:[0,N],zero:true,yd:0})+`<g clip-path="url(#${id})">`;
   const ws=[];for(let i=0;i<9;i++){const v=walk(N,p,r);ws.push(v);s+=curve(f,v,j=>j,"faint",.05*i)}
   const nn=Array.from({length:N+1},(_,n)=>n);probe(st,f,f,"n",[sr("E[Mₙ]",f,nn,nn.map(n=>n*(2*p-1)),"ink"),sr("moyenne des 9 tracées",f,nn,nn.map(n=>ws.reduce((a,v)=>a+v[n],0)/9),"acc",{nodot:true})],null);st.pr[st.pr.length-1].xd=0;
   s+=curve(f,Array.from({length:N+1},(_,n)=>n*(2*p-1)),j=>j,"ink w3",.5)+`</g>`+txt(f.x+f.w/2,f.y+f.h+30,t,"lb","middle")});
  return svg(W,H,this.alt,s);
 }});

function passage(seed){for(let s=seed;;s++){const v=walk(40,.5,rng(s)),T=v.findIndex(x=>x>=4);if(T>=6&&T<=26){let m=0;v.forEach((x,i)=>{if(x>v[m])m=i});if(m>T+2)return{v,T,m,s}}}}
add("cours-2","Définition 2.8",{alt:"Temps d'arrêt : le premier passage",
 cap:"Le premier passage au-dessus de $a$ est un temps d'arrêt : à l'instant $T$, on décide de s'arrêter en n'ayant vu que $X_1,\\dots,X_T$ ; la suite (grisée) est encore inconnue. L'instant du maximum (cercle rouge) n'en est pas un : pour le reconnaître, il faut connaître toute la trajectoire.",
 init:()=>({seed:7}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const {v,T,m}=passage(st.seed),H=230,f=frame(36,14,W-50,180,0,40,Math.min(-3,...v)-1,Math.max(6,...v)+1);
  let s=`<rect class="fog fi" style="--d:.9s" x="${f.X(T)}" y="${f.y}" width="${f.X(40)-f.X(T)}" height="${f.h}"/>`+axes(f,{xt:[0,10,20,30,40],yt:[0,4],zero:true,yd:0});
  s+=`<line class="red dash" x1="${f.x}" x2="${f.x+f.w}" y1="${f.Y(4)}" y2="${f.Y(4)}"/>`+txt(f.x+4,f.Y(4)-5,"a = 4","tk red");
  s+=curve(f,v.slice(0,T+1),i=>i,"acc w2",0)+curve(f,v.slice(T),i=>i+T,"faint w15",1);
  const nn=v.map((_,i)=>i);probe(st,f,f,"n",[sr("Xₙ",f,nn,v,"acc",{d:0})],x=>{const n=Math.round(x);return[n<T?"pas encore au-dessus de a : on continue":n===T?"premier passage : on s'arrête (T = "+T+")":"après T : inconnu au moment de s'arrêter"]});st.pr[0].xd=0;
  s+=`<g class="fi" style="--d:.8s"><line class="acc dash" x1="${f.X(T)}" x2="${f.X(T)}" y1="${f.Y(v[T])}" y2="${f.y+f.h}"/><circle class="dot" cx="${f.X(T)}" cy="${f.Y(v[T])}" r="5"/>${txt(f.X(T)+6,f.y+f.h-6,"T = "+T,"lb acc")}</g>`;
  s+=`<g class="fi" style="--d:1.4s"><circle class="ring" cx="${f.X(m)}" cy="${f.Y(v[m])}" r="8"/>${txt(clamp(f.X(m),f.x+60,f.x+f.w-60),f.Y(v[m])-14,"instant du maximum","tk red halo","middle")}</g>`;
  s+=txt(f.X(T)+8,f.y+f.h-8,"inconnu à l'instant T","tk halo","start",1.0);
  return svg(W,H,this.alt,s);
 }});
add("cours-2","Définition 2.11",{alt:"Processus arrêté",
 cap:"En gris $X_n$, en bleu le processus arrêté $X_{n\\wedge T}$ ($T$ : premier passage au-dessus de 4) : il suit $X$ jusqu'à $T$, puis reste figé à la valeur $X_T$.",
 init:()=>({seed:29}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const {v,T}=passage(st.seed),H=220,f=frame(36,12,W-50,175,0,40,Math.min(-3,...v)-1,Math.max(6,...v)+1),st2=v.map((x,i)=>i<=T?x:v[T]);
  let s=axes(f,{xt:[0,10,20,30,40],yt:[0,4],zero:true,yd:0})+`<line class="red dash" x1="${f.x}" x2="${f.x+f.w}" y1="${f.Y(4)}" y2="${f.Y(4)}"/>`;
  const nn=v.map((_,i)=>i);probe(st,f,f,"n",[sr("Xₙ",f,nn,v,"mute",{d:0}),sr("Xₙ∧T (arrêté)",f,nn,st2,"acc",{d:0})],x=>[Math.round(x)<T?"n < T : les deux coïncident":"n ≥ T : figé à X_T = "+v[T]]);st.pr[0].xd=0;
  s+=curve(f,v,i=>i,"faint w15",0)+curve(f,st2,i=>i,"acc w25",.35)+`<circle class="dot fi" style="--d:.9s" cx="${f.X(T)}" cy="${f.Y(v[T])}" r="5"/>`+txt(f.X(T)+8,f.Y(v[T])-9,"figé dès n ≥ T","tk acc","start",1);
  return svg(W,H,this.alt,s);
 }});
add("cours-2","Théorème 2.16",{alt:"Décomposition de Doob de S_n au carré",
 cap:"Exemple : $S_n$ marche de pas $\\pm1$ et $X_n=S_n^2$, une sous-martingale. Ici $\\E[X_k\\mid\\F_{k-1}]-X_{k-1}=1$, donc $A_n=n$ (rouge : prévisible et croissant) et $M_n=S_n^2-n$ (bleu) est la martingale, avec $X_n=M_n+A_n$. C'est aussi la proposition 2.17, puisque $[S]_n=n$.",
 init:()=>({seed:5}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const N=40,S=walk(N,.5,rng(st.seed)),X=S.map(x=>x*x),A=S.map((_,n)=>n),M=X.map((x,n)=>x-n),lo=Math.min(...M)-3,hi=Math.max(...X,N)+3;
  const H=240,f=frame(36,22,W-50,190,0,N,lo,hi);
  let s=axes(f,{xt:[0,10,20,30,40],yt:[0,20,40].filter(v=>v<hi),zero:true,yd:0});
  s+=curve(f,X,i=>i,"ink w2",0)+curve(f,A,i=>i,"red w2",.3)+curve(f,M,i=>i,"acc w2",.6);
  const nn=X.map((_,i)=>i);probe(st,f,f,"n",[sr("Xₙ = Sₙ²",f,nn,X,"ink",{d:0}),sr("Aₙ = n",f,nn,A,"red",{d:0}),sr("Mₙ = Sₙ² − n",f,nn,M,"acc",{d:0}),sr("Sₙ",f,nn,S,"mute",{d:0,nodot:true})]);st.pr[0].xd=0;
  s+=`<g class="legend-svg">${txt(f.x+8,12,"■","tk ink")}${txt(f.x+20,12,"X = S²","tk")}${txt(f.x+90,12,"■","tk red")}${txt(f.x+102,12,"A = n","tk")}${txt(f.x+160,12,"■","tk acc")}${txt(f.x+172,12,"M = S² − n","tk")}</g>`;
  return svg(W,H,this.alt,s);
 }});

/* ==================================================================== chapitre 3 */
add("cours-3","Définition 3.7",{alt:"Mouvement brownien : accroissement indépendant du passé",
 cap:"Depuis $W_t$ ($t=0{,}4$), l'accroissement $W_{t+s}-W_t$ ($s=0{,}35$) suit $\\N(0,s)$ : la densité couchée en bleu, centrée en $W_t$. Il ne dépend pas de ce qui s'est passé avant $t$ (zone grisée) : les traits fins sont d'autres avenirs possibles, tous partis de $W_t$.",
 init:()=>({seed:3}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const N=500,w=bm(N,1,st.seed),t=.4,s2=.35,it=Math.round(t*N),is=Math.round((t+s2)*N),wt=w[it],r=gauss(rng(st.seed+99));
  const lo=Math.min(-1.8,wt-2.4*Math.sqrt(s2)),hi=Math.max(1.8,wt+2.4*Math.sqrt(s2)),H=240,f=frame(36,12,W-110,200,0,1,lo,hi),id=uid();
  let s=`<defs>${clip(f,id)}</defs><rect class="fog" x="${f.x}" y="${f.y}" width="${f.X(t)-f.x}" height="${f.h}"/>${txt(f.x+6,f.y+14,"le passé : ℱₜ","tk")}<rect class="band" x="${f.X(t)}" y="${f.y}" width="${f.X(t+s2)-f.X(t)}" height="${f.h}"/>`;
  s+=axes(f,{xt:[0,t,t+s2,1],yt:[-1,0,1],zero:true});
  s+=`<g clip-path="url(#${id})">`;
  for(let k=0;k<22;k++){let v=wt;const pts=[wt];for(let i=it;i<is;i++){v+=r()*Math.sqrt(1/N);pts.push(v)}s+=curve(f,pts,i=>(it+i)/N,"faint",.6+.02*k)}
  s+=curve(f,w.slice(0,it+1),i=>i/N,"ink w2",0)+curve(f,w.slice(it),i=>(it+i)/N,"ink w15 soft",.5)+`</g>`;
  const dx=f.X(t+s2),sd=Math.sqrt(s2),k=60/nd(0,0,s2),dens=[];for(let i=0;i<=60;i++){const y=wt-3*sd+6*sd*i/60;dens.push([dx+nd(y,wt,s2)*k,f.Y(y)])}
  s+=`<path class="dens fi" style="--d:.9s" d="M${dx} ${dens[0][1]}${dens.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")}L${dx} ${dens[60][1]}Z"/>`;
  s+=`<circle class="dot" cx="${f.X(t)}" cy="${f.Y(wt)}" r="4.5"/>`+txt(f.X(t)-6,f.Y(wt)-9,"Wₜ","tk ink halo","end");
  const tt=w.map((_,i)=>i/N);probe(st,f,f,"t",[sr("W",f,tt,w,"ink")],x=>[x<t?"le passé : connu à l'instant 0,4":x<=t+s2?`accroissement depuis 0,4 : ${fx(valAt({xs:tt,ys:w},x)-wt,2)}`:"au-delà de t + s"]);
  s+=txt(dx+8,f.Y(wt)+4,"𝒩(Wₜ, s)","tk acc","start",1.1);
  return svg(W,H,this.alt,s);
 }});
add("cours-3","Proposition",{sub:"Moments du brownien",alt:"Moments du brownien : centré, variance t",
 cap:"Quarante trajectoires. $\\E W_t=0$ : le nuage reste centré. $\\Var W_t=t$ : sa largeur grandit comme $\\sqrt t$ (pointillés : $\\pm\\sqrt t$). À droite, la répartition de 2 000 valeurs simulées de $W_1$ et la densité de $\\N(0,1)$.",
 init:()=>({seed:8}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const N=200,H=240,hw=Math.min(110,W*.2),f=frame(36,12,W-56-hw,200,0,1,-3,3),id=uid();
  let s=`<defs>${clip(f,id)}</defs>`+axes(f,{xt:[0,.5,1],yt:[-2,-1,0,1,2],zero:true,yd:0})+`<g clip-path="url(#${id})">`;
  const Ps=[];for(let k=0;k<40;k++){const b=bm(N,1,st.seed*41+k);Ps.push(b);s+=curve(f,b,i=>i/N,"faint",.02*k)}
  const tt=Ps[0].map((_,i)=>i/N),mu=tt.map((_,i)=>Ps.reduce((a,b)=>a+b[i],0)/40),sdv=tt.map((_,i)=>Math.sqrt(Ps.reduce((a,b)=>a+(b[i]-mu[i])**2,0)/40));
  probe(st,f,f,"t",[sr("+√t",f,tt,tt.map(Math.sqrt),"acc"),sr("−√t",f,tt,tt.map(t=>-Math.sqrt(t)),"acc"),sr("moyenne des 40",f,tt,mu,"ink"),sr("écart-type des 40",f,tt,sdv,"mute",{nodot:true})]);
  const up=[],dn=[];for(let i=0;i<=60;i++){const t=i/60;up.push(Math.sqrt(t));dn.push(-Math.sqrt(t))}
  s+=curve(f,up,i=>i/60,"acc w2 dash",0,false)+curve(f,dn,i=>i/60,"acc w2 dash",0,false)+`</g>`+txt(f.X(.62),f.Y(Math.sqrt(.62))-8,"+√t","tk acc")+txt(f.X(.62),f.Y(-Math.sqrt(.62))+15,"−√t","tk acc");
  const g=gauss(rng(st.seed+5)),bins=new Array(30).fill(0);for(let i=0;i<2000;i++){const v=g(),b=Math.floor((v+3)/.2);if(b>=0&&b<30)bins[b]++}
  const hx=f.x+f.w+16,sc=hw/(.42*2000*.2);
  bins.forEach((c,b)=>{const y0=-3+b*.2;s+=`<rect class="hist gr2" data-tip="W₁ ∈ [${fr(y0,1)} ; ${fr(y0+.2,1)}[${nl}${c} tirages sur 2 000" style="--d:${.4+b*.01}s" x="${hx}" y="${f.Y(y0+.2)}" width="${c*sc}" height="${f.Y(y0)-f.Y(y0+.2)-.5}"/>`});
  const dd=[];for(let i=0;i<=60;i++){const y=-3+6*i/60;dd.push(`${i?"L":"M"}${(hx+nd(y)*2000*.2*sc).toFixed(1)} ${f.Y(y).toFixed(1)}`)}
  s+=`<path class="ink w15 fi" style="--d:.8s" d="${dd.join("")}"/>`+txt(hx,f.y+f.h+14,"W₁","tk it");
  return svg(W,H,this.alt,s);
 }});
add("cours-3","Théorème",{sub:"Trois martingales",alt:"Trois martingales browniennes : la moyenne ne bouge pas",
 cap:"Sur 300 trajectoires simulées, la moyenne (trait épais) de chacun des trois processus reste à sa valeur de départ : 0, 0 et 1 (ici $\\sigma=1$). Chaque trajectoire, elle, varie beaucoup (traits fins).",
 init:()=>({seed:21}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const N=120,K=300,nar=W<600,pw=nar?W-50:(W-60)/3-14,ph=nar?120:160,H=nar?3*(ph+40):ph+44;
  const paths=[];for(let k=0;k<K;k++)paths.push(bm(N,1,st.seed*977+k));
  const defs=[["Wₜ",(w)=>w,[-2.5,2.5],0],["Wₜ² − t",(w,t)=>w*w-t,[-1.5,3],0],["exp(Wₜ − t/2)",(w,t)=>Math.exp(w-t/2),[0,4],1]];let s="";
  defs.forEach(([t,fn,[lo,hi],c],k)=>{const f=nar?frame(36,10+k*(ph+40),pw,ph,0,1,lo,hi):frame(36+k*(pw+24),10,pw,ph,0,1,lo,hi),id=uid();
   s+=`<defs>${clip(f,id)}</defs>`+axes(f,{xt:[0,1],yt:[lo,c,hi].filter((v,i,a)=>a.indexOf(v)===i),zero:true,yd:1})+`<g clip-path="url(#${id})">`;
   for(let p=0;p<12;p++)s+=curve(f,paths[p].map((w,i)=>fn(w,i/N)),i=>i/N,"faint",.03*p);
   const mean=[];for(let i=0;i<=N;i++){let m=0;for(let p=0;p<K;p++)m+=fn(paths[p][i],i/N);mean.push(m/K)}
   s+=curve(f,mean,i=>i/N,"acc w3",.5)+`</g>`+txt(f.x+f.w/2,f.y+f.h+30,t,"lb","middle");
   const tt=mean.map((_,i)=>i/N);probe(st,f,f,"t",[sr("moyenne des 300",f,tt,mean,"acc",{d:3}),sr("valeur de départ",f,tt,tt.map(()=>c),"mute",{d:0})])});
  return svg(W,H,this.alt,s);
 }});

/* ==================================================================== chapitre 4 */
const NSUB=[4,16,64,256,1024];
add("cours-4","Définition 4.3",{alt:"Variation totale : une fonction régulière contre une trajectoire brownienne",
 cap:"On somme les $|g(x_i)-g(x_{i-1})|$ (segments bleus) sur des subdivisions de plus en plus fines. Pour $\\sin$ sur $[0,2\\pi]$, la somme se stabilise à 4 (exercice « Variations totales ») ; pour une trajectoire brownienne sur $[0,1]$, elle ne cesse de grandir : $V_{[0,t]}(W)=+\\infty$ (proposition 4.5).",
 init:()=>({n:16,seed:12}),
 ctrl:st=>`<div><span class="cap">Nombre d'intervalles</span>${seg("Nombre d'intervalles",NSUB.map(v=>[v,v]),st.n)}</div>${btnNew}`,
 bindCtrl(c,st,redraw){segOn(c.querySelector(".seg"),v=>{st.n=+v;redraw(false)});onNew(c,st,redraw)},
 draw(W,st){
  const n=st.n,nar=W<600,pw=nar?W-50:(W-70)/2,ph=150,H=nar?2*(ph+58):ph+58,base=bm(4096,1,st.seed);let s="";
  [["sin sur [0, 2π]",i=>Math.sin(2*Math.PI*i/n),[-1.2,1.2],k=>Math.sin(2*Math.PI*k/400),400],["W sur [0, 1]",i=>base[i*4096/n],[Math.min(...base)-.2,Math.max(...base)+.2],k=>base[k*4],1024]].forEach(([t,g,[lo,hi],fine,nf],k)=>{
   const f=nar?frame(36,8+k*(ph+58),pw,ph,0,1,lo,hi):frame(36+k*(pw+34),8,pw,ph,0,1,lo,hi),id=uid();
   s+=`<defs>${clip(f,id)}</defs>`+axes(f,{zero:true})+`<g clip-path="url(#${id})">`+curve(f,Array.from({length:nf+1},(_,j)=>fine(j)),j=>j/nf,"faint",0,false);
   let sum=0,segs="";for(let i=1;i<=n;i++){const a=g(i-1),b=g(i);sum+=Math.abs(b-a);if(n<=256)segs+=`M${f.X(i/n).toFixed(1)} ${f.Y(a).toFixed(1)}L${f.X(i/n).toFixed(1)} ${f.Y(b).toFixed(1)}`}
   s+=curve(f,Array.from({length:n+1},(_,i)=>g(i)),i=>i/n,"ink w15",0)+(segs?`<path class="acc w2 fi" style="--d:.5s" d="${segs}"/>`:"")+`</g>`;
   s+=txt(f.x,f.y+f.h+20,t,"lb")+txt(f.x+f.w,f.y+f.h+20,`Σ |Δ| = ${fx(sum,2)}`,"lb acc","end");
   const gx=Array.from({length:n+1},(_,i)=>i/n),gy=gx.map((_,i)=>g(i)),cum=[0];for(let i=1;i<=n;i++)cum.push(cum[i-1]+Math.abs(gy[i]-gy[i-1]));
   probe(st,f,f,k?"t":"x / 2π",[sr(k?"W (aux points)":"sin (aux points)",f,gx,gy,"ink"),sr("Σ |Δ| jusqu'ici",f,gx,cum,"acc",{nodot:true,step:true})]);
  });
  return svg(W,H,this.alt,s);
 }});
add("cours-4","Proposition 4.7",{alt:"Variation quadratique du brownien",
 cap:"Pour une subdivision en $n$ intervalles, on cumule les carrés des accroissements : $t\\mapsto\\sum_{t_k\\le t}(W_{t_k}-W_{t_{k-1}})^2$ (escalier bleu). Quand le pas diminue, l'escalier se colle à la diagonale : $Q_n\\to t$. La trajectoire est en haut.",
 init:()=>({n:16,seed:31}),
 ctrl:st=>`<div><span class="cap">Nombre d'intervalles $n$</span>${seg("n",NSUB.map(v=>[v,v]),st.n)}</div>${btnNew}`,
 bindCtrl(c,st,redraw){segOn(c.querySelector(".seg"),v=>{st.n=+v;redraw(true)});onNew(c,st,redraw)},
 draw(W,st){
  const n=st.n,base=bm(4096,1,st.seed),w=Array.from({length:n+1},(_,i)=>base[i*4096/n]),H=330;
  const f1=frame(36,8,W-50,90,0,1,Math.min(...base)-.1,Math.max(...base)+.1);
  const q=[0];for(let i=1;i<=n;i++)q.push(q[i-1]+(w[i]-w[i-1])**2);
  const f2=frame(36,130,W-50,170,0,1,0,Math.max(1.3,q[n]*1.05));
  let s=axes(f1,{zero:true})+curve(f1,base.filter((_,i)=>i%4===0),i=>i/1024,"faint",0,false)+curve(f1,w,i=>i/n,"ink w15",0);
  s+=axes(f2,{xt:[0,.5,1],yt:[0,.5,1]})+`<line class="mute dash" x1="${f2.X(0)}" y1="${f2.Y(0)}" x2="${f2.X(1)}" y2="${f2.Y(1)}"/>`+txt(f2.X(.78),f2.Y(.78)-10,"t","tk it","end");
  s+=stairs(f2,q,i=>i/n,"acc w2",.2)+txt(f2.x+8,f2.y+12,`Qₙ(1) = ${fx(q[n],3)}`,"lb acc");
  const tx=w.map((_,i)=>i/n);probe(st,{x:f1.x,y:f1.y,w:f1.w,h:f2.y+f2.h-f1.y},f2,"t",[sr("W",f1,tx,w,"ink"),sr("Σ (ΔW)² jusqu'à t",f2,tx,q,"acc",{step:true,d:3}),SF("t",f2,x=>x,"mute")]);
  return svg(W,H,this.alt,s);
 }});

/* la figure-clé : un processus élémentaire et son intégrale, bloc par bloc */
add("cours-4","Définitions 4.8 et 4.9",{alt:"Intégrale d'un processus élémentaire, bloc par bloc",
 cap:"En haut, $W$ ; les traits verticaux sont les $t_i$. Au milieu, $H$ : sur $]t_{i-1},t_i]$ il vaut $\\xi_i$, choisi à l'instant $t_{i-1}$ en regardant $W_{t_{i-1}}$ (point). Ici $\\xi_i\\approx-2W_{t_{i-1}}$ : on achète quand $W$ est bas (blocs bleus, $\\xi_i>0$), on vend quand il est haut (blocs rouges, $\\xi_i<0$), on ne fait rien si $\\xi_i=0$. En bas, $\\int_0^tH\\,dW=\\sum\\xi_i\\big(W_{t_i\\wedge t}-W_{t_{i-1}\\wedge t}\\big)$ : sur chaque bloc, la courbe recopie $W$, multipliée par $\\xi_i$. Touche un bloc pour voir son terme ; « Faire défiler le temps » balaie $t$.",
 init:()=>({seed:17,sel:2,t:1}),
 ctrl:()=>`<button type="button" class="btn sm" data-a="play">Faire défiler le temps</button>${btnNew}`,
 bindCtrl(c,st,redraw){c.querySelector("[data-a=play]").addEventListener("click",()=>{st.kill?.();st.kill=tween(CALM.matches?0:3200,k=>{st.t=k;st.paint?.()},()=>{st.t=1;st.paint?.()})});onNew(c,st,redraw)},
 draw(W,st){
  const N=600,ts=[0,.15,.35,.55,.8,1],p=5,ix=t=>Math.round(t*N);let w,xi;
  for(let sd=st.seed,k=0;k<60;k++,sd++){w=bm(N,1,sd);xi=[];for(let i=1;i<=p;i++)xi.push(clamp(Math.round(-4*w[ix(ts[i-1])])/2,-2,2)+0);if(xi.some(v=>v<0)&&xi.filter(v=>v>0).length>=2)break}
  const I=[0];let blk=0;for(let k=1;k<=N;k++){while(k/N>ts[blk+1]+1e-9)blk++;I.push(I[k-1]+xi[blk]*(w[k]-w[k-1]))}
  st.w=w;st.I=I;st.xi=xi;st.ts=ts;st.N=N;
  const x0=40,ww=W-56,lo=Math.min(...w)-.15,hi=Math.max(...w)+.15;
  const f1=frame(x0,10,ww,110,0,1,lo,hi),f2=frame(x0,150,ww,90,0,1,Math.min(-1,...xi)-.3,Math.max(1,...xi)+.3),f3=frame(x0,272,ww,110,0,1,Math.min(...I,-.3)-.1,Math.max(...I,.3)+.1),nar=W<560,H=nar?478:446;
  st.f=[f1,f2,f3];const cid=uid();st.cid=cid;
  let s=`<defs><clipPath id="${cid}"><rect class="sweep" x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
  ts.forEach((t,i)=>{s+=`<line class="grid-t" x1="${f1.X(t)}" x2="${f1.X(t)}" y1="${f1.y}" y2="${f3.y+f3.h}"/>`+txt(f3.X(t),f3.y+f3.h+14,`t${"₀₁₂₃₄₅"[i]}`,"tk it","middle")});
  s+=axes(f1,{zero:true})+axes(f2,{zero:true,yt:[0]})+axes(f3,{zero:true,yt:[0]});
  s+=txt(4,f1.y+12,"W","lb it")+txt(4,f2.y+12,"H","lb it")+txt(4,f3.y+12,"∫H dW","lb it");
  xi.forEach((v,i)=>{const a=ts[i],b=ts[i+1],on=i===st.sel;
   s+=`<g class="blkg" data-i="${i}" tabindex="0" role="button" aria-label="Bloc ${i+1} : ξ = ${fr(v)}">`;
   s+=`<rect class="hit" x="${f2.X(a)}" y="${f1.y}" width="${f2.X(b)-f2.X(a)}" height="${f3.y+f3.h-f1.y}"/>`;
   s+=`<rect class="hblk gr${v<0?" neg":""}${on?" on":""}" style="--d:${.15+i*.12}s" x="${f2.X(a)+1}" y="${Math.min(f2.Y(v),f2.Y(0))}" width="${f2.X(b)-f2.X(a)-2}" height="${Math.abs(f2.Y(v)-f2.Y(0))}"/>`;
   s+=txt((f2.X(a)+f2.X(b))/2,v>=0?f2.Y(v)-5:f2.Y(v)+13,f2.X(b)-f2.X(a)<70?fr(v):`ξ${"₁₂₃₄₅"[i]} = ${fr(v)}`,"tk"+(on?" acc":""),"middle");
   s+=`<circle class="dec${on?" on":""}" cx="${f1.X(a)}" cy="${f1.Y(w[ix(a)])}" r="${on?5:3.5}"/>`;
   if(on){s+=`<path class="dec-l" d="M${f1.X(a)} ${f1.Y(w[ix(a)])} L${f2.X(a)+4} ${f2.Y(v)}"/>`;
    s+=`<line class="dw" x1="${f1.X(b)-3}" x2="${f1.X(b)-3}" y1="${f1.Y(w[ix(a)])}" y2="${f1.Y(w[ix(b)])}"/><line class="faint" x1="${f1.X(a)}" x2="${f1.X(b)}" y1="${f1.Y(w[ix(a)])}" y2="${f1.Y(w[ix(a)])}"/>`+txt(f1.X(b)+3,(f1.Y(w[ix(a)])+f1.Y(w[ix(b)]))/2+4,"ΔW","tk acc")}
   s+=`</g>`});
  s+=`<g clip-path="url(#${cid})">`+curve(f1,w,i=>i/N,"ink w15",0,false);
  for(let i=0;i<p;i++){const a=ix(ts[i]),b=ix(ts[i+1]);s+=`<path class="seg-i${xi[i]<0?" neg":""}${i===st.sel?" on":""}" d="${P(f3,I.slice(a,b+1),k=>(a+k)/N)}"/>`}
  s+=`</g><line class="cursor" x1="0" x2="0" y1="${f1.y}" y2="${f3.y+f3.h}"/>`;
  const tt=w.map((_,k)=>k/N),bk=x=>{let i=0;while(i<p-1&&x>ts[i+1])i++;return i};
  probe(st,{x:f1.x,y:f1.y,w:f1.w,h:f3.y+f3.h-f1.y},f1,"t",[sr("W",f1,tt,w,"ink"),SF("H = ξ",f2,x=>xi[bk(x)],"acc",{d:1}),sr("∫₀ᵗ H dW",f3,tt,I,"acc")],x=>{const i=bk(x);return[`bloc ${i+1} : ]t${"₀₁₂₃₄"[i]}, t${"₁₂₃₄₅"[i]}]`,`ξ${"₁₂₃₄₅"[i]} décidé en t = ${fr(ts[i])} (W = ${fx(w[ix(ts[i])],2)})`]});
  const i=st.sel,a=ix(ts[i]),b=ix(ts[i+1]),dW=w[b]-w[a];
  const L=nar?[[`Bloc ${i+1} : ξ = ${fr(xi[i])}`,"tk ink"],[`décidé à t = ${fr(ts[i])}, en voyant W = ${fx(w[a],2)}`,"tk ink"],[`ΔW = ${fx(dW,2)} · ξ·ΔW = ${fx(xi[i]*dW,2)}`,"tk acc"],[`total ∫₀¹ H dW = ${fx(I[N],2)}`,"tk acc"]]:[[`Bloc ${i+1} : ξ = ${fr(xi[i])}, décidé à t = ${fr(ts[i])} en voyant W = ${fx(w[a],2)}`,"tk ink"],[`ΔW = ${fx(dW,2)} · terme ξ·ΔW = ${fx(xi[i]*dW,2)} · total ∫₀¹ H dW = ${fx(I[N],2)}`,"tk acc"]];
  L.forEach(([t,c],k)=>s+=txt(x0,H-8-16*(L.length-1-k),t,c));
  return svg(W,H,this.alt,s);
 },
 after(art,st,W,redraw){
  const sw=art.querySelector(".sweep"),cur=art.querySelector(".cursor"),f=st.f[0];
  st.paint=()=>{const x=f.X(st.t);sw.setAttribute("width",x);cur.setAttribute("x1",x);cur.setAttribute("x2",x);cur.style.opacity=st.t<1?1:0};st.paint();
  art.querySelectorAll(".blkg").forEach(g=>{const go=()=>{st.sel=+g.dataset.i;redraw(false)};g.addEventListener("click",go);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}})});
 }});

add("cours-4","Proposition 4.10",{alt:"Isométrie d'Itô : la variance est l'aire sous H au carré",
 cap:"Ici $H$ est élémentaire et déterministe (valeurs d'exemple). Premier graphique : l'aire grisée sous $H^2$ vaut $\\int_0^1H_s^2\\,ds$. Second graphique : 4 000 tirages de $\\int_0^1H\\,dW$ : leur variance est cette aire (isométrie), et leur loi est $\\N\\big(0,\\int H^2\\big)$ comme le dit l'encadré « À retenir » du §4.5 pour $H$ déterministe.",
 init:()=>({seed:4}),ctrl:()=>btnNew,bindCtrl:onNew,
 draw(W,st){
  const ts=[0,.15,.35,.55,.8,1],xi=[1,-1.5,.5,2,-1],area=xi.reduce((s,v,i)=>s+v*v*(ts[i+1]-ts[i]),0);
  const g=gauss(rng(st.seed)),M=4000,vals=[];let m2=0;for(let k=0;k<M;k++){let v=0;for(let i=0;i<5;i++)v+=xi[i]*g()*Math.sqrt(ts[i+1]-ts[i]);vals.push(v);m2+=v*v}
  const nar=W<600,pw=nar?W-50:(W-80)/2,H=nar?2*190+20:220;
  const f=frame(36,12,pw,160,0,1,0,4.4);let s=axes(f,{xt:[0,.5,1],yt:[0,1,2,3,4],yd:0});
  xi.forEach((v,i)=>{s+=`<rect class="h2 gr" data-tip="]${fr(ts[i])} ; ${fr(ts[i+1])}] : H = ${fr(v)}${nl}H² = ${fr(v*v)}${nl}aire = ${fr(v*v)} × ${fr(ts[i+1]-ts[i])} = ${fr(v*v*(ts[i+1]-ts[i]),3)}" style="--d:${.1*i}s" x="${f.X(ts[i])+1}" y="${f.Y(v*v)}" width="${f.X(ts[i+1])-f.X(ts[i])-2}" height="${f.Y(0)-f.Y(v*v)}"/>`+txt((f.X(ts[i])+f.X(ts[i+1]))/2,f.Y(v*v)-5,`ξ² = ${fr(v*v)}`,"tk","middle")});
  s+=txt(f.x,f.y+f.h+30,`∫₀¹ H² ds = ${fx(area,3)}`,"lb acc");
  const sd=Math.sqrt(area),lo=-4*sd,hi=4*sd,nb=40,bw=(hi-lo)/nb,bins=new Array(nb).fill(0);vals.forEach(v=>{const b=Math.floor((v-lo)/bw);if(b>=0&&b<nb)bins[b]++});
  const g2=nar?frame(36,220,pw,140,lo,hi,0,nd(0,0,area)*1.15):frame(pw+70,12,pw,160,lo,hi,0,nd(0,0,area)*1.15);
  s+=axes(g2,{xt:[-2,0,2].filter(v=>v>lo&&v<hi),xd:0});
  bins.forEach((c,b)=>{const d=c/(M*bw);s+=`<rect class="hist gr" data-tip="∫H dW ∈ [${fr(lo+b*bw,2)} ; ${fr(lo+(b+1)*bw,2)}[${nl}${c} tirages sur 4 000" style="--d:${.4+b*.01}s" x="${g2.X(lo+b*bw)+.5}" y="${g2.Y(d)}" width="${g2.X(lo+(b+1)*bw)-g2.X(lo+b*bw)-1}" height="${g2.Y(0)-g2.Y(d)}"/>`});
  s+=curve(g2,Array.from({length:101},(_,i)=>nd(lo+(hi-lo)*i/100,0,area)),i=>lo+(hi-lo)*i/100,"ink w15",.6);
  s+=txt(g2.x,g2.y+g2.h+30,`variance des tirages = ${fx(m2/M,3)}`,"lb acc");
  return svg(W,H,this.alt,s);
 }});

add("cours-4","Théorème 4.12",{alt:"Approcher un processus par des processus élémentaires",
 cap:"Comme dans la preuve de la proposition 4.14 : on approche $B$ par le processus élémentaire $u^n_t=\\sum_jB_{t_{j-1}}\\ind_{]t_{j-1},t_j]}(t)$, la valeur au point gauche de chaque intervalle. L'écart $\\E\\int_0^T(B_t-u^n_t)^2dt=\\frac{T^2}{2n}$ tend vers 0 : c'est ainsi que l'intégrale passe des processus élémentaires à la classe $\\Hc$.",
 init:()=>({n:4,seed:9}),
 ctrl:st=>`<div><span class="cap">Nombre d'intervalles $n$</span>${seg("n",[4,8,16,32,64].map(v=>[v,v]),st.n)}</div><button type="button" class="btn sm" data-a="play">Affiner</button>${btnNew}`,
 bindCtrl(c,st,redraw){const sg=c.querySelector(".seg");segOn(sg,v=>{st.n=+v;redraw(true)});onNew(c,st,redraw);
  c.querySelector("[data-a=play]").addEventListener("click",()=>{clearTimeout(st.tm);const ns=[4,8,16,32,64];let i=0;const go=()=>{st.n=ns[i];sg.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v===st.n));redraw(true);if(++i<ns.length)st.tm=setTimeout(go,CALM.matches?0:900)};go()});st.kill=()=>clearTimeout(st.tm)},
 draw(W,st){
  const N=1024,b=bm(N,1,st.seed),n=st.n,u=b.map((_,k)=>{const j=Math.max(1,Math.ceil(k*n/N));return b[(j-1)*N/n]}),H=240;
  const f=frame(36,10,W-50,190,0,1,Math.min(...b)-.15,Math.max(...b)+.15);let s=axes(f,{xt:[0,.5,1],zero:true});
  for(let j=0;j<n;j++){const a=j/n,c=(j+1)/n,v=b[j*N/n];s+=`<rect class="err fi" style="--d:.5s" x="${f.X(a)}" y="${f.y}" width="${f.X(c)-f.X(a)}" height="${f.h}" fill-opacity="${j%2?.05:0}"/>`}
  s+=curve(f,b,k=>k/N,"ink w15",0,false)+stairs(f,u,k=>k/N,"acc w2",.1);
  const tt=b.map((_,k)=>k/N);probe(st,f,f,"t",[sr("B",f,tt,b,"ink"),sr("uⁿ (point gauche)",f,tt,u,"acc"),sr("écart B − uⁿ",f,tt,b.map((v,k)=>v-u[k]),"red",{nodot:true})]);
  for(let j=0;j<n&&n<=32;j++)s+=`<circle class="dot sm fi" style="--d:${.2+j*.02}s" cx="${f.X(j/n)}" cy="${f.Y(b[j*N/n])}" r="3"/>`;
  s+=txt(f.x,H-6,`n = ${n} · E∫(B − uⁿ)² dt = T²/2n = ${fr(1/(2*n),4)}`,"lb acc");
  return svg(W,H,this.alt,s);
 }});

/* ==================================================================== chapitre 5 */
add("cours-5","Proposition",{sub:"Brownien géométrique",alt:"Brownien géométrique : moyenne et médiane",
 cap:"Trajectoires de $X_t=X_0e^{\\sigma W_t+(\\mu-\\sigma^2/2)t}$ avec $X_0=1$. Le cours le dit au §5.2 : $\\E X_t=X_0e^{\\mu t}$ (trait épais) alors que la médiane vaut $X_0e^{(\\mu-\\sigma^2/2)t}$ (pointillés). Monte $\\sigma$ : la moyenne ne bouge pas, la trajectoire typique baisse, et quelques trajectoires très hautes soutiennent la moyenne.",
 init:()=>({mu:.3,sig:.5,seed:6}),
 ctrl:st=>range("mu","Rendement μ",-.5,1,.05,st.mu,v=>fx(+v,2))+range("sig","Volatilité σ",.05,1.2,.05,st.sig,v=>fx(+v,2))+btnNew,
 bindCtrl(c,st,redraw){c.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{st[i.dataset.k]=+i.value;c.querySelector(`[data-o=${i.dataset.k}]`).textContent=fx(+i.value,2);redraw(false)}));onNew(c,st,redraw)},
 draw(W,st){
  const N=200,T=2,{mu,sig}=st,H=250,paths=[];for(let k=0;k<30;k++){const w=bm(N,T,st.seed*53+k);paths.push(w.map((x,i)=>Math.exp(sig*x+(mu-sig*sig/2)*i*T/N)))}
  const hi=Math.min(8,Math.max(Math.exp(mu*T)*1.6,2.2)),f=frame(36,10,W-50,200,0,T,0,hi),id=uid();
  let s=`<defs>${clip(f,id)}</defs>`+axes(f,{xt:[0,1,2],yt:[0,1,2,hi>4?4:null].filter(v=>v!=null),yd:0})+`<g clip-path="url(#${id})">`;
  paths.forEach((p,k)=>s+=curve(f,p,i=>i*T/N,"faint",.02*k));
  const tt=paths[0].map((_,i)=>i*T/N);probe(st,f,f,"t",[SF("E Xₜ = e^(μt)",f,t=>Math.exp(mu*t),"acc",{d:3}),SF("médiane e^((μ−σ²/2)t)",f,t=>Math.exp((mu-sig*sig/2)*t),"red",{d:3}),sr("moyenne des 30 tracées",f,tt,tt.map((_,i)=>paths.reduce((a,p)=>a+p[i],0)/30),"ink",{nodot:true,d:3})]);
  s+=curve(f,Array.from({length:N+1},(_,i)=>Math.exp(mu*i*T/N)),i=>i*T/N,"acc w3",.5)+curve(f,Array.from({length:N+1},(_,i)=>Math.exp((mu-sig*sig/2)*i*T/N)),i=>i*T/N,"red w2 dash",0,false)+`</g>`;
  s+=txt(f.x+8,f.y+14,"E Xₜ = X₀ e^(μt)","tk acc")+txt(f.x+8,f.y+28,"médiane = X₀ e^((μ − σ²/2)t)","tk red");
  return svg(W,H,this.alt,s);
 }});
add("cours-5","Définition 5.6",{alt:"Processus d'Itô : dérive plus partie aléatoire",
 cap:"Exemple avec $H$ et $K$ constants, $X_0=0$ : $X_t=\\int_0^tH\\,dW+\\int_0^tK\\,ds=HW_t+Kt$. La dérive $\\int K\\,ds$ (rouge) donne la tendance, régulière ; la partie $\\int H\\,dW$ (bleu) apporte l'aléa. $X$ (noir) est leur somme. Avec $K=0$, $X$ est une martingale (proposition 5.9).",
 init:()=>({K:1,Hs:.6,seed:13}),
 ctrl:st=>range("K","Dérive K",-2,2,.1,st.K,v=>fx(+v,1))+range("Hs","Diffusion H",0,1.5,.05,st.Hs,v=>fx(+v,2))+btnNew,
 bindCtrl(c,st,redraw){c.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{st[i.dataset.k]=+i.value;c.querySelector(`[data-o=${i.dataset.k}]`).textContent=fx(+i.value,i.dataset.k==="K"?1:2);redraw(false)}));onNew(c,st,redraw)},
 draw(W,st){
  const N=500,w=bm(N,1,st.seed),{K,Hs}=st,d=w.map((_,i)=>K*i/N),m=w.map(x=>Hs*x),X=w.map((_,i)=>d[i]+m[i]),H=240;
  const lo=Math.min(-1,...X,...m,...d)-.1,hi=Math.max(1,...X,...m,...d)+.1,f=frame(36,22,W-50,190,0,1,lo,hi);
  const tt=w.map((_,i)=>i/N);probe(st,f,f,"t",[sr("∫K ds",f,tt,d,"red"),sr("∫H dW",f,tt,m,"acc"),sr("Xₜ",f,tt,X,"ink")]);
  let s=axes(f,{xt:[0,.5,1],zero:true,yt:[0]})+curve(f,d,i=>i/N,"red w2",0)+curve(f,m,i=>i/N,"acc w15",.3)+curve(f,X,i=>i/N,"ink w2",.6);
  s+=txt(f.x+8,12,"■","tk red")+txt(f.x+20,12,"∫K ds = Kt","tk")+txt(f.x+120,12,"■","tk acc")+txt(f.x+132,12,"∫H dW = H·Wₜ","tk")+txt(f.x+250,12,"■","tk ink")+txt(f.x+262,12,"Xₜ","tk");
  return svg(W,H,this.alt,s);
 }});

/* ==================================================================== chapitre 6 */
add("cours-6","Définition",{sub:"La nouvelle probabilité",alt:"Changement de probabilité : repondérer les trajectoires",
 cap:"Les mêmes trajectoires de $B_t-\\lambda t$ ($\\lambda=0{,}8$), sous $\\P$ (toutes le même poids) puis sous $\\Pt$ : chaque trajectoire pèse $L_T=e^{\\lambda B_T-\\lambda^2T/2}$, d'autant plus qu'elle finit haut (trait plus foncé). La moyenne pondérée (trait épais) passe de $-\\lambda t$ à 0 : sous $\\Pt$, $B_t-\\lambda t$ est un brownien (théorème 6.3). Aucune trajectoire n'a bougé.",
 init:()=>({s:0,seed:2}),
 ctrl:st=>`<div><span class="cap">Poids des trajectoires</span>${seg("Probabilité",[[0,"sous $\\P$"],[1,"sous $\\Pt$"]],st.s)}</div>${btnNew}`,
 bindCtrl(c,st,redraw){segOn(c.querySelector(".seg"),v=>{const s0=st.s,t=+v;st.kill?.();st.kill=tween(1100,k=>{st.s=s0+(t-s0)*k;st.paint?.()})});onNew(c,st,redraw)},
 draw(W,st){
  const N=100,K=500,lam=.8,paths=[];for(let k=0;k<K;k++){const b=bm(N,1,st.seed*131+k);paths.push({x:b.map((v,i)=>v-lam*i/N),L:Math.exp(lam*b[N]-lam*lam/2)})}
  st.paths=paths;st.N=N;const H=250,f=frame(36,10,W-50,200,0,1,-2.6,2),id=uid();st.f=f;
  let s=`<defs>${clip(f,id)}</defs>`+axes(f,{xt:[0,.5,1],yt:[-2,-1,0,1],zero:true,yd:0})+`<g clip-path="url(#${id})">`;
  for(let k=0;k<45;k++)s+=`<path class="wpath" data-k="${k}" d="${P(f,paths[k].x,i=>i/N)}"/>`;
  s+=`<line class="mute dash" x1="${f.X(0)}" y1="${f.Y(0)}" x2="${f.X(1)}" y2="${f.Y(-lam)}"/><path class="acc w3 mean" d=""/></g>`;
  probe(st,f,f,"t",[SF("moyenne pondérée",f,x=>st.mean?st.mean[Math.round(x*N)]:null,"acc"),SF("−λt (moyenne sous ℙ)",f,x=>-lam*x,"mute"),SF("0 (moyenne sous ℙ̃)",f,()=>0,"mute",{nodot:true})],()=>[`poids : ${st.s<.01?"tous égaux (ℙ)":st.s>.99?"L_T (ℙ̃)":"en transition"}`]);
  s+=txt(f.X(1)-4,f.Y(-lam)+16,"−λt","tk","end")+`<text class="lb acc wlab" x="${f.x+8}" y="${f.y+14}"></text>`;
  return svg(W,H,this.alt,s);
 },
 after(art,st){
  const f=st.f,N=st.N,ps=art.querySelectorAll(".wpath"),mean=art.querySelector(".mean"),lab=art.querySelector(".wlab"),mxL=Math.max(...st.paths.slice(0,45).map(p=>p.L));
  st.paint=()=>{const s=st.s,w=st.paths.map(p=>(1-s)+s*p.L),sw=w.reduce((a,b)=>a+b,0);
   ps.forEach((el,k)=>{el.style.strokeOpacity=((1-s)*.2+s*(.03+.85*st.paths[k].L/mxL)).toFixed(3)});
   const m=[];for(let i=0;i<=N;i++){let a=0;st.paths.forEach((p,k)=>a+=w[k]*p.x[i]);m.push(a/sw)}
   st.mean=m;mean.setAttribute("d",P(f,m,i=>i/N));lab.textContent=`moyenne pondérée en t = 1 : ${fx(m[N],2)}`};
  st.paint();
 }});

/* ==================================================================== pose et cycle de vie */
function activate(fig,spec){
 const st=spec.init?spec.init():{},art=fig.querySelector(".fig-art"),ctrl=fig.querySelector(".fig-ctrl");let lastW=0;
 const redraw=(anim=true)=>{const W=Math.round(Math.max(280,Math.min(820,art.clientWidth||600)));lastW=W;st.pr=[];art.innerHTML=spec.draw(W,st);fig.classList.remove("on","still");void fig.offsetWidth;fig.classList.add(anim&&!CALM.matches?"on":"still");spec.after?.(art,st,W,redraw)};
 if(ctrl){ctrl.innerHTML=spec.ctrl(st);window.STO.math(ctrl);spec.bindCtrl?.(ctrl,st,redraw)}
 hover(art,st,spec);
 try{redraw(true)}catch(e){console.error(e);art.innerHTML=`<p class="xp-note">Cette figure n'a pas pu se dessiner.</p>`}
 let raf=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(Math.abs(art.clientWidth-lastW)>8)redraw(false)})});ro.observe(art);
 return()=>{ro.disconnect();cancelAnimationFrame(raf);try{st.kill?.()}catch(e){}};
}
function place(doc,pageId){
 const kills=[],specs=LIST.filter(s=>s.page===pageId);if(!specs.length)return()=>{};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);kills.push(activate(e.target,e.target._spec))}}),{rootMargin:"200px 0px"});
 const boxes=[...doc.querySelectorAll(".box")];
 specs.forEach((spec,n)=>{
  const box=boxes.find(b=>{const h=b.querySelector(".bh");if(!h)return false;const lab=h.querySelector("b")?.textContent.trim();return lab===spec.box&&(!spec.sub||h.textContent.toLowerCase().includes(spec.sub.toLowerCase()))});
  if(!box)return;
  const fig=document.createElement("figure");fig.className="fig";fig._spec=spec;
  fig.innerHTML=`${spec.ctrl?`<div class="fig-ctrl"></div>`:""}<div class="fig-art"></div><figcaption><span class="cap">Figure · ${spec.box}${spec.sub?" · "+spec.sub:""}</span> ${spec.cap}</figcaption>`;
  box.after(fig);window.STO.math(fig.querySelector("figcaption"));io.observe(fig);
 });
 return()=>{io.disconnect();kills.forEach(k=>{try{k()}catch(e){}})};
}
window.FIGURES={place,list:LIST};
})();

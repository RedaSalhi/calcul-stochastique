/* Exemples animés.
   Chaque figure illustre un énoncé du cours, cité avec son numéro : elle ne démontre rien et n'ajoute aucun résultat.
   Déroulé commun : l'élève prédit d'abord (question à choix), puis regarde, puis relit l'énoncé.
   Dépend de window.STO (exposé par app.js) : math, store, touchDay. */
(()=>{
"use strict";
const CALM=matchMedia("(prefers-reduced-motion: reduce)");
const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const fr=(v,d=2)=>{if(!isFinite(v))return"–";const r=Math.round(v*10**d)/10**d;return(Object.is(r,-0)?0:r).toLocaleString("fr-FR",{minimumFractionDigits:0,maximumFractionDigits:d})};
const fx=(v,d=2)=>(Math.round(v*10**d)/10**d).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let s=null;return()=>{if(s!=null){const v=s;s=null;return v}let u=0;while(!u)u=r();const v=r(),R=Math.sqrt(-2*Math.log(u));s=R*Math.sin(2*Math.PI*v);return R*Math.cos(2*Math.PI*v)}}
const newSeed=()=>1+Math.floor(Math.random()*999998);
const ease=k=>1-Math.pow(1-k,3);
/* animation pilotée par requestAnimationFrame ; saute à la fin si l'élève a demandé moins de mouvement */
function tween(ms,fn,done){
 if(CALM.matches){fn(1);done&&done();return()=>{}}
 let id,t0;const step=t=>{t0??=t;const k=Math.min(1,(t-t0)/ms);fn(k);if(k<1)id=requestAnimationFrame(step);else done&&done()};
 id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id);
}
/* toile sur papier réglé, redimensionnée avec son cadre */
function plot(parent,cls=""){
 const box=el("div","plotbox grid-paper "+cls),cv=el("canvas");box.appendChild(cv);parent.appendChild(box);
 const P={box,cv,x:cv.getContext("2d"),W:0,H:0,
  fit(){const W=cv.clientWidth,H=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}P.x.setTransform(d,0,0,d,0,0);P.W=W;P.H=H;P.x.clearRect(0,0,W,H);P.x.font="500 11px JetBrains Mono, ui-monospace, monospace";P.x.lineJoin="round";P.x.lineCap="round";return P}};
 return P;
}
const col=()=>({ink:css("--ink"),acc:css("--acc"),mute:css("--ink-3"),red:css("--red"),green:css("--green"),line:css("--line-strong"),paper:css("--paper"),wash:css("--acc-wash")});
function axes(x,{X,Y,x0,x1,y0,y1,xt=[],yt=[],c,zero=true}){
 x.save();x.strokeStyle=c.mute;x.globalAlpha=.55;x.lineWidth=1;x.beginPath();x.moveTo(X(x0),Y(y0));x.lineTo(X(x1),Y(y0));x.moveTo(X(x0),Y(y0));x.lineTo(X(x0),Y(y1));x.stroke();
 if(zero&&y0<0&&y1>0){x.globalAlpha=.35;x.setLineDash([3,4]);x.beginPath();x.moveTo(X(x0),Y(0));x.lineTo(X(x1),Y(0));x.stroke();x.setLineDash([])}
 x.globalAlpha=1;x.fillStyle=c.mute;x.textAlign="right";x.textBaseline="middle";yt.forEach(v=>x.fillText(fr(v,2),X(x0)-6,Y(v)));
 x.textAlign="center";x.textBaseline="top";xt.forEach(v=>x.fillText(fr(v,2),X(v),Y(y0)+6));x.restore();
}
const seg=(name,opts,cur)=>`<div class="seg" role="group" aria-label="${name}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v===cur}">${l}</button>`).join("")}</div>`;
const segOn=(root,fn)=>root.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b||!root.contains(b))return;root.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b.dataset.v)});
const range=(k,label,min,max,step,val,fmt=v=>v)=>`<label class="rng"><span>${label}<output data-o="${k}">${fmt(val)}</output></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const cell=(l,v,cls="")=>`<div class="${cls}"><span>${l}</span><b>${v}</b></div>`;

/* ================================================================ 1. une moyenne par bloc (§1.7) */
function blocs(stage,api){
 const INFO={rien:{t:"Rien",f:()=>0,b:()=>"Ω tout entier"},d1:{t:"Le premier dé",f:(a)=>a,b:(a)=>`{D₁ = ${a}}`},max:{t:"Le maximum",f:(a,b)=>Math.max(a,b),b:(a,b)=>`{max = ${Math.max(a,b)}}`},deux:{t:"Les deux dés",f:(a,b)=>a*7+b,b:(a,b)=>`{D₁ = ${a}, D₂ = ${b}}`}};
 let info="d1",sel=[3,4],cur=[];
 stage.innerHTML=`<div class="ctrls"><div><span class="cap">Information connue (la tribu $\\G$)</span>${seg("Information",Object.entries(INFO).map(([k,v])=>[k,v.t]),info)}</div></div>
 <div class="dice-wrap"><div class="dice" role="grid" aria-label="Les 36 issues : ligne = premier dé, colonne = second dé"></div><div class="readout dice-ro" aria-live="polite"></div></div>
 <p class="xp-note">Chaque case est une issue $(D_1,D_2)$, toutes de probabilité $\\tfrac1{36}$. Le nombre affiché est la valeur de $\\E[X\\mid\\G]$ sur cette issue ; touche une case pour voir le calcul de son bloc.</p>`;
 const grid=stage.querySelector(".dice"),ro=stage.querySelector(".dice-ro");
 let h=`<span class="dh"></span>${[1,2,3,4,5,6].map(b=>`<span class="dh" aria-hidden="true">${b}</span>`).join("")}`;
 for(let a=1;a<=6;a++){h+=`<span class="dh" aria-hidden="true">${a}</span>`;for(let b=1;b<=6;b++)h+=`<button type="button" class="dc" data-a="${a}" data-b="${b}"></button>`}
 grid.innerHTML=h;
 const cells=[...grid.querySelectorAll(".dc")];cur=cells.map(c=>+c.dataset.a+ +c.dataset.b);
 const blockOf=(a,b)=>INFO[info].f(a,b);
 const means=()=>{const S={};cells.forEach(c=>{const a=+c.dataset.a,b=+c.dataset.b,k=blockOf(a,b);(S[k]??=[0,0,[]]);S[k][0]+=a+b;S[k][1]++;S[k][2].push(a+b)});return S};
 const show=v=>Number.isInteger(Math.round(v*100)/100)?String(Math.round(v)):fx(v,2);
 let stop=()=>{};
 const draw=(anim)=>{
  const S=means(),keys=Object.keys(S).map(Number).sort((p,q)=>p-q),rank=Object.fromEntries(keys.map((k,i)=>[k,i]));
  const target=cells.map(c=>{const k=blockOf(+c.dataset.a,+c.dataset.b);return S[k][0]/S[k][1]});
  const [sa,sb]=sel,sk=blockOf(sa,sb);
  cells.forEach((c,i)=>{const a=+c.dataset.a,b=+c.dataset.b,k=blockOf(a,b);
   c.style.setProperty("--t",info==="rien"?"10%":info==="deux"?((a+b)%2?"6%":"16%"):(rank[k]%2?"7%":"22%"));
   c.classList.toggle("in",k===sk);c.setAttribute("aria-label",`D₁ = ${a}, D₂ = ${b}, X = ${a+b}, E[X|G] = ${show(target[i])}`)});
  const from=cur.slice();stop();
  stop=tween(anim?560:0,k=>{const e=ease(k);cells.forEach((c,i)=>{const v=from[i]+(target[i]-from[i])*e;c.textContent=k<1?fx(v,1):show(target[i])})},()=>{cur=target.slice()});
  const B=S[sk],list=B[1]<=12?`(${B[2].join(" + ")}) / ${B[1]}`:`${B[0]} / ${B[1]}`;
  const tot=target.reduce((s,v)=>s+v,0)/36;
  ro.innerHTML=cell(`Bloc de la case choisie : ${INFO[info].b(sa,sb)}`,`${list} = ${show(B[0]/B[1])}`,"wide")+cell("Nombre de blocs",`${keys.length} valeur${keys.length>1?"s":""} possible${keys.length>1?"s":""}`)+cell("Moyenne des 36 cases",`${show(tot)} = E[X]`);
 };
 segOn(stage.querySelector(".seg"),v=>{info=v;draw(true)});
 grid.addEventListener("click",e=>{const c=e.target.closest(".dc");if(!c)return;sel=[+c.dataset.a,+c.dataset.b];draw(false)});
 api.math(stage);draw(true);
 return()=>stop();
}

/* ================================================================ 2. doubler la mise (§2.6) */
function doublement(stage){
 const N=400;let alive,n,hist,timer=null;
 stage.innerHTML=`<div class="ctrls"><button type="button" class="btn primary" data-a="step">Lancer la pièce</button><button type="button" class="btn" data-a="run">Jouer jusqu'au premier Face</button><button type="button" class="btn ghost" data-a="reset">Recommencer</button></div>
 <div class="players-wrap"><div class="players" aria-hidden="true"></div><div><div class="readout" aria-live="polite"></div><svg class="mean-trace" viewBox="0 0 320 130" role="img" aria-label="Moyenne des fortunes à chaque lancer"></svg></div></div>
 <p class="xp-note">${N} joueurs partent avec $X_0=1$ et misent tout à chaque lancer : Pile, la fortune double ; Face, elle tombe à 0 et le joueur s'arrête. C'est $X_n=2^n\\ind_{\\{n\\text{ piles}\\}}$, une martingale.</p>`;
 const grid=stage.querySelector(".players"),ro=stage.querySelector(".readout"),svg=stage.querySelector("svg");
 grid.innerHTML=Array.from({length:N},()=>`<i></i>`).join("");const dots=[...grid.children];
 const reset=()=>{clearInterval(timer);timer=null;alive=new Array(N).fill(true);n=0;hist=[1];dots.forEach(d=>{d.className="";d.style.transitionDelay=""});render()};
 const render=()=>{
  const k=alive.filter(Boolean).length,mean=k*2**n/N;
  ro.innerHTML=cell("Lancers $n$",n)+cell("Encore en jeu",`${k} / ${N}`)+cell("Fortune d'un joueur en jeu",`2<sup>${n}</sup> = ${(2**n).toLocaleString("fr-FR")}`)+cell("Moyenne des fortunes $X_n$",fr(mean,3)+" <small>théorie : 1</small>");
  window.STO.math(ro);
  const W=320,H=130,L=30,R=8,T=10,Bm=22,mx=Math.max(8,hist.length-1),ymax=Math.max(2,...hist)*1.1,X=i=>L+(W-L-R)*i/mx,Y=v=>T+(H-T-Bm)*(1-v/ymax);
  svg.innerHTML=`<line class="ax" x1="${L}" x2="${W-R}" y1="${Y(0)}" y2="${Y(0)}"/><line class="one" x1="${L}" x2="${W-R}" y1="${Y(1)}" y2="${Y(1)}"/><text x="${L-6}" y="${Y(1)+4}" text-anchor="end">1</text><text x="${L-6}" y="${Y(0)+4}" text-anchor="end">0</text><text x="${W-R}" y="${H-6}" text-anchor="end">n</text>
  <polyline class="pl" points="${hist.map((v,i)=>X(i)+","+Y(v)).join(" ")}"/>${hist.map((v,i)=>`<circle class="pt" cx="${X(i)}" cy="${Y(v)}" r="3"/>`).join("")}`;
  if(k===0&&n>0)ro.insertAdjacentHTML("beforeend",`<div class="wide verdict"><span>Tout le monde a fini par tirer Face</span><b>$X_T=0$ pour chacun, donc $\\E[X_T]=0\\neq1=\\E[X_0]$</b></div>`),window.STO.math(ro);
 };
 const step=()=>{
  if(!alive.some(Boolean))return false;
  n++;
  alive.forEach((a,i)=>{if(!a)return;const d=dots[i];if(Math.random()<.5){alive[i]=false;d.style.transitionDelay=(Math.random()*220|0)+"ms";d.className="out"}else{d.style.transitionDelay="";d.className="";void d.offsetWidth;d.className="up"}});
  hist.push(alive.filter(Boolean).length*2**n/N);render();return alive.some(Boolean);
 };
 stage.querySelector(".ctrls").addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
  if(a==="reset")reset();
  if(a==="step"){clearInterval(timer);timer=null;step()}
  if(a==="run"){if(timer)return;if(!alive.some(Boolean))reset();timer=setInterval(()=>{if(!step()||n>40){clearInterval(timer);timer=null}},CALM.matches?0:520)}});
 reset();window.STO.math(stage);
 return()=>clearInterval(timer);
}

/* ================================================================ 3. de la marche au brownien (§3.3) */
function donsker(stage){
 const NS=[4,16,64,256,1024];let n=16,norm="sqrt",mode="marche",seed=newSeed(),ghost=[],path=null,c=1,stop=()=>{},playing=null;
 stage.innerHTML=`<div class="ctrls"><div>${seg("Ce qu'on regarde",[["marche","Marche → brownien"],["zoom","Zoom : échelle"]],mode)}</div>
 <div class="m-marche"><span class="cap">Pas par unité de temps $n$</span>${seg("n",NS.map(v=>[String(v),String(v)]),String(n))}</div>
 <div class="m-marche"><span class="cap">On divise $S$ par</span>${seg("Normalisation",[["sqrt","$\\sqrt n$"],["n","$n$"]],norm)}</div>
 <button type="button" class="btn m-marche" data-a="grow">Faire grandir $n$</button><button type="button" class="btn m-zoom" data-a="zoom" hidden>Zoomer ×4</button><button type="button" class="btn ghost" data-a="new">Nouveau tirage</button></div>`;
 const P=plot(stage),ro=el("div","readout");ro.setAttribute("aria-live","polite");stage.appendChild(ro);
 stage.insertAdjacentHTML("beforeend",`<p class="xp-note m-marche">On additionne $n$ pas $\\pm1$ par unité de temps : $S_{\\lfloor nt\\rfloor}$. Les pointillés : $\\pm2\\sqrt t$, où se trouvent environ 95 % des trajectoires browniennes.</p><p class="xp-note m-zoom" hidden>On regarde la même trajectoire sur $[0,1/c]$ en multipliant par $\\sqrt c$ : c'est $W_{ct}/\\sqrt c$. Elle garde le même aspect à chaque zoom.</p>`);
 const walk=(nn,s)=>{const r=rng(s),v=[0];for(let i=0;i<nn;i++)v.push(v[i]+(r()<.5?-1:1));return v};
 const fine=s=>{const g=gauss(rng(s)),M=16384,v=[0],sd=Math.sqrt(1/M);for(let i=0;i<M;i++)v.push(v[i]+g()*sd);return v};
 const draw=(k=1)=>{
  P.fit();const x=P.x,C=col(),pad={l:40,r:14,t:14,b:26},W=P.W,H=P.H;
  const ylim=mode==="marche"&&norm==="n"?3:3.2,X=t=>pad.l+(W-pad.l-pad.r)*t,Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v+ylim)/(2*ylim));
  axes(x,{X,Y,x0:0,x1:1,y0:-ylim,y1:ylim,xt:[0,.5,1],yt:[-2,0,2],c:C});
  x.strokeStyle=C.acc;x.globalAlpha=.55;x.setLineDash([4,4]);x.lineWidth=1.2;x.beginPath();for(let i=0;i<=100;i++){const t=i/100;i?x.lineTo(X(t),Y(2*Math.sqrt(t))):x.moveTo(X(t),Y(0))}x.stroke();x.beginPath();for(let i=0;i<=100;i++){const t=i/100;i?x.lineTo(X(t),Y(-2*Math.sqrt(t))):x.moveTo(X(t),Y(0))}x.stroke();x.setLineDash([]);x.globalAlpha=1;
  if(mode==="marche"){
   const sc=norm==="sqrt"?Math.sqrt(n):n;
   ghost.forEach((g,gi)=>{x.strokeStyle=C.mute;x.globalAlpha=.16+.08*gi;x.lineWidth=1;x.beginPath();g.v.forEach((s,i)=>{const t=i/g.n;i?(x.lineTo(X(t),Y(g.v[i-1]/g.sc)),x.lineTo(X(t),Y(s/g.sc))):x.moveTo(X(0),Y(0))});x.stroke()});
   x.globalAlpha=1;x.strokeStyle=C.ink;x.lineWidth=n>=256?1.2:1.8;x.beginPath();const last=Math.max(1,Math.round(n*k));
   for(let i=0;i<=last;i++){const t=i/n,s=path[i];i?(x.lineTo(X(t),Y(path[i-1]/sc)),x.lineTo(X(t),Y(s/sc))):x.moveTo(X(0),Y(0))}x.stroke();
   const end=path[n]/sc;
   ro.innerHTML=cell("Pas par unité de temps",n)+cell("Point d'arrivée $S_n/"+(norm==="sqrt"?"\\sqrt n":"n")+"$",fx(end,3))+cell("Variance de $S_n/"+(norm==="sqrt"?"\\sqrt n":"n")+"$",norm==="sqrt"?"n/n = 1":`n/n² = ${fr(1/n,4)}`)+cell("Ce qu'on voit",norm==="sqrt"?(n>=256?"une trajectoire brownienne":"des marches encore visibles"):"tout s'écrase sur 0");
  }else{
   const M=path.length-1,span=1/c,last=Math.round(M*span),f=Math.sqrt(c);
   x.strokeStyle=C.ink;x.lineWidth=1.1;x.beginPath();const stepI=Math.max(1,Math.floor(last/1400));
   for(let i=0;i<=last;i+=stepI){const t=i/M/span;i?x.lineTo(X(t),Y(path[i]*f)):x.moveTo(X(0),Y(0))}x.stroke();
   ro.innerHTML=cell("Fenêtre regardée",`[0, 1/${fr(c,0)}]`)+cell("Échelle verticale","× √"+fr(c,0)+" = "+fr(f,1))+cell("Points dans la fenêtre",last.toLocaleString("fr-FR"));
  }
  window.STO.math(ro);
 };
 const newPath=(anim=true)=>{stop();if(mode==="marche"){path=walk(n,seed+n);stop=tween(anim?Math.min(1100,350+n*1.5):0,draw)}else{path=fine(seed);draw()}};
 const vis=()=>{stage.querySelectorAll(".m-marche").forEach(e=>e.hidden=mode!=="marche");stage.querySelectorAll(".m-zoom").forEach(e=>e.hidden=mode!=="zoom")};
 const segs=stage.querySelectorAll(".seg");
 segOn(segs[0],v=>{mode=v;c=1;ghost=[];clearTimeout(playing);vis();newPath()});
 segOn(segs[1],v=>{if(path&&mode==="marche"){ghost.push({v:path,n,sc:norm==="sqrt"?Math.sqrt(n):n});ghost=ghost.slice(-3)}n=+v;newPath()});
 segOn(segs[2],v=>{norm=v;ghost=[];newPath()});
 stage.querySelector(".ctrls").addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
  if(a==="new"){seed=newSeed();ghost=[];c=1;newPath()}
  if(a==="grow"){ghost=[];let i=0;clearTimeout(playing);const go=()=>{if(path&&i){ghost.push({v:path,n,sc:norm==="sqrt"?Math.sqrt(n):n});ghost=ghost.slice(-3)}n=NS[i];segs[1].querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(n)));newPath();i++;if(i<NS.length)playing=setTimeout(go,CALM.matches?0:1300)};go()}
  if(a==="zoom"){stop();const c0=c,c1=c>=256?1:c*4;stop=tween(c1<c0?0:900,k=>{c=c0*Math.pow(c1/c0,ease(k));draw()});e.target.closest("button").textContent=c1>=256?"Revenir à [0, 1]":"Zoomer ×4"}});
 vis();window.STO.math(stage);newPath();
 const ro2=new ResizeObserver(()=>draw());ro2.observe(P.cv);const th=()=>draw();window.addEventListener("themechange",th);
 return()=>{stop();clearTimeout(playing);ro2.disconnect();window.removeEventListener("themechange",th)};
}

/* ================================================================ 4. Itô en direct (§5.1) */
function ito(stage){
 const F={x2:{t:"$f(x)=x^2$",f:x=>x*x,d:x=>2*x,dd:()=>2,lf:"B_t^2",li:"\\int_0^t2B\\,dB",ld:"t"},x3:{t:"$f(x)=x^3$",f:x=>x**3,d:x=>3*x*x,dd:x=>6*x,lf:"B_t^3",li:"\\int_0^t3B^2\\,dB",ld:"\\int_0^t3B\\,ds"},sin:{t:"$f(x)=\\sin x$",f:Math.sin,d:Math.cos,dd:x=>-Math.sin(x),lf:"\\sin B_t",li:"\\int_0^t\\cos B\\,dB",ld:"-\\tfrac12\\int_0^t\\sin B\\,ds"}};
 let fk="x2",seed=newSeed(),classic=false,stop=()=>{},S=null;const N=1000;
 stage.innerHTML=`<div class="ctrls"><div>${seg("Fonction",Object.entries(F).map(([k,v])=>[k,v.t]),fk)}</div><label class="tgl"><input type="checkbox" data-a="classic"> Oublier le terme $\\tfrac12\\int f''$ (calcul « classique »)</label><button type="button" class="btn" data-a="play">Rejouer</button><button type="button" class="btn ghost" data-a="new">Nouvelle trajectoire</button></div>
 <div class="legend" aria-hidden="true"></div>`;
 const P=plot(stage),ro=el("div","readout");ro.setAttribute("aria-live","polite");stage.appendChild(ro);
 stage.insertAdjacentHTML("beforeend",`<p class="xp-note">Sur une trajectoire découpée en ${N} pas, on calcule les deux sommes de la preuve : $\\sum f'(B_{t_k})\\Delta B_k$ (points gauches) et $\\tfrac12\\sum f''(B_{t_k})\\Delta t$. Leur total suit $f(B_t)-f(0)$ à chaque instant.</p>`);
 const leg=stage.querySelector(".legend");
 const compute=()=>{const g=gauss(rng(seed)),f=F[fk],dt=1/N,B=[0],Fv=[0],I=[0],D=[0];
  for(let k=0;k<N;k++){const dB=g()*Math.sqrt(dt);B.push(B[k]+dB);I.push(I[k]+f.d(B[k])*dB);D.push(D[k]+.5*f.dd(B[k])*dt);Fv.push(f.f(B[k+1])-f.f(0))}
  S={B,Fv,I,D}};
 const draw=(k=1)=>{
  P.fit();const x=P.x,C=col(),f=F[fk],pad={l:44,r:14,t:14,b:26},W=P.W,H=P.H;
  const all=[...S.Fv,...S.I,...S.D];let lo=Math.min(0,...all),hi=Math.max(0,...all);const m=(hi-lo)*.08||1;lo-=m;hi+=m;
  const X=t=>pad.l+(W-pad.l-pad.r)*t,Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-lo)/(hi-lo));
  const tk=[lo,0,hi].map(v=>Math.round(v*10)/10).filter((v,i,a)=>a.indexOf(v)===i);
  axes(x,{X,Y,x0:0,x1:1,y0:lo,y1:hi,xt:[0,.5,1],yt:tk,c:C});
  const last=Math.max(1,Math.round(N*k));
  const line=(arr,color,w,dash,map=v=>v)=>{x.strokeStyle=color;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();for(let i=0;i<=last;i++){const t=i/N;i?x.lineTo(X(t),Y(map(arr[i],i))):x.moveTo(X(0),Y(map(arr[0],0)))}x.stroke();x.setLineDash([])};
  if(classic){x.fillStyle=C.red;x.globalAlpha=.12;x.beginPath();for(let i=0;i<=last;i++)x.lineTo(X(i/N),Y(S.Fv[i]));for(let i=last;i>=0;i--)x.lineTo(X(i/N),Y(S.I[i]));x.fill();x.globalAlpha=1}
  line(S.Fv,C.ink,2.4);
  if(!classic)line(S.D,C.red,1.4);
  line(S.I,C.acc,1.4);
  if(!classic)line(S.I,C.green,1.6,[5,4],(v,i)=>v+S.D[i]);
  const i=last,err=S.Fv[i]-(S.I[i]+(classic?0:S.D[i]));
  leg.innerHTML=`<span><i style="background:${C.ink}"></i>$${f.lf}-f(0)$</span><span><i style="background:${C.acc}"></i>$${f.li}$</span>${classic?`<span><i class="gap"></i>ce qui manque</span>`:`<span><i style="background:${C.red}"></i>$\\tfrac12\\int f''$ : $${f.ld}$</span><span><i class="dash"></i>la somme des deux</span>`}`;
  ro.innerHTML=cell(`$t$`,fx(i/N,2))+cell(`$f(B_t)-f(0)$`,fx(S.Fv[i],3))+cell(`$\\int_0^tf'(B)\\,dB$`,fx(S.I[i],3))+(classic?"":cell(`$\\tfrac12\\int_0^tf''(B)\\,ds$`,fx(S.D[i],3)))+cell(classic?"Écart sans le terme correctif":"Écart (discrétisation)",fx(err,3),classic?"bad":"");
  window.STO.math(leg);window.STO.math(ro);
 };
 const play=()=>{stop();stop=tween(2600,draw)};
 segOn(stage.querySelector(".seg"),v=>{fk=v;compute();play()});
 stage.querySelector(".ctrls").addEventListener("click",e=>{const a=e.target.closest("button[data-a]")?.dataset.a;if(a==="play")play();if(a==="new"){seed=newSeed();compute();play()}});
 stage.querySelector("[data-a=classic]").addEventListener("change",e=>{classic=e.target.checked;stop();draw()});
 window.STO.math(stage);compute();play();
 const ro2=new ResizeObserver(()=>{stop();draw()});ro2.observe(P.cv);const th=()=>draw();window.addEventListener("themechange",th);
 return()=>{stop();ro2.disconnect();window.removeEventListener("themechange",th)};
}

/* ================================================================ 5. l'arbre binomial (§6.1) */
function binomial(stage){
 const S0=100;const p={u:1.2,d:.9,p:.6,K:100};let under="P",w=null,stop=()=>{};
 stage.innerHTML=`<div class="ctrls">${range("u","Hausse u",1.02,1.6,.01,p.u,v=>fx(+v,2))}${range("d","Baisse d",.6,1.1,.01,p.d,v=>fx(+v,2))}${range("p","Vraie probabilité p",.05,.95,.01,p.p,v=>fx(+v,2))}${range("K","Strike K",70,140,1,p.K)}
 <div><span class="cap">Poids des branches</span>${seg("Probabilité",[["P","sous $\\P$"],["Pt","sous $\\Pt$"]],under)}</div></div>
 <svg class="tree" viewBox="0 0 560 240" role="img" aria-label="Arbre binomial à une période"></svg><div class="readout" aria-live="polite"></div>
 <p class="xp-note">Une période, taux nul. L'option est un call : elle paie $(S_1-K)^+$. Bouge $p$ : l'espérance sous $\\P$ change, le prix non.</p>`;
 const svg=stage.querySelector("svg"),ro=stage.querySelector(".readout");
 const draw=()=>{
  const {u,d,K}=p,pp=(1-d)/(u-d),ok=d<1&&1<u,Cu=Math.max(u*S0-K,0),Cd=Math.max(d*S0-K,0);
  const target=under==="P"?p.p:pp;w??=target;
  const from=w;stop();
  stop=tween(420,k=>{w=from+(target-from)*ease(k);paint()});
  function paint(){
   const q=Math.min(1,Math.max(0,w)),wu=1.5+14*q,wd=1.5+14*(1-q);
   svg.innerHTML=`<path class="br" d="M88 120 C 200 120, 260 52, 380 52" stroke-width="${wu}"/><path class="br" d="M88 120 C 200 120, 260 188, 380 188" stroke-width="${wd}"/>
   <circle class="nd" cx="78" cy="120" r="30"/><text class="nv" x="78" y="124" text-anchor="middle">${fr(S0,0)}</text><text class="nl2" x="78" y="168" text-anchor="middle">S₀</text>
   <circle class="nd" cx="400" cy="52" r="30"/><text class="nv" x="400" y="56" text-anchor="middle">${fr(u*S0,1)}</text>
   <circle class="nd" cx="400" cy="188" r="30"/><text class="nv" x="400" y="192" text-anchor="middle">${fr(d*S0,1)}</text>
   <text class="pay" x="446" y="48">C₁ᵘ = ${fr(Cu,2)}</text><text class="pay" x="446" y="184">C₁ᵈ = ${fr(Cd,2)}</text>
   <text class="pr" x="210" y="${70}" text-anchor="middle">${under==="P"?"p = "+fx(p.p,2):"p′ = "+(ok?fx(pp,3):"hors de ]0,1[")}</text>
   <text class="pr" x="210" y="${182}" text-anchor="middle">${under==="P"?"1 − p = "+fx(1-p.p,2):"1 − p′ = "+(ok?fx(1-pp,3):"–")}</text>`;
  }
  const price=pp*Cu+(1-pp)*Cd,eP=p.p*Cu+(1-p.p)*Cd,a=(Cu-Cd)/((u-d)*S0),b=Cu-a*u*S0;
  ro.innerHTML=ok?cell("Probabilité risque-neutre $p'=\\frac{1-d}{u-d}$",fx(pp,3))+cell("Prix $C_0=p'C_1^u+(1-p')C_1^d$",fx(price,2),"key")+cell("Espérance sous $\\P$ : $pC_1^u+(1-p)C_1^d$",fx(eP,2)+(Math.abs(eP-price)>.005?" <small>≠ prix</small>":""))+cell("Réplication : $a$ actions, $b$ cash",`a = ${fx(a,3)}, b = ${fx(b,2)}`)
   :`<div class="wide verdict bad"><span>Il faut $d\\lt1\\lt u$</span><b>Sinon $p'\\notin\\,]0,1[$ : l'action ou le cash fait toujours au moins aussi bien que l'autre, il y a arbitrage.</b></div>`;
  window.STO.math(ro);
 };
 stage.querySelectorAll("input[type=range]").forEach(inp=>inp.addEventListener("input",()=>{p[inp.dataset.k]=+inp.value;stage.querySelector(`[data-o=${inp.dataset.k}]`).textContent=inp.dataset.k==="K"?inp.value:fx(+inp.value,2);draw()}));
 segOn(stage.querySelector(".seg"),v=>{under=v;draw()});
 window.STO.math(stage);draw();
 return()=>stop();
}

/* ================================================================ 6. Girsanov : changer les poids (§6.2) */
function girsanov(stage){
 const M=20000,T=1;let lam=.8,s=0,seed=newSeed(),Z=null,stop=()=>{};
 stage.innerHTML=`<div class="ctrls">${range("lam","λ",-1.5,1.5,.05,lam,v=>fx(+v,2))}<div><span class="cap">Poids des scénarios</span>${seg("Probabilité",[["0","sous $\\P$"],["1","sous $\\Pt$"]],"0")}</div><button type="button" class="btn" data-a="morph">Animer le changement de poids</button><button type="button" class="btn ghost" data-a="new">Nouveau tirage</button></div>
 <div class="legend" aria-hidden="true"></div>`;
 const P=plot(stage),ro=el("div","readout");ro.setAttribute("aria-live","polite");stage.appendChild(ro);
 stage.insertAdjacentHTML("beforeend",`<p class="xp-note">${M.toLocaleString("fr-FR")} tirages de $B_T$ ($T=1$). L'histogramme est celui de $X_T=B_T-\\lambda T$. Sous $\\Pt$, chaque scénario reçoit le poids $L_T=e^{\\lambda B_T-\\lambda^2T/2}$ : aucun tirage ne change, seuls les poids bougent.</p>`);
 const leg=stage.querySelector(".legend");
 const gen=()=>{const g=gauss(rng(seed));Z=new Float64Array(M);for(let i=0;i<M;i++)Z[i]=g()*Math.sqrt(T)};
 const draw=()=>{
  P.fit();const x=P.x,C=col(),pad={l:40,r:14,t:14,b:26},W=P.W,H=P.H,lo=-4,hi=4,nb=64,bw=(hi-lo)/nb;
  const h=new Float64Array(nb);let sw=0,sx=0,sL=0;
  for(let i=0;i<M;i++){const L=Math.exp(lam*Z[i]-lam*lam*T/2),w=(1-s)+s*L,X=Z[i]-lam*T;sL+=L;sw+=w;sx+=w*X;const b=Math.floor((X-lo)/bw);if(b>=0&&b<nb)h[b]+=w}
  const dens=v=>Math.exp(-v*v/(2*T))/Math.sqrt(2*Math.PI*T),dP=v=>dens(v+lam*T),ymax=.62;
  const Xc=v=>pad.l+(W-pad.l-pad.r)*(v-lo)/(hi-lo),Y=v=>pad.t+(H-pad.t-pad.b)*(1-v/ymax);
  axes(x,{X:Xc,Y,x0:lo,x1:hi,y0:0,y1:ymax,xt:[-4,-2,0,2,4],yt:[0,.2,.4],c:C,zero:false});
  x.fillStyle=C.acc;x.globalAlpha=.42;for(let b=0;b<nb;b++){const v=h[b]/(sw*bw);x.fillRect(Xc(lo+b*bw)+.5,Y(v),Math.max(1,Xc(lo+(b+1)*bw)-Xc(lo+b*bw)-1),Y(0)-Y(v))}x.globalAlpha=1;
  const curve=(fn,color,dash,w)=>{x.strokeStyle=color;x.lineWidth=w;x.setLineDash(dash);x.beginPath();for(let i=0;i<=200;i++){const v=lo+(hi-lo)*i/200;i?x.lineTo(Xc(v),Y(fn(v))):x.moveTo(Xc(v),Y(fn(v)))}x.stroke();x.setLineDash([])};
  curve(dP,C.mute,[4,4],1.4);curve(dens,C.ink,[],2);
  x.strokeStyle=C.red;x.lineWidth=1.5;const mx=sx/sw;x.beginPath();x.moveTo(Xc(mx),Y(0));x.lineTo(Xc(mx),Y(ymax*.92));x.stroke();
  leg.innerHTML=`<span><i style="background:${C.ink}"></i>densité de $\\N(0,T)$</span><span><i class="dash"></i>densité de $\\N(-\\lambda T,T)$ : la loi sous $\\P$</span><span><i style="background:${C.red}"></i>moyenne pondérée</span>`;
  ro.innerHTML=cell("Poids : part de $L_T$",fx(s,2))+cell("Moyenne de $X_T$ avec ces poids",fx(mx,3))+cell("Sous $\\P$ en théorie : $-\\lambda T$",fx(-lam*T,2))+cell("$\\E_\\P[L_T]$ estimé (théorie : 1)",fx(sL/M,3));
  window.STO.math(leg);window.STO.math(ro);
 };
 const to=t=>{stop();const s0=s;stop=tween(1300,k=>{s=s0+(t-s0)*ease(k);draw()});const sg=stage.querySelector(".seg");sg.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(t)))};
 const inp=stage.querySelector("input[type=range]");inp.addEventListener("input",()=>{lam=+inp.value;stage.querySelector("[data-o=lam]").textContent=fx(lam,2);stop();draw()});
 segOn(stage.querySelector(".seg"),v=>to(+v));
 stage.querySelector(".ctrls").addEventListener("click",e=>{const a=e.target.closest("button[data-a]")?.dataset.a;if(a==="morph")to(s>.5?0:1);if(a==="new"){seed=newSeed();gen();draw()}});
 window.STO.math(stage);gen();draw();
 const ro2=new ResizeObserver(()=>draw());ro2.observe(P.cv);const th=()=>draw();window.addEventListener("themechange",th);
 return()=>{stop();ro2.disconnect();window.removeEventListener("themechange",th)};
}

/* ================================================================ catalogue */
const LIST=[
 {id:"blocs",ch:1,sec:"1.7",t:"Une moyenne par bloc",s:"$\\E[X\\mid\\G]$ avec deux dés",run:blocs,
  ask:{q:"On lance deux dés, $X$ est leur somme. On sait seulement que le premier dé vaut 3. Que vaut $\\E[X\\mid D_1]$ sur ce bloc ?",o:["$6$","$6{,}5$","$7$"],r:1,e:"Sur le bloc $\\{D_1=3\\}$, $X$ prend les valeurs $4,5,\\dots,9$ avec la même probabilité : la moyenne vaut $3+3{,}5=6{,}5$."},
  cours:`<p><b>Proposition (§1.7, le cas fini).</b> Si $\\G$ est engendrée par une partition en blocs $B_1,\\dots,B_k$, alors $\\E[X\\mid\\G]=\\sum_j\\frac{\\E[X\\ind_{B_j}]}{\\P(B_j)}\\ind_{B_j}$ : sur chaque bloc, $X$ est remplacée par sa moyenne.</p><p><b>Proposition 1.28.</b> Ce qui est connu : si $X$ est $\\G$-mesurable, $\\E[X\\mid\\G]=X$ (choisis « les deux dés »). Espérance totale : $\\E[\\E[X\\mid\\G]]=\\E[X]$, d'où la moyenne des 36 cases, toujours 7.</p>`},
 {id:"doublement",ch:2,sec:"2.6",t:"Doubler la mise",s:"Le théorème d'arrêt et ses hypothèses",run:doublement,
  ask:{q:"Chaque joueur double sa mise jusqu'au premier Face (l'instant $T$), en partant de $X_0=1$. Que vaut $\\E[X_T]$ ?",o:["$1$ : le jeu est équitable","$0$","$+\\infty$"],r:1,e:"À l'instant $T$, le joueur vient de tirer Face : $X_T=0$. Donc $\\E[X_T]=0$, alors que $\\E[X_n]=1$ pour tout $n$ fixé."},
  cours:`<p><b>Théorème 2.12 (arrêt de Doob).</b> Si $T$ est borné, $\\E[X_T]=\\E[X_0]$. Si $T<\\infty$ p.s. et $|X_{n\\wedge T}|\\le Y$ intégrable, aussi.</p><p>Ici $T<\\infty$ p.s. mais aucune variable intégrable ne domine $X_{n\\wedge T}$ : la conclusion tombe, $\\E[X_T]=0\\neq1$. « On ne bat pas un jeu équitable avec une règle d'arrêt raisonnable. »</p>`},
 {id:"donsker",ch:3,sec:"3.3",t:"De la marche au brownien",s:"Donsker, et l'invariance d'échelle",run:donsker,
  ask:{q:"Avec $n$ pas $\\pm1$ par unité de temps, par quoi faut-il diviser $S_{\\lfloor nt\\rfloor}$ pour obtenir, à la limite, un mouvement brownien ?",o:["$n$","$\\sqrt n$","$n^2$"],r:1,e:"$\\Var S_{\\lfloor nt\\rfloor}\\approx nt$ : diviser par $\\sqrt n$ garde la variance égale à $t$. Diviser par $n$ donnerait 0 (loi des grands nombres)."},
  cours:`<p><b>Théorème 3.10 (Donsker, admis).</b> Si les $X_i$ sont i.i.d., centrées, de variance 1, $\\big(S_{\\lfloor nt\\rfloor}/\\sqrt n\\big)_t$ converge en loi vers un brownien : c'est le théorème central limite en version processus.</p><p><b>Échelle (propriété admise, §3.3).</b> Pour $c>0$, $\\big(W_{ct}/\\sqrt c\\big)_t$ est un brownien : le mode « Zoom » le montre sur une trajectoire.</p>`},
 {id:"itodirect",ch:5,sec:"5.1",t:"Itô en direct",s:"Le terme $\\frac12\\int f''$ sous vos yeux",run:ito,
  ask:{q:"Que vaut $B_1^2-\\int_0^1 2B_s\\,dB_s$ ?",o:["$0$, comme en calcul classique","$1$","$B_1$"],r:1,e:"Formule d'Itô avec $f(x)=x^2$ (proposition 4.14) : $B_t^2=\\int_0^t2B\\,dB+t$. Le $t$ vient de la variation quadratique."},
  cours:`<p><b>Théorème 5.1 (formule d'Itô).</b> Pour $f\\in C^2$ : $f(B_t)=f(0)+\\int_0^tf'(B_s)\\,dB_s+\\frac12\\int_0^tf''(B_s)\\,ds$.</p><p>Dans la preuve, $\\frac12\\sum f''(B_{t_k})(\\Delta B_k)^2\\to\\frac12\\int_0^tf''(B_s)\\,ds$ parce que $(\\Delta B_k)^2$ est d'ordre $\\Delta t$. Coche « oublier le terme » : la zone rouge est exactement ce que la règle de dérivation usuelle rate.</p>`},
 {id:"binomial",ch:6,sec:"6.1",t:"L'arbre binomial",s:"Le prix ne dépend pas de $p$",run:binomial,
  ask:{q:"Dans le modèle binomial à une période, le prix sans arbitrage d'une option dépend-il de $p$, la vraie probabilité de hausse ?",o:["Oui, il augmente avec $p$","Non","Seulement si $p>\\frac12$"],r:1,e:"Le prix vient de la réplication : $C_0=p'C_1^u+(1-p')C_1^d$ avec $p'=\\frac{1-d}{u-d}$. La probabilité $p$ n'apparaît nulle part."},
  cours:`<p><b>Proposition (§6.1).</b> $S$ est une martingale si et seulement si $p=p'=\\frac{1-d}{u-d}$, qui est dans $]0,1[$ si et seulement si $d\\lt1\\lt u$.</p><p><b>Évaluation par réplication.</b> $a=\\frac{C_1^u-C_1^d}{(u-d)S_0}$ actions et $b$ de cash répliquent l'option ; son seul prix sans arbitrage est $C_0=p'C_1^u+(1-p')C_1^d=\\Et[C_1]$.</p>`},
 {id:"girsanov",ch:6,sec:"6.2",t:"Changer les poids",s:"Girsanov : $B_T-\\lambda T$ sous $\\Pt$",run:girsanov,
  ask:{q:"Avec $\\Pt(A)=\\E_\\P[L_T\\ind_A]$ et $L_T=e^{\\lambda B_T-\\lambda^2T/2}$, quelle est la loi de $B_T-\\lambda T$ sous $\\Pt$ ?",o:["$\\N(-\\lambda T,T)$","$\\N(0,T)$","$\\N(\\lambda T,T)$"],r:1,e:"Théorème 6.3 : sous $\\Pt$, $(B_t-\\lambda t)_{t\\le T}$ est un brownien standard, donc $B_T-\\lambda T\\sim\\N(0,T)$. Sous $\\P$, c'est $\\N(-\\lambda T,T)$."},
  cours:`<p><b>Théorème 6.3 (Girsanov, version simplifiée).</b> Sous $\\Pt$, $(B_t-\\lambda t)_{0\\le t\\le T}$ est un mouvement brownien standard.</p><p><b>Proposition 6.2.</b> $\\E L_t=1$ et $\\Pt$ est équivalente à $\\P$ : « elles ne diffèrent que par les poids des scénarios ». La figure ne déplace aucun tirage, elle change seulement leurs poids.</p>`}
];

/* ================================================================ coque commune : prédire, regarder, relire */
function mount(box,id,opt={}){
 const E=LIST.find(e=>e.id===id);if(!E)return()=>{};
 const S=window.STO,pred=S.store.get("pred",{}),done=id in pred;
 const H=opt.inline?"h4":"h2";
 box.innerHTML=`<div class="xp"><div class="xp-head"><span class="cap">Exemple animé · chapitre ${E.ch} · §${E.sec}</span><${H}>${E.t}</${H}></div>
 <div class="xp-ask"><p class="q"><b>Avant de regarder, devine.</b> ${E.ask.q}</p><div class="xp-opts">${E.ask.o.map((o,j)=>`<button type="button" class="opt" data-j="${j}"><i>${"ABC"[j]}</i><span>${o}</span></button>`).join("")}</div>
 <div class="xp-fb" hidden></div>${done?"":`<button type="button" class="linkbtn" data-a="skip">Passer et regarder directement</button>`}</div>
 <div class="xp-stage" hidden></div><div class="theory xp-cours" hidden>${E.cours}</div></div>`;
 const root=box.querySelector(".xp"),fb=root.querySelector(".xp-fb"),stage=root.querySelector(".xp-stage"),cours=root.querySelector(".xp-cours");
 let clean=null;
 const open=()=>{if(clean)return;stage.hidden=false;cours.hidden=false;try{clean=E.run(stage,{math:S.math})}catch(err){console.error(err);stage.innerHTML=`<p class="xp-note">La figure n'a pas pu se dessiner dans ce navigateur.</p>`}root.querySelector("[data-a=skip]")?.remove()};
 const answer=(j,silent)=>{
  root.querySelectorAll(".opt").forEach(b=>{const k=+b.dataset.j;b.disabled=true;b.classList.add(k===E.ask.r?"ok":k===j?"ko":"dim")});
  fb.hidden=false;fb.className="xp-fb "+(j===E.ask.r?"good":"bad");
  fb.innerHTML=`<b>${j===E.ask.r?"Bien vu.":"Pas tout à fait."}</b> ${E.ask.e}`;S.math(fb);
  if(!silent){pred[id]=j===E.ask.r?1:0;S.store.set("pred",pred);S.touchDay?.()}
  open();
 };
 root.querySelector(".xp-opts").addEventListener("click",e=>{const b=e.target.closest(".opt");if(b&&!b.disabled)answer(+b.dataset.j)});
 root.querySelector("[data-a=skip]")?.addEventListener("click",open);
 S.math(root);
 if(done){root.querySelectorAll(".opt").forEach(b=>{b.disabled=true;if(+b.dataset.j===E.ask.r)b.classList.add("ok");else b.classList.add("dim")});fb.hidden=false;fb.className="xp-fb";fb.innerHTML=`<b>Ta prédiction : ${pred[id]?"juste":"à revoir"}.</b> ${E.ask.e}`;S.math(fb);open()}
 return()=>{try{clean&&clean()}catch(e){}};
}

window.EXEMPLES={list:LIST,mount};
})();

/* Rowwad logo | Standalone Web Component, no runtime dependencies. */
(() => {
  if (customElements.get('rowwad-logo')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => (x = clamp(x), x*x*(3-2*x));
  const mix = (a,b,t) => a+(b-a)*t;
  function svgNode(parent, name, attrs) {
    const el = document.createElementNS(ns, name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    parent.append(el);
    return el;
  }

  // A circular seed opens into four pointed arms. Rotate one quadrant
  // four times so every intermediate silhouette remains symmetrical.
  function outline(open) {
    const m = (a,b) => mix(a,b,open);
    let d = 'M100 4';
    for (let i=0; i<4; i++) {
      const point = (x,y) => {
        for (let j=0; j<i; j++) [x,y]=[-y,x];
        return ' '+(100+x).toFixed(3)+' '+(100+y).toFixed(3);
      };
      d += ' C'+point(m(25.46,3.83),m(-96,-59.89))
        +point(m(49.87,7.51),m(-85.89,-35.98))
        +point(m(67.882,21.745),m(-67.882,-21.745))
        +' S'+point(m(96,59.89),m(-25.46,-3.83))+point(96,0);
    }
    return d+' Z';
  }
  const finalPath = outline(1);

// Generate one shared spiral texture. No image downloads or per-frame pixel work.
let texture;
function galaxy(){return texture ??= buildTexture()}
async function buildTexture(){
  const canvas=document.createElement('canvas'), n=768;
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(n,n);
  let seed=1846;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const grid=Float32Array.from({length:65536},rand);
  const sample=(x,y)=>grid[(x&255)+((y&255)<<8)];
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
    return mix(mix(sample(i,j),sample(i+1,j),u),mix(sample(i,j+1),sample(i+1,j+1),u),v);
  }
  // Give the browser regular opportunities to paint content and handle input.
  let slice=performance.now();
  for(let j=0;j<n;j++){
    if(performance.now()-slice>=5){
      if(globalThis.scheduler?.yield) await globalThis.scheduler.yield();
      else await new Promise(resolve=>setTimeout(resolve,0));
      slice=performance.now();
    }
    for(let i=0;i<n;i++) {
    const x=i/n*2-1,y=j/n*2-1,r=Math.hypot(x,y);
    if(r>=1) continue;
    const a=Math.atan2(y,x)+3.25*Math.log(1+5*r);
    const u=r*Math.cos(Math.atan2(y,x)+1.65*r),v=r*Math.sin(Math.atan2(y,x)+1.65*r);
    const gas=noise(u*7,v*7)*.42+noise(u*24,v*24)*.28+noise(u*57,v*57)*.17+noise(u*135,v*135)*.13;
    const arm=Math.pow(.5+.5*Math.cos(2*a+5*gas),3);
    const dust=Math.pow(gas*1.85,3)*(.17+.83*arm);
    const core=Math.exp(-r*r*110),halo=Math.exp(-r*5);
    const k=4*(j*n+i), d=pixels.data;
    d[k]=35+75*gas+85*dust+210*core+104*halo+28*Math.sin(a);
    d[k+1]=7+20*gas+83*dust+223*core+60*halo;
    d[k+2]=119+102*gas+106*dust+104*halo;
    d[k+3]=245*(1-smooth((r-.45)/.55));
  }
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<6500;i++){
    const a=rand()*Math.PI*2,r=Math.sqrt(rand())*.98;
    const x=(1+r*Math.cos(a))*n/2,y=(1+r*Math.sin(a))*n/2;
    const size=.24+1.32*Math.pow(rand(),6);
    ctx.globalAlpha=(.3+.7*rand())*(1-smooth((r-.58)/.4));
    ctx.fillStyle='#fffaff';
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();
  }
  return new Promise(resolve=>canvas.toBlob(blob=>{
    if(!blob)return resolve(null);
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>resolve(null);
    reader.readAsDataURL(blob);
  },'image/png'));
}
const sessionKey='rowwad-logo:intro:v1';
let played=false;
function seenIntro(){
  try{return played || sessionStorage.getItem(sessionKey)==='1'}
  catch{return played}
}
function rememberIntro(){
  played=true;
  try{sessionStorage.setItem(sessionKey,'1')}catch{/* Page-local fallback. */}
}
const markStart=.345, galaxyFadeStart=1700, fadeDuration=380;
class RowwadLogo extends HTMLElement {
  static observedAttributes=['label','motion','interactive'];
  constructor() {
    super();
    const root=this.attachShadow({mode:'open'});
    const style=document.createElement('style');
    style.textContent=':host{display:inline-block;width:var(--rowwad-size,96px);aspect-ratio:1;vertical-align:middle}:host([hidden]){display:none}svg{display:block;width:100%;height:100%;pointer-events:none}#surface{pointer-events:fill}';
    root.append(style);
    const svg=this.svg=svgNode(root,'svg',{viewBox:'0 0 200 200',role:'img'});
    const defs=svgNode(svg,'defs',{});
    const base=svgNode(defs,'linearGradient',{id:'violet',x1:'24%',y1:'47%',x2:'76%',y2:'53%'});
    for(const [offset,color] of [[0,'#5411ce'],[.5,'#8221e0'],[1,'#af32f2']])
      svgNode(base,'stop',{offset,'stop-color':color});
    const glow=svgNode(defs,'radialGradient',{id:'glow'});
    for(const [offset,color,alpha] of [[0,'#fff',1],[.16,'#ffeaff',.95],[.44,'#d58aff',.55],[1,'#9438ff',0]])
      svgNode(glow,'stop',{offset,'stop-color':color,'stop-opacity':alpha});
    this.shape=svgNode(svgNode(defs,'clipPath',{id:'edge'}),'path',{d:finalPath});
    this.body=svgNode(svg,'g',{'clip-path':'url(#edge)'});
    svgNode(this.body,'rect',{width:200,height:200,fill:'url(#violet)'});
    this.sky=svgNode(this.body,'g',{opacity:0});
    const plane=svgNode(this.sky,'g',{transform:'translate(100 100) rotate(-32) scale(1 .62)'});
    this.disk=svgNode(plane,'image',{x:-76,y:-76,width:152,height:152,opacity:.91});
    this.stars=svgNode(this.sky,'g',{fill:'white'});
    for(let i=0;i<3;i++){
      let d='';
      for(let j=1;j<=200;j++){
        const a=j*2.39996+i*51,r=6+89*Math.sqrt(j/200);
        d+='M'+(100+Math.cos(a)*r).toFixed(2)+' '+(100+Math.sin(a)*r).toFixed(2)+'h.01';
      }
      svgNode(this.stars,'path',{d,stroke:'white','stroke-linecap':'round','stroke-width':.36+i*.21,opacity:.45+i*.2});
    }
    this.gems=[[83,91,1.8],[114,110,1.4],[105,75,1],[74,105,1.1],[96,135,1.4],[138,98,1.3],[93,112,.95]].map(([x,y,s])=>{
      const g=svgNode(this.stars,'g',{transform:'translate('+x+' '+y+') scale('+s+')'});
      svgNode(g,'circle',{r:3,fill:'url(#glow)'});
      svgNode(g,'path',{d:finalPath,transform:'scale(.025) translate(-100 -100)'});
      return g;
    });
    // Each highlight travels outward inside the clipped silhouette.
    this.glints=Array.from({length:4},(_,i)=>{
      const arm=svgNode(this.body,'g',{transform:'rotate('+(90*i)+' 100 100)'});
      const light=svgNode(arm,'g',{opacity:0});
      svgNode(light,'ellipse',{rx:13,ry:24,fill:'url(#glow)',opacity:.62});
      svgNode(light,'ellipse',{rx:1.15,ry:17,fill:'url(#glow)'});
      svgNode(light,'ellipse',{rx:8,ry:1.25,fill:'url(#glow)'});
      return light;
    });
    this.trails=['#6021ec','#b334f6','#5733ed','#963bff'].map((color,i)=>{
      const g=svgNode(svg,'g',{transform:'rotate('+(90*i)+' 100 100)',fill:color,opacity:0});
      return [svgNode(g,'path',{}),svgNode(g,'circle',{r:2.15})];
    });
    this.hit=svgNode(svg,'path',{id:'surface',d:finalPath,fill:'transparent'});
    this.pref=matchMedia('(prefers-reduced-motion: reduce)');
    this.ramp=this.phase=this.frame=this.last=0;
    this.introTime=null;
    this.paint();
  }
  async loadTexture(){
    if(this.reduced || this.loading) return;
    this.loading=true;
    try{
      const url=await galaxy();
      if(url){
        this.disk.setAttribute('href',url);
        this.wordArt?.setAttribute('href',url);
      }
    }catch{/* Keep the violet base available if canvas export is disabled. */}
    finally{this.loading=false}
  }
  get reduced(){return this.pref.matches || this.getAttribute('motion')==='off'}
  connectedCallback(){
    this.sync();
    this.events=new AbortController();
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:this.events.signal,passive:true});
    on(this.pref,'change',this.sync);
    on(this.hit,'pointerenter',e=>{if(e.pointerType!=='touch') this.enter()});
    on(this.hit,'pointerdown',this.enter);
    for(const name of ['pointerleave','pointercancel']) on(this.hit,name,this.leave);
    on(this.hit,'pointerup',e=>{if(e.pointerType!=='mouse') this.leave()});
    on(this.hit,'pointermove',e=>{
      if(e.pointerType!=='touch') return;
      const matrix=this.svg.getScreenCTM();
      if(matrix && this.hit.isPointInFill(new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()))) this.enter();
      else this.leave();
    });
    on(window,'blur',this.leave);
    this.observer=new IntersectionObserver(([entry])=>{
      this.visible=entry.isIntersecting;
      if(!this.visible){this.hover=false;this.stop();return}
      if(this.getAttribute('interactive')!=='off' && !this.disk.hasAttribute('href')) this.loadTexture();
      if(!this.started && !this.reduced && this.getAttribute('intro')!=='off'){
        if(seenIntro()){
          this.intro(1);this.shimmer(0);this.layout?.(4000);
        }else{
          rememberIntro();this.replay();
        }
      }
      this.started=true;
      this.wake();
    });
    if(!this.started && !this.reduced && !seenIntro() && this.getAttribute('intro')!=='off') this.intro(0);
    this.observer.observe(this);
  }
  disconnectedCallback(){
    this.events.abort();this.observer.disconnect();
    this.visible=this.hover=false;this.stop();
  }
  attributeChangedCallback(){this.sync()}
  sync=()=>{
    const label=this.getAttribute('label')??'Rowwad';
    this.svg.setAttribute('aria-label',label);
    this.svg.setAttribute('aria-hidden',String(!label));
    const enabled=this.getAttribute('interactive')!=='off';
    if(!enabled){this.ramp=0;this.paint()}
    if(enabled && this.visible && !this.disk.hasAttribute('href')) this.loadTexture();
    if(this.reduced){this.stop();this.introTime=null;this.shimmer(0);this.intro(1)}
    else this.wake();
  };
  enter=()=>{this.hover=true;this.wake()};
  leave=()=>{this.hover=false;this.wake()};
  replay(){
    if(this.reduced)return;
    this.started=true;this.ramp=0;this.paint();this.introTime=0;this.shimmer(0);this.intro(0);this.wake();
  }
  stop(){cancelAnimationFrame(this.frame);this.ramp=this.frame=this.last=0;this.paint()}
  get active(){return this.hover && this.getAttribute('interactive')!=='off'}
  wake(){
    if(this.visible && !this.reduced && !this.frame && (this.introTime!==null || this.active || this.ramp>0))
      this.frame=requestAnimationFrame(this.tick);
  }
  tick=now=>{
    this.frame=0;
    const dt=this.last?Math.min(64,now-this.last):16;
    this.last=now;
    if(this.introTime!==null){
      this.introTime+=dt;
      // Compress only the convergence. The remaining timeline runs at normal speed.
      const ms=this.introTime+120*clamp(this.introTime/630);
      this.intro(clamp(ms/1900));
      this.shimmer(ms);
      // Use the same clock for preview and hover so a held pointer takes over.
      if(ms>=810 && this.getAttribute('interactive')!=='off'){
        const reveal=ms<galaxyFadeStart || this.active;
        this.ramp=clamp(this.ramp+(reveal ? dt/(ms<galaxyFadeStart?240:340) : -dt/(ms<galaxyFadeStart+fadeDuration?fadeDuration:480)));
        this.phase+=dt*.001*smooth(this.ramp);
        this.paint();
      }
      if(ms>=2390)this.introTime=null;
    }else {
      // Ease the shared clock so the disk, stars and twinkle settle together.
      this.ramp=clamp(this.ramp+(this.active ? dt/340 : -dt/480));
      this.phase+=dt*.001*smooth(this.ramp);
      this.paint();
    }
    this.wake();
    if(!this.frame)this.last=0;
  };
  paint(){
    // Crossfade the full-size spiral. Stagger the starlight slightly.
    const p=this.phase;
    this.sky.setAttribute('opacity',.82*smooth(this.ramp));
    this.stars.setAttribute('opacity',smooth((this.ramp-.14)/.86));
    this.disk.setAttribute('transform','rotate('+(p*17)+')');
    this.stars.setAttribute('transform','rotate('+(-4*p)+' 100 100)');
    this.gems.forEach((star,i)=>star.setAttribute('opacity',.68+.32*Math.sin(p*(2+i*.17)+i*7)));
  }
  shimmer(ms){
    this.glints.forEach((light,i)=>{
      const u=clamp((ms-1900*markStart)/1120);
      const y=82-79*smooth(u);
      light.setAttribute('transform','translate(100 '+y+')');
      light.setAttribute('opacity',ms<1900*markStart?0:.49*(1-smooth((u-.62)/.38)));
    });
  }
  intro(t){
    // Four tapered arcs converge, then the mark unfurls along each axis.
    const h=clamp(t/.395);
    const tip=(u,w)=>{
      const r=88*(1-u*u), a=-2.65+3.9*u*u;
      return [(100+(r+w)*Math.cos(a)).toFixed(2),(100+(r+w)*Math.sin(a)).toFixed(2)];
    };
    let d='';
    if(h<1){
      const sides=[[],[]];
      for(let j=0;j<=30;j++){
        const f=j/30,u=Math.max(0,h-.32*(1-f)),w=2.1*f*f*smooth(h/.22);
        sides[0].push(tip(u,w));sides[1].unshift(tip(u,-w));
      }
      d='M'+sides.flat().join('L')+'Z';
    }
    const [x,y]=tip(h,0);
    for(const [tail,head] of this.trails){
      tail.parentNode.setAttribute('opacity',smooth(h/.15)*(1-smooth((h-.85)/.15)));
      tail.setAttribute('d',d);head.setAttribute('cx',x);head.setAttribute('cy',y);
    }
    const expand=u=>1-Math.pow(1-clamp(u),4);
    const ease=expand((t-.365)/.46);
    const bounce=.034*Math.sin(Math.PI*smooth((t-.54)/.36));
    const sx=.035+.965*ease+bounce,sy=.035+.965*expand((t-.39)/.49)+bounce;
    this.body.setAttribute('opacity',smooth((t-markStart)/.065));
    this.body.setAttribute('transform','translate(100 100) rotate('+(-38*(1-expand((t-.365)/.49)))+') scale('+sx+' '+sy+') translate(-100 -100)');
    this.shape.setAttribute('d',t>=.74?finalPath:outline(.39+.61*expand((t-.36)/.38)));
  }
}
customElements.define('rowwad-logo',RowwadLogo);
})();

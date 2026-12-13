/* Rowwad Web Summit Qatar 2027 | standalone announcement and footer components */
(() => {
  const base = new URL('.', document.currentScript.src);
  const event = {
  slug: "web-summit-2027",
  ends: "2027-02-04T00:00:00+03:00",
  logo: "web-summit-qatar-2027.webp",
  name: { en: "Web Summit Qatar 2027", ar: "قمة الويب قطر 2027" },
  logoText: { en: "Web Summit Qatar, January 31 to February 3, 2027", ar: "قمة الويب قطر، من 31 يناير إلى 3 فبراير 2027" },
  text: { en: "Rowwad will be there. Let’s discuss your next move in person.", ar: "رواد في قمة الويب قطر. لنناقش خطوتك القادمة وجهًا لوجه." },
  cta: { en: "Book a meeting", ar: "احجز لقاءً مع فريقنا" },
  ctaShort: { en: "Meet us there", ar: "احجز لقاءً" },
  cardTitle: { en: "Meet Rowwad at Web Summit Qatar", ar: "التقِ فريق رواد في قمة الويب قطر" },
  cardText: { en: "Doha Exhibition and Convention Center, January 31 to February 3, 2027. Talk to our team in person.", ar: "مركز الدوحة للمعارض والمؤتمرات، من 31 يناير إلى 3 فبراير 2027. تحدث مع فريقنا وجهًا لوجه." },
  details: { en: "Event details", ar: "تفاصيل الحدث" },
  close: { en: "Close this announcement", ar: "إغلاق الإعلان" },
};
  const asset = file => new URL(file, base).href;
  const end = Date.parse(event.ends);
  const memory = new Map();
  const read = key => {
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key) === 'closed'; } catch { return false; }
  };
  function save(key, closed) {
    if (!key) return;
    memory.set(key, closed);
    try {
      if (closed) localStorage.setItem(key, 'closed');
      else localStorage.removeItem(key);
    } catch { /* In-memory state remains available. */ }
  }

  // Use the same bilingual family as the source website.
  if (window.FontFace && !Array.from(document.fonts).some(face=>face.family==='RowwadReadex')) {
    for (const script of ['latin','arabic']) {
      for (const weight of [400,500]) {
        const url = asset('readex-pro-'+script+'-'+weight+'-normal.woff2');
        document.fonts.add(new FontFace('RowwadReadex','url("'+url+'")',{
          weight:String(weight), display:'swap',
          unicodeRange:script==='arabic'?'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF':'U+0000-00FF,U+2000-206F'
        }));
      }
    }
  }

  const css = `
    :host { display:block; container-type:inline-size; }
    :host([hidden]), :host([data-closed]), :host([data-expired]) { display:none !important; }
    * { box-sizing:border-box; }
    aside,section { font:400 1rem/1.5 RowwadReadex,system-ui,sans-serif; text-align:start; }
    h2,p { margin:0; }
    img { display:block; width:auto; height:1.5rem; flex:none; }
    button { border:0; color:inherit; background:none; padding:0; cursor:pointer; display:grid; place-items:center; flex:none; width:44px; height:44px; }
    a { text-decoration:none; }
    :focus-visible { outline:2px solid white; outline-offset:3px; }
    .event-bar { --event: linear-gradient(to right, #0c1439, #c50f62 50%, #7d60e3); position: relative; color: #fff; background: var(--event); }
    .event-bar { display: flex; height: 2.75rem; align-items: center; justify-content: center; gap: 1.25rem; padding-inline: 1rem 3rem; }
    [dir="rtl"] .event-bar { --event: linear-gradient(to left, #0c1439, #c50f62 50%, #7d60e3); }
    .event-card { position: relative; isolation: isolate; overflow: hidden; margin-top: 3rem; padding: 0.75rem 0.75rem 0.75rem 1.25rem; border-radius: 12px; color: #fff; background: #0c1439; }
    [dir="rtl"] .event-card { padding: 0.75rem 1.25rem 0.75rem 0.75rem; }
    .event-card::before, .event-card::after { content: ""; position: absolute; z-index: -1; pointer-events: none; }
    .event-card::before { inset: 0 -12%; background: radial-gradient(42% 170% at 60% 125% in oklab, #d0136a, #a3126a 35%, transparent), radial-gradient(48% 190% at 98% -20% in oklab, #7d60e3, #5a3cc4 40%, transparent), linear-gradient(100deg in oklab, #0c1439 25%, #2a1460); transition: translate 1.2s cubic-bezier(0.22, 1, 0.36, 1); }
    [dir="rtl"] .event-card::before { scale: -1 1; }
    .event-card:hover::before { translate: -4% 0; }
    [dir="rtl"] .event-card:hover::before { translate: 4% 0; }
    .event-card::after { inset: 0; opacity: 0.28; mix-blend-mode: soft-light; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='2 0 0 0 -.5 2 0 0 0 -.5 2 0 0 0 -.5 0 0 0 0 1'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E"); }
    .event-card .event-cta { min-height: 2.5rem; flex-shrink: 0; padding-inline: 1.1rem; border-radius: 8px; font-size: 0.875rem; }
    .event-cta { display: inline-flex; min-height: 1.75rem; align-items: center; padding-inline: 0.9rem; border-radius: 999px; background: #fff; color: #0c1439; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; transition: background-color 0.3s; }
    .event-bar .event-cta::after { content: ""; position: absolute; inset: 0; }
    .event-bar:hover .event-cta, .event-card .event-cta:hover { background: #ffdbe8; }
    .event-cta:focus-visible { outline-color: #fff; }
    .sheet-section { display: grid; grid-template-rows: 0fr; opacity: 0; visibility: hidden; transition: grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s, visibility 0.4s; }
    .sheet-section[data-open="true"] { grid-template-rows: 1fr; opacity: 1; visibility: inherit; }
    .plus { position: relative; display: block; width: 20px; height: 20px; flex-shrink: 0; }
    .plus::before, .plus::after { content: ""; position: absolute; inset-inline: 0; top: 9px; height: 1.5px; border-radius: 1px; background: currentColor; transition: translate 0.4s cubic-bezier(0.22, 1, 0.36, 1), rotate 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
    .plus { width: 16px; height: 16px; }
    .plus::before, .plus::after { top: 7px; }
    .plus::after { rotate: 90deg; }
    [aria-expanded="true"] > .plus::after { rotate: 0deg; }
    .event-bar { font-size:.875rem; font-weight:500; }
    .event-bar p { white-space:nowrap; }
    .event-bar img { height:1.6rem; }
    .event-bar button { position:absolute; inset-block:0; inset-inline-end:1rem; z-index:1; opacity:.75; transition:opacity .3s; }
    .event-bar button:focus-visible { outline-offset:-4px; }
    .event-bar button:hover { opacity:1; }
    .short { display:none; }
    .event-card { margin:0; }
    .head,.title,.body { display:flex; align-items:center; }
    .head { position:relative; gap:1rem; }
    .head button { border-radius:8px; transition:background-color .3s; }
    .head button::after { content:''; position:absolute; inset:0; }
    .head button:hover { background:#ffffff20; }
    .title { flex:1; gap:1.5rem; }
    .title img { height:1.75rem; }
    h2 { font:500 1.125rem/1.375 RowwadReadex,system-ui,sans-serif; }
    .plus { position:relative; display:block; }
    .body { gap:2rem; justify-content:space-between; padding-block:.5rem; padding-inline-end:.25rem; }
    .body p { color:rgb(255 255 255 / 90%); font-size:.9375rem; line-height:1.625; }
    .clip { min-height:0; overflow:hidden; }
    @container (width < 60rem) { .event-bar p { display:none; } }
    @container (width >= 48rem) { .event-bar { padding-inline:4rem; } }
    @container (width < 48rem) {
      .event-bar { justify-content:space-between; gap:.5rem; }
      .event-bar img,.title img { height:1.5rem; }
      .event-bar button { inset-inline-end:0; }
      .long { display:none; }
      .short { display:inline; }
      .title,.body { flex-direction:column; align-items:flex-start; gap:.5rem; }
      .body { gap:.75rem; }
      h2 { font-size:1rem; }
    }
    @container (width < 22rem) {
      .event-bar { padding-inline:.6rem 2.75rem; gap:.2rem; }
      .event-bar img { height:auto; width:min(6.9rem,36cqi); }
      .event-bar .event-cta { font-size:.75rem; padding-inline:.6rem; }
    }
    @container (width < 16rem) {
      .event-bar { height:auto; padding-block:.5rem; flex-wrap:wrap; }
      .title img { max-width:100%; height:auto; }
      .title { min-width:0; }
    }
    @media (prefers-reduced-motion:reduce) { *,*::before,*::after { transition:none !important; } }
  `;

  class Summit extends HTMLElement {
    static observedAttributes=['lang','href','preview'];
    constructor() {
      super();
      this.attachShadow({mode:'open'});
    }
    connectedCallback(){ this.render(); }
    disconnectedCallback(){ clearTimeout(this.timer); }
    attributeChangedCallback(){ if(this.isConnected) this.render(); }
    schedule(){
      clearTimeout(this.timer);
      const left=end-Date.now();
      this.toggleAttribute('data-expired',!this.hasAttribute('preview') && left<=0);
      if(left>0 && !this.hasAttribute('preview')){
        this.timer=setTimeout(()=>this.schedule(),Math.min(left,2147483647));
      }
    }
    restore(){
      save(this.key,false);
      this.removeAttribute('data-closed');
      if(this.card) this.expand(true);
    }
    expand(open){
      const root=this.shadowRoot;
      root.querySelector('button').setAttribute('aria-expanded',String(open));
      root.querySelector('#details').dataset.open=String(open);
      root.querySelector('#details').inert=!open;
    }
    render(){
      this.schedule();
      const root=this.shadowRoot;
      const lang=/^ar\b/i.test(this.lang || document.documentElement.lang)?'ar':'en';
      const value=key=>event[key][lang];
      const direction=lang==='ar'?'rtl':'ltr';
      this.card=this.localName==='rowwad-summit-card';
      this.key=this.hasAttribute('preview')?null:'rowwad:'+event.slug+':'+this.localName;
      const closed=this.key?read(this.key):false;
      this.toggleAttribute('data-closed',!this.card && closed);
      const image='<img width="432" height="78" alt="">';
      const content=this.card ? `
        <section class="event-card" aria-labelledby="title">
          <div class="head">
            <div class="title">${image}<h2 id="title">${value('cardTitle')}</h2></div>
            <button type="button" aria-label="${value('details')}" aria-controls="details"><span class="plus" aria-hidden="true"></span></button>
          </div>
          <div id="details" class="sheet-section"><div class="clip"><div class="body">
            <p>${value('cardText')}</p>
            <a class="event-cta">${value('cta')}</a>
          </div></div></div>
        </section>` : `
        <aside class="event-bar" aria-label="${value('name')}">
          ${image}<p>${value('text')}</p>
          <a class="event-cta"><span class="short">${value('ctaShort')}</span><span class="long">${value('cta')}</span></a>
          <button type="button" aria-label="${value('close')}">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </aside>`;
      root.innerHTML=`<style>${css}</style><div lang="${lang}" dir="${direction}">${content}</div>`;
      const img=root.querySelector('img');
      img.alt=value('logoText');
      img.src=asset(event.logo);
      const target='https://rowwad.qa/'+lang+'/contact?about='+event.slug;
      let url;
      try { url=new URL(this.getAttribute('href')||target,document.baseURI); } catch {}
      root.querySelector('a').href=url && ['http:','https:'].includes(url.protocol)?url.href:target;
      if(this.card)this.expand(!closed);
      const button=root.querySelector('button');
      button.onclick=()=>{
        const close=!this.card || button.getAttribute('aria-expanded')==='true';
        save(this.key,close);
        if(this.card)this.expand(!close);
        else{
          this.setAttribute('data-closed','');
          this.dispatchEvent(new CustomEvent('summit-dismiss',{bubbles:true}));
        }
      };
    }
  }
  for(const tag of ['rowwad-summit-bar','rowwad-summit-card']){
    if(!customElements.get(tag))customElements.define(tag,class extends Summit{});
  }
})();

// The home page. The page's markup sits in <template id="tpl">; this file fills it in and redraws it when something changes.
// Part 1 is a small renderer. Part 2 is the page itself: the train, the games, the videos and the sounds.
class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(o,cb){const n=typeof o==='function'?o(this.state,this.props):o;this.state={...this.state,...n};draw();cb&&cb()}forceUpdate(){draw()}}
const get=(sc,p)=>{p=p.trim();if(p==='true')return true;if(p==='false')return false;if(/^-?[\d.]+$/.test(p))return +p;return p.split('.').reduce((o,k)=>o==null?undefined:o[k],sc)};
const H=/\{\{([^}]+)\}\}/g;
function build(n,sc,par){
 if(n.nodeType===3){par.appendChild(document.createTextNode(n.data.replace(H,(_,p)=>{const v=get(sc,p);if(v===undefined)console.error('unknown hole {{'+p+'}}');return v==null||v===false||v===true?'':v})));return}
 if(n.nodeType!==1)return;const t=n.localName;
 if(t==='sc-if'){if(get(sc,n.getAttribute('value').replace(/[{}]/g,'')))n.childNodes.forEach(c=>build(c,sc,par));return}
 if(t==='sc-for'){const l=get(sc,n.getAttribute('list').replace(/[{}]/g,''));if(!Array.isArray(l)){console.error('sc-for list missing',n.getAttribute('list'));return}l.forEach((x,i)=>n.childNodes.forEach(c=>build(c,{...sc,[n.getAttribute('as')]:x,$index:i},par)));return}
 const e=document.createElementNS(n.namespaceURI,n.tagName.toLowerCase()===t&&n.namespaceURI.includes('xhtml')?t:n.tagName);e._h={};
 for(const a of n.attributes){const m=a.value.match(/^\{\{([^}]+)\}\}$/);
  if(m){const v=get(sc,m[1]);if(v===undefined)console.error('unknown hole '+a.name+'={{'+m[1]+'}}');
   if(/^on/.test(a.name)){let ev=a.name.slice(2);if(ev==='change')ev='input';if(ev==='doubleclick')ev='dblclick';e._h[ev]=v;continue}
   if(a.name==='ref'){e._ref=v;continue}
   if(v===false&&!/^aria-|^data-/.test(a.name))continue;if(v==null)continue;e.setAttribute(a.name,v===true&&!/^aria-|^data-/.test(a.name)?'':v)}
  else e.setAttribute(a.name,a.value.replace(H,(_,p)=>{const v=get(sc,p);if(v===undefined)console.error('unknown hole {{'+p+'}} in '+a.name);return v}))}
 n.childNodes.forEach(c=>build(c,sc,e));par.appendChild(e)}
const bind=(e)=>{for(const k in e._h||{}){if(!(e._b||={})[k]){e._b[k]=1;e.addEventListener(k,x=>e._h[k]&&e._h[k](x))}}};
function adopt(e){if(e.nodeType!==1)return;bind(e);e.childNodes.forEach(adopt);if(e._ref&&!e._rd){e._rd=1;setTimeout(()=>typeof e._ref==='function'?e._ref(e):e._ref.current=e)}}
function morph(a,b){const A=[...a.childNodes],B=[...b.childNodes];for(let i=0;i<Math.max(A.length,B.length);i++){const x=A[i],y=B[i];if(!y){x.remove();continue}if(!x){a.appendChild(y);adopt(y);continue}if(x.nodeName!==y.nodeName||x.nodeType!==y.nodeType){x.replaceWith(y);adopt(y);continue}if(x.nodeType===3){if(x.data!==y.data)x.data=y.data;continue}if(x.nodeType===1){for(const q of [...x.attributes])if(!y.hasAttribute(q.name))x.removeAttribute(q.name);for(const q of [...y.attributes])if(x.getAttribute(q.name)!==q.value)x.setAttribute(q.name,q.value);x._h=y._h;bind(x);morph(x,y)}}}
let inst,busy=false;function draw(){if(!inst||busy)return;busy=true;const f=document.createElement('div');document.getElementById('tpl').content.childNodes.forEach(c=>build(c,{...inst.props,...inst.renderVals()},f));morph(document.getElementById('root'),f);busy=false}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    // p is the batch's place on the route: 0 = Retired, 5 = Certificate filed, 1.5 and 4.5 = the two breaks
    this.state = { p: 0, mode: 'idle', fixed: 0, wrong: '', tried: [], at: 3, got: [], held: -1, phase: 'idle', open: 3, last: '', paint: 0, still: this.calm(), sel: 0, peek: -1, run: false, faq: 0, copied: false, brief: false, sound: this.kept('chimes') === 'on', paint: Math.min(2, Math.max(0, +this.kept('paint') || 0)), jobs: [false, false], wipe: 40, days: 31, side: 'b', dash: false, extra: -1 };
    this.timers = [];
    this.panel = (el) => { if (el) this.box = el; };
    this.root = (el) => { if (el && el !== this.page) { this.page = el; this.wake(); } };
    this.van = (el) => { if (el) { this.vanEl = el; this.track(); } };
    this.nameBox = (el) => { if (el) this.nameEl = el; };
    this.watchBox = (el) => { if (el) this.watchEl = el; };
    this.screen = (el) => { this.screenEl = el; };
    this.loop = (el) => { if (el) { this.loopEl = el; el.muted = true; if (this.state.still) el.pause(); } };
    this.track = this.track.bind(this);
  }
  calm() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // Words type themselves in and big numbers rise when they first come into view. Everything is visible if this never runs.
  wake() {
    addEventListener('scroll', this.track, { passive: true }); addEventListener('resize', this.track); this.track();
    if (this.state.still || typeof IntersectionObserver === 'undefined' || !this.page.animate) return;
    const ease = 'cubic-bezier(.2,.8,.2,1)', plays = new Map();
    this.page.querySelectorAll('.ty').forEach((w) => {
      if (w.closest('h1')) return; // the headline always shows in full
      const n = Math.max(4, w.textContent.length), ms = 240 + n * 55;
      const show = w.animate([{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% -4% -10% 0)' }], { duration: ms, easing: 'steps(' + n + ',end)', fill: 'backwards', delay: 260 });
      show.pause(); plays.set(w, [show]);
    });
    this.page.querySelectorAll('.rise').forEach((w, i) => { const a = w.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 760, delay: (i % 3) * 130, easing: ease, fill: 'backwards' }); a.pause(); plays.set(w, [a]); });
    this.eye = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      (plays.get(e.target) || []).forEach((a) => a.play()); this.eye.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    plays.forEach((_, w) => this.eye.observe(w.classList.contains('rise') ? w.parentElement : w));
    plays.forEach((a, w) => { if (w.classList.contains('rise')) plays.set(w.parentElement, a); });
    const big = this.page.querySelector('.bigt');
    if (big) { const a = big.animate([{ transform: 'translateX(-115%)' }, { transform: 'none' }], { duration: 2600, easing: 'cubic-bezier(.12,.7,.2,1)', fill: 'backwards' }); a.pause(); plays.set(big.parentElement, [a]); this.eye.observe(big.parentElement); }
    if (this.nameEl) [...this.nameEl.children].forEach((l, i) => l.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 700, delay: 80 + i * 60, easing: ease, fill: 'backwards' }));
  }
  // The van in the header drives between stops as the page scrolls.
  track() {
    if (!this.vanEl || !this.page) return;
    const y = 200, ids = this.stopIds();
    const top = ids.map((id) => { const el = this.page.querySelector('#' + id); return el ? el.getBoundingClientRect().top : 1e6; });
    const start = this.page.getBoundingClientRect().top, marks = [start].concat(top);
    const n = ids.length;
    let p = 0; for (let i = 0; i < n; i++) if (y >= marks[i]) p = i + Math.min(1, (y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]));
    const end = this.page.getBoundingClientRect().bottom - innerHeight;
    if (end < 4 && start < 0) p = n;
    this.vanEl.style.left = (p < 1 ? (innerWidth > 1000 ? -2 : 5) * (1 - p) + (50 / n) * p : (p - 0.5) * 100 / n) + '%';
    // A carriage joins at every stop reached, and each stop has its own chime.
    const at = Math.floor(p + 0.04);
    this.far = Math.max(this.far || 0, at);
    [...this.vanEl.querySelectorAll('i')].reverse().forEach((c, k) => { const on = k < at - 1; c.style.width = on ? '17px' : '0'; c.style.opacity = on ? '1' : '0'; c.style.borderWidth = on ? '3px' : '0'; c.style.marginRight = on ? '-2px' : '0'; });
    if (this.atStop !== at) { if (at > 0 && this.atStop !== undefined && !this.filming()) this.play('stop', at - 1); this.atStop = at; }
  }
  // The live dashboard sleeps when nobody has used it, so a short preview opens first.
  dashBox = (el) => { if (el && el !== this.dashEl) { this.dashEl = el; setTimeout(() => { const b = el.querySelector('button'), v = el.querySelector('video'); if (b) b.focus({ preventScroll: true }); if (v && !this.state.still) { v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => {}); } }, 30); } if (!el) this.dashEl = null; };
  openDash(e) { this.from = e && e.currentTarget; if (!this.keys) { this.keys = (k) => { if (this.state.dash) this.dashKey(k); }; window.addEventListener('keydown', this.keys, true); } this.dashEl = null; this.setState({ dash: true }); }
  shutDash() { this.setState({ dash: false }); this.dashEl = null; if (this.from && this.from.focus) this.from.focus({ preventScroll: true }); }
  dashKey(e) {
    if (e.key === 'Escape') return this.shutDash();
    if (e.key !== 'Tab' || !this.dashEl) return;
    const all = [...this.dashEl.querySelectorAll('button, a')], first = all[0], last = all[all.length - 1], on = document.activeElement;
    if (e.shiftKey && on === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && on === last) { e.preventDefault(); first.focus(); }
  }
  stopIds() { return this.state.brief ? ['career', 'work', 'contact'] : ['about', 'career', 'play', 'work', 'proof', 'watch', 'contact']; }
  // Sound, made from scratch: slow, warm notes with a soft room around them, over a very quiet hum. Nothing is recorded or downloaded.
  play(kind, k) {
    if (!this.state.sound) return;
    if (!this.ac && navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // browsers allow sound only after a press
    if (!this.humming) setTimeout(() => this.hum(), 60);
    const AC = typeof AudioContext !== 'undefined' ? AudioContext : (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null); if (!AC) return;
    if (!this.ac) this.ac = new AC();
    if (this.ac.state === 'suspended') this.ac.resume();
    const now = this.ac.currentTime;
    if (kind === 'stop') { if (now - (this.lastStop || -9) < 0.9) return; this.lastStop = now; }
    this.voice(this.ac, kind, k, now + 0.02);
  }
  // A visitor's colour and sound choice, remembered in this browser only.
  kept(name) { try { return localStorage.getItem(name) || ''; } catch (e) { return ''; } }
  keep(name, value) { try { localStorage.setItem(name, value); } catch (e) { /* private browsing: fine without it */ } }
  filming() { const v = this.screenEl; return !!(v && v.isConnected && !v.paused && !v.ended); }
  // The hum fades in with the sound button, and steps back for a playing video or a hidden tab.
  hum() {
    clearInterval(this.humming);
    const set = () => {
      const ac = this.ac; if (!ac) return;
      if (!ac.pad) ac.pad = this.pad(ac);
      const up = this.state.sound && !this.filming() && !document.hidden;
      ac.pad.gain.setTargetAtTime(up ? 0.28 : 0, ac.currentTime, up ? 1.6 : 0.35);
    };
    set();
    if (this.state.sound) this.humming = setInterval(set, 600);
  }
  room(ac) {
    if (ac.bus) return ac.bus;
    const g = ac.createGain(), lp = ac.createBiquadFilter(), wet = ac.createGain(), rv = ac.createConvolver(), z = ac.createDynamicsCompressor();
    const n = Math.floor(ac.sampleRate * 2.4), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * 0.16; x[i] = y * Math.pow(1 - i / n, 3) * Math.min(1, i / 900); } }
    rv.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.value = 0.62; wet.gain.value = 0.5;
    g.connect(lp); lp.connect(z); lp.connect(rv); rv.connect(wet); wet.connect(z); z.connect(ac.destination);
    return (ac.bus = g);
  }
  pad(ac) {
    const out = ac.createGain(); out.gain.value = 0; out.connect(this.room(ac));
    [[146.83, 0.05, 0.05], [196, 0.06, 0.037], [246.94, 0.034, 0.061], [293.66, 0.03, 0.043], [392, 0.012, 0.071]].forEach(([hz, vol, rate], i) => {
      const o = ac.createOscillator(), g = ac.createGain(), slow = ac.createOscillator(), by = ac.createGain();
      o.type = 'sine'; o.frequency.value = hz; o.detune.value = i % 2 ? 3 : -3; g.gain.value = vol; slow.frequency.value = rate; by.gain.value = vol * 0.6;
      slow.connect(by); by.connect(g.gain); o.connect(g); g.connect(out); o.start(); slow.start();
    });
    return out;
  }
  voice(ac, kind, k, t0) {
    const bus = this.room(ac);
    // One note: it swells in, then takes its time to fade. A little of the octave above keeps it warm.
    const note = (hz, at, vol, len, rise = 0.05) => [[1, 1, len], [2, 0.16, len * 0.6]].forEach(([m, a, l]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + at; o.type = 'sine'; o.frequency.value = hz * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + rise); g.gain.setTargetAtTime(0, t + rise, l / 4); 
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + rise + l * 1.6);
    });
    const S = [196, 220, 246.94, 293.66, 329.63, 392, 440];
    if (kind === 'stop') { note(S[k % 7], 0, 0.25, 1.8, 0.07); note(S[k % 7] * 1.5, 0.22, 0.12, 2, 0.12); }
    else if (kind === 'tap') note(293.66, 0, 0.14, 0.45, 0.018);
    else if (kind === 'claw') { note(S[3], 0, 0.16, 1.1, 0.12); note(S[1], 0.4, 0.16, 1.3, 0.12); }
    else if (kind === 'win') [0, 2, 3, 5].forEach((q, i) => note(S[q], i * 0.2, 0.15, 1.9, 0.06));
    else if (kind === 'wrong') { note(S[2], 0, 0.13, 0.9, 0.06); note(S[0], 0.26, 0.14, 1.4, 0.08); }
    else if (kind === 'fixed') { note(S[2], 0, 0.15, 1.3, 0.05); note(S[4], 0.22, 0.16, 1.8, 0.07); }
    else if (kind === 'hello') [0, 3, 5].forEach((q, i) => note(S[q], i * 0.34, 0.16, 2.6, 0.14));
  }
  // Seven letters share one fixed width: the ones near the pointer stretch, the rest squeeze.
  shape(at) {
    const el = this.nameEl; if (!el || this.state.still) return;
    const share = [79, 73, 75, 35, 87, 79, 75], kids = [...el.children], box = el.getBoundingClientRect();
    const pull = kids.map((k) => { if (at === null) return 0; const b = k.getBoundingClientRect(), d = (at - (b.left + b.width / 2)) / (box.width * 0.13); return Math.exp(-d * d); });
    const sum = share.reduce((a, b) => a + b, 0), mean = pull.reduce((a, q, i) => a + q * share[i], 0) / sum;
    kids.forEach((k, i) => { k.style.fontVariationSettings = '"wdth" ' + Math.max(50, Math.min(150, 70 + 62 * (pull[i] - mean) * (pull[i] > mean ? 1 : 0.85))).toFixed(1); });
  }
  watch(i) {
    this.setState({ sel: i, peek: -1, run: true });
    this.wait2 = setTimeout(() => { const v = this.screenEl; if (v && v.play) { const q = v.play(); if (q && q.catch) q.catch(() => {}); } // The play button is gone now, so the keyboard moves to the video. In the list, it stays on the list.
      const on = document.activeElement; if (v && !(on && on.closest('.reel'))) v.focus({ preventScroll: true }); }, 80);
  }
  componentWillUnmount() { removeEventListener('scroll', this.track); removeEventListener('resize', this.track); if (this.eye) this.eye.disconnect(); if (this.ac) this.ac.close(); clearInterval(this.humming); if (this.keys) window.removeEventListener('keydown', this.keys, true); clearTimeout(this.wait2); clearTimeout(this.wait3); clearInterval(this.timer); clearTimeout(this.wait); this.timers.forEach((t) => clearTimeout(t)); }
  focusPanel() {
    this.wait = setTimeout(() => {
      const b = this.box && this.box.querySelector('button');
      if (b) b.focus({ preventScroll: true });
    }, 60);
  }
  arrive(mode) { this.setState({ mode, wrong: '', tried: [] }); this.focusPanel(); }
  go(list, mode) {
    clearInterval(this.timer); clearTimeout(this.wait);
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { this.setState({ p: list[list.length - 1] }); return this.arrive(mode); }
    const from = this.state.p, to = list[0], ms = 350 + 650 * Math.abs(to - from), t0 = Date.now();
    this.timer = setInterval(() => {
      const t = Math.min(1, (Date.now() - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      this.setState({ p: from + (to - from) * e });
      if (t < 1) return;
      clearInterval(this.timer);
      if (list.length > 1) this.wait = setTimeout(() => this.go(list.slice(1), mode), 380);
      else this.arrive(mode);
    }, 25);
  }
  spot(p) {
    // distance along the drawn route, then distance to x,y (straight, bend, straight, bend, straight)
    const q = Math.PI * 30, keys = [[0, 0], [1, 190], [1.5, 365 + q], [2, 480 + q], [3, 620 + q], [4, 830 + 2 * q], [4.5, 971 + 2 * q], [5, 1110 + 2 * q]];
    let d = keys[keys.length - 1][1];
    for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; d = a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); break; }
    if (d <= 280) return [850 + d, 70];
    d -= 280;
    if (d <= q) { const a = d / 60; return [1130 + 60 * Math.sin(a), 130 - 60 * Math.cos(a)]; }
    d -= q;
    if (d <= 460) return [1190, 130 + d];
    d -= 460;
    if (d <= q) { const a = d / 60; return [1130 + 60 * Math.cos(a), 590 + 60 * Math.sin(a)]; }
    return [1130 - (d - q), 650];
  }
  renderVals() {
    const base = '', s = this.state;
    const paints = [
      { name: 'Mint and tomato', ground: '#B8F2D6', ink: '#14213D', soft: '#DDF8EA', pop: '#E8391F', pt: '#FFFFFF', deep: '#0A1226', mg: '#3E8571', mi: '#7FB3A0' },
      { name: 'Butter and violet', ground: '#FFD84A', ink: '#4A1DB5', soft: '#E6DBFF', pop: '#FF6B57', pt: '#2A0E70', deep: '#2A0E70', mg: '#8E4FCB', mi: '#C6B0F6' },
      { name: 'Lemon and green', ground: '#EFF483', ink: '#194027', soft: '#FFF6ED', pop: '#ED6B2D', pt: '#0C2416', deep: '#0C2416', mg: '#5F8443', mi: '#9CBF7E' }
    ];
    const c = paints[s.paint];
    const icon = {
      tick: 'M-13 1L-4 10L14 -9',
      laptop: 'M-11 -11H11V5H-11ZM-17 12H17',
      pulse: 'M-18 2H-9L-4 -12L4 12L9 2H18',
      bars: 'M-12 11V1M0 11V-12M12 11V-5',
      flake: 'M0 -15V15M-13 -7.5L13 7.5M-13 7.5L13 -7.5',
      pie: 'M-2 -13A14 14 0 1 0 13 3H-2ZM6 -14A12 12 0 0 1 15 -5'
    };
    // Six capsules, left to right. Even places sit on the back step, odd places on the floor.
    const all = [
      { name: 'BA Quest Academy', tag: 'BA Quest', icon: icon.tick, top: '#FFFFFF', bottom: c.pop, q: 'Where can a new analyst practise user stories?', text: 'I couldn’t find a place, so I built a free one with a coach that checks every story. Seven levels, no sign‑up.', cta: 'Play BA Quest', href: 'https://abhinavkarir.github.io/ba-quest-academy/' },
      { name: 'Missing Laptops', tag: 'Missing Laptops', icon: icon.laptop, top: c.soft, bottom: c.ink, q: 'Catch what went wrong with retired bank devices.', text: 'Check eight batches and find the five with a problem. Takes about a minute, on fictional data.', cta: 'Play Missing Laptops', href: base + 'play/missing-laptops.html' },
      { name: 'Project Echo', tag: 'Echo', icon: icon.pulse, top: c.ground, bottom: c.ink, q: 'Which recovery risks need an owner before the project closes?', text: '9 of 20 activities carry high or critical risk, and closing is furthest behind at 16%. Built in Excel on sample data.', cta: 'Play the rescue', href: base + 'play/rescue-echo.html' },
      { name: 'Dollars & Devices', tag: 'Dollars & Devices', icon: icon.bars, top: c.ground, bottom: c.pop, q: 'When a bank retires laptops and ATMs, can it prove every device was destroyed?', text: '360 batches, 10 business rules and 55 automated tests. Python, pandas, SQL and Streamlit, on fictional data.', cta: 'Open the dashboard', href: 'https://dollars-and-devices-abhinav.streamlit.app/' },
      { name: 'The $46,000 Plow', tag: 'The Plow', icon: icon.flake, top: c.pop, bottom: '#FFFFFF', q: 'A bill lands on your desk. Would you pay it?', text: 'One purchase, followed from request to payment, to find where the information got lost. The town and prices are made up.', cta: 'Play The $46,000 Plow', href: base + 'play/snowplow.html' },
      { name: 'How much rides on Rockstar?', tag: 'Rockstar', icon: icon.pie, top: c.pop, bottom: c.ground, q: 'How much of Take-Two’s business depends on one studio?', text: 'About 37% of its FY2027 net bookings outlook. Built in Power BI from public figures.', cta: 'Get the Excel data', href: base + 'files/Rockstar-TakeTwo-Data.xlsx' }
    ];
    const reel = [
      { name: 'Mind the gap, the ad', time: '0:40', src: 'media/mind-the-gap.mp4', poster: 'media/mind-the-gap-poster.jpg', text: 'My work in one train ride: a missing receipt, a wrong bill and a free game. Music, no speech. The bank and the town are made up.' },
      { name: 'Dollars & Devices', time: '0:21', src: 'media/dollars-in-20-seconds.mp4', poster: 'media/dollars-in-20-seconds-poster.jpg', text: '45 batches were retired and only 43 have a receipt. One click lists the missing ones. No sound, fictional data.' },
      { name: 'The $46,000 Plow', time: '0:45', src: 'media/snowplow.mp4', poster: 'media/snowplow-poster.jpg', text: 'A town is billed $46,000 for a $40,000 snowplow blade. Three papers prove the real price. The town is made up.' },
      { name: 'The Project Echo story', time: '3:24', src: 'media/echo-story.mp4', poster: 'media/echo-story-poster.jpg', text: 'A payments app launches early and fails its security audit. This is the 90-day plan to bring it back.' },
      { name: 'What is a user story?', time: '1:08', src: 'media/user-story.mp4', poster: 'media/user-story-poster.jpg', text: 'Who, what and why, in one short sentence. Made for BA Quest Academy.' },
      { name: 'BA Quest Academy, the trailer', time: '1:20', src: 'media/ba-quest-trailer.mp4', poster: 'media/ba-quest-trailer-poster.jpg', text: 'One small user story walks through all seven levels of the game.' },
      { name: 'How to use BA Quest', time: '3:50', src: 'media/how-to-use.mp4', poster: 'media/how-to-use-poster.jpg', text: 'A full tour of the site: lessons, the Story Lab, challenges and the toolkit.' }
    ];
    const seen = !s.run && s.peek >= 0 ? s.peek : s.sel, filmOf = undefined, ofCard = { 0: 5, 2: 3, 3: 1, 4: 2 };
    const code = 'https://github.com/AbhinavKarir/', info = { 0: ['A coach checks every story.', 'Seven levels, free, no sign-up.', code + 'ba-quest-academy'], 1: ['Eight batches, five problems.', 'About a minute, on fictional data.'], 2: ['9 of 20 activities carry high or critical risk.', 'Built in Excel on sample data.'], 3: ['10 rules catch all 29 problems I planted.', 'Python, pandas, SQL and Streamlit, on fictional data.', code + 'Dollars-and-Devices'], 4: ['Three rules that would have stopped a $6,000 mistake.', 'The town is made up.'], 5: ['About 37% of the FY2027 net bookings outlook.', 'Built in Power BI from public figures.'] };
    const media = { 0: { pic: 'img/ba-quest.jpg', clip: 'media/clips/bq.mp4' }, 1: { lap: true }, 2: { pic: 'img/echo-dashboard.jpg', clip: 'media/clips/ec.mp4' }, 3: { pic: 'img/dollars-devices.png', clip: 'media/clips/dd.mp4' }, 4: { pic: 'media/snowplow-poster.jpg', clip: 'media/clips/pl.mp4' }, 5: { pic: 'img/rockstar-powerbi.jpg', pan: 'pan', href: 'img/rockstar-powerbi.jpg', cta: 'See the report', more: 'files/Rockstar-TakeTwo-Data.xlsx' } };
    const films = reel.map((f, i) => ({ ...f, on: seen === i, playLabel: 'Play ' + f.name, play: () => this.watch(i), peek: () => { if (!this.state.run) this.setState({ peek: i }); } }));
    const N = all.length, chute = 480, rest = 32, grip = 50;
    const homeX = (i) => 54 + i * 67, homeY = (i) => (i % 2 ? 300 : 195);
    const full = s.got.length === N, busy = s.phase !== 'idle';
    const over = s.phase === 'across' || s.phase === 'release';
    const down = s.phase === 'down' || s.phase === 'close';
    const closed = s.phase === 'close' || s.phase === 'up' || s.phase === 'across';
    const clawX = over ? chute : homeX(full ? 5 : s.at);
    const clawY = down ? homeY(s.at) - grip : rest;
    const caps = all.map((a, i) => {
      let x = homeX(i), y = homeY(i);
      if (s.got.includes(i) || (s.held === i && s.phase === 'release')) { x = chute; y = 325; }
      else if (s.held === i && s.phase === 'up') y = rest + grip;
      else if (s.held === i && s.phase === 'across') { x = chute; y = rest + grip; }
      return { x, y, top: a.top, bottom: a.bottom, icon: a.icon };
    });
    const labels = all.map((a, i) => ({ name: s.got.includes(i) || s.held === i ? '' : a.tag, left: Math.max(0.5, homeX(i) / 5.2 - 12.75) + '%', top: i % 2 ? '84.6%' : '20.6%', align: i % 2 ? 'flex-start' : 'flex-end' }));
    const nextFrom = (i, dir, got) => { for (let k = 1; k <= N; k++) { const j = (i + dir * k + N * k) % N; if (!got.includes(j)) return j; } return i; };
    const move = (dir) => () => { if (this.state.phase === 'idle') this.setState({ at: nextFrom(this.state.at, dir, this.state.got), last: '' }); };
    const finish = (i) => { this.play('win'); setTimeout(() => { const el = this.page && this.page.querySelector('#project-' + i); if (el && matchMedia('(min-width: 1101px)').matches) { const b = el.getBoundingClientRect(); if (b.top < 90 || b.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: this.state.still ? 'auto' : 'smooth' }); } }, 60); const got = this.state.got.concat(i); this.setState({ got, open: i, held: -1, phase: 'idle', last: all[i].name, at: nextFrom(i, 1, got) }); };
    const grab = () => {
      if (this.state.phase !== 'idle') return;
      if (this.state.got.length === N) return this.setState({ got: [], at: 3, last: '', open: 3 });
      const i = this.state.at;
      if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return finish(i);
      this.timers = [[650, 'close'], [880, 'up'], [1520, 'across'], [2180, 'release']].map(([t, phase]) => setTimeout(() => this.setState({ phase }), t));
      this.timers.push(setTimeout(() => finish(i), 2750));
      this.play('claw'); this.setState({ phase: 'down', held: i, last: '' });
    };

    const raw = [
      { name: 'Retired', note: 'The bank takes old laptops off its desks.', a: 'Retired', b: '', x: 850, y: 70, lx: 850, ly: 32, anchor: 'middle' },
      { name: 'Collected', note: 'A van picks them up.', a: 'Collected', b: '', x: 1040, y: 70, lx: 1040, ly: 32, anchor: 'middle' },
      { name: 'Received by vendor', note: 'Signed for, so both sides hold the same count.', a: 'Received', b: 'by vendor', x: 1190, y: 330, lx: 1228, ly: 328, anchor: 'start' },
      { name: 'Weighed', note: 'The weight matches what left the bank.', a: 'Weighed', b: '', x: 1190, y: 470, lx: 1228, ly: 478, anchor: 'start' },
      { name: 'Destroyed', note: 'Every laptop goes through the shredder.', a: 'Destroyed', b: '', x: 1040, y: 650, lx: 1040, ly: 704, anchor: 'middle' },
      { name: 'Certificate filed', note: '', a: 'Certificate', b: 'filed', x: 760, y: 650, lx: 760, ly: 704, anchor: 'middle' }
    ];
    const breaks = {
      ask1: {
        head: 'The van left, but nobody wrote down that it arrived.',
        options: [
          { text: 'Buy a faster van', why: 'A faster van still leaves no record that it arrived.' },
          { text: 'Get a signed receipt within 30 days', right: true },
          { text: 'Send a reminder next year', why: 'Too late. The laptops could be anywhere by then.' }
        ], next: [2, 3, 4, 4.5], mode: 'ask2'
      },
      ask2: {
        head: 'The devices were destroyed, but there is no proof.',
        options: [
          { text: 'Trust the vendor', why: 'Trust is not evidence. An auditor will ask to see a document.' },
          { text: 'Delete the record', why: 'That hides the gap. The bank still can’t prove anything.' },
          { text: 'Hold the payment until the certificate arrives', right: true }
        ], next: [5], mode: 'done'
      }
    };
    const ask = breaks[s.mode], near = raw[Math.min(5, Math.floor(s.p + 0.02))], done = s.mode === 'done';
    const xy = this.spot(s.p);
    if (this.vanEl && typeof requestAnimationFrame === 'function') requestAnimationFrame(this.track);
    return {
      cls: s.still ? 'pm still' : 'pm', root: this.root, van: this.van, nameBox: this.nameBox, watchBox: this.watchBox, screen: this.screen, loop: this.loop, yes: true,
      stretch: (e) => this.shape(e.clientX), relax: () => this.shape(null),
      flip: () => { const still = !this.state.still; if (still) this.shape(null); this.setState({ still }); const v = this.loopEl; if (v) { if (still) v.pause(); else { const q = v.play(); if (q && q.catch) q.catch(() => {}); } } },
      flipLabel: s.still ? 'Play the animations' : 'Pause the animations', flipIcon: s.still ? 'M12 7L33 20L12 33Z' : 'M10 8H17V32H10ZM23 8H30V32H23Z',
      links: this.stopIds().map((q) => [q[0].toUpperCase() + q.slice(1), q]).map(([name, id]) => ({ name, href: '#' + id, chars: name.split('').map((t, n) => ({ t, n })) })),
      films, film: films[seen], showing: !s.run, running: s.run, unpeek: () => { if (this.state.peek >= 0) this.setState({ peek: -1 }); },
      stops6: String(this.stopIds().length), long: !s.brief,
      tap: (e) => { const b = e.target && e.target.closest ? e.target.closest('button') : null; if (b && !b.classList.contains('snd')) this.play('tap'); },
      sound: () => { const on = !this.state.sound; this.keep('chimes', on ? 'on' : 'off'); this.setState({ sound: on }); setTimeout(() => { if (on) this.play('hello'); this.hum(); }, 30); },
      soundOn: s.sound, soundLabel: s.sound ? 'Turn the sound off' : 'Turn the sound on', soundIcon: s.sound ? 'M27 14Q32 20 27 26M31 9Q40 20 31 31' : 'M28 15L37 25M37 15L28 25',
      brief: () => { this.setState({ brief: !this.state.brief, run: false }); this.atStop = undefined; if (this.page) this.page.scrollIntoView(); },
      briefLabel: s.brief ? 'See the full page' : 'Short on time? 30-second version',
      workHead: s.brief ? 'Three projects to start with.' : 'Six projects. Let the claw pick one, or choose your own.',
      workCls: s.brief ? '' : 'work', projCls: s.brief ? 'proj three' : 'proj', lastHref: '#project-' + s.open,
      ...Object.fromEntries(['UPI Study', 'Herb Immortal'].map((who, i) => { const open = s.jobs[i]; return ['job' + i, { open, cls: open ? 'all' : 'one', label: open ? 'Show less' : 'Show 2 more', say: open ? 'Show less about ' + who : 'Show 2 more things I did at ' + who, flip: () => this.setState({ jobs: s.jobs.map((v, k) => (k === i ? !v : v)) }) }]; })),
      dash: s.dash, dashOff: () => this.shutDash(), hold: (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, dashBox: this.dashBox,
      ...Object.fromEntries([0, 1, 2, 3].map((i) => { const open = s.extra === i; return ['m' + i, { open, turn: open ? '45deg' : '0deg', rows: open ? '1fr' : '0fr', vis: open ? 'visible' : 'hidden', flip: () => this.setState({ extra: open ? -1 : i }) }]; })),
      cards: (s.brief ? [3, 0, 2] : [3, 0, 2, 4, 1, 5]).map((i) => { const a = all[i], m = media[i], got = s.got.includes(i), f = s.brief ? undefined : ofCard[i]; return {
        id: 'project-' + i, name: a.name, q: a.q, res: info[i][0], kit: info[i][1], code: info[i][2] || '', codeLabel: 'See the code for ' + a.name, go: (e) => { if (i === 3) { if (e && e.preventDefault) e.preventDefault(); this.openDash(e); } }, href: m.href || a.href, cta: m.cta || a.cta, pic: m.pic || '', lap: !!m.lap, clip: m.clip || '', pan: m.pan || 'pic1', more: m.more || '', got, cls: got ? 'p got' : 'p',
        film: f !== undefined, watchLabel: 'Watch the ' + a.name.replace(/^The /, '') + ' video', watch: () => { this.watch(f); if (this.watchEl) this.watchEl.scrollIntoView({ behavior: s.still ? 'auto' : 'smooth' }); },
        enter: (e) => { const v = e.currentTarget && e.currentTarget.querySelector('video'); if (v && !this.state.still) { const q = v.play(); if (q && q.catch) q.catch(() => {}); } },
        leave: (e) => { const v = e.currentTarget && e.currentTarget.querySelector('video'); if (v) v.pause(); } }; }),
      sideA: () => this.setState({ side: 'a' }), sideB: () => this.setState({ side: 'b' }), isA: s.side === 'a', isB: s.side === 'b', mapCls: 'map ' + s.side,
      wipe: s.wipe, wipeAt: s.wipe + '%', hide: (100 - s.wipe) + '%', slide: (e) => this.setState({ wipe: +e.target.value }),
      days: s.days, setDays: (e) => { const d = +e.target.value; if ((d > 30) !== (this.state.days > 30)) this.play(d > 30 ? 'wrong' : 'fixed'); this.setState({ days: d }); },
      tag: s.days > 30 ? 'Flagged: High' : 'Not flagged yet', tagWhy: s.days > 30 ? 'The IT asset manager asks the vendor for the receipt.' : 'The vendor has 30 days to send the receipt.', tagBg: s.days > 30 ? c.pop : c.ink, tagInk: s.days > 30 ? c.pt : '#FFFFFF',
      hasFilm: filmOf !== undefined, watchNow: () => { this.watch(filmOf); if (this.watchEl) this.watchEl.scrollIntoView({ behavior: s.still ? 'auto' : 'smooth' }); },
      faq: [
        ['What does a business analyst do?', 'Finds out what people really need, maps how the work happens now, checks the data, then writes down a fix that can be tested.'],
        ['Which tools do you use?', 'SQL, Python with pandas, Excel and Streamlit for the numbers. JIRA, Confluence and Smartsheet for the work. BPMN and Visio for process maps.'],
        ['Is the data in these projects real?', 'The bank, the town and the payments app are made up, and each project says so. The Rockstar report uses public figures.'],
        ['When can you start?', 'After January 10, 2027.']
      ].map(([ask, tell], i) => { const open = s.faq === i; return { ask, tell, open, turn: open ? '45deg' : '0deg', rows: open ? '1fr' : '0fr', vis: open ? 'visible' : 'hidden', flip: () => this.setState({ faq: open ? -1 : i }) }; }),
      copyLabel: s.copied ? 'Copied' : 'Copy my email',
      copy: () => { const ok = () => { this.setState({ copied: true }); clearTimeout(this.wait3); this.wait3 = setTimeout(() => this.setState({ copied: false }), 2200); }; try { navigator.clipboard.writeText('abhinavkarir11@gmail.com').then(ok, () => { location.href = 'mailto:abhinavkarir11@gmail.com'; }); } catch (e) { location.href = 'mailto:abhinavkarir11@gmail.com'; } },
      c, paints: paints.map((q, i) => ({ name: q.name, ground: q.ground, ink: q.ink, on: s.paint === i, ring: s.paint === i ? c.ink : 'transparent', pick: () => { this.keep('paint', i); this.setState({ paint: i }); } })),
      caps, labels, clawX, clawY, gripL: closed ? 0 : 17, gripR: closed ? 0 : -17,
      full, sideways: full ? 'none' : 'block', count: s.got.length, grab, left: move(-1), right: move(1),
      grabLabel: full ? 'Put them back' : 'Grab',
      msg: busy ? 'Grabbing ' + all[s.held].name : s.last ? 'You got ' + s.last : full ? 'All six are yours' : 'Claw is over ' + all[s.at].name,
      showJump: !busy && s.last !== '',
      tray: all.map((a, i) => { const on = i < s.got.length, g = on ? all[s.got[i]] : null; return { at: 'translate(' + (19 + i * 44) + ' 19)', top: on ? g.top : c.deep, bottom: on ? g.bottom : c.deep, line: on ? '#FFFFFF' : c.soft }; }),
      now: all[s.open], frame: s.open === 1 || s.open === 4 ? c.soft : '#FFFFFF',
      o0: s.open === 0, o1: s.open === 1, o2: s.open === 2, o3: s.open === 3, o4: s.open === 4, o5: s.open === 5,
      items: [3, 0, 2, 5, 4, 1].map((i) => ({ name: all[i].name, on: s.open === i, deco: s.open === i ? 'underline' : 'none', dot: s.open === i ? c.pop : s.got.includes(i) ? c.ink : '#FFFFFF', pick: () => this.setState({ open: i }) })),
      panel: this.panel,
      stops: raw.map((r, i) => ({ ...r, ly2: r.ly + 25, tick: s.p > i - 0.02 && s.p > 0 ? 'M' + (r.x - 11) + ' ' + r.y + 'l8 9l15 -18' : 'M0 0', ty: (9 + 60 * i) + 'px', fill: s.p > i - 0.02 && (i > 0 || s.p > 0) ? c.ink : '#FFFFFF' })),
      tokenWide: 'translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')',
      tokenTall: (2 + 60 * s.p) + 'px',
      alarm: ask ? 'alarm' : 'calm',
      open1: s.fixed < 1, open2: s.fixed < 2, fixed1: s.fixed >= 1, fixed2: s.fixed >= 2,
      head: done ? 'Every device is accounted for.' : ask ? ask.head : s.mode === 'idle' ? 'Get this batch of old bank laptops to the last stop.' : near.name,
      body: done ? 'A signed receipt and a held payment closed both gaps. No new van needed.' : ask ? (s.wrong || 'Which fix closes the gap?') : s.mode === 'idle' ? 'The route is broken in two places. When the batch gets stuck, you pick the fix. The process and data are fictional.' : near.note,
      asking: !!ask, resting: !ask,
      batch: [0, 1, 2, 3, 4, 5].map((i) => ({ at: 'translate(' + (i % 3) * 108 + ' ' + (i > 2 ? 64 : 0) + ')', fill: done ? c.ground : '#FFFFFF', tick: done ? 'M33 21l9 9l17 -19' : 'M0 0' })), canSend: s.mode === 'idle' || done, done,
      options: ask ? ask.options.map((o) => ({
        text: o.text, deco: s.tried.includes(o.text) ? 'line-through' : 'none', edge: s.tried.includes(o.text) ? c.pop : c.ink, cls: s.tried.includes(o.text) ? 'tried' : 'opt',
        pick: () => {
          if (this.state.mode !== s.mode) return;
          if (!o.right) this.play('wrong'); else this.play(ask.mode === 'done' ? 'hello' : 'fixed');
          if (!o.right) return this.setState({ wrong: o.why, tried: this.state.tried.concat(o.text) });
          this.setState({ fixed: this.state.fixed + 1, mode: 'moving', wrong: '', tried: [] });
          this.go(ask.next, ask.mode);
        }
      })) : [],
      sendLabel: done ? 'Run it again' : 'Send a batch',
      send: () => {
        this.setState({ p: 0, mode: 'moving', fixed: 0, wrong: '', tried: [] });
        this.go([1, 1.5], 'ask1');
      },
      results: [
        { big: '25%', text: 'rise in student enrolment that my market research contributed to', where: 'UPI Study, 2026' },
        { big: '$3M+', text: 'saved by students through a course roll-out I helped plan', where: 'UPI Study, 2026' },
        { big: '20%', text: 'less manual reporting time after the process fixes I recommended', where: 'Herb Immortal, 2025' }
      ],
      method: ['Ask the right question', 'Write requirements that can be tested', 'Map the process', 'Check the data', 'Recommend a fix and test it with users'].map((text) => ({ text })),
      games: [
        { name: 'Data Trust', text: 'Who should govern a smart city’s data? The proposal scored 100/100.', href: base + '#arcade', ink: 'M30 4L52 12V28C52 42 43 51 30 56C17 51 8 42 8 28V12ZM30 11L15 16V28C15 38 21 45 30 49C39 45 45 38 45 28V16Z', red: 'M26 20H34V28H26ZM22 28H38V40H22Z' },
        { name: 'Real or Fake?', text: 'Helping readers judge what they see online.', href: base + '#arcade', ink: 'M6 8H54V52H6ZM12 14V46H48V14Z', red: 'M17 19H43V25H17ZM17 30H30V41H17ZM34 30H43V35H34Z' },
        { name: 'Studio Boss', text: 'What a game studio trades off to ship on time.', href: base + '#arcade', ink: 'M27 6H33V48H44V54H16V48H27ZM8 14H52V19H8Z', red: 'M4 26H22L18 36H8ZM38 26H56L52 36H42Z' }
      ]
    };
  }
}

// Start: the page arrives already drawn (so it reads without JavaScript), then this takes over.
document.getElementById('root').textContent = '';
inst = new Component({}); draw(); if (inst.componentDidMount) inst.componentDidMount();
{
  const moved = { arcade: 'work', rockstar: 'work', scores: 'career', how: 'proof', achievements: 'certs' }; // links from the old site
  const go = () => { const id = location.hash.slice(1), el = document.getElementById(moved[id] || id); if (el) el.scrollIntoView({ behavior: 'instant' }); };
  go(); addEventListener('hashchange', go);
}

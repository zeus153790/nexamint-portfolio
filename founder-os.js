// ── CANVAS BACKGROUND (particle + grid + cursor lines) ──
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const CFG = {
    particleCount: 90,
    maxDist: 140,
    cursorDist: 180,
    dotRadius: 1.4,
    dotOpacity: 0.45,
    lineOpacity: 0.18,
    cursorLineOpacity: 0.35,
    speed: 0.28,
    colorPrimary: { r: 245, g: 158, b: 11 },
    colorAccent:  { r: 34,  g: 211, b: 238 },
    cursorGlowSize: 3,
  };
  let W, H, particles = [];
  let mouse = { x: -9999, y: -9999, active: false };
  let dpr = window.devicePixelRatio || 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);
  }

  function Particle() {
    this.x = Math.random() * W; this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * CFG.speed;
    this.vy = (Math.random() - 0.5) * CFG.speed;
    this.r = Math.random() * 0.6 + 0.9;
    this.color = Math.random() > 0.2 ? CFG.colorPrimary : CFG.colorAccent;
  }

  Particle.prototype.update = function () {
    this.x += this.vx; this.y += this.vy;
    if (this.x < -30) this.x = W + 30; if (this.x > W + 30) this.x = -30;
    if (this.y < -30) this.y = H + 30; if (this.y > H + 30) this.y = -30;
    if (mouse.active) {
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 80 && dist > 0) {
        const force = (80 - dist) / 80 * 0.015;
        this.vx += (dx / dist) * force; this.vy += (dy / dist) * force;
        const spd = Math.sqrt(this.vx*this.vx + this.vy*this.vy);
        if (spd > CFG.speed * 3) { this.vx = (this.vx / spd) * CFG.speed * 3; this.vy = (this.vy / spd) * CFG.speed * 3; }
      } else { this.vx *= 0.995; this.vy *= 0.995; }
    }
  };

  Particle.prototype.draw = function () {
    const { r, g, b } = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r},${g},${b},${CFG.dotOpacity})`; ctx.fill();
  };

  function init() { particles = []; for (let i = 0; i < CFG.particleCount; i++) particles.push(new Particle()); }

  function drawGrid() {
    const s = 48; ctx.lineWidth = 0.4;
    for (let x = 0; x < W; x += s) {
      const ef = Math.sin((x / W) * Math.PI);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H);
      ctx.strokeStyle = `rgba(255,255,255,${0.04 * ef})`; ctx.stroke();
    }
    for (let y = 0; y < H; y += s) {
      const ef = Math.sin((y / H) * Math.PI);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y);
      ctx.strokeStyle = `rgba(255,255,255,${0.04 * ef})`; ctx.stroke();
    }
    for (let x = 0; x < W; x += s) for (let y = 0; y < H; y += s) {
      const ef = Math.sin((x / W) * Math.PI) * Math.sin((y / H) * Math.PI);
      ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.1 * ef})`; ctx.fill();
    }
  }
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < CFG.maxDist) {
          const alpha = (1 - dist / CFG.maxDist) * CFG.lineOpacity;
          const { r: r1, g: g1, b: b1 } = p.color, { r: r2, g: g2, b: b2 } = q.color;
          const grad = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
          grad.addColorStop(0, `rgba(${r1},${g1},${b1},${alpha})`);
          grad.addColorStop(1, `rgba(${r2},${g2},${b2},${alpha})`);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = grad; ctx.lineWidth = 0.6; ctx.stroke();
        }
      }
      if (mouse.active) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < CFG.cursorDist) {
          const alpha = (1 - dist / CFG.cursorDist) * CFG.cursorLineOpacity;
          const { r, g, b } = p.color;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`; ctx.lineWidth = 0.8; ctx.stroke();
        }
      }
    }
  }

  function drawCursor() {
    if (!mouse.active) return;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, CFG.cursorGlowSize, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,158,11,0.9)'; ctx.fill();
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245,158,11,0.25)'; ctx.lineWidth = 1; ctx.stroke();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawGrid(); drawLines();
    particles.forEach(p => { p.update(); p.draw(); });
    drawCursor();
    requestAnimationFrame(frame);
  }

  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; }, { passive: true });
  window.addEventListener('mouseleave', () => { mouse.active = false; });
  window.addEventListener('touchmove', (e) => { if (e.touches[0]) { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; mouse.active = true; } }, { passive: true });

  resize(); init(); frame();
  window.addEventListener('resize', () => { resize(); init(); });
})();

// ── SCROLL PROGRESS ──
const sp = document.getElementById('sp');
window.addEventListener('scroll',()=>{
  const pct=window.scrollY/(document.documentElement.scrollHeight-window.innerHeight);
  sp.style.transform=`scaleX(${pct})`;
},{passive:true});

// ── HERO TITLE WORD SPLIT ──
const ht = document.getElementById('heroTitle');
if(ht){
  const words = ht.innerText.trim().split(/\s+/);
  ht.innerHTML = words.map((w,i)=>{
    const isAcc = w==='Myanmar'||w==='Real';
    return `<span class="w"><span class="wi${isAcc?' acc':''}" style="animation-delay:${.15+i*.07}s">${w}</span></span>`;
  }).join(' ');
}

// ── MINTY HERO COMPANION ──
(() => {
  const stage = document.getElementById('heroStage');
  const actor = document.getElementById('mintyActor');
  const facing = document.getElementById('mintyFacing');
  const bubble = document.getElementById('mintyBubble');
  const impact = document.getElementById('mintyImpact');
  const mainCta = document.getElementById('mintyMainCta');
  const profileCard = document.querySelector('.photo-card,.page-panel');
  if(!stage||!actor||!facing||!bubble||!impact||!mainCta||!profileCard) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const actorSize = 96;
  const patrolSpeed = 76;
  const diveLines = ['sky mode','whee','dropping in','tiny dive'];
  const landingLines = ['landed!','ship it','button drop','hehe'];
  const buttonLines = ['button patrol','CTA guard','ready','need a site?'];
  const bonkLines = ['bonk!','hehe','ship it','I got you'];
  const topLines = ['on watch','tiny patrol','I got you','checking pixels'];

  const minty = {
    state:'walking',
    mode:'patrol',
    x:0,
    y:0,
    face:1,
    lastTime:performance.now(),
    actionStart:0,
    actionUntil:0,
    patrolTargetX:0,
    ctaTargetX:0,
    nextDive:0,
    nextPose:0,
    nextReturn:0,
    pendingBonk:false,
    hoverCooldown:0,
    route:null,
    path:null
  };

  function clamp(value,min,max){return Math.min(Math.max(value,min),max);}
  function easeOutCubic(t){return 1-Math.pow(1-t,3);}
  function easeInOut(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
  function lerp(a,b,t){return a+(b-a)*t;}
  function actorScale(){
    const raw = getComputedStyle(actor).getPropertyValue('--minty-scale');
    const scale = parseFloat(raw);
    return Number.isFinite(scale) ? scale : 1;
  }
  function route(){
    const stageRect = stage.getBoundingClientRect();
    const cardRect = profileCard.getBoundingClientRect();
    const ctaRect = mainCta.getBoundingClientRect();
    const scale = actorScale();
    const visualW = actorSize * scale;
    const visualH = actorSize * scale;
    const stageWidth = stageRect.width;
    const stageHeight = stageRect.height;
    const trackMin = clamp(cardRect.left-stageRect.left+18,12,Math.max(12,stageWidth-visualW-12));
    const trackMax = clamp(cardRect.right-stageRect.left-visualW-18,trackMin,Math.max(trackMin,stageWidth-visualW-12));
    const trackGap = profileCard.classList.contains('photo-card') ? 16 : 10;
    const trackY = clamp(cardRect.top-stageRect.top-visualH-trackGap,20,Math.max(20,stageHeight-visualH-12));
    const ctaMin = clamp(ctaRect.left-stageRect.left+6,12,Math.max(12,stageWidth-visualW-12));
    const ctaMax = clamp(ctaRect.right-stageRect.left-visualW-6,ctaMin,Math.max(ctaMin,stageWidth-visualW-12));
    const ctaX = clamp(ctaRect.left-stageRect.left+(ctaRect.width-visualW)/2,12,Math.max(12,stageWidth-visualW-12));
    const ctaY = clamp(ctaRect.top-stageRect.top-visualH-8,20,Math.max(20,stageHeight-visualH-12));
    return {
      stageWidth,
      stageHeight,
      trackMin,
      trackMax,
      trackY,
      ctaMin,
      ctaMax,
      ctaX,
      ctaY,
      impact:{
        x:clamp(ctaRect.left-stageRect.left+ctaRect.width/2,18,stageWidth-18),
        y:clamp(ctaRect.top-stageRect.top+8,18,stageHeight-18)
      }
    };
  }
  function setState(next){
    if(minty.state!==next){
      minty.state=next;
      actor.dataset.state=next;
    }
  }
  function render(){
    actor.style.setProperty('--actor-x',`${minty.x}px`);
    actor.style.setProperty('--actor-y',`${minty.y}px`);
    facing.style.setProperty('--face',minty.face);
  }
  function showBubble(text){
    bubble.textContent=text;
    bubble.classList.remove('show');
    void bubble.offsetWidth;
    bubble.classList.add('show');
  }
  function showImpact(point){
    impact.style.setProperty('--impact-x',`${point.x}px`);
    impact.style.setProperty('--impact-y',`${point.y}px`);
    impact.classList.remove('show');
    void impact.offsetWidth;
    impact.classList.add('show');
  }
  function scheduleDive(now,first=false){
    minty.nextDive=Number.POSITIVE_INFINITY;
  }
  function schedulePose(now){
    minty.nextPose=now+3200+Math.random()*4200;
  }
  function choosePatrolTarget(){
    const r = minty.route || route();
    if(Math.abs(minty.x-r.trackMin)<Math.abs(minty.x-r.trackMax)){
      minty.patrolTargetX=r.trackMax;
    }else{
      minty.patrolTargetX=r.trackMin;
    }
  }
  function chooseCtaTarget(){
    const r = minty.route || route();
    if(Math.abs(minty.x-r.ctaMin)<Math.abs(minty.x-r.ctaMax)){
      minty.ctaTargetX=r.ctaMax;
    }else{
      minty.ctaTargetX=r.ctaMin;
    }
  }
  function scheduleReturn(now){
    minty.nextReturn=now+15000+Math.random()*10000;
  }
  function startTopPose(now){
    const pick = Math.random();
    if(pick<.34){
      setState('talking');
      showBubble(topLines[Math.floor(Math.random()*topLines.length)]);
      minty.actionUntil=now+1200;
    }else if(pick<.67){
      setState('snacking');
      showBubble('snack break');
      minty.actionUntil=now+1450;
    }else{
      setState('drinking');
      showBubble('tiny juice');
      minty.actionUntil=now+1500;
    }
    minty.mode='topPose';
    minty.actionStart=now;
  }
  function startButtonPose(now){
    const pick = Math.random();
    if(pick<.42){
      setState('talking');
      showBubble(buttonLines[Math.floor(Math.random()*buttonLines.length)]);
      minty.actionUntil=now+1150;
    }else if(pick<.72){
      setState('snacking');
      showBubble('snack break');
      minty.actionUntil=now+1350;
    }else{
      setState('drinking');
      showBubble('tiny juice');
      minty.actionUntil=now+1450;
    }
    minty.mode='buttonPose';
    minty.actionStart=now;
  }
  function startDive(now,bonkOnLand=false){
    const r = route();
    minty.route=r;
    minty.mode='diving';
    setState('diving');
    minty.actionStart=now;
    minty.actionUntil=now+2350+Math.random()*850;
    minty.pendingBonk=bonkOnLand;
    minty.path={
      startX:minty.x,
      startY:minty.y,
      endX:r.ctaX,
      endY:r.ctaY,
      amp:28+Math.random()*48,
      phase:Math.random()*Math.PI*2
    };
    minty.face=r.ctaX<minty.x?-1:1;
    showBubble(diveLines[Math.floor(Math.random()*diveLines.length)]);
  }
  function landOnButton(now){
    const r = route();
    minty.mode='landing';
    setState('landing');
    minty.actionStart=now;
    minty.actionUntil=now+760;
    minty.x=r.ctaX;
    minty.y=r.ctaY;
    showImpact(r.impact);
    showBubble(landingLines[Math.floor(Math.random()*landingLines.length)]);
    mainCta.classList.remove('minty-hit');
    void mainCta.offsetWidth;
    mainCta.classList.add('minty-hit');
  }
  function startCtaPatrol(now){
    const r = route();
    minty.mode='ctaPatrol';
    minty.route=r;
    setState('walking');
    minty.x=clamp(minty.x,r.ctaMin,r.ctaMax);
    minty.y=r.ctaY;
    chooseCtaTarget();
    schedulePose(now);
    scheduleReturn(now);
  }
  function startButtonBonk(now,fromLanding=false){
    const r = route();
    if(!fromLanding&&(minty.mode==='diving'||minty.mode==='landing')){
      minty.pendingBonk=true;
      return;
    }
    if(!fromLanding&&!['ctaPatrol','buttonPose','ctaBonk'].includes(minty.mode)){
      minty.mode='topPose';
      minty.route=r;
      minty.pendingBonk=false;
      setState('talking');
      holdTopPosition();
      showBubble(buttonLines[Math.floor(Math.random()*buttonLines.length)]);
      mainCta.classList.remove('minty-hit');
      void mainCta.offsetWidth;
      mainCta.classList.add('minty-hit');
      minty.actionStart=now;
      minty.actionUntil=now+1150;
      schedulePose(now);
      return;
    }
    minty.mode='ctaBonk';
    minty.route=r;
    setState('bonking');
    minty.pendingBonk=false;
    minty.actionStart=now;
    minty.actionUntil=now+680;
    minty.x=clamp(minty.x,r.ctaMin,r.ctaMax);
    minty.y=r.ctaY;
    showImpact(r.impact);
    showBubble(bonkLines[Math.floor(Math.random()*bonkLines.length)]);
    mainCta.classList.remove('minty-hit');
    void mainCta.offsetWidth;
    mainCta.classList.add('minty-hit');
  }
  function startReturn(now){
    const r = route();
    const targetX = Math.random()<.5 ? r.trackMin : r.trackMax;
    minty.mode='returning';
    setState('returning');
    minty.actionStart=now;
    minty.actionUntil=now+980+Math.random()*360;
    minty.path={
      startX:minty.x,
      startY:minty.y,
      endX:targetX,
      endY:r.trackY,
      amp:18+Math.random()*22,
      phase:Math.random()*Math.PI*2
    };
    minty.face=targetX<minty.x?-1:1;
  }
  function startPatrol(now){
    minty.mode='patrol';
    minty.route=route();
    minty.pendingBonk=false;
    setState('walking');
    minty.y=minty.route.trackY;
    choosePatrolTarget();
    schedulePose(now);
    scheduleDive(now);
  }
  function holdTopPosition(){
    const r = minty.route || route();
    minty.route=r;
    minty.x=clamp(minty.x,r.trackMin,r.trackMax);
    minty.y=r.trackY;
  }
  function holdCtaPosition(){
    const r = minty.route || route();
    minty.route=r;
    minty.x=clamp(minty.x,r.ctaMin,r.ctaMax);
    minty.y=r.ctaY;
  }
  function updatePose(now){
    holdTopPosition();
    if(now>minty.actionUntil){
      minty.mode='patrol';
      setState('walking');
      schedulePose(now);
    }
  }
  function updateButtonPose(now){
    holdCtaPosition();
    if(now>minty.actionUntil){
      minty.mode='ctaPatrol';
      setState('walking');
      schedulePose(now);
    }
  }
  function updatePatrol(now,dt){
    const r = route();
    minty.route=r;
    if(minty.state!=='walking') setState('walking');
    if(minty.x<r.trackMin-2||minty.x>r.trackMax+2) minty.x=clamp(minty.x,r.trackMin,r.trackMax);
    minty.y=lerp(minty.y,r.trackY,Math.min(1,dt*6));
    minty.patrolTargetX=clamp(minty.patrolTargetX||r.trackMax,r.trackMin,r.trackMax);

    const dx = minty.patrolTargetX-minty.x;
    if(Math.abs(dx)<3){
      minty.patrolTargetX = minty.patrolTargetX===r.trackMin ? r.trackMax : r.trackMin;
      minty.face=minty.patrolTargetX<minty.x?-1:1;
    }else{
      minty.face=dx<0?-1:1;
      minty.x+=Math.sign(dx)*Math.min(Math.abs(dx),patrolSpeed*dt);
    }

    if(now>minty.nextPose&&now+1800<minty.nextDive){
      startTopPose(now);
    }
  }
  function updateCtaPatrol(now,dt){
    const r = route();
    minty.route=r;
    if(minty.state!=='walking') setState('walking');
    if(minty.x<r.ctaMin-2||minty.x>r.ctaMax+2) minty.x=clamp(minty.x,r.ctaMin,r.ctaMax);
    minty.y=lerp(minty.y,r.ctaY,Math.min(1,dt*7));
    minty.ctaTargetX=clamp(minty.ctaTargetX||r.ctaMax,r.ctaMin,r.ctaMax);

    const dx = minty.ctaTargetX-minty.x;
    if(Math.abs(dx)<2.5){
      minty.ctaTargetX = minty.ctaTargetX===r.ctaMin ? r.ctaMax : r.ctaMin;
      minty.face=minty.ctaTargetX<minty.x?-1:1;
    }else{
      minty.face=dx<0?-1:1;
      minty.x+=Math.sign(dx)*Math.min(Math.abs(dx),patrolSpeed*dt*.72);
    }

    if(now>minty.nextPose&&now+1300<minty.nextReturn){
      startButtonPose(now);
    }
    if(now>minty.nextReturn){
      startReturn(now);
    }
  }
  function updateDive(now){
    const p=clamp((now-minty.actionStart)/(minty.actionUntil-minty.actionStart),0,1);
    const path=minty.path;
    const drift=Math.sin(p*Math.PI*4.8+path.phase)*path.amp*(1-p*.18);
    const tinyDrift=Math.sin(p*Math.PI*11+path.phase)*path.amp*.18*(1-p);
    minty.x=lerp(path.startX,path.endX,easeInOut(p))+drift+tinyDrift;
    minty.y=lerp(path.startY,path.endY,Math.pow(p,1.42))+Math.sin(p*Math.PI*5+path.phase)*10*(1-p);
    if(p>=1) landOnButton(now);
  }
  function updateReturn(now){
    const p=clamp((now-minty.actionStart)/(minty.actionUntil-minty.actionStart),0,1);
    const path=minty.path;
    const lift=Math.sin(p*Math.PI)*(72+path.amp);
    minty.x=lerp(path.startX,path.endX,easeOutCubic(p))+Math.sin(p*Math.PI*2+path.phase)*path.amp*.35*(1-p);
    minty.y=lerp(path.startY,path.endY,easeInOut(p))-lift;
    if(p>=1){
      minty.x=path.endX;
      minty.y=path.endY;
      startPatrol(now);
    }
  }
  function updateLanding(now){
    if(now>minty.actionUntil){
      if(minty.pendingBonk) startButtonBonk(now,true);
      else startCtaPatrol(now);
    }
  }
  function updateCtaBonk(now){
    holdCtaPosition();
    if(now>minty.actionUntil) startCtaPatrol(now);
  }
  function update(now){
    const dt=Math.min(40,now-minty.lastTime)/1000;
    minty.lastTime=now;

    if(minty.mode==='patrol') updatePatrol(now,dt);
    else if(minty.mode==='topPose') updatePose(now);
    else if(minty.mode==='ctaPatrol') updateCtaPatrol(now,dt);
    else if(minty.mode==='buttonPose') updateButtonPose(now);
    else if(minty.mode==='diving') updateDive(now);
    else if(minty.mode==='landing') updateLanding(now);
    else if(minty.mode==='ctaBonk') updateCtaBonk(now);
    else if(minty.mode==='returning') updateReturn(now);

    render();
    requestAnimationFrame(update);
  }
  function placeInitial(){
    const r=route();
    minty.route=r;
    setState('walking');
    minty.x=(r.trackMin+r.trackMax)/2;
    minty.y=r.trackY;
    minty.patrolTargetX=r.trackMax;
    minty.face=1;
    render();
    schedulePose(performance.now());
    scheduleDive(performance.now(),true);
  }

  mainCta.addEventListener('click',()=>{
    mainCta.classList.remove('minty-hit');
    void mainCta.offsetWidth;
    mainCta.classList.add('minty-hit');
    if(reduceMotion) showBubble('I got you');
  });
  function handleCtaHover(){
    const now=performance.now();
    if(now<minty.hoverCooldown) return;
    minty.hoverCooldown=now+1200;
    if(reduceMotion){
      showBubble('bonk!');
      return;
    }
    minty.pendingBonk=true;
    startButtonBonk(now);
  }
  mainCta.addEventListener('pointerenter',handleCtaHover);
  mainCta.addEventListener('mouseenter',handleCtaHover);
  mainCta.addEventListener('mouseover',handleCtaHover);
  mainCta.addEventListener('focus',handleCtaHover);
  window.addEventListener('resize',()=>{
    const r=route();
    minty.route=r;
    if(['patrol','topPose'].includes(minty.mode)){
      minty.x=clamp(minty.x,r.trackMin,r.trackMax);
      minty.y=r.trackY;
      minty.patrolTargetX=clamp(minty.patrolTargetX,r.trackMin,r.trackMax);
      render();
    }else if(['ctaPatrol','buttonPose','ctaBonk'].includes(minty.mode)){
      minty.x=clamp(minty.x,r.ctaMin,r.ctaMax);
      minty.y=r.ctaY;
      minty.ctaTargetX=clamp(minty.ctaTargetX,r.ctaMin,r.ctaMax);
      render();
    }
  });

  placeInitial();
  if(reduceMotion){
    setState('idle');
    showBubble('on watch');
    return;
  }
  requestAnimationFrame(update);
})();

// ── PREMIUM MOTION INTERACTIONS ──
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('.stack-grid').forEach((grid) => {
    if (grid.dataset.marqueeReady === 'true') return;
    const chips = Array.from(grid.children).filter((child) => child.classList.contains('stk'));
    if (!chips.length) return;

    const track = document.createElement('div');
    const setA = document.createElement('div');
    const setB = document.createElement('div');
    track.className = 'stack-track';
    setA.className = 'stack-set';
    setB.className = 'stack-set';
    setB.setAttribute('aria-hidden', 'true');

    chips.forEach((chip) => setA.appendChild(chip));
    setB.innerHTML = setA.innerHTML;
    track.append(setA, setB);
    grid.appendChild(track);
    grid.dataset.marqueeReady = 'true';
  });

  document.querySelectorAll('.proof-gallery').forEach((gallery, galleryIndex) => {
    if (gallery.dataset.sliderReady === 'true') return;
    const slides = Array.from(gallery.querySelectorAll('.proof-shot'));
    if (!slides.length) return;

    gallery.classList.add('is-slider', 'rv');
    gallery.dataset.sliderReady = 'true';

    const bar = document.createElement('div');
    const kicker = document.createElement('div');
    const count = document.createElement('span');
    const actions = document.createElement('div');
    const prev = document.createElement('button');
    const next = document.createElement('button');
    const viewport = document.createElement('div');
    const track = document.createElement('div');
    const dots = document.createElement('div');
    const sliderId = `proofSlider${galleryIndex + 1}`;

    bar.className = 'proof-slider-bar';
    kicker.className = 'proof-slider-kicker';
    count.className = 'proof-count';
    actions.className = 'proof-slider-actions';
    prev.className = 'proof-nav proof-prev';
    next.className = 'proof-nav proof-next';
    viewport.className = 'proof-viewport';
    track.className = 'proof-track';
    dots.className = 'proof-dots';

    kicker.textContent = 'Product proof';
    prev.type = 'button';
    next.type = 'button';
    prev.setAttribute('aria-label', 'Previous screenshot');
    next.setAttribute('aria-label', 'Next screenshot');
    prev.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    next.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';
    viewport.id = sliderId;
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', gallery.getAttribute('aria-label') || 'Product screenshots');
    dots.setAttribute('aria-label', 'Screenshot slides');

    slides.forEach((slide, index) => {
      const caption = slide.querySelector('figcaption')?.textContent?.trim() || `Screenshot ${index + 1}`;
      slide.classList.add('proof-slide');
      slide.dataset.slideIndex = index;
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${index + 1} of ${slides.length}: ${caption}`);
      track.appendChild(slide);

      const dot = document.createElement('button');
      dot.className = 'proof-dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show ${caption}`);
      dot.dataset.slideTo = String(index);
      dots.appendChild(dot);
    });

    actions.append(prev, next);
    bar.append(kicker, count, actions);
    viewport.appendChild(track);
    gallery.append(bar, viewport, dots);

    let active = 0;
    let timer = 0;
    let resumeTimer = 0;
    let touchStartX = null;
    const dotButtons = Array.from(dots.querySelectorAll('.proof-dot'));

    function setActive(nextIndex, userAction = false) {
      active = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translate3d(-${active * 100}%,0,0)`;
      count.textContent = `${active + 1} / ${slides.length}`;

      slides.forEach((slide, index) => {
        const isActive = index === active;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      });

      dotButtons.forEach((dot, index) => {
        const isActive = index === active;
        dot.classList.toggle('active', isActive);
        if (isActive) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });

      if (userAction) {
        window.clearTimeout(resumeTimer);
        stopAuto();
        resumeTimer = window.setTimeout(startAuto, 5200);
      }
    }

    function stopAuto() {
      if (timer) window.clearInterval(timer);
      timer = 0;
    }

    function startAuto() {
      if (reduceMotion || slides.length < 2 || timer) return;
      timer = window.setInterval(() => setActive(active + 1), 5200);
    }

    prev.addEventListener('click', () => setActive(active - 1, true));
    next.addEventListener('click', () => setActive(active + 1, true));
    dots.addEventListener('click', (event) => {
      const dot = event.target.closest('.proof-dot');
      if (!dot) return;
      setActive(Number(dot.dataset.slideTo), true);
    });
    viewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActive(active - 1, true);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActive(active + 1, true);
      }
    });
    viewport.addEventListener('pointerdown', (event) => {
      touchStartX = event.clientX;
      stopAuto();
    }, { passive: true });
    viewport.addEventListener('pointerup', (event) => {
      if (touchStartX === null) return;
      const delta = event.clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(delta) > 42) setActive(active + (delta < 0 ? 1 : -1), true);
      else startAuto();
    }, { passive: true });
    viewport.addEventListener('pointercancel', () => {
      touchStartX = null;
      startAuto();
    }, { passive: true });
    gallery.addEventListener('mouseenter', stopAuto);
    gallery.addEventListener('mouseleave', startAuto);
    gallery.addEventListener('focusin', stopAuto);
    gallery.addEventListener('focusout', startAuto);

    setActive(0);
    startAuto();
  });

  const tiltSelector = [
    '.project-showcase',
    '.proof-shot',
    '.route-card',
    '.service-lane',
    '.sc',
    '.proof-link',
    '.clink',
    '.wc',
    '.mstat',
    '.side-project-card'
  ].join(',');
  const popSelector = ['.bp', '.bs', '.ld', '.ls', '.ctab', '.ctao', '.nc', '.mob-cta', '.proof-nav', '.proof-dot'].join(',');
  const glowSelector = [tiltSelector, popSelector, '.stk', '.tp', '.stp', '.service-pills span'].join(',');

  function addFxLayer(el) {
    if (el.dataset.fxReady === 'true') return;
    el.classList.add('fx-target');
    const glow = document.createElement('span');
    const sweep = document.createElement('span');
    glow.className = 'fx-glow';
    sweep.className = 'fx-sweep';
    glow.setAttribute('aria-hidden', 'true');
    sweep.setAttribute('aria-hidden', 'true');
    el.append(glow, sweep);
    el.dataset.fxReady = 'true';
  }

  document.querySelectorAll(glowSelector).forEach((el) => {
    addFxLayer(el);
    if (el.matches(tiltSelector)) el.classList.add('fx-tilt');
    if (el.matches('.proof-shot') && !el.classList.contains('proof-slide')) el.classList.add('rv');
    if (el.matches(popSelector)) el.classList.add('fx-pop');
  });

  function updatePointerVars(el, event) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const px = Math.min(Math.max((x / rect.width) * 100, 0), 100);
    const py = Math.min(Math.max((y / rect.height) * 100, 0), 100);
    el.style.setProperty('--mx', `${px}%`);
    el.style.setProperty('--my', `${py}%`);

    if (reduceMotion || !finePointer) return;

    if (el.classList.contains('fx-tilt')) {
      const tiltY = ((px - 50) / 50) * 3.8;
      const tiltX = -((py - 50) / 50) * 3.2;
      el.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
    }

    if (el.classList.contains('fx-pop')) {
      const magX = ((px - 50) / 50) * 4;
      const magY = ((py - 50) / 50) * 3;
      el.style.setProperty('--mag-x', `${magX.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${magY.toFixed(2)}px`);
    }
  }

  function resetPointerVars(el) {
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  }

  document.querySelectorAll('.fx-target').forEach((el) => {
    el.addEventListener('pointermove', (event) => updatePointerVars(el, event), { passive: true });
    el.addEventListener('pointerleave', () => resetPointerVars(el), { passive: true });
    el.addEventListener('pointerdown', (event) => {
      el.classList.add('is-pressing');
      window.setTimeout(() => el.classList.remove('is-pressing'), 180);
      if (reduceMotion) return;

      const rect = el.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'motion-ripple';
      ripple.style.setProperty('--rx', `${event.clientX - rect.left}px`);
      ripple.style.setProperty('--ry', `${event.clientY - rect.top}px`);
      ripple.setAttribute('aria-hidden', 'true');
      el.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 760);
    }, { passive: true });
  });
})();

// ── MOBILE NAV ──
const ham = document.getElementById('navHam');
const mob = document.getElementById('mobMenu');
ham.addEventListener('click',()=>{
  ham.classList.toggle('open');
  mob.classList.toggle('open');
});
function closeMob(){ham.classList.remove('open');mob.classList.remove('open');}

// ── SCROLL REVEALS ──
function stagger(selectors){
  selectors.forEach(sel=>{
    document.querySelectorAll(sel).forEach((el,i)=>{el.style.transitionDelay=(i*80)+'ms';});
  });
}
stagger(['.sc','.wc','.pst','.clink','.journey-item','.pc-small','.proof-gallery','.project-showcase','.route-card','.service-lane','.proof-link','.mstat']);
const obs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vis');obs.unobserve(e.target);}});
},{threshold:.1});
document.querySelectorAll('.rv,.rvs').forEach(el=>obs.observe(el));

// ── COUNTER ANIMATION ──
function countUp(el){
  const target=parseInt(el.dataset.count),suffix=el.dataset.suffix||'',dur=1400,t0=performance.now();
  function tick(now){
    const p=Math.min((now-t0)/dur,1),ease=1-Math.pow(1-p,3);
    el.textContent=Math.round(ease*target)+suffix;
    if(p<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const cobs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){countUp(e.target);cobs.unobserve(e.target);}});
},{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>cobs.observe(el));

// ── ANIMATED MOCK DATA ──
const amts = document.querySelectorAll('.mam');
const prices=['4,500 Ks','3,200 Ks','2,800 Ks','1,500 Ks','5,000 Ks','2,200 Ks','3,800 Ks','1,000 Ks'];
let tick=0;
setInterval(()=>{
  tick++;
  amts.forEach((el,i)=>{
    if(tick%(3+i)===0){
      el.style.opacity='0';el.style.transform='translateY(-5px)';
      setTimeout(()=>{
        el.textContent=prices[Math.floor(Math.random()*prices.length)];
        el.style.transition='opacity .3s, transform .3s';
        el.style.opacity='1';el.style.transform='translateY(0)';
      },220);
    }
  });
  if(tick%7===0){
    const mc1=document.getElementById('mc1');
    if(mc1){
      mc1.style.transition='color .2s';mc1.style.color='#FCD34D';
      mc1.textContent=138+Math.floor(Math.random()*12);
      setTimeout(()=>mc1.style.color='var(--amber)',400);
    }
  }
},1800);

// ── NAV ACTIVE LINK ──
const sections=document.querySelectorAll('section[id]');
const navAs=document.querySelectorAll('.nav-links a');
const nobs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      navAs.forEach(a=>{
        const active=a.getAttribute('href')==='#'+e.target.id;
        a.style.color=active?'var(--text)':'';
      });
    }
  });
},{threshold:.5});
sections.forEach(s=>nobs.observe(s));


// -- multi-page active navigation --
(() => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a,.mob-menu a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('http')) return;
    if (href === page || (page === '' && href === 'index.html')) link.classList.add('active');
  });
})();

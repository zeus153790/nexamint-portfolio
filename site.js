(function(){
  const doc=document.documentElement;
  const body=document.body;
  const reduceQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduce=reduceQuery.matches;
  doc.classList.add("js");
  if(reduce) doc.classList.add("reduced-motion");

  const toggle=document.querySelector("[data-menu-toggle]");
  const menu=document.querySelector("[data-mobile-menu]");
  const current=location.pathname.split("/").pop()||"index.html";
  const activePage=current.startsWith("project-")?"work.html":current;
  document.querySelectorAll(".nav-links a,.mobile-menu a").forEach(link=>{
    if(link.getAttribute("href")===activePage) link.classList.add("is-active");
  });

  if(toggle&&menu){
    toggle.addEventListener("click",()=>{
      const open=body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded",String(open));
    });
    menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
      body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded","false");
    }));
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&body.classList.contains("menu-open")){
        body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded","false");
      }
    });
  }

  document.querySelectorAll(".hero-title,.page-hero h1.reveal,.case-hero h1.reveal").forEach(item=>{
    if(!item.dataset.reveal) item.dataset.reveal="clip";
  });
  document.querySelectorAll(".hero-media,.project-feature,.bento-card").forEach(item=>{
    if(!item.dataset.reveal) item.dataset.reveal="scale";
    item.dataset.tilt="";
  });
  document.querySelectorAll(".case-panel").forEach(item=>{
    if(item.querySelector("img")){
      if(!item.dataset.reveal) item.dataset.reveal="scale";
      item.dataset.tilt="";
    }
  });
  document.querySelectorAll(".proof-row,.project-showcase,.product-bento,.cards,.value-grid,.process-grid,.faq-grid,.contact-layout,.case-body,.brand-panel,.tags,.project-actions").forEach(group=>{
    group.dataset.staggerGroup="";
  });

  const revealItems=Array.from(document.querySelectorAll(".reveal"));
  const sections=new Map();
  revealItems.forEach(item=>{
    const parent=item.closest("section, main")||body;
    if(!sections.has(parent)) sections.set(parent,0);
    const index=sections.get(parent);
    sections.set(parent,index+1);
    item.style.setProperty("--reveal-delay",`${Math.min(index*72,360)}ms`);
  });
  document.querySelectorAll("[data-stagger-group]").forEach(group=>{
    Array.from(group.children).forEach((child,index)=>{
      if(child.classList.contains("reveal")) child.style.setProperty("--reveal-delay",`${Math.min(index*90,360)}ms`);
    });
  });

  if(reduce){
    revealItems.forEach(item=>item.classList.add("is-visible"));
    return;
  }

  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.16,rootMargin:"0px 0px -8% 0px"});
    revealItems.forEach(item=>observer.observe(item));
  }else{
    revealItems.forEach(item=>item.classList.add("is-visible"));
  }

  const tiltQuery=window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
  if(tiltQuery.matches){
    document.querySelectorAll("[data-tilt]").forEach(item=>{
      item.addEventListener("mousemove",event=>{
        const rect=item.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5;
        const y=(event.clientY-rect.top)/rect.height-.5;
        item.style.setProperty("--tilt-x",`${(-y*5).toFixed(2)}deg`);
        item.style.setProperty("--tilt-y",`${(x*7).toFixed(2)}deg`);
        item.style.setProperty("--tilt-lift","-4px");
      });
      item.addEventListener("mouseleave",()=>{
        item.style.setProperty("--tilt-x","0deg");
        item.style.setProperty("--tilt-y","0deg");
        item.style.setProperty("--tilt-lift","0px");
      });
    });
  }

  const canvas=document.getElementById("ambientCanvas");
  if(!canvas) return;
  const ctx=canvas.getContext("2d");
  const particles=[];
  let width=0,height=0,dpr=1,raf=0;

  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    width=window.innerWidth;
    height=window.innerHeight;
    canvas.width=Math.floor(width*dpr);
    canvas.height=Math.floor(height*dpr);
    canvas.style.width=`${width}px`;
    canvas.style.height=`${height}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    particles.length=0;
    const count=Math.min(64,Math.max(28,Math.floor(width/30)));
    for(let i=0;i<count;i++){
      const cyan=Math.random()>.62;
      particles.push({
        x:Math.random()*width,
        y:Math.random()*height,
        vx:(Math.random()-.5)*.16,
        vy:(Math.random()-.5)*.16,
        r:Math.random()*1.8+.7,
        glow:Math.random()*20+16,
        color:cyan?"77,159,189":"184,114,25",
        alpha:cyan ? .34 : .3
      });
    }
  }

  function draw(){
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation="lighter";
    for(let i=0;i<particles.length;i++){
      const p=particles[i];
      p.x+=p.vx;
      p.y+=p.vy;
      if(p.x<-30) p.x=width+30;
      if(p.x>width+30) p.x=-30;
      if(p.y<-30) p.y=height+30;
      if(p.y>height+30) p.y=-30;

      const gradient=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.glow);
      gradient.addColorStop(0,`rgba(${p.color},${p.alpha})`);
      gradient.addColorStop(1,`rgba(${p.color},0)`);
      ctx.fillStyle=gradient;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.glow,0,Math.PI*2);
      ctx.fill();

      ctx.fillStyle=`rgba(${p.color},.52)`;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();

      for(let j=i+1;j<particles.length;j++){
        const other=particles[j];
        const dx=p.x-other.x;
        const dy=p.y-other.y;
        const dist=Math.hypot(dx,dy);
        if(dist<150){
          ctx.beginPath();
          ctx.moveTo(p.x,p.y);
          ctx.lineTo(other.x,other.y);
          ctx.strokeStyle=`rgba(${p.color},${(1-dist/150)*.105})`;
          ctx.lineWidth=.7;
          ctx.stroke();
        }
      }
    }
    ctx.globalCompositeOperation="source-over";
    raf=requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden) cancelAnimationFrame(raf);
    else draw();
  });
})();

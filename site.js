(function(){
  const body=document.body;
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
  }
  const reveal=document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.14});
    reveal.forEach((item,index)=>{
      item.style.transitionDelay=`${Math.min(index*35,260)}ms`;
      observer.observe(item);
    });
  }else reveal.forEach(item=>item.classList.add("is-visible"));
  const canvas=document.getElementById("ambientCanvas");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!canvas||reduce) return;
  const ctx=canvas.getContext("2d");
  const dots=[];
  let width=0,height=0,dpr=1;
  function resize(){
    dpr=window.devicePixelRatio||1;width=innerWidth;height=innerHeight;
    canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);
    canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);dots.length=0;
    const count=Math.min(72,Math.floor(width/18));
    for(let i=0;i<count;i++) dots.push({x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,color:Math.random()>.72?"34,211,238":"245,158,11"});
  }
  function frame(){
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<dots.length;i++){
      const dot=dots[i];dot.x+=dot.vx;dot.y+=dot.vy;
      if(dot.x<-20)dot.x=width+20;if(dot.x>width+20)dot.x=-20;if(dot.y<-20)dot.y=height+20;if(dot.y>height+20)dot.y=-20;
      ctx.beginPath();ctx.arc(dot.x,dot.y,1.1,0,Math.PI*2);ctx.fillStyle=`rgba(${dot.color},.52)`;ctx.fill();
      for(let j=i+1;j<dots.length;j++){
        const other=dots[j],dx=dot.x-other.x,dy=dot.y-other.y,dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<115){ctx.beginPath();ctx.moveTo(dot.x,dot.y);ctx.lineTo(other.x,other.y);ctx.strokeStyle=`rgba(${dot.color},${(1-dist/115)*.12})`;ctx.lineWidth=.7;ctx.stroke();}
      }
    }
    requestAnimationFrame(frame);
  }
  resize();frame();addEventListener("resize",resize,{passive:true});
})();

/* Portfolio extras: donut slices pop out on hover, and the gallery strip scrolls by itself. */
(function(){
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;

  const svg=document.getElementById("donut"), legend=document.getElementById("legend");
  if(svg&&legend){
    svg.style.overflow="visible"; svg.style.cursor="pointer";
    let start=0;
    const slices=[...svg.querySelectorAll("circle")].map(c=>{
      const len=parseFloat(c.dataset.d)/(2*Math.PI*70), mid=(start+len/2-.25)*2*Math.PI;
      const g=document.createElementNS("http://www.w3.org/2000/svg","g");
      svg.appendChild(g); g.appendChild(c);
      g.style.transformOrigin="100px 100px"; g.style.transition="transform .25s cubic-bezier(.2,.7,.2,1)";
      const s={g,from:start,to:start+len,x:Math.cos(mid)*8,y:Math.sin(mid)*8}; start+=len; return s;
    });
    const items=[...legend.children];
    const show=n=>{
      slices.forEach((s,i)=>s.g.style.transform=i===n?`translate(${s.x}px,${s.y}px) scale(1.08)`:"");
      items.forEach((li,i)=>{li.style.fontWeight=i===n?"700":""; li.style.opacity=n<0||i===n?"":".55";});
    };
    const at=e=>{
      const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*200-100, y=(e.clientY-r.top)/r.height*200-100, d=Math.hypot(x,y);
      if(d<50||d>100) return -1;
      const a=(Math.atan2(y,x)/(2*Math.PI)+1.25)%1;
      return slices.findIndex(s=>a>=s.from&&a<s.to);
    };
    svg.addEventListener("pointermove",e=>show(at(e)));
    svg.addEventListener("pointerdown",e=>show(at(e)));
    svg.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")show(-1)});
    items.forEach((li,i)=>{li.addEventListener("pointerenter",()=>show(i)); li.addEventListener("pointerleave",()=>show(-1));});
  }

  const reel=document.querySelector(".reel");
  if(!reel||!reel.children.length) return;
  const figs=[...reel.children], track=document.createElement("div");
  track.style.cssText="display:flex;gap:18px;width:max-content;will-change:transform";
  figs.forEach(f=>track.appendChild(f));
  figs.forEach(f=>{const c=f.cloneNode(true); c.setAttribute("aria-hidden","true"); c.querySelector("a").tabIndex=-1; track.appendChild(c);});
  reel.appendChild(track);
  reel.style.cssText="overflow:hidden;scroll-snap-type:none;touch-action:pan-y";
  track.querySelectorAll("img").forEach(i=>i.loading="eager");
  if(!still&&matchMedia("(hover:hover)").matches) track.querySelectorAll("[aria-hidden] .tilt").forEach(el=>{
    el.onpointermove=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.classList.add("on"); el.style.transform=`rotateY(${x*12}deg) rotateX(${-y*12}deg) translateZ(14px)`;};
    el.onpointerleave=()=>{el.classList.remove("on"); el.style.transform="";};
  });

  let pos=0, push=0, hover=false, focus=false, drag=null, moved=0, last=0;
  function frame(t){
    const dt=last?Math.min(50,t-last)/1000:0; last=t;
    if(!hover&&!focus&&drag===null&&!still) pos+=45*dt;
    const step=push*Math.min(1,dt*10); push-=step; pos+=step;
    const period=track.children[figs.length].offsetLeft-track.children[0].offsetLeft;
    if(period>0) pos=((pos%period)+period)%period;
    track.style.transform=`translate3d(${-pos}px,0,0)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  reel.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true});
  reel.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){hover=false; push=0;}});
  reel.addEventListener("wheel",e=>{
    if(e.ctrlKey) return;
    e.preventDefault();
    const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    push=Math.max(-2500,Math.min(2500,push+d*(e.deltaMode===1?40:1)*2.5));
  },{passive:false});
  reel.addEventListener("pointerdown",e=>{moved=0; if(e.pointerType!=="mouse")drag=e.clientX;});
  reel.addEventListener("pointermove",e=>{if(drag===null)return; const dx=drag-e.clientX; drag=e.clientX; pos+=dx; moved+=Math.abs(dx);});
  ["pointerup","pointercancel"].forEach(n=>reel.addEventListener(n,()=>drag=null));
  reel.addEventListener("click",e=>{if(moved>8)e.preventDefault(); moved=0;},true);
  reel.addEventListener("focusin",e=>{
    const f=e.target.closest("figure");
    if(f&&e.target.matches(":focus-visible")){focus=true; push=0; reel.scrollLeft=0; pos=f.offsetLeft-track.children[0].offsetLeft;}
  });
  reel.addEventListener("focusout",()=>focus=false);
})();

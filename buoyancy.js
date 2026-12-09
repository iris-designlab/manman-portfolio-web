/* One open, continuous curve, running from the opening to the final page. */
(()=>{
 const canvas=document.getElementById('buoyancy-thread'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),intro=document.getElementById('home');
 const lights=[...document.querySelectorAll('.air-light')];
 const chapterNames=['Life, unfolding.','A little joy.','A sense of place.','Walk in the light.','Small life. Big world.'];
 document.querySelectorAll('.chapter-stage').forEach((stage,i)=>{const text=document.createElement('div');text.className='chapter-depth';text.setAttribute('aria-hidden','true');text.textContent=chapterNames[i];stage.prepend(text)});
 let w=innerWidth,h=innerHeight,dpr=1,nodes=[],last=0,tick=0,mouse={x:0,y:0},ease={x:0,y:0};
 function setup(){
  cancelAnimationFrame(tick);
  w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const ih=intro.offsetHeight;
  // The opening is a loose loop; succeeding bends carry the same line past every work.
  nodes=[[-.12,-.22],[.37,-.09],[.77,.23],[.80,.58],[.53,.78],[.20,.62],[.18,.34],[.44,.20],[.70,.40],[.60,.93]].map(([x,y])=>({x:x*w,y:y*h}));
  nodes.push({x:.32*w,y:ih-h*.12});
  document.querySelectorAll('.chapter').forEach((section,i)=>{const top=section.offsetTop,height=section.offsetHeight,flip=i%2;nodes.push({x:(flip?.9:.08)*w,y:top+h*.26},{x:(flip?.15:.84)*w,y:top+h*.89},{x:(flip?.65:.30)*w,y:top+height-h*.25});});
  for(const id of ['projects','about','contact']){const e=document.getElementById(id);nodes.push({x:.92*w,y:e.offsetTop+h*.25},{x:.08*w,y:e.offsetTop+e.offsetHeight*.73})}
  nodes.push({x:.7*w,y:document.documentElement.scrollHeight+100});
  draw(performance.now(),true);
 }
 function draw(now,force=false){
  if(document.hidden)return;
  if(!force&&now-last<32){tick=requestAnimationFrame(draw);return}last=now;
  const y=scrollY,t=motion.matches?0:now/1000,p=Math.max(0,Math.min(1,y/Math.max(1,intro.offsetHeight-h))),inIntro=y<intro.offsetHeight-h;
  ease.x+=(mouse.x-ease.x)*.055;ease.y+=(mouse.y-ease.y)*.055;
  ctx.clearRect(0,0,w,h);
  const shift=inIntro?p*h*.55:y;
  const points=nodes.map((n,i)=>({x:n.x+(motion.matches?0:Math.sin(t*.24+i*.9)*w*.007+ease.x*10),y:n.y-shift+(motion.matches?0:Math.cos(t*.2+i)*h*.008)}));
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
  // Catmull–Rom to Bézier: each bend belongs to one uninterrupted path.
  for(let i=0;i<points.length-1;i++){
   const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
   ctx.bezierCurveTo(b.x+(c.x-a.x)/6,b.y+(c.y-a.y)/6,c.x-(d.x-b.x)/6,c.y-(d.y-b.y)/6,c.x,c.y);
  }
  const light=ctx.createLinearGradient(w*.1,h*.08,w*.85,h*.95);light.addColorStop(0,'rgba(156,193,210,.15)');light.addColorStop(.28,'rgba(220,234,241,.8)');light.addColorStop(.58,'rgba(178,206,215,.29)');light.addColorStop(.82,'rgba(230,230,206,.6)');light.addColorStop(1,'rgba(131,164,181,.15)');
  ctx.strokeStyle=light;ctx.lineCap='round';ctx.lineWidth=1.1;ctx.shadowBlur=8;ctx.shadowColor='#bedbe150';ctx.globalAlpha=inIntro?.9:.38;ctx.stroke();
  ctx.lineWidth=3.8;ctx.globalAlpha=inIntro?.08:.035;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;
  if(!motion.matches){lights.forEach((el,i)=>{el.style.transform=`translate(${Math.sin(t*.09+i*2)*w*.035-ease.x*14}px,${Math.cos(t*.13+i)*h*.045-p*h*.04}px) rotate(${Math.sin(t*.07+i)*12}deg) scale(${1+Math.sin(t*.1+i)*.07})`});}
  if(!motion.matches&&!document.getElementById('project-dialog').open)tick=requestAnimationFrame(draw);
 }
 window.addEventListener('resize',setup,{passive:true});window.addEventListener('load',setup);
 window.addEventListener('scroll',()=>{if(motion.matches)draw(performance.now(),true)},{passive:true});
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=(e.clientX/w-.5)*2;mouse.y=(e.clientY/h-.5)*2}},{passive:true});
 function resume(){cancelAnimationFrame(tick);draw(performance.now(),true)}
 motion.addEventListener('change',resume);document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});document.getElementById('project-dialog').addEventListener('close',resume);
 setup();
})();

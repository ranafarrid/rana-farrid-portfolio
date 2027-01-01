const canvas=document.querySelector('#networkCanvas'),hero=canvas?.closest('.hero');
if(canvas&&hero){
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,points=[],pointer=null,frame=0,visible=true;
 const rand=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
 function resize(){
  const r=hero.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;
  canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);
  points=Array.from({length:Math.min(70,Math.max(24,Math.round(width/18)))},(_,i)=>({x:rand(i+1)*width,y:rand(i+91)*height,phase:rand(i+173)*6.28}));
  draw(0);
 }
 function draw(t){
  ctx.clearRect(0,0,width,height);
  const p=points.map(n=>({x:n.x+Math.sin(t*.00022+n.phase)*12,y:n.y+Math.cos(t*.00018+n.phase)*10}));
  const reach=Math.min(155,Math.max(90,width*.15));
  for(let i=0;i<p.length;i++){
   for(let j=i+1;j<p.length;j++){let dx=p[i].x-p[j].x,dy=p[i].y-p[j].y,dist=Math.hypot(dx,dy);if(dist<reach){ctx.strokeStyle='rgba(216,157,100,'+(.19*(1-dist/reach))+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p[i].x,p[i].y);ctx.lineTo(p[j].x,p[j].y);ctx.stroke();}}
   let hot=pointer?Math.max(0,1-Math.hypot(p[i].x-pointer.x,p[i].y-pointer.y)/110):0;
   ctx.fillStyle='rgba(232,177,112,'+(.25+hot*.6)+')';ctx.beginPath();ctx.arc(p[i].x,p[i].y,1.2+hot*2.2,0,Math.PI*2);ctx.fill();
  }
 }
 function loop(t){frame=0;if(!visible||document.hidden||motion.matches)return;draw(t);frame=requestAnimationFrame(loop);}
 function start(){if(!frame&&visible&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(loop);else if(motion.matches)draw(0);}
 hero.addEventListener('pointermove',e=>{let r=hero.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};if(motion.matches)draw(0);});
 hero.addEventListener('pointerleave',()=>{pointer=null;});
 new ResizeObserver(resize).observe(hero);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(!visible&&frame){cancelAnimationFrame(frame);frame=0;}else start();}).observe(hero);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else start();});
 motion.addEventListener('change',()=>{if(frame){cancelAnimationFrame(frame);frame=0;}start();});resize();start();
 const focus=document.querySelector('#focusText'),topics=['Intelligent systems','Robotics & control','Software engineering','Systems troubleshooting'];let i=0;
 if(focus&&!motion.matches)setInterval(()=>{if(document.hidden||!visible)return;i=(i+1)%topics.length;focus.textContent=topics[i];},3200);
}

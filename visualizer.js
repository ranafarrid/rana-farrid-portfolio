const canvas=document.querySelector('#vizCanvas');
if(canvas){
 const ctx=canvas.getContext('2d'),zoom=document.querySelector('#vizZoom'),pause=document.querySelector('#vizPause'),reset=document.querySelector('#vizReset'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const captions={arm:'Articulated arm · joint motion and rigid links',neural:'Neural network · connected nodes and signal propagation',path:'Path planning · obstacle grid and route traversal'};
 let mode='arm',yaw=.55,pitch=.32,scale=1,paused=motion.matches,visible=true,drag=null,frame=0,time=0,last=0,w=0,h=0,lines=[];
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function project(p){
  let [x,y,z]=p,xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw),yy=y*Math.cos(pitch)-zz*Math.sin(pitch);
  zz=y*Math.sin(pitch)+zz*Math.cos(pitch);let f=7/(7-zz),s=Math.min(w*.19,h*.32)*scale;
  return [w/2+xx*s*f,h*.53-yy*s*f,zz];
 }
 function line(a,b,color='rgba(224,171,108,.65)',width=1){let p=project(a),q=project(b);lines.push({p,q,color,width,z:(p[2]+q[2])/2});}
 function dot(a,color='#efb674',r=3){let p=project(a);lines.push({p,color,r,z:p[2]+.01});}
 function ring(center,u,v,r,color,width=1){let prev;for(let i=0;i<=28;i++){let a=i*Math.PI*2/28,p=add(center,add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)));if(prev)line(prev,p,color,width);prev=p;}}
 function tube(a,b,r,color){
  let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0])),v=norm(cross(axis,u));
  ring(a,u,v,r,color,1.6);ring(b,u,v,r,color,1.6);
  for(let i=0;i<8;i++){let t=i*Math.PI/4,d=add(mul(u,r*Math.cos(t)),mul(v,r*Math.sin(t)));line(add(a,d),add(b,d),color,1.15);}
 }
 function joint(c,r){
  for(const [u,v] of [[[1,0,0],[0,1,0]],[[1,0,0],[0,0,1]],[[0,1,0],[0,0,1]]])ring(c,u,v,r,'rgba(250,190,117,.9)',1.5);
  dot(c,'#ffd69b',3.5);
 }
 function floor(){
  for(let i=-5;i<=5;i++){let n=i*.4;line([n,-1.27,-2],[n,-1.27,2],'rgba(163,109,76,.23)');line([-2,-1.27,n],[2,-1.27,n],'rgba(163,109,76,.23)');}
 }
 function arm(t){
  let base=[0,-1.24,0],shoulder=[0,-.65,0],a=.55*Math.sin(t*.65),b=.8*Math.sin(t*.49+.8);
  let elbow=add(shoulder,[Math.sin(a)*1.02,Math.cos(a)*1.02,0]),wrist=add(elbow,[Math.sin(a+b)*.86,Math.cos(a+b)*.86,0]);
  tube(base,[-0,-.99,0],.38,'rgba(209,125,77,.85)');tube([0,-.99,0],shoulder,.19,'rgba(224,159,91,.9)');
  tube(shoulder,elbow,.13,'rgba(230,166,98,.9)');tube(elbow,wrist,.105,'rgba(230,166,98,.9)');
  [shoulder,elbow,wrist].forEach(c=>joint(c,.17));
  let tip=add(wrist,[Math.sin(a+b)*.23,Math.cos(a+b)*.23,0]);tube(wrist,tip,.075,'rgba(243,182,112,.9)');
  for(let side of [-1,1]){let p=add(tip,[side*.18,.08,0]),q=add(p,[0,.22,0]);line(tip,p,'#eab16b',2);line(p,q,'#eab16b',2);}
 }
 const nodes=Array.from({length:76},(_,i)=>{let y=1-2*(i+.5)/76,r=Math.sqrt(1-y*y),a=i*2.399963;return [1.16*r*Math.cos(a),1.16*y,1.16*r*Math.sin(a)];});
 function neural(t){
  for(let i=0;i<nodes.length;i++){
   for(let j=i+1;j<nodes.length;j++){if(Math.hypot(...sub(nodes[i],nodes[j]))<.55){let pulse=(Math.sin(t*1.8+i*.7+j*.2)+1)/2;line(nodes[i],nodes[j],'rgba(224,159,93,'+(.23+pulse*.5)+')',1);}}
   let glow=(Math.sin(t*2+i*.9)+1)/2;dot(nodes[i],glow>.8?'#ffe0a1':'#c88e59',1.6+glow*1.5);
  }
 }
 const route=[[0,0],[1,0],[2,0],[2,1],[2,2],[3,2],[4,2],[4,3],[4,4]];
 const walls=[[1,1],[1,2],[1,3],[3,0],[3,1],[3,3],[3,4]];
 function path(){
  const pos=(x,z,y=-1.13)=>[(x-2)*.56,y,(z-2)*.56];
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){let c=pos(i,j),r=.25;
   let corners=[[-r,0,-r],[r,0,-r],[r,0,r],[-r,0,r]].map(v=>add(c,v));for(let k=0;k<4;k++)line(corners[k],corners[(k+1)%4],'rgba(190,132,81,.56)');
  }
  walls.forEach(([x,z])=>{let c=pos(x,z),top=add(c,[0,.23,0]);tube(c,top,.15,'rgba(183,86,60,.85)');});
  for(let i=1;i<route.length;i++)line(pos(...route[i-1]),pos(...route[i]),'#e7a96b',2.6);
  let k=(time*.55)%route.length,idx=Math.floor(k),next=(idx+1)%route.length,alpha=k-idx;
  dot(add(mul(pos(...route[idx]),1-alpha),mul(pos(...route[next]),alpha)),'#ffe4ae',5);
  dot(pos(...route[0]),'#82c7a4',4);dot(pos(...route[route.length-1]),'#ef7657',4);
 }
 function draw(){
  if(!w||!h)return;ctx.clearRect(0,0,w,h);lines=[];floor();
  if(mode==='arm')arm(time);else if(mode==='neural')neural(time);else path();
  lines.sort((a,b)=>a.z-b.z);
  for(const l of lines){if(l.q){ctx.strokeStyle=l.color;ctx.lineWidth=l.width;ctx.beginPath();ctx.moveTo(l.p[0],l.p[1]);ctx.lineTo(l.q[0],l.q[1]);ctx.stroke();}
   else{ctx.fillStyle=l.color;ctx.beginPath();ctx.arc(l.p[0],l.p[1],l.r,0,Math.PI*2);ctx.fill();}}
 }
 function resize(){let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw();}
 function loop(ts){frame=0;if(!visible||document.hidden)return;if(!paused){if(last)time+=Math.min(.05,(ts-last)/1000);last=ts;draw();frame=requestAnimationFrame(loop);}else last=0;}
 function start(){if(!frame&&!paused&&visible&&!document.hidden)frame=requestAnimationFrame(loop);else draw();}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function updatePause(){pause.textContent=paused?'Resume motion':'Pause motion';pause.setAttribute('aria-pressed',String(paused));}
 pause.onclick=()=>{paused=!paused;stop();updatePause();start();};
 reset.onclick=()=>{yaw=.55;pitch=.32;scale=1;zoom.value='100';time=0;draw();};
 zoom.oninput=()=>{scale=Number(zoom.value)/100;draw();};
 document.querySelectorAll('[data-viz]').forEach(b=>b.onclick=()=>{mode=b.dataset.viz;time=0;document.querySelectorAll('[data-viz]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('#vizCaption').textContent=captions[mode];document.querySelector('#vizReadout').textContent=mode.toUpperCase()+' · 3D';draw();});
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-1.15,Math.min(1.15,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];draw();};
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
 canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();yaw+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);pitch=Math.max(-1.15,Math.min(1.15,pitch+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0)));draw();};
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;stop();if(visible)start();}).observe(canvas);
 document.addEventListener('visibilitychange',()=>{stop();start();});
 motion.addEventListener('change',()=>{paused=motion.matches;stop();updatePause();start();});
 updatePause();resize();start();
}

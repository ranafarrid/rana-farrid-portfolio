import {metrics,chart,download} from './lab-utils.js';
export function mount(root){
 root.innerHTML='<div class="panel"><p>Simulate a damped mechanical axis with a discrete PID controller and bounded actuator output.</p><div class="controls"><label>Kp<input class="kp" type="number" min="0" max="100" step="0.5" value="12"></label><label>Ki<input class="ki" type="number" min="0" max="50" step="0.1" value="2"></label><label>Kd<input class="kd" type="number" min="0" max="50" step="0.1" value="4"></label><button class="run">Run simulation</button><button class="secondary export">Export CSV</button></div><canvas width="760" height="300"></canvas><div class="metrics"></div><p class="note">Gold: position. Red: target (1 m). Model: unit mass, damping 1.2, force limited to ±15 N, time step 0.02 s. Simulation only.</p></div>';
 let values=[];const canvas=root.querySelector('canvas');
 function run(){
  const read=(k,max)=>Math.max(0,Math.min(max,Number(root.querySelector('.'+k).value)||0));
  const kp=read('kp',100),ki=read('ki',50),kd=read('kd',50),dt=.02;let x=0,v=0,integral=0,prev=1;values=[0];
  for(let i=0;i<600;i++){let e=1-x,der=(e-prev)/dt,candidate=integral+e*dt,raw=kp*e+ki*candidate+kd*der,u=Math.max(-15,Math.min(15,raw));
   if(raw===u||Math.sign(e)!==Math.sign(raw))integral=candidate;
   v+=(u-1.2*v)*dt;x+=v*dt;prev=e;values.push(x);}
  chart(canvas,[{values,color:'#e5ad72'},{values:values.map(()=>1),color:'#ff715b'}]);
  let lastOutside=values.findLastIndex(v=>Math.abs(v-1)>.02),settle=lastOutside>=values.length-2?'Not reached':((lastOutside+1)*dt).toFixed(2)+' s';
  metrics(root.querySelector('.metrics'),[['Peak overshoot',Math.max(0,(Math.max(...values)-1)*100).toFixed(1)+'%'],['Settling time',settle],['Final error',Math.abs(1-x).toFixed(3)+' m']]);
 }
 root.querySelector('.run').onclick=run;root.querySelector('.export').onclick=()=>download('pid-response.csv','time_s,position_m\n'+values.map((v,i)=>(i*.02).toFixed(2)+','+v.toFixed(6)).join('\n'));run();
}

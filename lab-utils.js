export function metrics(el,items){el.replaceChildren(...items.map(([label,value])=>{let d=document.createElement('div');d.className='metric';let s=document.createElement('strong');s.textContent=value;let t=document.createElement('small');t.textContent=label;d.append(s,t);return d;}));}
export function download(name,content,type='text/csv'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function chart(canvas,series,{min,max,markers=[]}={}){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,p=45;
  const vals=series.flatMap(s=>s.values).filter(Number.isFinite);
  if(!vals.length)return;
  let lo=min??Math.min(...vals),hi=max??Math.max(...vals);if(hi===lo){lo-=1;hi+=1;}
  const n=Math.max(...series.map(s=>s.values.length),2);
  const X=i=>p+i/(n-1)*(w-p-15),Y=v=>h-28-(v-lo)/(hi-lo)*(h-45);
  c.clearRect(0,0,w,h);c.font='12px system-ui';c.lineWidth=1;
  for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4,y=Y(v);c.strokeStyle='#44312b';c.beginPath();c.moveTo(p,y);c.lineTo(w-15,y);c.stroke();c.fillStyle='#bba792';c.fillText(v.toFixed(1),3,y+4);}
  for(const s of series){c.strokeStyle=s.color||'#e5ad72';c.lineWidth=2;c.beginPath();s.values.forEach((v,i)=>{if(!Number.isFinite(v))return;i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v));});c.stroke();}
  c.fillStyle='#ff715b';for(const i of markers){let v=series[0].values[i];if(Number.isFinite(v)){c.beginPath();c.arc(X(i),Y(v),4,0,Math.PI*2);c.fill();}}
}
export function error(el,msg){el.textContent=msg;el.classList.add('error');}

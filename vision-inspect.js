import {metrics,download} from './lab-utils.js';
export function mount(root){
 root.innerHTML='<div class="panel"><p>Inspect bright regions in a local image using thresholding and connected components. Images stay on your device.</p><div class="controls"><label>Image file<input type="file" accept="image/*"></label><label>Brightness threshold <input class="threshold" type="range" min="30" max="245" value="150"></label><button class="demo secondary">Load sample</button><button class="export">Export regions</button></div><canvas width="640" height="400"></canvas><div class="metrics"></div><p class="note status"></p></div>';
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),threshold=root.querySelector('.threshold'),status=root.querySelector('.status');
 const source=document.createElement('canvas'),s=source.getContext('2d',{willReadFrequently:true});let regions=[];
 function sample(){source.width=640;source.height=400;s.fillStyle='#17202a';s.fillRect(0,0,640,400);s.fillStyle='#e5d7ae';s.fillRect(70,75,115,90);s.beginPath();s.arc(350,120,52,0,Math.PI*2);s.fill();s.fillRect(420,240,135,85);inspect();}
 function inspect(){
  const w=source.width,h=source.height,data=s.getImageData(0,0,w,h).data,n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n),cut=+threshold.value;regions=[];
  for(let i=0;i<n;i++){let k=i*4;seen[i]=(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2]>=cut)?0:1;}
  for(let i=0;i<n;i++){if(seen[i])continue;let head=0,tail=1,x0=w,y0=h,x1=0,y1=0;queue[0]=i;seen[i]=1;
   while(head<tail){let p=queue[head++],x=p%w,y=Math.floor(p/w);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
    for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1])if(q>=0&&!seen[q]){seen[q]=1;queue[tail++]=q;}}
   if(tail>=40)regions.push({x:x0,y:y0,width:x1-x0+1,height:y1-y0+1,area:tail});
  }
  regions.sort((a,b)=>b.area-a.area);canvas.width=w;canvas.height=h;ctx.drawImage(source,0,0);ctx.strokeStyle='#ff654f';ctx.lineWidth=2;
  regions.slice(0,100).forEach(r=>ctx.strokeRect(r.x,r.y,r.width,r.height));
  metrics(root.querySelector('.metrics'),[['Regions ≥ 40 px',regions.length],['Image size',w+' × '+h],['Threshold',cut]]);status.textContent='Bounding boxes show up to 100 regions. This is classical image processing, without object classification.';
 }
 root.querySelector('input[type=file]').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const img=await createImageBitmap(f);const scale=Math.min(1,720/img.width,540/img.height);source.width=Math.max(1,Math.round(img.width*scale));source.height=Math.max(1,Math.round(img.height*scale));s.drawImage(img,0,0,source.width,source.height);img.close();inspect();}catch{status.textContent='Unable to decode this image.';}};
 threshold.oninput=inspect;root.querySelector('.demo').onclick=sample;root.querySelector('.export').onclick=()=>download('regions.json',JSON.stringify(regions,null,2),'application/json');sample();
}

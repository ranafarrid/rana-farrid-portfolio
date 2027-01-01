import {metrics} from './lab-utils.js';
export function mount(root){
 root.innerHTML='<p>A* search on a four-connected occupancy grid. Edit obstacles or move the endpoints to explore route planning.</p><div class="panel"><div class="controls"><label>Grid edit mode<select id="mode"><option value="wall">Toggle obstacle</option><option value="start">Move start</option><option value="goal">Move goal</option></select></label><button id="solve">Plan route</button><button class="secondary" id="reset">Reset map</button></div><canvas width="800" height="480" aria-label="Interactive occupancy grid"></canvas><div class="metrics"></div><p class="note">Green is start, red is goal, gold is the planned path. Click a cell to edit it.</p></div>';
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),cols=20,rows=12,cell=40;
 let walls,start,goal,path,expanded;
 function reset(){walls=new Set();for(let y=1;y<10;y++)if(y!==7)walls.add(y*cols+7);for(let x=10;x<17;x++)if(x!==14)walls.add(5*cols+x);start=2*cols+2;goal=9*cols+17;plan();}
 function distance(a,b){return Math.abs(a%cols-b%cols)+Math.abs(Math.floor(a/cols)-Math.floor(b/cols));}
 function plan(){
  const open=[start],cost=new Map([[start,0]]),prev=new Map(),closed=new Set();path=[];expanded=0;
  while(open.length){open.sort((a,b)=>(cost.get(a)+distance(a,goal))-(cost.get(b)+distance(b,goal)));const n=open.shift();if(closed.has(n))continue;closed.add(n);expanded++;
   if(n===goal){let k=n;while(k!==undefined){path.push(k);k=prev.get(k);}path.reverse();break;}
   const x=n%cols,y=Math.floor(n/cols);
   for(const m of [x>0?n-1:-1,x<cols-1?n+1:-1,y>0?n-cols:-1,y<rows-1?n+cols:-1]){
    if(m<0||walls.has(m)||closed.has(m))continue;const v=cost.get(n)+1;
    if(v<(cost.get(m)??Infinity)){cost.set(m,v);prev.set(m,n);open.push(m);}
   }
  }
  draw();metrics(root.querySelector('.metrics'),[['Route',path.length?'Found':'No path'],['Distance',path.length?path.length-1:'—'],['Nodes expanded',expanded]]);
 }
 function draw(){ctx.clearRect(0,0,800,480);const route=new Set(path);for(let n=0;n<cols*rows;n++){let x=n%cols*cell,y=Math.floor(n/cols)*cell;ctx.fillStyle=n===start?'#68bc9a':n===goal?'#e77a63':walls.has(n)?'#775044':route.has(n)?'#d3a05e':'#21191d';ctx.fillRect(x+1,y+1,cell-2,cell-2);}}
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=Math.min(cols-1,Math.floor((e.clientX-r.left)/r.width*cols)),y=Math.min(rows-1,Math.floor((e.clientY-r.top)/r.height*rows)),n=y*cols+x,mode=root.querySelector('#mode').value;if(mode==='wall'){if(n===start||n===goal)return;walls.has(n)?walls.delete(n):walls.add(n);}else{if(walls.has(n)||n===(mode==='start'?goal:start))return;if(mode==='start')start=n;else goal=n;}plan();});
 root.querySelector('#solve').onclick=plan;root.querySelector('#reset').onclick=reset;reset();
}

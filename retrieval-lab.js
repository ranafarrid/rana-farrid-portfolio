import {metrics} from './lab-utils.js';
export function mount(root){
 root.innerHTML='<div class="panel"><p>Rank local passages against a query using TF-IDF cosine similarity. Edit the reference notes to explore retrieval.</p><label>Reference notes, one passage per line<textarea class="docs" rows="7" maxlength="20000"></textarea></label><div class="controls"><label>Search query<input class="query" value="robot sensor calibration"></label><button class="run">Rank passages</button></div><div class="metrics"></div><div class="results"></div><p class="note">Lexical retrieval uses shared terms and inverse document frequency. It does not generate answers or use an external model.</p></div>';
 const docs=root.querySelector('.docs'),query=root.querySelector('.query'),results=root.querySelector('.results');
 docs.value=['Robot sensor calibration estimates bias using a known reference signal.','A PID controller adjusts actuator force from position error.','A star path planning searches a grid using a heuristic.','Camera calibration estimates intrinsic parameters from a calibration pattern.','Sensor anomaly detection can use a rolling mean and standard deviation.'].join('\n');
 const tokenize=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
 function rank(){
  let passages=docs.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,100),q=tokenize(query.value),tokens=passages.map(tokenize),df=new Map();
  tokens.forEach(t=>new Set(t).forEach(w=>df.set(w,(df.get(w)||0)+1)));
  function vec(t){let m=new Map();t.forEach(w=>m.set(w,(m.get(w)||0)+1));for(const [w,c] of m)m.set(w,c*(Math.log((1+passages.length)/(1+(df.get(w)||0)))+1));return m;}
  const norm=m=>Math.sqrt([...m.values()].reduce((a,v)=>a+v*v,0)),qv=vec(q),qn=norm(qv);
  let ranked=tokens.map((t,i)=>{let v=vec(t),dot=0;for(const [w,n] of v)dot+=n*(qv.get(w)||0);return {i,score:qn&&norm(v)?dot/(qn*norm(v)):0};}).sort((a,b)=>b.score-a.score);
  metrics(root.querySelector('.metrics'),[['Passages',passages.length],['Best similarity',(ranked[0]?.score||0).toFixed(3)]]);
  results.replaceChildren(...ranked.slice(0,10).map(({i,score})=>{let d=document.createElement('div');d.className='rank';let b=document.createElement('strong');b.textContent=score.toFixed(3)+' · Passage '+(i+1);let p=document.createElement('p');p.textContent=passages[i];d.append(b,p);return d;}));
 }
 root.querySelector('.run').onclick=rank;rank();
}

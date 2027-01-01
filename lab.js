import { mount as route } from './route-grid.js';
import { mount as signal } from './signal-watch.js';
import { mount as vision } from './vision-inspect.js';
import { mount as control } from './control-lab.js';
import { mount as retrieval } from './retrieval-lab.js';
const labs=[
  ['route','RouteGrid','Robot path planning',route],
  ['signal','SignalWatch','Sensor anomaly detection',signal],
  ['vision','VisionInspect','Image inspection',vision],
  ['control','ControlLab','PID control simulation',control],
  ['retrieval','RetrieveLab','Document retrieval',retrieval]
];
const nav=document.querySelector('#labnav'), main=document.querySelector('#workspace');
function show(){
  const lab=labs.find(l=>l[0]===location.hash.slice(1))||labs[0];
  nav.replaceChildren(...labs.map(([id,name])=>{const a=document.createElement('a');a.href='#'+id;a.textContent=name;if(id===lab[0])a.setAttribute('aria-current','page');return a;}));
  main.innerHTML='<div class="kicker">REFERENCE IMPLEMENTATION</div><h2></h2><p class="subtitle"></p><div class="labbody"></div>';
  main.querySelector('h2').textContent=lab[1];main.querySelector('.subtitle').textContent=lab[2];
  lab[3](main.querySelector('.labbody'));
}
window.addEventListener('hashchange',show);show();

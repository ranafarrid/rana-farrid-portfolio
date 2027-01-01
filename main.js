import {skills,projects,journey} from './portfolio-data.js';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const chips=items=>{const n=el('div','chips');items.forEach(x=>n.append(el('span','',x)));return n;};
const skillGrid=document.querySelector('#skillGrid');
skills.forEach((s,i)=>{let c=el('article','card skillCard');c.append(el('div','cardLabel',String(i+1).padStart(2,'0')+' / '+s.tag),el('h3','',s.title),el('p','',s.description),chips(s.items));skillGrid.append(c);});
const grid=document.querySelector('#projectGrid'),dialog=document.querySelector('#caseStudy'),content=document.querySelector('#caseContent');
let filter='all',lastFocus=null;
const search=document.querySelector('#projectSearch'),count=document.querySelector('#resultCount');
const sourceFiles={route:'route-grid.js',signal:'signal-watch.js',vision:'vision-inspect.js',control:'control-lab.js',retrieval:'retrieval-lab.js'};
const icons={
 revora:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
 route:'M4 5h5v5H4z M15 14h5v5h-5z M9 7h8v7 M6 10v7h9',
 signal:'M2 13h4l3-8 4 15 3-10 2 3h4',
 vision:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
 control:'M2 19h20 M3 17c3 0 4-12 8-12 3 0 3 9 6 9 2 0 3-4 5-4 M2 10h20',
 retrieval:'M4 5h12v14H4z M7 9h6 M7 12h4 M16 8l5 5 M18 13l3-3',
 university:'M2 9l10-5 10 5-10 5z M6 11v6c4 3 8 3 12 0v-6'
};
function icon(id){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',icons[id]);svg.append(path);return svg;}
const overview=document.querySelector('#overviewBar');
[[projects.filter(p=>p.category==='public').length,'Public projects & demos'],[Object.keys(sourceFiles).length,'Interactive lab demos'],[journey.filter(x=>x[0]==='Society member').length,'University societies']].forEach(([n,label])=>{let x=el('div','overviewItem');x.append(el('strong','',n),el('span','',label));overview.append(x);});
function renderProjects(){
 grid.replaceChildren();
 const query=search.value.trim().toLowerCase();
 const matches=projects.filter(p=>(filter==='all'||p.category===filter)&&[p.name,p.type,p.summary,...p.tech].join(' ').toLowerCase().includes(query));
 count.textContent=matches.length+' result'+(matches.length===1?'':'s');
 if(!matches.length){grid.append(el('p','emptyState','No matching projects. Try another search or filter.'));return;}
 matches.forEach((p,i)=>{
  const c=el('article','card projectCard '+(p.category==='private'?'privateCard':''));
  const art=el('div','projectVisual visual-'+p.id);art.setAttribute('aria-hidden','true');
  art.append(el('span','visualNumber',String(projects.indexOf(p)+1).padStart(2,'0')),icon(p.id),el('span','visualType',p.type.toUpperCase()));
  const body=el('div','cardBody'),meta=el('div','cardLabel',p.status+' / '+p.type);
  body.append(meta,el('h3','',p.name),el('p','',p.summary),chips(p.tech));
  const button=el('button','caseButton','View case study →');button.type='button';button.onclick=()=>openCase(p.id,button,true);body.append(button);c.append(art,body);grid.append(c);
 });
}
search.addEventListener('input',renderProjects);
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderProjects();});
function openCase(id,trigger,push){
 const p=projects.find(x=>x.id===id);if(!p)return;
 lastFocus=trigger||null;content.replaceChildren(el('div','cardLabel',p.status+' / '+p.type));
 const title=el('h2','',p.name);title.id='caseTitle';content.append(title,el('p','caseLead',p.summary),chips(p.tech));
 (p.category==='private'?[['Confidential','Not publicly accessible. University project materials and source code are not published.']]:[['Problem',p.problem],['Approach',p.approach],['Limitations',p.limitations]]).forEach(([h,t])=>{content.append(el('h3','',h),el('p','',t));});
 const actions=el('div','caseActions');
 const full=el('a','secondary','Full case study →');full.href='project.html?id='+encodeURIComponent(p.id);actions.append(full);
 if(p.live){const a=el('a','primary','Open live project ↗');a.href=p.live;if(p.live.startsWith('https:')){a.target='_blank';a.rel='noopener';}actions.append(a);}
 let source=p.id==='revora'?'https://github.com/ranafarrid/revora':sourceFiles[p.id]?'https://github.com/ranafarrid/rana-farrid-portfolio/blob/main/'+sourceFiles[p.id]:null;
 if(source){const a=el('a','secondary','View source ↗');a.href=source;a.target='_blank';a.rel='noopener';actions.append(a);}
 const copy=el('button','caseButton','Copy case link');copy.onclick=async()=>{try{const u=new URL(location.href);u.searchParams.set('project',p.id);await navigator.clipboard.writeText(u.href);copy.textContent='Link copied';}catch{copy.textContent='Copy URL from address bar';}};actions.append(copy);content.append(actions);
 if(!dialog.open)dialog.showModal();
 if(push){let u=new URL(location.href);u.searchParams.set('project',id);history.pushState({caseStudy:true},'',u);}
}
function closeCase(){if(dialog.open)dialog.close();}
document.querySelector('#closeCase').onclick=closeCase;
dialog.addEventListener('click',e=>{if(e.target===dialog)closeCase();});
dialog.addEventListener('close',()=>{
 let u=new URL(location.href);if(u.searchParams.has('project')){u.searchParams.delete('project');history.replaceState({},'',u);}
 if(lastFocus?.isConnected)lastFocus.focus();lastFocus=null;
});
function syncCase(){let id=new URL(location.href).searchParams.get('project');if(id)openCase(id,null,false);else if(dialog.open)closeCase();}
window.addEventListener('popstate',syncCase);renderProjects();syncCase();
const timeline=document.querySelector('#timeline');
journey.forEach(([type,title,org,description],i)=>{const row=el('article','timelineRow');row.append(el('span','timelineIndex',String(i+1).padStart(2,'0')));const b=el('div','timelineBody');b.append(el('div','cardLabel',type),el('h3','',title),el('div','org',org),el('p','',description));row.append(b);timeline.append(row);});
const github=document.querySelector('#githubPanel');
async function loadGitHub(){
 try{
  const r=await fetch('https://api.github.com/users/ranafarrid/repos?sort=updated&per_page=6',{headers:{Accept:'application/vnd.github+json'}});
  if(!r.ok)throw Error('GitHub unavailable');const repos=await r.json();if(!Array.isArray(repos))throw Error('Invalid response');
  github.replaceChildren();if(!repos.length){github.append(el('p','','No public repositories are currently listed.'));return;}
  const list=el('div','repoList');
  repos.forEach(repo=>{const a=el('a','repoItem');a.href=repo.html_url;a.target='_blank';a.rel='noopener';a.append(el('strong','',repo.name+' ↗'),el('span','',repo.description||'Public repository'));if(repo.language)a.append(el('small','',repo.language));list.append(a);});
  github.append(list);
 }catch{github.replaceChildren(el('p','','Live repository information is temporarily unavailable. Visit the GitHub profile for the latest work.'));}
}
loadGitHub();
const toggle=document.querySelector('.menuToggle'),nav=document.querySelector('#nav');
toggle.onclick=()=>{let on=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on);};
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');}));
function progress(){let max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.progress').style.transform='scaleX('+(max>0?scrollY/max:0)+')';}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
const links=[...nav.querySelectorAll('a')];
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){links.forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}});},{rootMargin:'-20% 0px -65% 0px'});
 document.querySelectorAll('main section[id]').forEach(s=>observer.observe(s));
}


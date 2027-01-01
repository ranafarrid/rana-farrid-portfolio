import {skills,projects,journey} from './portfolio-data.js';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const chips=items=>{const n=el('div','chips');items.forEach(x=>n.append(el('span','',x)));return n;};
const skillGrid=document.querySelector('#skillGrid');
skills.forEach((s,i)=>{let c=el('article','card skillCard');c.append(el('div','cardLabel',String(i+1).padStart(2,'0')+' / '+s.tag),el('h3','',s.title),el('p','',s.description),chips(s.items));skillGrid.append(c);});
const grid=document.querySelector('#projectGrid'),dialog=document.querySelector('#caseStudy'),content=document.querySelector('#caseContent');
let filter='all',lastFocus=null;
function renderProjects(){
 grid.replaceChildren();
 projects.filter(p=>filter==='all'||p.category===filter).forEach((p,i)=>{
  const c=el('article','card projectCard '+(p.category==='private'?'privateCard':''));
  const art=el('div','projectVisual visual-'+p.id);art.setAttribute('aria-hidden','true');
  art.append(el('span','visualNumber',String(projects.indexOf(p)+1).padStart(2,'0')),el('span','visualGlyph',({revora:'◈',route:'⌘',signal:'∿',vision:'◎',control:'⎍',retrieval:'≋',university:'◇'})[p.id]),el('span','visualType',p.type.toUpperCase()));
  const body=el('div','cardBody'),meta=el('div','cardLabel',p.status+' / '+p.type);
  body.append(meta,el('h3','',p.name),el('p','',p.summary),chips(p.tech));
  const button=el('button','caseButton','View case study →');button.type='button';button.onclick=()=>openCase(p.id,button,true);body.append(button);c.append(art,body);grid.append(c);
 });
}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderProjects();});
function openCase(id,trigger,push){
 const p=projects.find(x=>x.id===id);if(!p)return;
 lastFocus=trigger||null;content.replaceChildren(el('div','cardLabel',p.status+' / '+p.type));
 const title=el('h2','',p.name);title.id='caseTitle';content.append(title,el('p','caseLead',p.summary),chips(p.tech));
 [['Problem',p.problem],['Approach',p.approach],['Limitations',p.limitations]].forEach(([h,t])=>{content.append(el('h3','',h),el('p','',t));});
 if(p.live){const a=el('a','primary','Open live project ↗');a.href=p.live;if(p.live.startsWith('https:')){a.target='_blank';a.rel='noopener';}content.append(a);}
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

import {projects} from './portfolio-data.js';
import {details,sources} from './case-data.js';
const root=document.querySelector('#casePage'),related=document.querySelector('#related'),id=new URL(location.href).searchParams.get('id'),p=projects.find(x=>x.id===id);
const el=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
function link(text,url,cls='secondary'){let a=el('a',cls,text);a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener';}return a;}
if(!p){root.append(el('h2','','Case study unavailable'),link('Return to projects','index.html#projects'));}
else{
 document.title=p.name+' | Rana Farrid';const d=details[p.id],head=el('section','caseHero');
 head.append(el('div','sectionLabel',p.status+' / '+p.type),el('h1','',p.name),el('p','caseSummary',p.summary));
 let chips=el('div','chips');p.tech.forEach(t=>chips.append(el('span','',t)));head.append(chips);
 let actions=el('div','caseActions');if(p.live)actions.append(link('Open live project ↗',p.live,'primary'));if(sources[p.id])actions.append(link('View source ↗',sources[p.id]));
 let copy=el('button','caseButton','Copy case link');copy.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent='Link copied';}catch{copy.textContent='Copy URL from address bar';}};actions.append(copy);head.append(actions);root.append(head);
 let grid=el('div','caseLayout'),body=el('div','caseBody'),side=el('aside','panel');
 if(p.category==='private'){body.append(el('h2','','Confidential'),el('p','',d.notes));side.append(el('div','cardLabel','ACCESS STATUS'),el('h3','','Not publicly accessible'),el('p','','No project source or assessment material is published.'));}
 else{
  body.append(el('h2','','Problem'),el('p','',p.problem),el('h2','','Implementation'),el('p','',p.approach),el('h2','','Workflow'));
  let ol=el('ol','workflow');d.flow.forEach(t=>ol.append(el('li','',t)));body.append(ol,el('h2','','Scope & limitations'),el('p','',p.limitations),el('p','',d.notes));
  side.append(el('div','cardLabel','PROJECT DETAILS'),el('h3','','Inputs'),el('p','',d.input),el('h3','','Outputs'),el('p','',d.output));
 }
 grid.append(body,side);root.append(grid);
}
projects.filter(x=>x.id!==id&&x.category==='public').forEach(x=>{let a=link(x.name+' →','project.html?id='+encodeURIComponent(x.id),'relatedItem');a.append(el('small','',x.type));related.append(a);});

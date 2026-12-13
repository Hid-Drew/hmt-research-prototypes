(function(g){const key='hmt_toolkit_v1',tables=['participants','teams','events','observations','teamObservations','trustAssessments','debriefs','netAssessments','instructors','evidence','actions','validation'];const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;const mean=a=>{a=a.map(num).filter(v=>v!==null);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null};const dims=['mental','physical','temporal','performance','effort','frustration'];const tlx=r=>dims.every(k=>num(r[k])!==null&&num(r[k])>=0&&num(r[k])<=100)?mean(dims.map(k=>r[k])):null;function validate(d){if(d.schema!==1||d.data_class!=='synthetic_demo')throw Error('Unsupported schema or non-demo data');for(const t of tables){if(!Array.isArray(d[t])||d[t].some(r=>!r.id)||new Set(d[t].map(r=>r.id)).size!==d[t].length)throw Error('Invalid IDs in '+t);}for(const r of d.observations){if(!d.participants.some(p=>p.id===r.participant)||!d.events.some(e=>e.id===r.event))throw Error('Unlinked observation '+r.id);for(const k of [...dims,'trust','reliability'])if(r[k]!==''&&r[k]!=null&&(num(r[k])===null||num(r[k])<0||num(r[k])>100))throw Error('Invalid rating '+r.id);if(num(r.proficiency)!==null&&(!Number.isInteger(num(r.proficiency))||num(r.proficiency)<0||num(r.proficiency)>4))throw Error('Invalid proficiency');}return d;}function analyze(d){let groups=['Standard','Elevated'].map(name=>{let rows=d.observations.filter(r=>d.events.find(e=>e.id===r.event)?.demand===name),p=rows.filter(r=>num(r.proficiency)!==null),w=rows.filter(r=>tlx(r)!==null),a=rows.filter(r=>['Consistent','Inconsistent'].includes(r.appropriateness));return {name,n:rows.length,operators:new Set(rows.map(r=>r.participant)).size,proficiency:mean(p.map(r=>r.proficiency)),pn:p.length,tlx:mean(w.map(tlx)),wn:w.length,reliance:a.length?a.filter(r=>r.appropriateness==='Consistent').length/a.length*100:null,rn:a.length,ids:rows.map(r=>r.id)};});let themes={};for(const r of d.debriefs.filter(r=>r.role==='Operator'))for(const c of new Set(String(r.codes||'').split(';').map(x=>x.trim()).filter(Boolean)))(themes[c]??=new Set()).add(r.participant);return {groups,themes:Object.entries(themes).map(([code,s])=>({code,n:s.size})),interviewed:new Set(d.debriefs.filter(r=>r.role==='Operator'&&r.response).map(r=>r.participant)).size,evidence:d.observations.filter(r=>d.evidence.some(e=>e.id===r.evidence&&e.status==='Available'&&(e.audit||e.av))).length};}g.HMT={key,tables,num,mean,tlx,dims,validate,analyze,load:()=>{let s=localStorage.getItem(key);return s?validate(JSON.parse(s)):g.makeHMTDemo()},save:d=>localStorage.setItem(key,JSON.stringify(validate(d)))};})(globalThis);
/* ==========================================
   SHARED TOOLKIT NAVIGATION
   ========================================== */

(function () {

    function addToolkitNavigation() {

        // Prevent duplicate navigation bars
        if (document.querySelector('.toolkit-nav')) return;

        // Navigation styling
        const style = document.createElement('style');

        style.textContent = `
            .toolkit-nav {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 8px;
                margin: 0 0 20px;
                padding: 12px;
                background: #192630;
                border: 1px solid #34434e;
                border-radius: 8px;
            }

            .toolkit-nav a {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 10px 14px;
                background: #243642;
                border: 1px solid #526675;
                border-radius: 5px;
                color: #e7edf2;
                text-decoration: none;
                font-family: Arial, sans-serif;
                font-size: 13px;
                font-weight: 600;
                transition: background 0.15s;
            }

            .toolkit-nav a:hover {
                background: #365060;
                border-color: #9bd9cc;
                color: #ffffff;
            }

            .toolkit-nav a.active {
                background: #27665e;
                border-color: #9bd9cc;
                color: #ffffff;
            }

            .toolkit-nav a:focus-visible {
                outline: 2px solid #9bd9cc;
                outline-offset: 3px;
            }

            @media (max-width: 700px) {
                .toolkit-nav a {
                    flex: 1 1 auto;
                    text-align: center;
                }
            }

            @media print {
                .toolkit-nav {
                    display: none;
                }
            }
        `;

        document.head.appendChild(style);

        // Navigation destinations
        const pages = [
            ['index.html', '⌂ Toolkit Home'],
            ['prototype_a.html', 'A · Collect'],
            ['prototype_b.html', 'B · Analyze'],
            ['prototype_c.html', 'C · Evaluate'],
            ['prototype_d.html', 'D · Implement & Validate']
        ];

        // Identify the current page
        const currentPage =
            window.location.pathname.split('/').pop()
            || 'index.html';

        // Create navigation bar
        const nav = document.createElement('nav');

        nav.className = 'toolkit-nav';
        nav.setAttribute('aria-label', 'Toolkit navigation');

        pages.forEach(function ([url, label]) {

            const link = document.createElement('a');

            link.href = url;
            link.textContent = label;

            if (url === currentPage) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }

            nav.appendChild(link);
        });

        // Insert above existing page content
        const main = document.querySelector('main');
        const header = document.querySelector('header');

        if (main) {
            main.prepend(nav);
        } else if (header) {
            header.appendChild(nav);
        } else {
            document.body.prepend(nav);
        }
    }

    // Run once the page has loaded
    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            addToolkitNavigation
        );
    } else {
        addToolkitNavigation();
    }

})();
/* Append to existing toolkit_core.js, after navigation code. */
(function(){
const H=globalThis.HMT;if(!H)return;
const catalog={USV:['Readiness inspection','System-state comprehension','Limitations knowledge','Safety procedure compliance','Independent operation','Approved recovery procedure'],sUAS:['Preflight inspection','Aircraft-state comprehension','Payload limitations knowledge','Safety procedure compliance','Independent operation','Postflight inspection'],Lattice:['Mode awareness','Information comprehension','Interface proficiency','System identification','Error recognition','Handover completeness'],Team:['Role clarity','Communication completeness','Coordination','Shared understanding','Cross-role knowledge']};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=(a,b)=>b?100*a/b:null,fmt=x=>x==null?'—':x.toFixed(1),uid=()=>crypto.randomUUID();
function rows(d){return d.competencies||[]}
function seed(d){const out=[];for(const p of d.participants){const obs=d.observations.find(o=>o.participant===p.id);if(!obs)continue;for(const platform of ['USV','sUAS','Lattice'])for(const [j,competency] of catalog[platform].entries()){let n=out.length+1;out.push({id:'CMP-'+n,level:'Individual',subject:p.id,platform,competency,event:obs.event,evidence:obs.evidence||'',period:'Baseline',correct:Math.max(0,5-((n+j)%4===0?2:0)-(p.cohort==='Customer'&&n%5===0?1:0)),total:5,prompts:n%4===0?1:0,critical:0,action:'',notes:'Synthetic competency assessment; not derived from audit logs'});}}for(const t of d.teams){const e=d.events.find(x=>x.team===t.id);if(!e)continue;for(const competency of catalog.Team){let n=out.length+1;out.push({id:'CMP-'+n,level:'Collective',subject:t.id,platform:'Team',competency,event:e.id,evidence:'',period:'Baseline',correct:n%3===0?3:5,total:5,prompts:n%3===0?1:0,critical:0,action:'',notes:'Synthetic team assessment'});}}return out;}
function group(rs){const m=new Map();for(const r of rs){let k=r.platform+' | '+r.competency;if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return [...m].map(([name,a])=>({name,n:a.length,subjects:new Set(a.map(r=>r.subject)).size,accuracy:H.mean(a.map(r=>pct(r.correct,r.total))),independent:pct(a.filter(r=>r.prompts===0).length,a.length),critical:a.reduce((s,r)=>s+r.critical,0),ids:a.map(r=>r.id)}));}
function init(){const page=location.pathname.split('/').pop().match(/^prototype_([abcd])\.html$/);if(!page||document.getElementById('competency-extension'))return;const mode=page[1];const host=document.createElement('section');host.id='competency-extension';host.className='panel';host.style.cssText='background:#192630;color:#e7edf2;border:1px solid #34434e;border-radius:8px;padding:18px;margin:20px 0';(document.querySelector('main')||document.body).append(host);let filter='All',editing=null;const select=(name,values)=>`<label>${name}<select name="${name}">${values.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>`;const table=(heads,rr)=>`<div style="overflow:auto"><table><thead><tr>${heads.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rr.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function render(){let d=H.load(),all=rows(d),rs=all.filter(r=>filter==='All'||r.platform===filter),base=rs.filter(r=>r.period==='Baseline'),g=group(base),actions=d.competencyActions||[];host.innerHTML=`<h2>Platform competency & collective proficiency</h2><p>Reference categories only; actual platforms and standards require customer approval. Synthetic records only. Existing six-domain and T3 evaluations remain unchanged.</p><button id="cmp-seed">Load competency examples</button> <button id="cmp-export">Export competency JSON</button><p>${all.length} competency records · ${actions.length} linked competency actions</p><label>Platform filter<select id="cmp-filter">${['All',...Object.keys(catalog)].map(x=>`<option ${x===filter?'selected':''}>${x}</option>`).join('')}</select></label><div id="cmp-body"></div>`;const q=x=>host.querySelector(x),body=q('#cmp-body');q('#cmp-filter').onchange=e=>{filter=e.target.value;render()};q('#cmp-seed').onclick=()=>{if(all.length&&!confirm('Replace competency records and linked competency actions only?'))return;d.competencies=seed(d);d.competencyActions=[];H.save(d);location.reload()};q('#cmp-export').onclick=()=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({competencies:all,competencyActions:actions},null,2)],{type:'application/json'}));a.href=u;a.download='competency_records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
if(mode==='a'){body.innerHTML=`<h3>Record competency assessment</h3><form id="cmp-form">${select('platform',Object.keys(catalog))}<label>Competency<select name="competency"></select></label><label>Operator or team<select name="subject"></select></label><label>Event<select name="event"></select></label>${select('period',['Baseline','Post-training','30 days','60 days','90 days'])}${select('action',['',...actions.map(a=>a.id)])}<label>Correct items<input name="correct" type="number" min="0" required></label><label>Evaluated items<input name="total" type="number" min="1" required></label><label>Instructor prompts<input name="prompts" type="number" min="0" required></label><label>Critical errors<input name="critical" type="number" min="0" required></label>${select('evidence',['',...d.evidence.map(e=>e.id)])}<label>Notes<input name="notes"></label><button>Save competency record</button></form><h3>Records</h3><label>Edit existing record<select id="cmp-edit"><option value="">New record</option>${rs.map(r=>`<option value="${esc(r.id)}">${esc(r.id+' '+r.subject+' '+r.competency)}</option>`).join('')}</select></label>`;let f=q('#cmp-form'),el=n=>f.elements.namedItem(n),fill=(n,vals)=>el(n).innerHTML=vals.map(v=>`<option>${esc(v)}</option>`).join('');function subjects(){fill('competency',catalog[el('platform').value]);fill('subject',(el('platform').value==='Team'?d.teams:d.participants).map(p=>p.id));events()}function events(){let s=el('subject').value,t=d.participants.find(p=>p.id===s)?.team||s;fill('event',d.events.filter(e=>e.team===t).map(e=>e.id))}el('platform').onchange=subjects;el('subject').onchange=events;subjects();q('#cmp-edit').onchange=e=>{editing=e.target.value||null;let r=all.find(x=>x.id===editing);if(!r){f.reset();subjects();return}el('platform').value=r.platform;subjects();el('subject').value=r.subject;events();for(let k of Object.keys(r))if(el(k))el(k).value=r[k]};f.onsubmit=e=>{e.preventDefault();let r=Object.fromEntries(new FormData(f));for(let k of ['correct','total','prompts','critical'])r[k]=Number(r[k]);if(r.correct>r.total||!r.event||!r.subject){alert('Check counts and event linkage');return}r.level=r.platform==='Team'?'Collective':'Individual';r.id=editing||'CMP-'+uid();d.competencies=[...all.filter(x=>x.id!==r.id),r];H.save(d);location.reload()};}
else if(mode==='b'){body.innerHTML='<h3>Baseline competency breakdown</h3>'+table(['Platform / competency','Records','Unique subjects','Mean item accuracy %','No prompts %','Critical errors'],g.map(x=>[x.name,x.n,x.subjects,fmt(x.accuracy),fmt(x.independent),x.critical]))+'<p>Mean of record-level percentages; repeated records are not independent. Team records are counted once per assessment, not once per operator.</p>';}
else if(mode==='c'){body.innerHTML='<h3>Individual and collective assessment screening</h3><p>Illustrative criterion: at least 80% correct, no instructor prompts and no critical errors. This is a record-level screen, not formal qualification.</p>'+table(['Level','Records','Meet illustrative criterion','Percent'],['Individual','Collective'].map(l=>{let a=base.filter(r=>r.level===l),n=a.filter(r=>r.correct/r.total>=.8&&r.prompts===0&&r.critical===0).length;return [l,a.length,n,fmt(pct(n,a.length))]}))+'<p>Existing NET predictive validity and T3 evaluation remain separate.</p>';}
else{body.innerHTML='<h3>Competency-specific corrective actions</h3>'+table(['Competency','Mean accuracy %','No prompts %','Evidence IDs'],g.map(x=>[x.name,fmt(x.accuracy),fmt(x.independent),x.ids.join(', ')]))+`<form id="cmp-action">${select('competency',g.map(x=>x.name))}<label>Proposed training change<input name="change" required></label><label>Owner<input name="owner" required></label><label>Target accuracy (%)<input name="target" type="number" min="0" max="100" value="90" required></label><button>Save linked action</button></form><h3>Action validation</h3>`+table(['Action','Change / owner','Target %','Matched subjects','Baseline %','Follow-up %','Screen'],actions.map(a=>{let b=all.filter(r=>r.period==='Baseline'&&r.platform+' | '+r.competency===a.competency),f=all.filter(r=>r.action===a.id&&r.period!=='Baseline'&&r.platform+' | '+r.competency===a.competency),ids=[...new Set(f.map(r=>r.subject))].filter(s=>b.some(r=>r.subject===s)),bm=H.mean(ids.map(s=>H.mean(b.filter(r=>r.subject===s).map(r=>pct(r.correct,r.total))))),fm=H.mean(ids.map(s=>H.mean(f.filter(r=>r.subject===s).map(r=>pct(r.correct,r.total)))));return [a.id,a.change+' / '+a.owner,a.target,ids.length,fmt(bm),fmt(fm),fm==null?'Pending':fm>=a.target?'Target met (descriptive)':'Below target']}))+'<p>Follow-up records are entered in A with the action ID. Matching does not establish causality; follow-up periods are pooled in this screen.</p>';q('#cmp-action').onsubmit=e=>{e.preventDefault();let a=Object.fromEntries(new FormData(e.target));if(!a.competency)return;a.id='CA-'+uid();a.target=Number(a.target);a.evidenceIds=g.find(x=>x.name===a.competency).ids;d.competencyActions=[...actions,a];H.save(d);location.reload()};}
}render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

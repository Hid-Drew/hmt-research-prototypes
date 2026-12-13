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

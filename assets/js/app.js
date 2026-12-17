(() => {
  const sections = [
    {name:'Moment Marketing', label:'Moment Marketing', icon:'bi-lightning-charge'},
    {name:'AI Creative Visuals', label:'AI Creative', icon:'bi-stars'},
    {name:'Initiative Ideas Proposed', label:'Initiatives', icon:'bi-lightbulb'},
    {name:'AI Enablement & Brand Automation', label:'AI Enablement', icon:'bi-cpu'},
    {name:'AI Tools & Models Explored', label:'AI Tools & Models', icon:'bi-boxes'},
    {name:'Website Excellence & Digital Experience', label:'Web & Digital', icon:'bi-window-stack'},
    {name:'Executive Communications & Strategic Presentations', label:'Presentations', icon:'bi-easel2'}
  ];

  let entries = [];
  let summaryText = window.SAMPLE_SUMMARY || '';
  let activeView = 'overview';
  let activeStatus = 'all';
  let barChart;
  let donutChart;
  let lightbox;

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  const quarterOf = d => 'Q' + (Math.floor(new Date(d).getMonth()/3)+1);
  const sectionBySlug = value => sections.find(s => slug(s.name) === value);

  async function loadData(){
    const cfg = window.PORTFOLIO_CONFIG || {};
    if (!cfg.useSampleData && cfg.supabaseUrl && !cfg.supabaseUrl.startsWith('YOUR_')) {
      try {
        const client = supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
        const {data,error}=await client.from('portfolio_entries').select('*').eq('visible',true).order('date',{ascending:false});
        if(error) throw error;
        entries=(data||[]).map(x=>({...x,quarter:x.quarter||quarterOf(x.date)}));
        const {data:s}=await client.from('portfolio_summary').select('summary_text,year,quarter').order('year',{ascending:false}).limit(1).maybeSingle();
        if(s?.summary_text) summaryText=s.summary_text;
      } catch(e){
        console.warn('Supabase unavailable, using sample data.',e);
        entries=window.SAMPLE_ENTRIES||[];
      }
    } else {
      entries=window.SAMPLE_ENTRIES||[];
    }
    initFilters();
    initLayoutControls();
    renderSidebar();
    render();
  }

  function initFilters(){
    const years=[...new Set(entries.map(e=>Number(e.year)))].sort((a,b)=>b-a);
    $('yearFilter').innerHTML=years.map(v=>`<option value="${v}">${v}</option>`).join('');
    $('yearFilter').value=years[0]||new Date().getFullYear();
    $('yearFilter').addEventListener('change',()=>{activeStatus='all';renderSidebar();render();});
    $('quarterFilter').addEventListener('change',()=>{activeStatus='all';renderSidebar();render();});
  }

  function initLayoutControls(){
    $('collapseSidebarBtn').addEventListener('click',()=>document.body.classList.toggle('sidebar-collapsed'));
    $('mobileMenuBtn').addEventListener('click',openMobileSidebar);
    $('sidebarBackdrop').addEventListener('click',closeMobileSidebar);
  }
  function openMobileSidebar(){$('sidebar').classList.add('mobile-open');$('sidebarBackdrop').classList.add('show')}
  function closeMobileSidebar(){$('sidebar').classList.remove('mobile-open');$('sidebarBackdrop').classList.remove('show')}

  function periodEntries(){
    const y=Number($('yearFilter').value), q=$('quarterFilter').value;
    return entries.filter(e=>e.visible!==false && Number(e.year)===y && (q==='all'||e.quarter===q));
  }

  function currentEntries(){
    let base=periodEntries();
    if(activeView!=='overview'){
      const section=sectionBySlug(activeView);
      if(section) base=base.filter(e=>e.section===section.name);
    }
    if(activeStatus!=='all'){
      if(activeStatus==='Delivered') base=base.filter(e=>['Published','Completed','Presented'].includes(e.status));
      else base=base.filter(e=>e.status===activeStatus);
    }
    return base;
  }

  function renderSidebar(){
    const nav=$('sidebarNav');
    const base=periodEntries();
    nav.innerHTML=`
      <button class="nav-item ${activeView==='overview'?'active':''}" data-view="overview"><span><i class="bi bi-grid-1x2"></i><span>Overview</span></span></button>
      <div class="nav-label">CONTRIBUTIONS</div>
      ${sections.map(s=>`<button class="nav-item ${activeView===slug(s.name)?'active':''}" data-view="${slug(s.name)}"><span><i class="bi ${s.icon}"></i><span>${esc(s.label)}</span></span><span class="nav-badge">${base.filter(e=>e.section===s.name).length}</span></button>`).join('')}`;
    nav.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>{
      activeView=btn.dataset.view;
      activeStatus='all';
      closeMobileSidebar();
      renderSidebar();
      render();
    }));
  }

  function render(){
    const title=activeView==='overview'?'Overview':sectionBySlug(activeView)?.label||'Overview';
    $('activeViewTitle').textContent=title;
    if(activeView==='overview') renderOverview(); else renderSection();
  }

  function stats(base){
    return {
      total:base.length,
      delivered:base.filter(e=>['Published','Completed','Presented'].includes(e.status)).length,
      proposed:base.filter(e=>e.status==='Proposed').length,
      hold:base.filter(e=>e.status==='Liked — On Hold').length,
      rejected:base.filter(e=>e.status==='Rejected').length
    };
  }

  function statCards(base){
    const s=stats(base);
    const cards=[
      ['all','Total Contributions',s.total,'bi-collection'],
      ['Delivered','Delivered',s.delivered,'bi-check2-circle'],
      ['Proposed','Proposed',s.proposed,'bi-send'],
      ['Liked — On Hold','On Hold',s.hold,'bi-pause-circle'],
      ['Rejected','Rejected',s.rejected,'bi-x-circle']
    ];
    return cards.map(([key,label,val,icon])=>`<button class="overview-kpi ${activeStatus===key?'active':''}" data-status="${esc(key)}"><span class="kpi-icon"><i class="bi ${icon}"></i></span><span class="kpi-copy"><strong>${val}</strong><small>${esc(label)}</small></span></button>`).join('');
  }

  function renderOverview(){
    const base=periodEntries();
    const s=stats(base);
    const year=$('yearFilter').value;
    const period=$('quarterFilter').value==='all'?year:`${$('quarterFilter').value} ${year}`;
    $('workspaceContent').innerHTML=`<div class="content-wrap overview-page">
      <div class="page-head overview-head">
        <div>
          <div class="eyebrow">Annual Work Portfolio</div>
          <h1 class="page-title">Creative & Digital Contributions</h1>
          <p class="page-subtitle">A visual record of creative, digital, AI and strategic work delivered across ${esc(period)}.</p>
        </div>
      </div>

      <div class="overview-kpis">${statCards(base)}</div>

      <div class="overview-main-grid">
        <section class="panel contribution-mix-panel">
          <div class="mix-head">
            <div>
              <div class="eyebrow">Contribution Mix</div>
              <h2 class="panel-title">Contributions by Area</h2>
            </div>
            <div class="mix-total"><strong>${s.total}</strong><span>Total contributions</span></div>
          </div>
          ${contributionMix(base)}
          <div class="mix-foot">Distribution of documented contributions across key work areas.</div>
        </section>

        <section class="panel outcome-panel">
          <div class="panel-head"><div><div class="eyebrow">Status</div><h2 class="panel-title">Outcome Breakdown</h2></div></div>
          <div class="outcome-layout">
            <div class="donut-wrap"><canvas id="outcomeChart"></canvas><div class="donut-centre"><strong>${s.total}</strong><span>Total</span></div></div>
            <div class="outcome-legend">
              ${outcomeLegend('Delivered',s.delivered,'delivered')}
              ${outcomeLegend('Proposed',s.proposed,'proposed')}
              ${outcomeLegend('On Hold',s.hold,'hold','Liked — On Hold')}
              ${outcomeLegend('Rejected',s.rejected,'rejected')}
            </div>
          </div>
        </section>
      </div>

      <section class="glance-card">
        <div>
          <div class="eyebrow">Year at a Glance</div>
          <h2>Creative thinking, digital problem-solving and AI enablement in one record.</h2>
        </div>
        <p>${esc(shortSummary(summaryText))}</p>
        <div class="glance-tags"><span>Creative Production</span><span>Digital Solutions</span><span>AI Enablement</span></div>
      </section>
    </div>`;
    bindStatusCards();
    renderCharts(base);
  }

  function shortSummary(text){
    const fallback='A concise record of completed work, proposed ideas and experiments across creative, web, AI and executive communication.';
    if(!text) return fallback;
    const clean=String(text).replace(/\s+/g,' ').trim();
    return clean.length>190 ? clean.slice(0,187).replace(/\s+\S*$/,'')+'…' : clean;
  }

  function outcomeLegend(label,count,key,statusValue){
    return `<button class="outcome-item" data-status="${esc(statusValue||label)}"><span class="legend-dot ${key}"></span><span>${esc(label)}</span><strong>${count}</strong></button>`;
  }

  function bindStatusCards(){
    document.querySelectorAll('[data-status]').forEach(el=>el.addEventListener('click',()=>{
      activeStatus=el.dataset.status;
      if(activeView==='overview'){
        const firstSection=sections.find(s=>periodEntries().some(e=>e.section===s.name && matchesStatus(e,activeStatus)));
        if(firstSection) activeView=slug(firstSection.name);
      }
      renderSidebar();
      render();
    }));
  }

  function matchesStatus(e,status){
    return status==='all'||(status==='Delivered'?['Published','Completed','Presented'].includes(e.status):e.status===status);
  }

  function contributionMix(base){
    const palette=['#2F80ED','#12B5CB','#625CF6','#FF6B00','#F59E0B','#00B982','#59D9B0'];
    const items=sections.map((section,index)=>({section,count:base.filter(e=>e.section===section.name).length,color:palette[index%palette.length]}));
    const total=items.reduce((sum,item)=>sum+item.count,0);
    const active=items.filter(item=>item.count>0);
    const segments=active.length ? active.map(item=>{
      const pct=total ? (item.count/total)*100 : 0;
      return `<button class="mix-segment" style="--segment-width:${pct}%;--segment-color:${item.color}" data-section="${esc(slug(item.section.name))}" title="${esc(item.section.label)} — ${item.count}"><span>${item.count}</span></button>`;
    }).join('') : '<div class="mix-empty">No contributions in this period</div>';
    const legend=items.map(item=>`<button class="mix-legend-item" data-section="${esc(slug(item.section.name))}"><span class="mix-dot" style="background:${item.color}"></span><span class="mix-legend-label">${esc(item.section.label)}</span><strong>${item.count}</strong></button>`).join('');
    setTimeout(()=>{
      document.querySelectorAll('[data-section]').forEach(el=>el.addEventListener('click',()=>{
        activeView=el.dataset.section;activeStatus='all';renderSidebar();render();
      }));
    },0);
    return `<div class="mix-range"><span>${esc(periodLabel())}</span><span>${active.length} active areas</span></div><div class="mix-strip">${segments}</div><div class="mix-legend">${legend}</div>`;
  }

  function periodLabel(){
    const year=$('yearFilter')?.value||new Date().getFullYear();
    const q=$('quarterFilter')?.value||'all';
    return q==='all'?String(year):`${q} ${year}`;
  }

  function renderCharts(base){
    const donutCanvas=$('outcomeChart');
    if(donutCanvas){
      const s=stats(base);
      if(donutChart) donutChart.destroy();
      donutChart=new Chart(donutCanvas,{type:'doughnut',data:{labels:['Delivered','Proposed','On Hold','Rejected'],datasets:[{data:[s.delivered,s.proposed,s.hold,s.rejected],backgroundColor:['#3FAE2A','#7C8CF8','#E9B949','#E66A6A'],borderWidth:0,hoverOffset:2}]},options:{responsive:true,maintainAspectRatio:false,cutout:'76%',plugins:{legend:{display:false},tooltip:{displayColors:false}}}});
    }
  }

  function renderSection(){
    const section=sectionBySlug(activeView); if(!section) return;
    const base=periodEntries().filter(e=>e.section===section.name);
    const data=currentEntries();
    const isDeck=section.name.startsWith('Executive');
    const statusKeys=['all','Delivered','Published','Completed','Presented','Proposed','Liked — On Hold','Rejected','In Progress'];
    const available=statusKeys.filter(key=>key==='all'||base.some(e=>matchesStatus(e,key)));
    $('workspaceContent').innerHTML=`<div class="content-wrap">
      <div class="page-head"><div><div class="eyebrow">Contribution Area</div><h1 class="page-title">${esc(section.name)}</h1><p class="page-subtitle">Browse the documented work, supporting creative and its recorded outcome for the selected period.</p></div><div class="content-count">${data.length} of ${base.length} contributions</div></div>
      <div class="filter-row">${available.map(key=>`<button class="filter-chip ${activeStatus===key?'active':''}" data-filter-status="${esc(key)}">${key==='all'?'All':esc(key)}</button>`).join('')}</div>
      ${data.length ? (isDeck?deckList(data):`<div class="media-grid">${data.map(card).join('')}</div>`) : '<div class="empty-state">No entries match the current filters.</div>'}
    </div>`;
    document.querySelectorAll('[data-filter-status]').forEach(btn=>btn.addEventListener('click',()=>{activeStatus=btn.dataset.filterStatus;render()}));
    bindMedia();
  }

  function media(entry){
    const url=esc(entry.media_url||'');
    if(entry.media_type==='video') {
      const videoUrl = entry.video_url || '';
      const poster = entry.media_url || '';
      if(!videoUrl) return `<div class="media-wrap media-placeholder d-flex align-items-center justify-content-center"><div class="text-center text-secondary"><i class="bi bi-play-btn fs-2"></i><div class="mt-2 small">Video unavailable</div></div></div>`;
      return `<div class="media-wrap inline-video-wrap"><video class="inline-card-video" src="${esc(videoUrl)}" ${poster ? `poster="${esc(poster)}"` : ''} controls playsinline preload="metadata"></video></div>`;
    }
    if(entry.media_type==='text') return `<div class="media-wrap d-flex align-items-center justify-content-center p-4"><div class="text-center"><i class="bi bi-window-stack fs-2"></i><div class="mt-2 small text-secondary">Website / Digital Achievement</div></div></div>`;
    return `<a class="glightbox" href="${url}" data-gallery="portfolio" data-title="${esc(entry.title)}"><div class="media-wrap"><img src="${url}" alt="${esc(entry.title)}"></div></a>`;
  }

  function card(entry){
    return `<article class="portfolio-card ${esc(entry.orientation||'landscape')}">${media(entry)}<div class="card-body-custom"><div class="card-title-row"><h3>${esc(entry.title)}</h3><span class="status-pill status-${slug(entry.status)}">${esc(entry.status)}</span></div><p class="contribution">${esc(entry.description||'')}</p><div class="meta-line">${esc(entry.quarter||'')} · ${esc(entry.year)}</div></div></article>`;
  }

  function deckList(list){
    return `<div class="deck-list">${list.map(e=>`<div class="deck-row"><div class="deck-cover"><img src="${esc(e.media_url||'assets/img/sample-deck.svg')}" alt="${esc(e.title)}"></div><div class="min-w-0"><div class="d-flex align-items-center gap-2 flex-wrap"><div class="deck-title">${esc(e.title)}</div><span class="status-pill status-${slug(e.status)}">${esc(e.status)}</span></div><p class="contribution mb-0">${esc(e.description||'')}</p><div class="meta-line">${esc(e.quarter||'')} · ${esc(e.year)}</div></div><a class="btn btn-sm btn-outline-dark deck-action" href="${esc(e.external_url||e.media_url||'#')}" target="_blank">Preview</a></div>`).join('')}</div>`;
  }

  function bindMedia(){
    if(lightbox) lightbox.destroy();
    lightbox=GLightbox({selector:'.glightbox'});

  }

  loadData();
})();

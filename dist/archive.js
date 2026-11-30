(() => {
  const directory = 'https://www.furmancenter.org/data-tools-resources/directory-nyc-housing-programs/';
  const playbook = {
    'currently available': ['Check eligibility with the agency', 'The directory lists the program as available. The agency still needs to confirm the current rules, funding and fit for this case.'],
    'projects under regulation': ['Review existing agreements', 'Earlier projects can still have affordability rules. Check the agreement for the specific building before advising its residents. Send new proposals to a current program.'],
    'unavailable': ['Look for a current alternative', 'This entry documents an unavailable program. Use its history for research and find a current option before promising help.']
  };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function source(entry) {
    try {
      const url = new URL(entry.url, directory);
      if (url.protocol === 'https:') return safe(url.href);
    } catch {}
    return directory;
  }
  function link(entry, label) {
    return '<a target="_blank" rel="noopener noreferrer" href="' + source(entry) + '">' + safe(label) + ' ↗</a>';
  }
  function key(entry) { return String(entry.status || '').toLowerCase().trim(); }
  function shuffle(items) {
    const deck = [...items];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
  const fields = (entry, name) => (Array.isArray(entry[name]) ? entry[name] : [entry[name]]).filter(Boolean);
  const labels = {categories:'Program categories',agencies:'Agencies',scope:'Supply or demand',aliases:'Also known as'};
  function facts(entry) {
    return Object.entries(labels).map(([field,label]) => {
      const values=fields(entry,field);
      return values.length ? '<p><strong>'+label+'</strong> · '+safe(values.join(' · '))+'</p>' : '';
    }).join('');
  }
  const budgetTopics = {
    'Homeownership, Housing Stability, and Quality':'Explore how residents can buy a home, stay housed, or improve housing conditions',
    'Land and Financing':'Study the cost of sites and how housing projects get financing',
    'Planning and Zoning':'Investigate which homes the city allows on a site',
    'Rental Subsidies and Assistance':'Study help that makes rent easier for households to pay',
    'Supportive/Special Needs Housing':'Explore housing designed around residents’ support needs',
    'Tax Incentives':'Examine the public cost of offering a tax break'
  };
  function caseQuestions(entry, entries) {
    const questions = [];
    const status = playbook[key(entry)];
    if (status) questions.push({entry, prompt:'A resident asks what this program can do today. Which next step fits its directory status?', answer:status[0], options:Object.values(playbook).map(v=>v[0]), detail:status[1]});
    const scope=fields(entry,'scope').join(' / ').toLowerCase();
    const supply=scope.includes('supply'), demand=scope.includes('demand');
    if (supply || demand) {
      const supplyTask='Study how to build, repair or preserve affordable homes';
      const demandTask='Study help for households to get, pay for or keep a home';
      const bothTask='Study both homes and help for households';
      questions.push({entry,prompt:'Your research team has one afternoon to study how this program works. Which assignment covers its directory classification?',answer:supply&&demand?bothTask:supply?supplyTask:demandTask,options:[supplyTask,demandTask,bothTask],detail:'Furman lists this program as '+fields(entry,'scope').join(' / ')+'. Supply refers to the homes available. Demand-side help goes to households. This assignment uses research time, even for a program that has ended.'});
    }
    for (const field of ['agencies','categories']) {
      const known = fields(entry,field);
      const others = shuffle([...new Set(entries.flatMap(e=>fields(e,field)))].filter(v=>!known.includes(v))).slice(0,2);
      if (!known.length || !others.length) continue;
      const answer=shuffle(known)[0];
      const agency = field==='agencies';
      const describe = term => agency ? term : budgetTopics[term] || term;
      questions.push({entry,answer:describe(answer),options:[answer,...others].map(describe),prompt:agency?'You can schedule one interview. Which agency does the directory connect to this program?':'Your budget team can study one issue this week. Which assignment matches a category in this program’s file?',detail:agency?'The directory identifies these agencies as involved in funding or administration: '+known.join(' · ')+'.':'The directory groups this program under '+known.join(' · ')+'. A program may use more than one policy tool.'});
    }
    return questions;
  }
  const style = document.createElement('style');
  style.textContent = `
    #dialog:has(.program-archive){width:min(780px,95vw)}
    .program-archive .catalog-bar,.program-archive .catalog-filters,.program-archive .catalog-pager{display:flex;flex-wrap:wrap;gap:9px;align-items:center}
    .program-archive .catalog-bar{margin:16px 0}
    .program-archive .catalog-bar button,.program-archive .catalog-pager button,.program-archive .answer{border:1px solid #aebaaa;background:#fffdf6;border-radius:8px;padding:7px 12px;font-weight:600}
    .program-archive .catalog-bar button[aria-pressed=true]{background:#234a3e;color:white}
    .program-archive label{display:grid;gap:4px;font-size:12px;font-weight:bold}
    .program-archive label:first-child{flex:1;min-width:150px}
    .program-archive input,.program-archive select{width:100%;padding:8px;border:1px solid #aebaaa;border-radius:7px;font:inherit;font-size:15px;background:white;color:#193c36}
    .program-archive .catalog-list{list-style:none;padding:0;margin:0}
    .program-archive .catalog-list li{display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-top:1px solid #d2d6c7;padding:10px 0}
    .program-archive .catalog-list li a{font-weight:650;font-size:14px}
    .program-archive .catalog-list details{flex:1;min-width:0}.program-archive .catalog-list summary{cursor:pointer;font-weight:bold}.program-archive .play-case{white-space:nowrap;font-size:12px;padding:5px 10px;border-radius:14px;border:1px solid #9aaa99;background:#e7edde}.program-archive .catalog-filters label{min-width:0;max-width:100%}.program-archive .catalog-filters select{max-width:230px}.program-archive .catalog-status{color:#526858;font-size:12px}
    .program-archive .catalog-pager{margin-top:10px;justify-content:space-between}
    .program-archive .case-file{padding:16px;background:#eef1df;border:1px solid #c8ceba;border-radius:10px}
    .program-archive .case-file h3{margin:5px 0;font:700 22px Georgia,serif}
    .program-archive .answer{display:block;text-align:left;width:100%;margin:8px 0}
    .program-archive .answer:hover{background:#edf1df}
  `;
  document.head.append(style);
  window.openArchive = function () {
    const dialog = document.getElementById('dialog');
    const panel = document.getElementById('modal');
    const entries = Array.isArray(window.CATALOG) ? window.CATALOG : [];
    panel.innerHTML = '<section class="program-archive"><div class="eyebrow">COUNCIL RESEARCH DESK</div><h2>Program library</h2><p>Explore the NYU Furman Center’s Directory of NYC Housing Programs. Its records include city, state and federal programs used in New York City. ' + link({url:directory}, 'Visit the directory') + '</p><div class="catalog-bar"><button id="catalogBrowse">Browse programs</button><button id="catalogPlay">Council challenge</button></div><div id="catalogBody"></div></section>';
    if (!dialog.open) dialog.showModal();
    const get = id => panel.querySelector('#' + id);
    const body = get('catalogBody');
    let query = '', status = '', category = '', selectedCase = null, page = 0, deck = [], turn = 0, score = 0;
    function mode(play) {
      get('catalogBrowse').setAttribute('aria-pressed', String(!play));
      get('catalogPlay').setAttribute('aria-pressed', String(play));
    }
    function results() {
      const matches = entries.filter(e => (!status || status === e.status) && (!category || fields(e,'categories').includes(category)) && [e.name,e.status,...Object.keys(labels).flatMap(k=>fields(e,k))].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
      const start = page * 8;
      const pageEntries = matches.slice(start, start + 8);
      get('catalogResults').innerHTML = '<p role="status">' + (matches.length ? (start + 1) + '–' + (start + pageEntries.length) + ' of ' + matches.length + ' programs' : 'No matching programs. Try a shorter name or choose another status.') + '</p><ul class="catalog-list">' + pageEntries.map((e,i) => '<li><details><summary>'+safe(e.name)+'</summary><div class="catalog-status">'+safe(e.status)+'</div>'+facts(e)+link(e,'Read directory record')+'</details><button class="play-case" data-case="'+i+'" aria-label="Play this case: '+safe(e.name)+'">Play this case</button></li>').join('') + '</ul>' + (matches.length > 8 ? '<div class="catalog-pager"><button id="catalogPrev" '+(!page?'disabled':'')+'>← Previous</button><button id="catalogNext" '+(start+8>=matches.length?'disabled':'')+'>Next →</button></div>' : '');
      get('catalogResults').querySelectorAll('[data-case]').forEach(button=>{button.onclick=()=>{selectedCase=pageEntries[Number(button.dataset.case)];deck=caseQuestions(selectedCase,entries);turn=0;score=0;challenge();};});
      if (get('catalogPrev')) {
        get('catalogPrev').onclick = () => { page--; results(); };
        get('catalogNext').onclick = () => { page++; results(); };
      }
    }
    function browse() {
      mode(false);
      const statuses = [...new Set(entries.map(e=>e.status).filter(Boolean))].sort();
      const categories=[...new Set(entries.flatMap(e=>fields(e,'categories')))].sort();
      body.innerHTML = '<div class="catalog-filters"><label>Name, agency or keyword<input type="search" id="catalogQuery" placeholder="Search the directory"></label><label>Directory status<select id="catalogStatus"><option value="">All statuses</option>' + statuses.map(s => '<option>'+safe(s)+'</option>').join('') + '</select></label><label>Program category<select id="catalogCategory"><option value="">All categories</option>'+categories.map(c=>'<option>'+safe(c)+'</option>').join('')+'</select></label></div><div id="catalogResults"></div>';
      get('catalogCategory').value = category;
      get('catalogCategory').onchange = e => {category=e.target.value;page=0;results();};
      get('catalogQuery').value = query;
      get('catalogStatus').value = status;
      get('catalogQuery').oninput = e => { query=e.target.value; page=0; results(); };
      get('catalogStatus').onchange = e => { status=e.target.value; page=0; results(); };
      results();
    }
    function launch() {
      selectedCase=null;
      deck=shuffle(entries).slice(0,5).flatMap((e,i)=>{
        const questions=caseQuestions(e,entries);
        return questions.length ? [questions[i%questions.length]] : [];
      });
      turn=0; score=0; challenge();
    }
    function challenge() {
      mode(true);
      if (!deck.length) {body.innerHTML='<p>No verified status cards are available for this round.</p>'; return;}
      if (turn===deck.length) {
        body.innerHTML='<div class="case-file"><div class="eyebrow">BRIEFING COMPLETE</div><h3>'+score+' of '+deck.length+' decisions correct</h3><p>Your research helps the council decide which programs and agencies to investigate.</p></div>'+(selectedCase?'<button class="primary" id="catalogFile">File in council minutes</button> ':'')+'<button class="primary" id="catalogReplay">Draw another briefing</button>';
        if(get('catalogFile')) get('catalogFile').onclick=()=>{window.fileResearch(selectedCase); if(get('catalogFile')){get('catalogFile').disabled=true;get('catalogFile').textContent='Filed in council minutes';}};
        get('catalogReplay').onclick=launch;
        return;
      }
      const question=deck[turn], e=question.entry, answer=question.answer;
      body.innerHTML='<p>Decision '+(turn+1)+' of '+deck.length+' · '+score+' correct</p><div class="case-file"><div class="eyebrow">PROGRAM FILE</div><h3>'+safe(e.name)+'</h3><p>Directory status <b>'+safe(e.status)+'</b></p><details><summary>Inspect the program facts</summary>'+facts(e)+'</details>'+link(e,'Read the program record')+'</div><h3>'+safe(question.prompt)+'</h3><div id="catalogChoices"></div><div id="catalogVerdict" aria-live="polite"></div>';
      for(const option of shuffle(question.options)){
        const button=document.createElement('button');
        button.className='answer'; button.textContent=option;
        button.onclick=()=>{
          const correct=option===answer;
          if(correct)score++;
          turn++;
          get('catalogChoices').replaceChildren();
          get('catalogVerdict').innerHTML='<h3>'+(correct?'Correct. ':'Next time, choose “'+safe(answer)+'.”')+'</h3><p>'+safe(question.detail)+'</p><button class="primary" id="catalogContinue">'+(turn===deck.length?'See briefing score':'Next case →')+'</button>';
          get('catalogContinue').onclick=challenge;
          get('catalogContinue').focus();
        };
        get('catalogChoices').append(button);
      }
    }
    get('catalogBrowse').onclick=browse;
    get('catalogPlay').onclick=()=>{if(deck.length)challenge();else launch();};
    browse();
  };
})();

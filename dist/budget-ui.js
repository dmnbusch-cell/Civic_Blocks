// Council-desk budget controls, the full budget sheet, and the approval
// breakdown. Levers change the budget adopted at the end of this year.

function taxLimits(state = s) {
  const c = cities[state.level];
  return {
    lo: Math.max(c.baseRate + TAX_MIN, state.adoptedRate - TAX_MOVE),
    hi: Math.min(c.baseRate + TAX_MAX, state.adoptedRate + TAX_MOVE)
  };
}
function budgetLocked() { return s.year >= city().years || s.year > city().years; }
function adjustTax(delta) {
  if (budgetLocked()) return;
  const { lo, hi } = taxLimits();
  s.taxRate = Math.round(Math.max(lo, Math.min(hi, s.taxRate + delta)) * 100) / 100;
  render();
  if (by('dialog').open && by('modal').querySelector('.budget-sheet')) openBudget();
}
function setServiceCut(k) {
  if (budgetLocked() || !Number.isInteger(k) || !SERVICE_CUTS[k] && k !== 0) return;
  s.serviceCut = SERVICE_CUTS[k];
  render();
  if (by('dialog').open && by('modal').querySelector('.budget-sheet')) openBudget();
}
window.adjustTax = adjustTax;
window.setServiceCut = setServiceCut;

function ratingBadge(r) { return '<span class="rating r-' + r + '">' + r + '</span>'; }
function approvalTone(a) { return a >= 56 ? 'good' : a >= WIN_APPROVAL ? 'warn' : 'bad'; }

// Approval if the year ended now with the current levers and proposal.
function projectedApproval() {
  const preview=previewAgenda(s);
  return preview.ok?preview.working:null;
}

function budgetDeskHtml() {
  const c = city();
  if (s.year > c.years) return '';
  const locked = s.year >= c.years;
  const b = locked ? (s.fundedBudget || cityBudget(s, s.year)) : (validateAgenda(s).budget||nextBudget(s,null));
  const gap = validateAgenda(s).gap??0;
  const indicated = locked ? s.rating : indicatedRating(b, Math.max(0, gap));
  const lim = taxLimits();
  const el = nextElection();
  const outreachRow=b.outreach?'<tr><th>Rental outreach</th><td>−'+money(b.outreach)+'</td></tr>':'';
  const cutButtons = SERVICE_CUTS.map((cut, k) => '<button type="button" class="' + (s.serviceCut === cut ? 'on' : '') + '" aria-pressed="' + (s.serviceCut === cut) + '" onclick="setServiceCut(' + k + ')"' + (locked ? ' disabled' : '') + '>' + (cut ? '−' + Math.round(cut * 100) + '%' : 'Full') + '</button>').join('');
  let warn = '';
  if (!locked && gap < 0) warn = '<p class="budget-warn bad">' + (s.rating === 'B' ? 'The state fiscal monitor bars using reserves for recurring bills. ' : '') + 'Next year’s budget is ' + money(-gap) + ' short. Raise the tax rate or cut services before the year can end.</p>';
  else if (!locked && b.ds > 0 && indicated !== s.rating && RATINGS.indexOf(indicated) > RATINGS.indexOf(s.rating)) warn = '<p class="budget-warn warn">Coverage and unrestricted reserves indicate weaker credit than the current ' + s.rating + ' rating. Expect a downgrade to ' + RATINGS[RATINGS.indexOf(s.rating) + 1] + ' at year end.</p>';
  return '<div class="budget-desk"><div class="eyebrow">CITY BUDGET · ' + (locked ? 'YEAR ' + s.year + ' (FINAL)' : 'ADOPT FOR YEAR ' + (s.year + 1)) + '</div>' +
    '<div class="budget-row"><span>Property tax</span><span class="stepper"><button type="button" aria-label="Lower the tax rate" onclick="adjustTax(-' + TAX_STEP + ')"' + (locked || s.taxRate <= lim.lo ? ' disabled' : '') + '>−</button><b>' + s.taxRate.toFixed(2) + ' mills</b><button type="button" aria-label="Raise the tax rate" onclick="adjustTax(' + TAX_STEP + ')"' + (locked || s.taxRate >= lim.hi ? ' disabled' : '') + '>+</button></span></div>' +
    '<p class="budget-sub">Bills ' + billText(b.billChange) + ' vs. year 1' + (b.bondTax ? ' · includes '+money(b.bondTax)+' dedicated bond tax' : '') + (b.levy ? ' (includes levy)' : '') + ' · ' + money(c.taxBaseMillions / 1000 * TAX_STEP) + ' per ' + TAX_STEP + ' mill</p>' +
    (s.level===2&&!locked?'<p class="budget-sub">Above '+c.baseRate+' mills, half the extra property tax funds rental outreach, up to $1M. Each $250,000 can place one household in a vacant rental next year. Higher bills can raise rents and lower approval. At this rate, outreach gets '+money(b.outreach||0)+' for up to '+Math.floor((b.outreach||0)*4)+' placements.</p>':'')+
    '<div class="budget-row"><span>City services</span><span class="seg" role="group" aria-label="Service level">' + cutButtons + '</span></div>' +
    '<table class="budget-mini"><tr><th>Revenue</th><td>' + money(b.revenue) + '</td></tr><tr><th>Core services</th><td>−' + money(b.core) + '</td></tr><tr><th>Debt service</th><td>−' + money(b.ds) + '</td></tr>' + (b.transit ? '<tr><th>Transit contracts</th><td>−'+money(b.transit)+'</td></tr>' : '') + (b.infrastructure ? '<tr><th>Infrastructure operations</th><td>−'+money(b.infrastructure)+'</td></tr>' : '') + (b.services ? '<tr><th>Supportive services</th><td>−$1M</td></tr>' : '') + outreachRow + '<tr class="total"><th>To housing fund</th><td>' + money(b.deposit) + '</td></tr></table>' +
    '<p class="budget-sub">Coverage <b>' + coverageText(b.coverage) + '</b> · Rating ' + ratingBadge(s.rating) + (indicated !== s.rating ? ' → ' + ratingBadge(indicated) + ' indicated' : '') + ' · New bonds ' + rateFor(s.rating,s.marketSpread) + '</p>' +
    '<p class="budget-sub">Approval <b class="tone-' + approvalTone(s.approval) + '">' + s.approval + '%</b>' + (el ? ' · Election after year ' + el + ' (need ' + WIN_APPROVAL + '%)' : ' · No election left this term') + '</p>' +
    warn + '<button type="button" class="link" onclick="openBudget()">Budget, credit and approval details ↗</button></div>';
}

function renderBudgetDesk() {
  const box = by('budgetDesk');
  if (box) box.innerHTML = budgetDeskHtml();
}

function approvalTable(state = s) {
  const c = cities[state.level];
  const parts = approvalParts(state, completedYears(state));
  return '<table class="budget-table"><caption>Why residents feel the way they do</caption><tbody><tr><th scope="row">Starting goodwill</th><td>' + c.approval + '</td></tr>' +
    parts.map(([label, v]) => '<tr><th scope="row">' + htmlText(label) + '</th><td class="' + (v < 0 ? 'neg' : v > 0 ? 'pos' : '') + '">' + (v > 0 ? '+' : '') + v + '</td></tr>').join('') +
    '<tr class="total"><th scope="row">Approval</th><td>' + approvalScore(state, completedYears(state)) + '%</td></tr></tbody></table>';
}

function openBudget() {
  const c = city(), locked = s.year >= c.years;
  const b = locked ? (s.fundedBudget || cityBudget(s, Math.min(s.year, c.years))) : (validateAgenda(s).budget||nextBudget(s,null));
  const projection = s.mode==='city' || s.year > c.years ? null : projectedApproval();
  const ladder = RATINGS.map(r => '<tr' + (r === s.rating ? ' class="current"' : '') + '><th scope="row">' + ratingBadge(r) + '</th><td>' + (r === 'B' ? 'below ' + RATING_FLOOR.BB + '×' : '≥ ' + RATING_FLOOR[r] + '×') + '</td><td>' + rateFor(r) + '</td><td>' + (r === 'B' ? 'Market closed · state monitor' : DISTRESS[r] ? DISTRESS[r] + ' approval' : '—') + '</td></tr>').join('');
  const history = s.approvalHistory.length ? '<p>Approval by year: ' + s.approvalHistory.map(a => 'Y' + a.y + ' ' + a.approval + '%').join(' · ') + '</p>' : '';
  const elections = s.elections.length ? '<p>Elections: ' + s.elections.map(e => 'Year ' + e.y + ' · ' + e.approval + '% · ' + (e.won ? 'won' : 'lost')).join(' · ') + '</p>' : '';
  openModal('<section class="budget-sheet"><div class="eyebrow">CITY TREASURY · ' + htmlText(c.name) + '</div><h2>' + (locked ? 'Year ' + Math.min(s.year, c.years) + ' budget' : 'Budget for year ' + (s.year + 1)) + '</h2>' +
    '<p>The general fund covers core services, committed operations and bond payments. Whatever remains goes to the housing fund. Coverage is measured after all recurring operating commitments. Overlapping bonds add dedicated taxes. You can also adjust the general rate and services.</p>' +
    (locked ? '' : budgetDeskHtml().replace('<button type="button" class="link" onclick="openBudget()">Budget, credit and approval details ↗</button>', '')) +
    '<table class="budget-table"><caption>General fund · millions of dollars</caption><tbody>' +
    '<tr><th scope="row">Property tax (' + b.rate + ' mills on ' + money(c.taxBaseMillions) + ')</th><td>' + money(b.propertyTax) + '</td></tr>' +
    (b.bondTax ? '<tr><th>Dedicated bond property tax</th><td>'+money(b.bondTax)+'</td></tr>' : '') +
    '<tr><th scope="row">State aid, fees and other revenue</th><td>' + money(b.otherRevenue) + '</td></tr>' +
    (b.levy ? '<tr><th scope="row">Voter-approved housing levy</th><td>' + money(b.levy) + '</td></tr>' : '') +
    '<tr class="total"><th scope="row">Total revenue</th><td>' + money(b.revenue) + '</td></tr>' +
    '<tr><th scope="row">Core services' + (b.cut ? ' (' + Math.round(b.cut * 100) + '% cut)' : '') + '</th><td>−' + money(b.core) + '</td></tr>' +
    
    '<tr><th scope="row">Debt service on ' + s.bonds.length + ' bond' + (s.bonds.length === 1 ? '' : 's') + '</th><td>−' + money(b.ds) + '</td></tr>' +
    (b.transit ? '<tr><th>Transit contracts</th><td>−'+money(b.transit)+'</td></tr>' : '') + (b.infrastructure ? '<tr><th>Infrastructure operations</th><td>−'+money(b.infrastructure)+'</td></tr>' : '') + (b.services ? '<tr><th scope="row">Supportive housing services</th><td>−$1M</td></tr>' : '') +
    (b.outreach?'<tr><th scope="row">Rental outreach</th><td>−'+money(b.outreach)+'</td></tr>':'')+
    '<tr><th scope="row">Net recurring revenue before debt service</th><td>'+money(b.available)+'</td></tr>' + '<tr class="total"><th scope="row">Deposit to housing fund</th><td>' + money(b.deposit) + '</td></tr></tbody></table>' +
    '<h3>Debt service coverage: ' + coverageText(b.coverage) + '</h3><p>Coverage divides recurring revenue remaining after core services, supportive housing, transit and infrastructure operating commitments by annual bond payments. Restricted developer receipts are excluded. Rating agencies review it every year, along with reserves: a housing fund below ' + Math.round(RESERVE_FLOOR * 100) + '% of revenue (' + money(round3(RESERVE_FLOOR * b.revenue)) + ') costs one notch. A weak budget means one notch down at year end. An upgrade takes two strong budgets in a row. Issued bonds keep their fixed rate; only new borrowing gets more expensive.</p>' +
    '<table class="budget-table"><thead><tr><th>Rating</th><th>Coverage floor</th><th>Base rate</th><th>Consequence</th></tr></thead><tbody>' + ladder + '</tbody></table>' +
    (s.mode==='city'?'<p>New issues use this year’s market quote. Future rates may move 0.25 percentage points above or below the rating table. Existing contracts stay fixed.</p>':'')+
    '<h3>Approval</h3>' + approvalTable() +
    (projection ? '<p><b>Budget and agenda estimate before this year’s fieldwork:</b> approval about ' + projection.approval + '%, rating ' + projection.rating + (projection.lost ? '. <b>The council would lose the election.</b>' : '.') + '</p>' : '') +
    '<p>Elections are held after every fourth year. The council needs ' + WIN_APPROVAL + '% approval to stay in office. Field visits count for four years and can move approval by up to 6 points in either direction. When people lose their homes, they get a temporary place through the next vote. If they still need shelter then, homelessness lowers approval even if taxes stay the same. Residents dislike higher tax bills, service cuts, rush-hour congestion, missed deliveries, renters squeezed at renewal and a growing waiting list. The model estimates exposure among occupied affordable homes and waiting households. Traffic, water, schools and services share one impact, weighted 35%, 25%, 20% and 20%. A quarter of last year’s standing conditions carries forward. News fades by half each year. Tax bills more than 10% above the starting bill add financial strain. When debt takes over half of revenue after core services, residents see less room for future choices.</p>' + history + elections +
    '<p class="bond-note">All amounts, ratings and reactions are fictional teaching assumptions.</p></section>');
  dictionary.teach("Debt service", "Debt service coverage");
}
window.openBudget = openBudget;

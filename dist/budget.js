// City budget, credit and approval model. All money is in millions of dollars.
//
// General fund each year:
//   property tax (mills × taxable base) + other revenue + housing levy
//   − core city services (police, fire, parks, sanitation; cuttable)
//   = net revenue available for debt service
//   − debt service on housing bonds (paid first, by law)
//   − committed supportive services
//   = deposit to the housing fund (the treasury the council spends from)
// An additional overlapping issue carries a dedicated property tax. If commitments outgrow revenue, the
// council must raise the tax rate or cut services before the year can end.
//
// Debt service coverage = net revenue available / debt service. Rating
// agencies review the adopted budget every year: one notch down when
// coverage or reserves fall below the current rating's floor, one notch up
// after two straight years above the next rating's floor. New bonds are
// priced at the city's current rating; issued bonds keep their fixed rate.
//
// Approval is a transparent sum of standing conditions (taxes, service cuts,
// traffic, missed deliveries, rent burden, the waiting list) plus reactions
// to recent events that fade by half each year. Elections are held at the
// end of every fourth year; below 51% the council is voted out.
// All values are fictional teaching assumptions.

const RATINGS = ['AA', 'A', 'BBB', 'BB', 'B'];
const RATING_RATE = { AA: 0.0375, A: 0.0425, BBB: 0.05, BB: 0.065, B: 0.085 };
// Minimum coverage that supports each rating (B is anything lower).
const RATING_FLOOR = { AA: 2.5, A: 1.75, BBB: 1.35, BB: 1.1, B: 0 };
const RESERVE_FLOOR = 0.05; // housing fund balance as a share of revenue
// $8M finances 22 homes outright (~$364k each) with no tax-credit equity.
const BOND = { principal: 8, term: 20, homes: 22, urgent: 20 };
// Below investment grade, residents read fiscal-distress headlines every year.
const DISTRESS = { BB: -4, B: -8 };
const TAX_STEP = 0.25, TAX_MOVE = 1, TAX_MIN = -2, TAX_MAX = 5; // mills, relative to the city's base rate
const SERVICE_CUTS = [0, 0.05, 0.1, 0.15];
const ELECTION_EVERY = 4, WIN_APPROVAL = 56;
const round3 = n => Math.round(n * 1000) / 1000;

function levelPayment(principal, rate, term) {
  return round3(principal * rate / (1 - Math.pow(1 + rate, -term)));
}
function newBond(year, d, rating, issues = [], principal = BOND.principal, purpose = 'housing', project = null, spread = 0) {
  const rate = RATING_RATE[rating]+spread;
  const dedicatedTax = issues.some(issue => year + 1 > issue.year && year + 1 <= issue.year + issue.term);
  return { year, d, dedicatedTax, principal, rate, term: BOND.term, payment: levelPayment(principal, rate, BOND.term), rating, purpose, project };
}
function housingIssue(state,d=state.d){
  return newBond(state.year,d,state.rating,state.bonds,BOND.principal,'housing',null,state.marketSpread);
}
// Saves from before this model used five $1M payments on each $4M issue.
function normalizeBond(b) {
  if (Number.isFinite(b.payment)) return b;
  return { year: b.year, d: b.d, principal: 4, rate: 0.0793, term: 5, payment: 1, rating: 'A', legacy: true };
}
function debtService(year, issues) {
  return round3(sum(issues.filter(b => year > b.year && year <= b.year + b.term).map(b => b.payment)));
}
// Principal still owed after the payments due through `year`.
function bondBalance(b, year) {
  const k = Math.max(0, Math.min(b.term, year - b.year));
  if (b.rate === 0) return b.principal * (1 - k / b.term);
  const g = Math.pow(1 + b.rate, k);
  return Math.max(0, b.principal * g - b.payment * (g - 1) / b.rate);
}
function outstanding(state, year) {
  return round3(sum(state.bonds.map(b => bondBalance(b, year))));
}
function baseTax(c) { return c.baseRate * c.taxBaseMillions / 1000; }

// The budget for `year` under the state's current levers and commitments.
function cityBudget(state, year, over = {}) {
  const c = cities[state.level];
  const rate = over.taxRate ?? state.taxRate, cut = over.serviceCut ?? state.serviceCut;
  const levyOn = over.levy ?? state.levy, issues = over.bonds ?? state.bonds, servicesOn = over.services ?? state.services;
  const propertyTax = round3(rate * c.taxBaseMillions / 1000);
  const levy = levyOn && year <= c.years ? 1 : 0;
  const bondTax = debtService(year, issues.filter(issue => issue.dedicatedTax));
  const revenue = round3(propertyTax + c.otherRevenue + levy + bondTax);
  const core = round3(c.coreServices * (1 - cut));
  const ds = debtService(year, issues);
  const services = servicesOn ? 1 : 0;
  
  const transit = over.transit ?? sum((state.busPlan || []).map(id => id === null ? 0 : policies[id].cost));
  const infrastructure=over.infrastructure ?? infrastructureOperating(state,year);
  // Grandhaven dedicates half of additional rate revenue to a rental
  // search contract, up to one $1M team. Levies and bond taxes are separate.
  const outreach = state.level===2 ? Math.min(1,Math.max(0,round3((propertyTax-baseTax(c))/2))) : 0;
  const available = round3(revenue - core - services - transit - infrastructure - outreach);
  const deposit = round3(available - ds);
  const coverage = ds > 0 ? available / ds : Infinity;
  const base = baseTax(c);
  return {
    year, rate, cut, propertyTax, otherRevenue: c.otherRevenue, levy, bondTax, revenue, core, ds, services, transit, infrastructure, outreach, available, deposit, coverage,
    taxAbove: round3(Math.max(0, propertyTax + bondTax - base) + levy),
    billChange: (propertyTax + levy + bondTax) / base - 1
  };
}
// The next budget if the pending proposal passes.
function proposalOverrides(state, i) {
  const over = {};
  if(infrastructurePolicy(i)||infrastructureBondPolicy(i))over.infrastructure=infrastructureOperating(state,state.year+1)+infrastructurePlans[infrastructureBasePolicy(i)].annual;
  if(infrastructureBondPolicy(i))over.bonds=[...state.bonds,infrastructureBond(state,i)];
  if (i >= 20 && i <= 22) over.transit = cityBudget(state,state.year).transit + policies[i].cost;
  if (i === 4) over.levy = true;
  if (i === 15) over.levy = false;
  if (i === 8) over.services = true;
  if (i === 5) over.bonds = [...state.bonds, housingIssue(state)];
  return over;
}
function nextBudget(state = s, i = state.proposal) {
  return cityBudget(state, state.year + 1, proposalOverrides(state, i));
}
// Cash left after this year's vote and next year's deposit. Negative means
// the council must raise taxes or cut services before the year can end.
function budgetGap(state = s, i = state.proposal) {
  const c = cities[state.level];
  if (state.year >= c.years) return 0;
  const cost = i === null || i === undefined ? 0 : price(i);
  const next = nextBudget(state, i);
  // At a B rating, a state fiscal monitor bars using reserves for recurring bills.
  if (state.rating === 'B' && next.deposit < 0) return round3(Math.min(next.deposit, state.cash - cost + next.deposit));
  return round3(state.cash - cost + next.deposit);
}
function indicatedRating(budget, cash) {
  let notch = budget.available < 0 ? RATINGS.length-1 : RATINGS.findIndex(r => budget.coverage >= RATING_FLOOR[r]);
  if (notch < 0) notch = RATINGS.length - 1;
  if (cash < RESERVE_FLOOR * budget.revenue) notch = Math.min(RATINGS.length - 1, notch + 1);
  return RATINGS[notch];
}
function rateFor(rating,spread=0) { return ((RATING_RATE[rating]+spread) * 100).toFixed(2).replace(/0$/, '') + '%'; }
function coverageText(x) { return Number.isFinite(x) ? x.toFixed(2) + '×' : 'no debt'; }
function billText(change) {
  const pct = Math.round(change * 1000) / 10;
  return (pct > 0 ? '+' : '') + pct + '%';
}
// Taxes needed (in mills) to bring next year's coverage back to `target`.
function millsForCoverage(state, budget, target) {
  if (!(budget.ds > 0) || budget.coverage >= target) return 0;
  const c = cities[state.level];
  const shortfall = target * budget.ds - budget.available;
  return Math.ceil(shortfall / (c.taxBaseMillions / 1000) / TAX_STEP) * TAX_STEP;
}

// --- Approval ---------------------------------------------------------------

function eventEffect(state, e, year) { return e.value * Math.pow(0.5, Math.max(0, year - e.y)); }
// Fictional issue weights, not counts of distinct voters. Travel, utility,
// school and service disruptions overlap in the same growing neighborhoods.
const sentiment={memory:.25,billThreshold:.1,billStress:140,flexibility:30,committedShare:.5,exposureScale:65,weights:[.35,.25,.2,.2],supply:12,needShare:1/3};
function capacityExperience(state,year){
 const c=cities[state.level],systems=infrastructureSurvey(state,year);
 const travel=c.names.map((_,d)=>corridor(state,d,Math.max(year,1)));
 const overflow=sum(travel.map(t=>t.overflow));
 // Unserved trip and student counts are converted to household equivalents
 // using the same demand assumptions as the corridor and school models.
 const exposures=[sum(travel.map((t,d)=>Math.min(state.newHomes[d],t.overflow/.75))),
  ...systems.map(r=>Math.min(sum(state.newHomes),r.gap*(r.id==='school'?4:1)))];
 const labels=['Rush-hour traffic ('+overflow+' excess trips)',...systems.map(r=>r.name+' ('+r.gap+' unserved)')];
 const households=Math.max(1,state.stock+sum(state.need));
 return exposures.map((n,k)=>[labels[k]+' · '+Math.round(100*n/households)+'% exposed',
  -sentiment.exposureScale*sentiment.weights[k]*n/households]);
}
function sentimentReport(state, year = Math.min(state.year - 1, cities[state.level].years), visit) {
  const c = cities[state.level];
  const budget = state.fundedBudget || cityBudget(state, Math.max(1, year));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const parts = [];
  const base = baseTax(c), council = (budget.propertyTax / base - 1) * 100, levyPct = budget.levy / base * 100;
  parts.push(['Property-tax rate (' + billText(budget.propertyTax / base - 1) + ' vs. start)', council > 0 ? -0.4 * council : -0.2 * council]);
  const pledgedTax = debtService(year + 1, state.bonds.filter(issue => issue.dedicatedTax));
  if (pledgedTax) parts.push(['Additional bond property tax (' + money(pledgedTax) + ' annually)', -Math.max(1, 40 * pledgedTax / base)]);
  // A fixed payment consumes room for future decisions even when a dedicated
  // tax covers it. Show the fraction, separately from the tax bill itself.
  if(budget.ds>0){
    const share=budget.ds/Math.max(budget.ds,budget.revenue-budget.core);
    const pressure=Math.max(0,share-sentiment.committedShare)/(1-sentiment.committedShare);
    parts.push(['Debt takes '+Math.round(100*share)+'% of revenue after core services',-sentiment.flexibility*pressure]);
  }
  const increase=budget.billChange;
  if(increase>sentiment.billThreshold)parts.push(['Tax bill strain above 10% growth ('+billText(increase)+' total)',-sentiment.billStress*(increase-sentiment.billThreshold)]);
  if (levyPct) parts.push(['Voter-approved housing levy (+' + Math.round(levyPct * 10) / 10 + '% on bills)', -0.2 * levyPct]);
  parts.push(['City services' + (budget.cut ? ' (' + Math.round(budget.cut * 100) + '% cut)' : ''), -90 * budget.cut]);
  parts.push(...capacityExperience(state,year));
  const missed = sum(c.names.map((_, d) => curbSurvey(state, d).shortfall));
  parts.push(['Deliveries without a curb slot (' + missed + ')', clamp(-0.5 * missed, -5, 0)]);
  const rent = sum(state.rentNeed);
  parts.push(['Renters squeezed at renewal (' + rent + ')', clamp(-1.5 / c.names.length * rent, -12, 0)]);
  if (DISTRESS[state.rating]) parts.push(['Fiscal-distress headlines (' + state.rating + ' rating)', DISTRESS[state.rating]]);
  // Squeezed renters are scored on their own line above, so the waiting
  // list here is the urgent list only.
  const start = sum(c.need), now = sum(state.need);
  parts.push(['Urgent waiting list (' + start + ' → ' + now + ')', clamp((start - now) * 24 / start, -12, 12)]);
  const {homeless}=housingStatus(state,year);
  if(homeless)parts.push(['Households experiencing homelessness ('+homeless+')',-Math.min(12,homeless*42/start)]);
  // Durable benefit of net affordable stock, separate from urgent-list placements.
  const netHomes=Math.max(0,state.stock-c.stock),stockTarget=start*sentiment.needShare;
  parts.push(['Net affordable housing supply ('+netHomes+' added)',sentiment.supply*Math.min(1,netHomes/stockTarget)]);
  const prior=state.approvalHistory.find(h=>h.y===year-1);
  // Blend standing conditions only. Displacement, closures and other news
  // already have their own half-life and hit immediately.
  const standing=sum(parts.map(p=>p[1]));
  if(Number.isFinite(prior?.standing))parts.push(['Previous year’s conditions (25% weight)',sentiment.memory*(prior.standing-standing)]);
  // Visits represent how the council puts its policies into practice.
  // Keep a rolling four-year record, separate from short-lived news.
  const visits = state.history.filter(r => Number.isFinite(r.visit?.value) && r.y <= year && r.y > year-ELECTION_EVERY);
  const impact = sum(visits.map(r=>r.visit.value)) + (visit?.value || 0);
  if(impact)parts.push(['Field visits · last four years',clamp(impact,-6,6)]);
  const recent = new Map();
  for (const e of state.events) {
    const v = eventEffect(state, e, year);
    if (Math.abs(v) >= 0.2) recent.set(e.label, (recent.get(e.label) || 0) + v);
  }
  for (const [label, v] of recent) parts.push([label, v]);
  const rows=parts.map(([label,v])=>[label,Math.round(v*10)/10]).filter(([,v],k)=>v!==0||k<2);
  const total=c.approval+sum(rows.map(p=>p[1]));
  if(total<0||total>100)rows.push(['Approval scale (0–100%)',round3(clamp(total,0,100)-total)]);
  return {rows,standing,approval:Math.round(clamp(total,0,100))};
}
function approvalParts(state,year){return sentimentReport(state,year).rows}
function approvalScore(state,year){return sentimentReport(state,year).approval}
function nextElection(state = s) {
  const c = cities[state.level];
  const y = Math.ceil(Math.max(1, Math.min(state.year, c.years)) / ELECTION_EVERY) * ELECTION_EVERY;
  return y <= c.years ? y : null;
}
function completedYears(state = s) {
  const c = cities[state.level];
  return state.lost ? state.lost.y : Math.min(state.year - 1, c.years);
}
// Event weights are written for Bayfield's 300 affordable homes and shrink
// in proportion for a larger city, where one building is less of the news.
function cityScale(state) { return 300 / cities[state.level].stock; }
function addEvent(state, label, value) {
  if (value) state.events.push({ y: state.year, label, value: Math.round(value * 10) / 10 });
}

// Year-end budget adoption, rating review, approval and election. Runs at
// the end of advanceSimulation. Returns notes for the council minutes.
function settleBudget(state,visit) {
  const c = cities[state.level], y = state.year, notes = [];
  let budget = null;
  if (y < c.years) {
    budget = cityBudget(state, y + 1);
    // Forecasts and safety net: if a projected council leaves a deficit,
    // state law forces a tax increase that balances the budget.
    const short = state.rating === 'B' ? Math.min(budget.deposit, state.cash + budget.deposit) : state.cash + budget.deposit;
    if (short < 0) {
      const need = -short;
      const mills = Math.ceil(need / (c.taxBaseMillions / 1000) / TAX_STEP) * TAX_STEP;
      state.taxRate = round3(state.taxRate + mills);
      budget = cityBudget(state, y + 1);
      addEvent(state, 'Emergency tax increase', -3);
      notes.push('The budget could not cover debt service and commitments. State law forced a ' + mills + '-mill emergency tax increase.');
    }
    state.cash = round3(state.cash + budget.deposit);
    state.fundedBudget = budget;
    state.adoptedRate = state.taxRate;
    notes.push('Year ' + (y + 1) + ' budget: ' + money(budget.revenue) + ' revenue (' + state.taxRate + ' mills, bills ' + billText(budget.billChange) + ' vs. start), ' +
      money(budget.core) + ' core services' + (budget.cut ? ' after a ' + Math.round(budget.cut * 100) + '% cut' : '') + ', ' + money(budget.ds) + ' debt service' +
      (budget.outreach ? ', '+money(budget.outreach)+' for rental outreach' : '') + (budget.services ? ', $1M supportive services' : '') + (budget.transit ? ', '+money(budget.transit)+' transit contracts' : '') + (budget.infrastructure ? ', '+money(budget.infrastructure)+' infrastructure operations' : '') + '. Coverage ' + coverageText(budget.coverage) + '. ' + money(budget.deposit) + ' goes to the housing fund.');
    // Rating review.
    const target = indicatedRating(budget, state.cash);
    const cur = RATINGS.indexOf(state.rating), want = RATINGS.indexOf(target);
    if (want > cur) {
      const from = state.rating;
      state.rating = RATINGS[cur + 1];
      state.upgradeWatch = 0;
      addEvent(state, 'Credit downgrade headlines', -4);
      notes.push('Rating agencies downgraded the city from ' + from + ' to ' + state.rating + '. New bonds would now cost ' + rateFor(state.rating,state.marketSpread) + ' a year.' + (state.rating === 'B' ? ' Investors will not buy new city bonds at this rating.' : ''));
    } else if (want < cur) {
      state.upgradeWatch = (state.upgradeWatch || 0) + 1;
      if (state.upgradeWatch >= 2) {
        const from = state.rating;
        state.rating = RATINGS[cur - 1];
        state.upgradeWatch = 0;
        addEvent(state, 'Credit upgrade', 2);
        notes.push('Two strong budgets in a row earned an upgrade from ' + from + ' to ' + state.rating + '. New bonds would cost ' + rateFor(state.rating,state.marketSpread) + '.');
      } else notes.push('Rating agencies placed the city’s ' + state.rating + ' rating on positive outlook.');
    } else {
      state.upgradeWatch = 0;
      if (budget.ds > 0 && budget.coverage < RATING_FLOOR[state.rating] * 1.15 && state.rating !== 'B') notes.push('Rating agencies warned that coverage is close to the floor for an ' + state.rating + ' rating.');
    }
  }
  const {approval,standing} = sentimentReport(state, y, visit);
  state.approval = approval;
  state.approvalHistory.push({ y, approval, standing });
  if (y % ELECTION_EVERY === 0) {
    const won = approval >= WIN_APPROVAL;
    state.elections.push({ y, approval, won });
    notes.push('Election: the council ' + (won ? 'won re-election with ' : 'lost with only ') + approval + '% approval (' + WIN_APPROVAL + '% needed).');
    if (!won) state.lost = { y, approval };
  }
  return { notes, budget };
}

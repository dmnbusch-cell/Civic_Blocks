// One source for the short introductions and the full advisor dictionary.
// Entries contain a meaning, a concrete example, and optional search terms.
const dictionary = (() => {
  const words = {
    'Accessible home': ['A home someone can get into and use safely.', 'An elevator can help a neighbor who uses a wheelchair reach the third floor.'],
    'Affordable housing': ['Homes that leave people enough money for other needs, like food and clothes.', 'A lower rent could let a family pay for both their home and groceries.', 'affordable homes'],
    'Affordable stock': ['All the affordable homes that are open in your city.', 'If 10 homes open and 3 close, the stock grows by 7. Homes still being built do not count yet.', 'housing supply'],
    'Agenda': ['The list of plans the council will vote on.', 'You can put repairs first and a new building second. The city does them in that order.'],
    'Approval': ['The share of people who support your council.', 'At 60% approval, about 60 out of 100 people support you. You need at least 56% to win an election here.'],
    'Appropriation': ['Money the council agrees to spend on a certain job.', 'The council can set aside money to help renters pay a rent increase.'],
    'Bond': ['A way for the city to borrow money. It promises to pay it back with extra money called interest.', 'A housing bond can pay for apartments now. Future budgets must cover the payments.', 'municipal bonds housing capital bond borrowing debt'],
    'Budget': ['A plan for how much money will come in and how to spend it.', 'If you have $5 million and spend $3 million, you have $2 million left. The game writes that as $2M.', 'financing'],
    'Capacity': ['How much something can handle.', 'A school with 20 open seats is 5 seats short if 25 new students arrive.'],
    'Capital plan': ['A plan for big projects that last a long time.', 'You could plan to build apartments now and expand the water system next year.', 'multi-year'],
    'Closure': ['When a home has to shut because it is unsafe.', 'Fixing a broken heating system can keep a building open.', 'closures closed at risk'],
    'Corridor': ['A route people travel along.', 'The road and bus stops between a neighborhood and the station form a travel corridor.', 'traffic congestion'],
    'Council': ['A group of people who make decisions for a city.', 'Your council votes on how to spend money on homes.', 'civic'],
    'Credit rating': ['A grade that tells lenders how likely the city is to pay them back.', 'A lower grade can make the next loan cost more. It does not change the rate on an old loan.', 'downgrade upgrade AA BBB'],
    'Curb': ['The edge of a street next to the sidewalk.', 'A delivery truck and a bus might need the same space along the curb.'],
    'Debt service': ['The money due on loans, including interest.', 'The city pays this bill before putting money into the housing fund.', 'bond payments'],
    'Debt service coverage': ['How many times the city could pay its loan bill with the money left after other regular costs.', 'With $2 million left and $1 million due, coverage is 2×. That means twice as much as needed.', 'coverage floor'],
    'Developer contribution': ['Money a builder pays the city to help cover new public services.', 'A builder might help pay for water pipes when new homes open. A high fee can make building too costly.', 'restricted receipts feasibility'],
    'Displacement': ['When people have to leave their homes even though they want to stay.', 'If a builder tears down two occupied homes, the people living there need somewhere else to live.', 'displaced redevelopment'],
    'District': ['One part of a city.', 'Old Town is a district in Bayfield. Pick it on the map to see who needs help.', 'neighborhood'],
    'Economic development': ['Helping businesses grow and people find work.', 'A new bus route can help workers reach jobs and customers reach shops.'],
    'Election': ['When people vote to choose who will represent them.', 'Every four years, voters decide if your council gets to stay.'],
    'Fiscal stewardship': ['Taking care of public money.', 'An advisor who cares about this checks whether the city can still pay next year’s bills after a big purchase.'],
    'Forecast': ['A best guess about what might happen.', 'A forecast might show 24 new homes next year. A building delay could change that.', 'prediction projection outlook'],
    'General fund': ['The main pot of money a city uses for everyday work.', 'Your city pays for basic services from this pot before putting money toward housing.', 'core services'],
    'Grant': ['Money given for a certain job that usually does not need to be paid back.', 'A grant can help a family pay the cost of moving in.'],
    'Hearing': ['A meeting where people speak to the council before it decides.', 'At town hall you hear from residents who need different kinds of help.', 'testimony town hall'],
    'Homelessness': ['When people have no safe, steady place to live.', 'If a building closes, a family might stay with friends for a while. When that stay ends, they may need a shelter until they find a home.', 'homeless unhoused temporary housing'],
    'Household': ['One person or a group of people who live together in one home.', 'A person living alone counts as one household. So does a family of five.', 'households in need'],
    'Housing access': ['How easy it is for people to find and move into a home they can afford.', 'A family may have money for rent but need help finding a home near school.'],
    'Housing fund': ['Money the city has set aside for homes.', 'You can use this money for repairs or save it for a bigger project.', 'cash treasury'],
    'Infrastructure': ['Things a city builds so people can live and work there.', 'New apartments may need more water pipes, school rooms or bus routes.', 'municipal services'],
    'Inspection': ['A check to see if a building is safe.', 'An inspector might check whether the heat works in winter.'],
    'Interest': ['Extra money paid for borrowing.', 'At 5% a year, borrowing $100 for one year costs $5 extra if you repay it all at the end.', 'rate quote'],
    'Land bank': ['A program that holds land until it can be put to use.', 'Buying a lot today can make it cheaper to build homes later. Nobody can move in yet.', 'parcel vacant site'],
    'Landlord': ['A person or group that rents a home to someone.', 'A landlord can agree to rent an apartment to a family with a voucher.', 'owner outreach'],
    'Lease': ['An agreement to rent a home.', 'A lease can say how much rent you pay and how long you can stay.', 'leasing lease-up'],
    'Levy': ['A tax the city collects for a purpose.', 'If voters approve the housing levy, the city gets more money for homes each year.', 'housing levy'],
    'Ledger': ['A record of money coming in or going out.', 'The housing bond ledger shows how much the city borrowed and when payments are due.'],
    'Loading bay': ['A spot where vehicles can stop to pick up or drop off goods.', 'A shop may need this space for food deliveries before it opens.'],
    'Mill': ['A unit for property tax. One mill is $1 of tax for every $1,000 of taxable value.', 'On a home worth $100,000 for taxes, one extra mill adds $100 a year.', 'mills tax rate'],
    'Minutes': ['A written record of what happened at a meeting.', 'Open Council minutes to see what you voted for last year.'],
    'Mixed-income zoning': ['Rules for what can be built that make room for people who earn different amounts.', 'A builder may have to include lower-rent homes in a new building.', 'rezoning rezone land use'],
    'Neighborhood stability': ['When people can keep living in their community as things change.', 'Keeping rents affordable can help children stay near their friends and school.'],
    'Operating subsidy': ['Money that helps a building pay everyday bills.', 'If low rents do not cover heat and repairs, the city can help pay the difference.', 'subsidies operating costs'],
    'Peak trips': ['Trips people take at the busiest time of day.', 'A delivery after the morning rush is off peak. It leaves more road space for people going to work.', 'peak hour commute'],
    'Policy': ['A rule or plan the city uses to solve a problem.', 'Helping renters with deposits is one policy your council can choose.', 'policies proposal motion'],
    'Preservation': ['Keeping existing homes safe and affordable.', 'Repairing a roof can protect ten homes without adding a new one.', 'preserve rehabilitation'],
    'Principal': ['The amount borrowed that still needs to be paid back, without interest.', 'If the city borrows $8 million and pays back $1 million of principal, it still owes $7 million.'],
    'Property tax': ['Money owners pay based on the value of land and buildings.', 'A city can use property taxes to pay for schools and other services.', 'taxable base'],
    'Relocation': ['Moving people to a different place to live.', 'During repairs, tenants might stay nearby for a week and then come home.', 'temporary homes'],
    'Renewal': ['Agreeing to keep renting when a lease ends.', 'The landlord may ask for a different rent when the lease starts again.', 'rent increase'],
    'Reserve': ['Money saved for later.', 'A city can save for a surprise repair. A restricted reserve can only pay for certain jobs.', 'reserves'],
    'Resilience': ['How well something can handle a problem and bounce back.', 'A water system with a backup pump can keep working if one pump breaks.', 'infrastructure resilience'],
    'Retrofit': ['Changing something already built so it works better.', 'Widening a doorway can make room for a wheelchair.'],
    'Revenue': ['Money coming in before the city pays its bills.', 'Taxes and fees bring in revenue. Money that comes in again each year is recurring revenue.'],
    'Scenario': ['A version of what might happen if you make a certain choice.', 'Compare a plan that raises taxes with one that cuts services before you vote.'],
    'Security deposit': ['Money a renter gives the landlord at the start of a lease. The renter can get it back when they move out.', 'A family may have enough for monthly rent but need help paying this first cost.', 'move-in'],
    'Staff point': ['A way to count how much work your city team can do this year.', 'You have three points each year. A two-point project leaves one point for another job.', 'staff pts'],
    'Supportive housing': ['A home that comes with extra help for the people living there.', 'A resident might get help making doctor visits. The city keeps paying for that help after the building opens.'],
    'Tax-credit apartments': ['Homes with lower rents built with help from people who get to pay less tax.', 'Your city adds the last bit of money needed to build the apartments. Families wait while workers build them.', 'tax credits LIHTC'],
    'Tenant': ['Someone who rents a home.', 'If you pay a landlord to live in an apartment, you are a tenant.', 'renter'],
    'Term': ['The time you spend in office making decisions for the city.', 'In Bayfield you can lead for eight years if voters keep choosing your council.'],
    'Transit': ['Ways people ride together around a city, like buses or trains.', 'A bus lane can help a bus pass a line of cars.', 'priority lane shuttle'],
    'Urgent list': ['The households in your city that need housing help right away.', 'When a family finds a home it can afford, it can leave the list.', 'waiting list'],
    'Vacancy': ['An empty home that someone can move into.', 'If every apartment is taken, there are no vacancies. A family may still have to wait.', 'vacant vacancies listings'],
    'Voucher': ['Help that pays part of a family’s rent.', 'A family with a voucher still needs to find an available home and sign a lease.', 'rental assistance housing choice vouchers']
  };

  // Same policy IDs as the workshop and the town hall's candidate list.
  const policyWords = [
    'Voucher', 'Tax-credit apartments', 'Mixed-income zoning', 'Inspection',
    'Levy', 'Bond', 'Operating subsidy', 'Land bank', 'Supportive housing',
    'Preservation', 'Peak trips', 'Transit', 'Landlord', 'Security deposit',
    'Lease', 'Levy', 'Renewal', 'Loading bay', 'Peak trips', 'Curb',
    'Transit', 'Peak trips', 'Transit', 'Relocation', 'Tenant', 'Accessible home',
    'Retrofit', 'Relocation'
  ];
  function policyWord(i) {
    if (citywideGrant(i)) return 'Preservation';
    if (infrastructurePolicy(i)) return 'Infrastructure';
    if (infrastructureBondPolicy(i)) return 'Bond';
    if (contributionPolicy(i)) return 'Developer contribution';
    return policyWords[i];
  }

  const names = Object.keys(words).sort();
  const seenKey = 'civicWordsSeen1';
  const seen = new Set((advisorRead(seenKey) || '').split('|').filter(name => names.includes(name)));
  const book = by('dictionary');
  const cards = by('wordCards');
  const search = by('wordSearch');
  const toggle = by('wordTips');
  toggle.checked = advisorRead('civicWordTips') !== 'off';
  toggle.onchange = () => advisorStore('civicWordTips', toggle.checked ? 'on' : 'off');

  function showCards(list) {
    cards.innerHTML = list.map(name => {
      const [meaning, example] = words[name];
      return '<article><h3>' + htmlText(name) + '</h3><p>' + htmlText(meaning) +
        '</p><p class="example">' + htmlText(example) + '</p></article>';
    }).join('') || '<p>No words found. Try a shorter word or clear the search.</p>';
    cards.scrollTop = 0;
  }

  function normalize(text) {
    return text.toLowerCase().replace(/[- ]+/g, ' ').trim();
  }
  function filter() {
    const q = normalize(search.value);
    // Prefer direct matches, then let kids search by a word they remember from an example.
    const exact = names.find(name => normalize(name) === q);
    const matches = exact ? [exact] : names.filter(name => normalize(name + ' ' + (words[name][2] || '')).includes(q));
    if (!matches.length) {
      matches.push(...names.filter(name => normalize(words[name].join(' ')).includes(q)));
    }
    by('recentWords').hidden = !!q || !seen.size;
    by('wordCount').textContent = matches.length + (matches.length === 1 ? ' word' : ' words');
    showCards(matches);
  }
  search.oninput = filter;
  by('recentWords').onclick = event => {
    if (event.target.tagName !== 'BUTTON') return;
    search.value = event.target.textContent;
    filter();
    search.focus();
  };

  function show(lesson) {
    const a = advisor();
    by('wordGuide').innerHTML = a ? advisorFaceTag(a.id, 42) + htmlText(a.name) : 'Civic Blocks';
    mountAdvisorFaces(book);
    by('wordTitle').textContent = lesson ? 'Before you decide' : 'Game dictionary';
    by('wordLookup').hidden = lesson;
    by('allWords').hidden = !lesson;
    by('wordDone').textContent = lesson ? 'Got it →' : 'Back to game';
    if (!book.open) book.showModal();
    book.scrollTop = 0;
    by('wordTitle').focus({preventScroll:true});
  }
  function open() {
    search.value = '';
    by('recentWords').innerHTML = 'Seen lately ' + [...seen].reverse().slice(0, 3)
      .map(name => '<button type="button">' + htmlText(name) + '</button>').join('');
    filter();
    show(false);
  }
  by('allWords').onclick = open;
  by('wordDone').onclick = () => book.close();

  // Only introduce the words attached to this choice. Never queue a second popup.
  function teach(...terms) {
    if (!toggle.checked || book.open) return;
    const fresh = [...new Set(terms)].filter(name => words[name] && !seen.has(name)).slice(0, 2);
    if (!fresh.length) return;
    showCards(fresh);
    show(true);
    fresh.forEach(name => seen.add(name));
    advisorStore(seenKey, [...seen].join('|'));
  }
  function teachPolicies(...ids) {
    teach(...ids.map(policyWord));
  }

  by('finances').querySelector('summary').addEventListener('click', () => {
    if (!by('finances').open) teach('Mill', 'Revenue');
  });
  return {open, teach, teachPolicies};
})();

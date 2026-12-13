// Advisor + onboarding for Civic Blocks — slices 1–2: pickable advisors,
// How to Play, animated faces, and contextual lines.
//
// The player picks one of five advisors. The advisor frames each choice in
// their own terms — consistent with their history and politics — but never
// makes the choice: both options stay open and the forecast table stays
// neutral. Lines carry each advisor's bias as a plausible belief, never a
// certain outcome, and must not contradict what the game shows on screen.
// The advisor choice lives in its own localStorage key so it
// survives replays and carries into Grandhaven.

const ADVISORS = [
  {
    id: "mara",
    name: "Mara Ellison",
    role: "Budget Director, retired",
    initials: "ME",
    color: "#5b7a99",
    bio: "Ran Bayfield's budget office for 22 years under three mayors. She signed off on every bond the city ever issued — and talked two councils out of ones they couldn't afford.",
    alignment: "Fiscal stewardship",
    lines: {
      welcome: "I'm Mara. I ran this city's budget for 22 years. Your staff has three points each year. Make a plan or save your funds. But know what everything costs before you vote, because the bill always comes due.",
      hearingBuild: "The tax-credit building is the expensive choice, but it's an asset — 24 homes that stand for decades. Just remember: the money you spend here is money you can't spend next year.",
      hearingLease: "Vouchers are the cheap choice today — families housed this week, no construction, no debt. But the homes don't exist yet. You're renting a solution, not building one.",
      afterBuild: "You bought the building. It opens in year 3. Until then, those families are still waiting — and your treasury is lighter. Spend the next two years carefully.",
      afterLease: "Families housed this week, treasury intact. That's a good first vote. But leases come up for renewal, and in my experience some of those families end up back at the counter.",
      afterSave: "You saved the money. A budget director respects that — but a waiting list doesn't shrink on savings alone. Have a plan for it.",
      afterVote: "You voted. Now watch the numbers — the next budget will tell you what it really cost.",
      bond: "A bond is rent on the future: $8M now, a payment every year for twenty. I'd only sign it if I knew which tax or which service pays for it — because one of them will.",
      save: "Saving is a vote too. Just don't save your way to a full treasury and an empty conscience.",
      motto: "Count the cost before you vote.",
      lowCash: "Treasury is nearly empty. From here, most votes are a choice between homes — I doubt there's room left for both.",
      rentSpike: "Renewals just pushed families onto the list. That's the cost of the taxes we raised — count it before you raise them again.",
      closures: "Inspections closed homes this year. Every closure is a family back on the list and an asset we let rot.",
      displacement: "The zoning vote moved families out of their homes. New homes don't cancel that — the displaced are still waiting.",
      homesOpen: "New homes opened. That's the return on money spent two years ago — remember the lag next time you vote.",
      traffic: "New homes mean new trips, and this corridor is over capacity. Transit is a cost of building — budget for it, or I expect the neighborhood will pay in traffic.",
      searchBarrier: "Voucher families are stuck — not for lack of money, but for lack of landlords, deposits, or a home near work. Fix the barrier, not the budget.",
      downgrade: "We got downgraded. Every bond from here costs more, and I suspect the agencies won't be the last to notice. Rebuild coverage before you borrow again.",
      lowApproval: "Approval is slipping toward an election. I'd rather lose on a balanced budget than win on a borrowed one — but you should know which one you're choosing.",
      curb: "The curb is a fight over inches, but it decides whether shops can take deliveries. Settle it before it turns into a bigger bill — they usually do."
    }
  },
  {
    id: "dana",
    name: "Dana Whitfield",
    role: "Tenant organizer, Old Town",
    initials: "DW",
    color: "#c96951",
    bio: "Grew up in public housing in Old Town, organized tenants for a decade, then took a desk inside city hall so the waiting list would have someone in the room.",
    alignment: "Housing access",
    lines: {
      welcome: "I'm Dana. I grew up on the waiting list — my mother waited four years for our apartment. Your job is to move names off that list. Start with the people, not the buildings.",
      hearingBuild: "A new building is real, but it opens in year 3 — and the families with vouchers need a landlord this week. Ask yourself who you're helping first.",
      hearingLease: "This is the vote that gets keys into hands now. Vouchers come with search deadlines — wait too long and some families could lose theirs. Don't let paperwork beat people.",
      afterBuild: "The building will come. But for two years, the families on that list are still waiting. Make sure the next votes help them too.",
      afterLease: "Keys in hands. That's what this job is for. But leases come up for renewal — keep an eye on those families when they do.",
      afterSave: "You saved the money. I understand caution — but every year you wait is a year a family stays on the list. Spend it on people.",
      afterVote: "You voted. Now check who it helped — the list will tell you, if you look at the names and not just the numbers.",
      bond: "Borrowing can build homes fast — but the payments come out of future housing money or out of someone's tax bill. If you borrow, make sure renters aren't the ones who end up paying.",
      save: "Money in the bank doesn't house anyone. Save for a reason, not out of habit.",
      motto: "Start with the people on the list.",
      lowCash: "The treasury is thin, and the list isn't. When money is short, spend it on people, not on process.",
      rentSpike: "Families who were stable last year just joined the list because their rent went up. To me that's not a housing shortage — that's a tax landing on the wrong people.",
      closures: "Homes closed this year, and every closure is a family with nowhere to go. Repairs are almost always cheaper than a new crisis.",
      displacement: "Redevelopment moved people out of their own homes. If they can't come back, we didn't build housing — we built displacement.",
      homesOpen: "Doors opened. Go meet the families who moved in — they're the reason any of this matters.",
      traffic: "Buses are full because people moved in — that's a good problem. But a full bus that never comes is a broken promise. Fund the service.",
      searchBarrier: "These families have vouchers in hand and still can't sign a lease. The barrier is landlords, deposits, or distance — pick the one you can actually fix.",
      downgrade: "A downgrade is bankers being nervous. Fine — but if the fix is cutting services, ask who uses those services. It's usually the same families on the list.",
      lowApproval: "People are angry, and an election is coming. Some of that is taxes, but I'd bet a lot of it is families still waiting. Show them the list is moving.",
      curb: "The curb fight is about who gets to use the street — delivery drivers, shopkeepers, or buses. Don't let it be the people who lose."
    }
  },
  {
    id: "theo",
    name: "Theo Okafor",
    role: "Housing economist, former developer",
    initials: "TO",
    color: "#dd955e",
    bio: "Housing economist who used to build the apartments he now studies. He has run the numbers on every stalled project in the region and reached the same conclusion each time: the city doesn't have a money problem, it has a homes problem.",
    alignment: "Economic development",
    lines: {
      welcome: "I'm Theo. I built apartments before I studied them. The way I see it, there's one problem: not enough homes. Everything else — vouchers, repairs, bonds — is how you cope with it.",
      hearingBuild: "Build. Most of those 24 homes should go to families on the list, and they'll keep housing people for decades. The wait is the price — I'd pay it.",
      hearingLease: "Leasing helps this week, and I won't pretend it doesn't matter. But you're paying rent on homes that already exist while the shortage stays exactly the same size.",
      afterBuild: "Good — 24 homes are coming. Now protect the pipeline. A city that builds once and stops is a city that falls behind again.",
      afterLease: "Families housed, and fast. But notice what didn't change: the number of homes. I don't think the list shrinks for good unless you build.",
      afterSave: "Saving is fine — if you're saving for a building. Cash doesn't house anyone. Put it to work.",
      afterVote: "You voted. Now ask the question I care about most: did the number of homes go up? To me, everything else is commentary.",
      bond: "Borrowing to build is the oldest trick in the book: $8M now becomes 22 homes in two years. Twenty years of payments for a building that lasts fifty sounds like good debt to me.",
      save: "A full treasury and a growing waiting list is a failure dressed as prudence.",
      motto: "You can't voucher your way out of a shortage.",
      lowCash: "Cash is low, but the shortage is the same size it was. Don't stop building because the budget is tight — that's when building matters most.",
      rentSpike: "The taxes started it, but landlords could only pass them on because vacancies are so tight. Build more and I'd bet the next increase is smaller.",
      closures: "We lost homes to inspections. The stock shrinks from both ends when you don't build — closures take homes, and nothing replaces them unless you build.",
      displacement: "Yes, the zoning vote displaced people — that's the real cost of building on occupied sites. The answer isn't to stop building, it's to build enough that nobody has to move for it.",
      homesOpen: "Homes opened — the pipeline works. Keep it full: a city that builds once and stops is a city that falls behind again.",
      traffic: "Traffic overflow means the homes worked — people live there now. The fix is buses and lanes, not fewer homes.",
      searchBarrier: "My guess? Landlords have more applicants than apartments, so they can pass on voucher holders. More homes is the fix I'd bet on.",
      downgrade: "The downgrade stings, but it's a price signal, not a verdict. If the homes are worth it, raise the revenue to carry them — don't stop building.",
      lowApproval: "Approval is low and an election is close. Traffic and taxes are loud; new homes are quiet until they open. I'd still bet voters reward a city that builds.",
      curb: "The curb is a street-design problem, not a housing problem. Solve it fast and get back to building."
    }
  },
  {
    id: "rosa",
    name: "Rosa Delgado",
    role: "Community board chair, Bayfield",
    initials: "RD",
    color: "#7e9e78",
    bio: "Lifelong Bayfield resident and community board chair for 14 years. She knows every building on her block by its tenants, its boiler, and its landlord.",
    alignment: "Neighborhood stability",
    lines: {
      welcome: "I'm Rosa. I've lived on the same block for forty years and chaired its community board for fourteen. A neighborhood is not a site — it's people. Keep them housed, and keep them together.",
      hearingBuild: "A new building is welcome — but watch the site. Construction can displace people, and a family moved out for two years doesn't always come back. Build, but build with a return.",
      hearingLease: "This can keep families in the neighborhood they already know, near their schools and their jobs. That matters more than any ribbon-cutting.",
      afterBuild: "The building is coming. If anyone lives on that site today, make sure they have a home to return to — that's the part councils tend to forget.",
      afterLease: "Families stayed where they belong — near school, near work, near each other. That's a win no spreadsheet measures.",
      afterSave: "You held the money. Sometimes patience is right — but a family waiting doesn't feel patient. Have a plan for the next vote.",
      afterVote: "You voted. Now go walk the block and see what actually changed — the street tells the truth before the numbers do.",
      bond: "Debt is a promise your neighbors will pay for twenty years. If you borrow, borrow for homes that keep this neighborhood whole — not for a project that scatters it.",
      save: "Saving has its place. But a neighborhood doesn't wait — buildings age whether you vote or not.",
      motto: "A neighborhood is people, not parcels.",
      lowCash: "Money is tight. Spend what's left on keeping people in the homes they already have — that's usually the cheapest housing there is.",
      rentSpike: "Neighbors who paid their rent for years just joined the list. They still have their homes, for now. A tax that puts them on the list after years of paying on time has a cost I won't ignore.",
      closures: "Buildings closed on our watch. Those were people's homes — not numbers. Repairs keep neighbors housed; closures scatter them.",
      displacement: "Families were moved out for redevelopment. I want their names, and I want a date they come home. A promise to return is not a plan.",
      homesOpen: "New neighbors moved in. Welcome them — a neighborhood grows by the people, not by the ribbon-cutting.",
      traffic: "The buses are crowded because the neighborhood filled up. Don't punish the people who moved in — give them a bus that comes.",
      searchBarrier: "Families with vouchers are still looking. They need a landlord who will take them, a deposit, or a home near school — help them with the actual problem.",
      downgrade: "The city's credit slipped. Out-of-town bankers decide what our next building costs now. That worries me more than any headline.",
      lowApproval: "The block is unhappy, and voters remember the last year best. Walk the streets before the election — they'll tell you whether it's the taxes or the traffic.",
      curb: "The curb belongs to the block — the shops, the deliveries, the people who live here. Don't hand it to one use and forget the rest."
    }
  },
  {
    id: "sam",
    name: "Sam Whitaker",
    role: "Former city manager",
    initials: "SW",
    color: "#9a92bb",
    bio: "City manager of a mid-size city for 12 years. Worked with two councils to budget for roads, water and schools as the city grew.",
    alignment: "Infrastructure resilience",
    lines: {
      welcome: "I'm Sam. I managed a city for twelve years and got fired by both parties for telling them the truth. The truth here: every choice costs something. My job is to show you the bill before you sign it.",
      hearingBuild: "The building is the long play — real homes, real delay. Two years is a long time to ask a family to wait, but it's a short time for a building that stands for fifty.",
      hearingLease: "Leasing is the fast play — keys this week, no debt, no delay. The catch: you're buying time, not homes. Sometimes buying time is exactly right.",
      afterBuild: "You chose the long play. Two years until those doors open — use them to protect the homes you already have, so you aren't losing ground while you wait.",
      afterLease: "You chose the fast play. Good — but mark the calendar. Leases come up for renewal, and the shortage will likely still be there. Start thinking about what comes next.",
      afterSave: "You kept your powder dry. That's a legitimate move — but only if you know what you're saving for. An unspent budget is an undecided council.",
      afterVote: "You voted. The forecast table is your friend now — check what it said against what actually happened, and adjust.",
      bond: "A bond trades future flexibility for homes today. Sometimes that's the right trade. Read the coverage line before you vote — that's where the rating, and the next bond's price, gets decided.",
      save: "Saving keeps your options open. But options aren't outcomes — at some point, you have to spend.",
      motto: "Every choice costs something. Know the bill.",
      lowCash: "Treasury's thin. That doesn't mean stop — it means choose. One good vote beats three half-funded ones.",
      rentSpike: "Renewals pushed stable families onto the list. That's the second-order effect the levy debate skipped — now you have to deal with it.",
      closures: "Closures are the slow leak. Every home lost is a home you have to build twice — once to replace it, once to grow.",
      displacement: "Displacement is the hidden cost of the zoning vote. Count it honestly, and make the return plan part of the deal next time.",
      homesOpen: "Homes opened on schedule. That's the system working — funding, delay, opening. Protect the pipeline and it keeps working.",
      traffic: "Overflow on the corridor is the predictable consequence of homes opening. Transit votes are part of housing votes — treat them that way.",
      searchBarrier: "The search cases tell you exactly what's stuck: landlords, deposits, or distance. Pick the barrier with the most families behind it.",
      downgrade: "Downgrade. Predictable once coverage slid. You can raise taxes, cut services, or stop borrowing — pick one on purpose instead of letting it pick you.",
      lowApproval: "You're under water with an election coming. Open the approval breakdown: fix the biggest line you can actually move, not the one that feels most urgent.",
      curb: "The curb decision is small and visible, but it's permanent — the kind of vote that teaches you how this council actually works."
    }
  }
];

const ADVISOR_KEY = "civic-blocks-advisor";
const ONBOARD_KEY = "civic-blocks-onboarded";

function advisorStore(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
function advisorRead(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function advisor() {
  const id = advisorRead(ADVISOR_KEY);
  return ADVISORS.find((a) => a.id === id) || null;
}
function advisorLine(key) {
  const a = advisor();
  return a ? (a.lines[key] || a.lines.motto) : "";
}
function advisorEsc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function advisorMono(a, size) {
  return '<span class="mono" style="background:' + a.color + ';' + (size ? "width:" + size + "px;height:" + size + "px;" : "") + '">' + a.initials + "</span>";
}
function advisorFaceTag(id, size) {
  if (typeof window !== "undefined" && window.AdvisorFaces) return window.AdvisorFaces.html(id, size || 64);
  const a = ADVISORS.find((x) => x.id === id) || ADVISORS[0];
  return advisorMono(a, size);
}
function mountAdvisorFaces(root) {
  try {
    if (typeof window !== "undefined" && window.AdvisorFaces) window.AdvisorFaces.mountAll(root || document);
  } catch (e) {}
}

// --- Contextual triggers: what is most urgent right now? ---

function lastRecord() {
  return s.history && s.history.length ? s.history[s.history.length - 1] : null;
}
function recordHas(r, text) {
  return !!r && Array.isArray(r.notes) && r.notes.some((n) => n.indexOf(text) !== -1);
}
function curbPending() {
  try { return city().names.some((_, d) => curbSurvey(s, d).pending); } catch (e) { return false; }
}
function searchOpen() {
  try { return city().names.some((_, d) => sum(s.searchCases[d]) > 0); } catch (e) { return false; }
}
function trafficOverflowing() {
  try { return city().names.some((_, d) => s.trafficKnown[d] && corridor(s, d, s.year).overflow > 0); } catch (e) { return false; }
}
function advisorTrigger() {
  const r = lastRecord();
  // Fresh news from last year's minutes comes first, so ongoing conditions
  // don't pin one line to the card for the rest of the term.
  if (r && r.notes && r.notes.some((n) => n.indexOf("downgraded the city") !== -1)) return "downgrade";
  const el = typeof nextElection === "function" ? nextElection() : null;
  if (el && el - s.year <= 1 && s.approval < 56) return "lowApproval";
  if (r && r.rentDelta && r.rentDelta.some((n) => n > 0)) return "rentSpike";
  if (recordHas(r, "Redevelopment displaces")) return "displacement";
  if (r && r.trafficNews && r.trafficNews.some((n) => n.indexOf("exceed capacity") !== -1)) return "traffic";
  if (recordHas(r, "Inspections closed")) return "closures";
  if (recordHas(r, "homes opened")) return "homesOpen";
  if (curbPending()) return "curb";
  if (r && (r.actions||[r]).some(a=>a.i===0) && searchOpen()) return "searchBarrier";
  if (s.cash < 2) return "lowCash";
  if (r && r.i === null) return "";
  if (searchOpen()) return "searchBarrier";
  if (trafficOverflowing()) return "traffic";
  return "";
}

// --- Advisor card (persistent, in the council desk aside) ---

function advisorCardLine() {
  const a = advisor();
  if (!a) return "";
  if(s.mode==='city'&&s.marketSpread>0){
    return a.alignment==='Fiscal stewardship'?'Rates are a quarter point above the table. Check next year’s payment before signing.':
     'Borrowing costs a quarter point more today. Weigh that against another year on the waiting list.';
  }
  if (s.agenda.some(a=>a.i===5)) return advisorLine("bond");
  const key = advisorTrigger();
  if (key) return advisorLine(key);
  const r = lastRecord();
  if (!s.agenda.length && r && r.i === null) return advisorLine("save");
  return a.lines.motto;
}

function renderAdvisorCard() {
  const box = by("advisor");
  if (!box) return;
  const a = advisor();
  if (!a) {
    box.innerHTML = '<div class="advisor"><div class="eyebrow">YOUR ADVISOR</div><p>No advisor yet. Pick one — they will frame each choice in their own terms, and you make the final call.</p><div class="row"><button class="primary" onclick="openAdvisorPicker()">Choose your advisor →</button></div></div>';
    return;
  }
  box.innerHTML = '<div class="advisor"><div class="eyebrow">YOUR ADVISOR</div><div class="advisor-head">' + advisorFaceTag(a.id, 64) + '<div><h3>' + advisorEsc(a.name) + '</h3><div class="who">' + advisorEsc(a.role) + '</div></div></div><span class="align">' + advisorEsc(a.alignment) + '</span><p>“' + advisorEsc(advisorCardLine()) + '”</p><div class="row"><button class="secondary" onclick="openHowTo(0,false)">How to play</button><button class="secondary" onclick="openAdvisorPicker()">Change advisor</button></div></div>';
  mountAdvisorFaces(box);
}

// --- Advisor picker ---

function openAdvisorPicker() {
  openModal('<div class="eyebrow">MEET YOUR ADVISORS</div><h2>Who is briefing you?</h2><p>Your advisor frames each choice in their own terms — consistent with their history and politics. Their reads are plausible, not guaranteed: check them against the forecast table. You always make the final call.</p><div class="pick">' + ADVISORS.map((a) =>
    '<button type="button" onclick="chooseAdvisor(\'' + a.id + '\')"><div class="advisor-head">' + advisorFaceTag(a.id, 56) + '<div><h3>' + advisorEsc(a.name) + '</h3><div class="who">' + advisorEsc(a.role) + '</div></div></div><span class="align">' + advisorEsc(a.alignment) + '</span><p>' + advisorEsc(a.bio) + '</p></button>'
  ).join("") + "</div>");
  mountAdvisorFaces(by("modal"));
}
window.openAdvisorPicker = openAdvisorPicker;

function chooseAdvisor(id) {
  if (!ADVISORS.some((a) => a.id === id)) return;
  advisorStore(ADVISOR_KEY, id);
  by("dialog").close();
  renderAdvisorCard();
  if (!advisorRead(ONBOARD_KEY)) openHowTo(0, true);
}
window.chooseAdvisor = chooseAdvisor;

// --- How to play (three screens; replaces the old Field Guide wall of text) ---

function howToSteps(firstRun) {
  const a = advisor();
  const c = city();
  const goalHtml = typeof goalPanel === "function" ? '<div class="goal-list">' + goalPanel() + "</div>" : "";
  const finePrint = "<p>The housing fund starts with $" + c.cash + "M. At the starting tax rate, " + c.name + "'s general fund leaves $" + c.revenue + "M a year for housing after core city services — before bond payments and other commitments. One more household per district needs help each year. Every second year, some unrepaired homes close.</p><p>Each district also tracks eight households renting without assistance. At annual renewal, owners of an example $200,000-per-unit property recover 25%, 50% or 75% of any tax above the year-1 level through rent, depending on local vacancies. Rent pressure falls at renewal when taxes fall.</p><p>Cranes mark funded homes under construction. When those homes open, check the district's road capacity. If the new trips exceed it, your council can hear transit proposals.</p>";
  return [
    {
      eyebrow: "HOW TO PLAY · 1 OF 3",
      title: "Your job",
      body: "<p>You're the housing council for " + advisorEsc(c.name) + ", a city of " + c.names.length + " neighborhoods. You have " + c.years + " years and a $" + c.cash + "M opening budget.</p><p>Three goals, and you only need one: bring the waiting list down, add affordable homes, or keep neighbors housed.</p>" + (a && firstRun ? '<blockquote>“' + advisorEsc(a.lines.welcome) + '” — ' + advisorEsc(a.name) + "</blockquote>" : "")
    },
    {
      eyebrow: "HOW TO PLAY · 2 OF 3",
      title: "Set your annual agenda",
      body: "<p>Choose policies at town hall or in the workshop. You have three staff points each year. Try building apartments for two points and helping families find rentals for one. Individual cases use no points, but may still cost money.</p><p>Arrange decisions in order. Check what’s left, then set next year’s tax rate and services. You can also save your funds. Overlapping bonds add a dedicated tax.</p><p>Your vote advances the year. Most homes you fund open one or two years later, so plan ahead.</p><p>Your advisor's card sits beside the map and always shows the one thing worth knowing right now. The forecast table shows what each choice means now and at the end of your term.</p>"
    },
    {
      eyebrow: "HOW TO PLAY · 3 OF 3",
      title: "Winning, and where to find help",
      body: "<p>Meet any one goal by the end of your term:</p>" + goalHtml + "<p>And stay in office: elections follow every fourth year, and you need " + (typeof WIN_APPROVAL === "number" ? WIN_APPROVAL : 51) + "% approval. Residents dislike higher taxes, service cuts, traffic and squeezed renters.</p>" + '<p>The Program Library explains every policy, and the Campaign Map shows where your decisions can lead.</p><details class="year-notes"><summary>The fine print</summary>' + finePrint + "</details>"
    }
  ];
}

function openHowTo(step, firstRun) {
  const steps = howToSteps(firstRun);
  const n = Math.max(0, Math.min(steps.length - 1, step || 0));
  const last = n === steps.length - 1;
  const done = () => { advisorStore(ONBOARD_KEY, "1"); by("dialog").close(); };
  openModal('<div class="eyebrow">' + steps[n].eyebrow + "</div><h2>" + steps[n].title + "</h2>" + steps[n].body +
    '<div class="howto-nav">' +
    (n > 0 ? '<button class="secondary" onclick="openHowTo(' + (n - 1) + "," + !!firstRun + ')">← Back</button>' : "") +
    (last
      ? '<button class="primary" onclick="finishHowTo()">' + (firstRun ? "Take office →" : "Close") + "</button>"
      : '<button class="primary" onclick="openHowTo(' + (n + 1) + "," + !!firstRun + ')">Next →</button>') +
    (!last ? '<button class="link" onclick="finishHowTo()">Skip</button>' : "") +
    '<span class="howto-dots">' + (n + 1) + " / " + steps.length + "</span></div>" +
    (last && typeof openArchive === "function" ? '<p><button class="link" onclick="openArchive()">Explore the program library ↗</button></p>' : ""));
  window._howToFirstRun = firstRun;
}
window.openHowTo = openHowTo;

function finishHowTo() {
  advisorStore(ONBOARD_KEY, "1");
  by("dialog").close();
}
window.finishHowTo = finishHowTo;

// --- Advisor beats ---

// Annotate any town hall: Year 1 gets the build-vs-lease read; later
// hearings get the advisor's line for the trigger that opened them
// (rent, curb, voucher search, traffic).
function annotateHearing() {
  const a = advisor();
  if (!a) return;
  const modal = by("modal");
  const heading = modal && modal.querySelector("h2");
  if (!heading || modal.querySelector(".advisor-note")) return;
  let agenda = null;
  try { agenda = hearingAgenda(); } catch (e) { agenda = null; }
  if (!agenda) return;
  let html = "";
  if (s.level === 1 && s.year === 1 && agenda.candidates) {
    const notes = agenda.candidates.map(([i], k) => {
      const key = i === 1 ? "hearingBuild" : i === 0 ? "hearingLease" : null;
      return key ? "<p><b>" + "ABC"[k] + " — " + advisorEsc(a.name) + ":</b> “" + advisorEsc(a.lines[key]) + "”</p>" : "";
    }).join("");
    if (notes) html = "<b>YOUR ADVISOR ON THIS HEARING</b>" + notes;
  } else {
    const key = agenda.rent ? "rentSpike" : agenda.curb ? "curb" : agenda.search ? "searchBarrier" : agenda.cause ? "traffic" : "";
    if (key) html = "<b>" + advisorEsc(a.name.toUpperCase()) + "</b><p>“" + advisorEsc(a.lines[key]) + "”</p>";
  }
  if (!html) return;
  heading.insertAdjacentHTML("afterend", '<div class="advisor-note">' + advisorFaceTag(a.id, 44) + html + "</div>");
  mountAdvisorFaces(modal);
}

// After any year's vote, the advisor narrates the year-end scene (page 1
// of 3): the most notable thing that happened, in their voice. Year 1
// keeps its build/lease/save narration when nothing else stands out.
let annotatedSceneKey = "";
function annotateYearScene(page) {
  const a = advisor();
  if (!a || page !== 0) return;
  const r = lastRecord();
  if (!r) return;
  const key = s.level + ":" + r.y;
  if (annotatedSceneKey === key) return;
  const modal = by("modal");
  const heading = modal && modal.querySelector("h2");
  if (!heading || modal.querySelector(".advisor-note")) return;
  let lineKey = "";
  if (recordHas(r, "downgraded the city")) lineKey = "downgrade";
  else if (r.rentEvent) lineKey = "rentSpike";
  else if (recordHas(r, "Redevelopment displaces")) lineKey = "displacement";
  else if (recordHas(r, "Inspections closed")) lineKey = "closures";
  else if (recordHas(r, "homes opened")) lineKey = "homesOpen";
  else if (r.y === 1) lineKey = r.i === 1 ? "afterBuild" : r.i === 0 ? "afterLease" : r.i === null ? "afterSave" : "afterVote";
  else lineKey = "afterVote";
  annotatedSceneKey = key;
  heading.insertAdjacentHTML("afterend", '<div class="advisor-note">' + advisorFaceTag(a.id, 44) + "<b>" + advisorEsc(a.name.toUpperCase()) + '</b><p>“' + advisorEsc(a.lines[lineKey]) + "”</p></div>");
  mountAdvisorFaces(modal);
}

// --- Hooks into the existing game (no game.js edits needed) ---

const _advisorRender = window.render;
window.render = function () { _advisorRender(); renderAdvisorCard(); };

const _advisorHearing = window.hearing;
window.hearing = function () { _advisorHearing(); annotateHearing(); };

const _advisorYearScene = window.showYearScene;
window.showYearScene = function (page) { _advisorYearScene(page || 0); annotateYearScene(page || 0); };

// The old Field Guide button becomes the How to Play entry point.
by("guide").onclick = () => openHowTo(0, false);

// First run: pick an advisor, then the three-screen intro.
renderAdvisorCard();
if (!advisor()) {
  openAdvisorPicker();
} else if (!advisorRead(ONBOARD_KEY)) {
  openHowTo(0, true);
}

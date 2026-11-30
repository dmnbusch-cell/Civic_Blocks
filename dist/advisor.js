// Advisor + onboarding for Civic Blocks — slice 1.
//
// The player picks one of five advisors. The advisor frames each choice in
// their own terms — consistent with their history and politics — but never
// makes the choice: both options stay open and the forecast table stays
// neutral. The advisor choice lives in its own localStorage key so it
// survives replays and carries into Grandhaven.

const ADVISORS = [
  {
    id: "mara",
    name: "Mara Ellison",
    role: "Budget Director, retired",
    initials: "ME",
    color: "#5b7a99",
    bio: "Ran Bayfield's budget office for 22 years under three mayors. She signed off on every bond the city ever issued — and talked two councils out of ones they couldn't afford.",
    alignment: "Fiscal conservative · Republican",
    lines: {
      welcome: "I'm Mara. I ran this city's budget for 22 years. Your job is one vote a year — spend it, or save it. But know what everything costs before you vote, because the bill always comes due.",
      hearingBuild: "The tax-credit building is the expensive choice, but it's an asset — 24 homes that stand for decades. Just remember: the money you spend here is money you can't spend next year.",
      hearingLease: "Vouchers are the cheap choice today — families housed this week, no construction, no debt. But the homes don't exist yet. You're renting a solution, not building one.",
      afterBuild: "You bought the building. It opens in year 3. Until then, those families are still waiting — and your treasury is lighter. Spend the next two years carefully.",
      afterLease: "Families housed this week, treasury intact. That's a good first vote. But remember — a lease is a year. Next year, those families may need you again.",
      afterSave: "You saved the money. A budget director respects that — but a waiting list doesn't shrink on savings alone. Have a plan for it.",
      afterVote: "You voted. Now watch the numbers — the next budget will tell you what it really cost.",
      bond: "A bond is rent on the future: $4M now, $1M a year for five years. It only makes sense if the homes are worth more than the votes it eats later.",
      save: "Saving is a vote too. Just don't save your way to a full treasury and an empty conscience.",
      motto: "Count the cost before you vote."
    }
  },
  {
    id: "dana",
    name: "Dana Whitfield",
    role: "Tenant organizer, Old Town",
    initials: "DW",
    color: "#c96951",
    bio: "Grew up in public housing in Old Town, organized tenants for a decade, then took a desk inside city hall so the waiting list would have someone in the room.",
    alignment: "Progressive · Democrat",
    lines: {
      welcome: "I'm Dana. I grew up on the waiting list — my mother waited four years for our apartment. Your job is to move names off that list. Start with the people, not the buildings.",
      hearingBuild: "A new building is real, but it opens in year 3 — and the families with vouchers need a landlord this week. Ask yourself who you're helping first.",
      hearingLease: "This is the vote that gets keys into hands now. Voucher holders have a deadline — if they don't find a landlord, the help expires. Don't let paperwork beat people.",
      afterBuild: "The building will come. But for two years, the families on that list are still waiting. Make sure the next votes help them too.",
      afterLease: "Keys in hands. That's what this job is for. But a lease is one year — keep an eye on those families when renewal comes.",
      afterSave: "You saved the money. I understand caution — but every year you wait is a year a family stays on the list. Spend it on people.",
      afterVote: "You voted. Now check who it helped — the list will tell you, if you look at the names and not just the numbers.",
      bond: "Borrowing can build homes fast — but the repayments come out of future housing money. If you borrow, make sure the homes are worth the squeeze.",
      save: "Money in the bank doesn't house anyone. Save for a reason, not out of habit.",
      motto: "Start with the people on the list."
    }
  },
  {
    id: "theo",
    name: "Theo Okafor",
    role: "Housing economist, former developer",
    initials: "TO",
    color: "#dd955e",
    bio: "Housing economist who used to build the apartments he now studies. He has run the numbers on every stalled project in the region and reached the same conclusion each time: the city doesn't have a money problem, it has a homes problem.",
    alignment: "Market liberal · Democrat (YIMBY)",
    lines: {
      welcome: "I'm Theo. I built apartments before I studied them. Here is the whole game: there are not enough homes. Everything else — vouchers, repairs, bonds — is how you cope with that fact.",
      hearingBuild: "Build. Every home you add is a family off the list permanently, and 24 homes change the math for years. The wait is the price — pay it.",
      hearingLease: "Leasing helps this week, and I won't pretend it doesn't matter. But you're paying rent on homes that already exist while the shortage stays exactly the same size.",
      afterBuild: "Good — 24 homes are coming. Now protect the pipeline. A city that builds once and stops is a city that falls behind again.",
      afterLease: "Families housed, and fast. But notice what didn't change: the number of homes. If you want the list to shrink for good, you'll have to build.",
      afterSave: "Saving is fine — if you're saving for a building. Cash doesn't house anyone. Put it to work.",
      afterVote: "You voted. Now ask the only question that matters: did the number of homes go up? Everything else is commentary.",
      bond: "Borrowing to build is the oldest trick in the book, and it works: $4M now becomes 22 homes in two years. Debt for an asset that lasts decades is good debt.",
      save: "A full treasury and a growing waiting list is a failure dressed as prudence.",
      motto: "You can't voucher your way out of a shortage."
    }
  },
  {
    id: "rosa",
    name: "Rosa Delgado",
    role: "Community board chair, Bayfield",
    initials: "RD",
    color: "#7e9e78",
    bio: "Lifelong Bayfield resident and community board chair for 14 years. She knows every building on her block by its tenants, its boiler, and its landlord.",
    alignment: "Neighborhood preservationist · Democrat",
    lines: {
      welcome: "I'm Rosa. I've lived on the same block for forty years and chaired its community board for fourteen. A neighborhood is not a site — it's people. Keep them housed, and keep them together.",
      hearingBuild: "A new building is welcome — but watch the site. Construction displaces people, and a family moved out for two years doesn't always come back. Build, but build with a return.",
      hearingLease: "This keeps families in the neighborhood they already live in, near their schools and their jobs. That matters more than any ribbon-cutting.",
      afterBuild: "The building is coming. Now make sure the people who live on that site today have a home to return to — that's the part councils forget.",
      afterLease: "Families stayed where they belong — near school, near work, near each other. That's a win no spreadsheet measures.",
      afterSave: "You held the money. Sometimes patience is right — but a family waiting doesn't feel patient. Have a plan for the next vote.",
      afterVote: "You voted. Now go walk the block and see what actually changed — the street tells the truth before the numbers do.",
      bond: "Debt is a promise your neighbors will pay. If you borrow, borrow for homes that keep this neighborhood whole — not for a project that scatters it.",
      save: "Saving has its place. But a neighborhood doesn't wait — buildings age whether you vote or not.",
      motto: "A neighborhood is people, not parcels."
    }
  },
  {
    id: "sam",
    name: "Sam Whitaker",
    role: "Former city manager",
    initials: "SW",
    color: "#9a92bb",
    bio: "City manager of a mid-size city for 12 years. Hired by a Republican council, kept by a Democratic one, and fired by both — twice — for telling them what things actually cost.",
    alignment: "Pragmatic centrist · Independent",
    lines: {
      welcome: "I'm Sam. I managed a city for twelve years and got fired by both parties for telling them the truth. The truth here: every choice costs something. My job is to show you the bill before you sign it.",
      hearingBuild: "The building is the long play — real homes, real delay. Two years is a long time to ask a family to wait, but it's a short time for a building that stands for fifty.",
      hearingLease: "Leasing is the fast play — keys this week, no debt, no delay. The catch is that it's temporary. You're buying time, not homes. Sometimes buying time is exactly right.",
      afterBuild: "You chose the long play. Two years until those doors open — use them to protect the homes you already have, so you aren't losing ground while you wait.",
      afterLease: "You chose the fast play. Good — but mark the calendar. A lease ends, and the shortage will still be there. Start thinking about what comes next.",
      afterSave: "You kept your powder dry. That's a legitimate move — but only if you know what you're saving for. An unspent budget is an undecided council.",
      afterVote: "You voted. The forecast table is your friend now — check what it said against what actually happened, and adjust.",
      bond: "A bond trades future flexibility for homes today. Sometimes that's the right trade. Just read the five-year repayment table before you vote — that's where the trade lives.",
      save: "Saving keeps your options open. But options aren't outcomes — at some point, you have to spend.",
      motto: "Every choice costs something. Know the bill."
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

// --- Advisor card (persistent, in the council desk aside) ---

function advisorCardLine() {
  const a = advisor();
  if (!a) return "";
  if (s.proposal === 5) return advisorLine("bond");
  if (s.proposal === null && s.year > 1 && s.history.length) return advisorLine("save");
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
  box.innerHTML = '<div class="advisor"><div class="eyebrow">YOUR ADVISOR</div><div class="advisor-head">' + advisorMono(a) + '<div><h3>' + advisorEsc(a.name) + '</h3><div class="who">' + advisorEsc(a.role) + '</div></div></div><span class="align">' + advisorEsc(a.alignment) + '</span><p>“' + advisorEsc(advisorCardLine()) + '”</p><div class="row"><button class="secondary" onclick="openHowTo(0,false)">How to play</button><button class="secondary" onclick="openAdvisorPicker()">Change advisor</button></div></div>';
}

// --- Advisor picker ---

function openAdvisorPicker() {
  openModal('<div class="eyebrow">MEET YOUR ADVISORS</div><h2>Who is briefing you?</h2><p>Your advisor frames each choice in their own terms — consistent with their history and politics. You always make the final call.</p><div class="pick">' + ADVISORS.map((a) =>
    '<button type="button" onclick="chooseAdvisor(\'' + a.id + '\')"><div class="advisor-head">' + advisorMono(a) + '<div><h3>' + advisorEsc(a.name) + '</h3><div class="who">' + advisorEsc(a.role) + '</div></div></div><span class="align">' + advisorEsc(a.alignment) + '</span><p>' + advisorEsc(a.bio) + '</p></button>'
  ).join("") + "</div>");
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
  const finePrint = "<p>The city starts with $" + c.cash + "M. Each later budget receives $" + c.revenue + "M before levies and commitments. One more household per district needs help each year. Every second year, some unrepaired homes close.</p><p>Each district also tracks eight households renting without assistance. At annual renewal, owners of an example $200,000-per-unit property recover 25%, 50% or 75% of the extra tax through rent, depending on local vacancies. Rent pressure falls at renewal when taxes fall.</p><p>Cranes mark funded homes under construction. When those homes open, check the district's road capacity. If the new trips exceed it, your council can hear transit proposals.</p>";
  return [
    {
      eyebrow: "HOW TO PLAY · 1 OF 3",
      title: "Your job",
      body: "<p>You're the housing council for " + advisorEsc(c.name) + ", a city of " + c.names.length + " neighborhoods. You have " + c.years + " years and a $" + c.cash + "M opening budget.</p><p>Three goals, and you only need one: bring the waiting list down, add affordable homes, or keep neighbors housed.</p>" + (a && firstRun ? '<blockquote>“' + advisorEsc(a.lines.welcome) + '” — ' + advisorEsc(a.name) + "</blockquote>" : "")
    },
    {
      eyebrow: "HOW TO PLAY · 2 OF 3",
      title: "One year, one vote",
      body: "<p>Each year starts at a town hall with two proposals. Compare them and pick one — or bring a different policy from the Budget Workshop, or save the money.</p><p>Your vote advances the year. Homes you fund open two years later, so plan ahead.</p><p>Your advisor's card sits beside the map and always shows the one thing worth knowing right now. The forecast table shows what each choice means now and at the end of your term.</p>"
    },
    {
      eyebrow: "HOW TO PLAY · 3 OF 3",
      title: "Winning, and where to find help",
      body: "<p>Meet any one goal by the end of your term:</p>" + goalHtml + '<p>The Program Library explains every policy, and the Campaign Map shows where your decisions can lead.</p><details class="year-notes"><summary>The fine print</summary>' + finePrint + "</details>"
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

// --- Year 1 beats ---

// Beat 2: annotate the Year 1 town hall with the advisor's read on both options.
function annotateYearOneHearing() {
  const a = advisor();
  if (!a || s.level !== 1 || s.year !== 1) return;
  const modal = by("modal");
  const heading = modal && modal.querySelector("h2");
  if (!heading || modal.querySelector(".advisor-note")) return;
  let agenda = null;
  try { agenda = hearingAgenda(); } catch (e) { agenda = null; }
  if (!agenda || !agenda.candidates) return;
  const notes = agenda.candidates.map(([i], k) => {
    const key = i === 1 ? "hearingBuild" : i === 0 ? "hearingLease" : null;
    return key ? "<p><b>" + "ABC"[k] + " — " + advisorEsc(a.name) + ":</b> “" + advisorEsc(a.lines[key]) + "”</p>" : "";
  }).join("");
  if (!notes) return;
  heading.insertAdjacentHTML("afterend", '<div class="advisor-note"><b>YOUR ADVISOR ON THIS HEARING</b>' + notes + "</div>");
}

// Beat 3: after the first vote, the advisor narrates the year-end scene (page 1 of 3).
let annotatedSceneKey = "";
function annotateYearScene(page) {
  const a = advisor();
  if (!a || page !== 0) return;
  const r = s.history.at(-1);
  if (!r || r.y !== 1) return;
  const key = s.level + ":" + r.y;
  if (annotatedSceneKey === key) return;
  const modal = by("modal");
  const heading = modal && modal.querySelector("h2");
  if (!heading || modal.querySelector(".advisor-note")) return;
  const lineKey = r.i === 1 ? "afterBuild" : r.i === 0 ? "afterLease" : r.i === null ? "afterSave" : "afterVote";
  annotatedSceneKey = key;
  heading.insertAdjacentHTML("afterend", '<div class="advisor-note"><b>' + advisorEsc(a.name.toUpperCase()) + '</b><p>“' + advisorEsc(a.lines[lineKey]) + '”</p></div>');
}

// --- Hooks into the existing game (no game.js edits needed) ---

const _advisorRender = window.render;
window.render = function () { _advisorRender(); renderAdvisorCard(); };

const _advisorHearing = window.hearing;
window.hearing = function () { _advisorHearing(); annotateYearOneHearing(); };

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

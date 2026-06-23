// ---------------------------------------------------------------
// Breach Response Simulator — decision engine
//
// Fictional scenario only. Metrics are illustrative, not a real
// risk model. The NDPR 72-hour notification clock is the spine of
// the simulation: every choice costs time, and going over 72 hours
// before notifying NITDA carries a real penalty in the scoring.
// ---------------------------------------------------------------

const METRICS_CONFIG = {
  containment: { label: "Containment", higherIsBetter: true },
  exposure:    { label: "Data Exposure Risk", higherIsBetter: false },
  regulatory:  { label: "Regulatory Risk", higherIsBetter: false },
  trust:       { label: "Public Trust", higherIsBetter: true }
};

const DECISIONS = [
  {
    sitrep: "SITREP 01 // 02:14 WAT",
    prompt: "Anomalous login activity confirmed against the customer database. What's your first move?",
    options: [
      {
        label: "Isolate the affected server immediately",
        time: 2,
        deltas: { containment: 25, exposure: -20, regulatory: -5, trust: 5 },
        consequence: "The server is pulled offline fast. Further data loss is stopped, though some volatile log data may be lost in the process."
      },
      {
        label: "Preserve evidence first — monitor live for a few hours before acting",
        time: 6,
        deltas: { containment: 5, exposure: 15, regulatory: 5, trust: 0 },
        consequence: "You get cleaner forensic evidence, but the attacker had more time inside the system while you watched."
      },
      {
        label: "Snapshot the system state, then isolate immediately",
        time: 3,
        deltas: { containment: 20, exposure: -10, regulatory: -5, trust: 5 },
        consequence: "A balanced call — you contain quickly without giving up the evidence trail entirely."
      }
    ]
  },
  {
    sitrep: "SITREP 02 // 02:48 WAT",
    prompt: "Who do you loop in next, internally?",
    options: [
      {
        label: "Legal & the Data Protection Officer, immediately",
        time: 1,
        deltas: { regulatory: -15, trust: 5 },
        consequence: "Legal and the DPO are now driving the regulatory response from minute one — exactly where NDPR obligations live."
      },
      {
        label: "The CEO and PR team first",
        time: 1,
        deltas: { regulatory: 10, trust: 10 },
        consequence: "Optics get managed early, but the people who actually own the NITDA notification clock find out late."
      },
      {
        label: "Just the IT manager — keep it contained for now",
        time: 1,
        deltas: { regulatory: 20, trust: -5 },
        consequence: "Nobody with legal authority to make notification calls is even aware yet. The clock is running regardless."
      }
    ]
  },
  {
    sitrep: "SITREP 03 // ~06:00 WAT",
    prompt: "You need to understand how much data is actually affected. How do you scope it?",
    options: [
      {
        label: "Assume worst case, prepare full notification while forensics continue in parallel",
        time: 8,
        deltas: { regulatory: -10, exposure: -5, trust: 10 },
        consequence: "You move on the assumption of harm rather than waiting for certainty — which is what the regulation actually expects."
      },
      {
        label: "Wait for forensics to confirm the exact scope before doing anything else",
        time: 20,
        deltas: { regulatory: 15, exposure: 10, trust: -5 },
        consequence: "Precise numbers take time you don't really have. The window to act is closing while you wait for a clean answer."
      },
      {
        label: "Run a fast sampling-based triage to estimate scope within hours",
        time: 5,
        deltas: { containment: 5, regulatory: -5, exposure: -5, trust: 5 },
        consequence: "Not perfect, but good enough to act on — and fast enough that it doesn't cost you the clock."
      }
    ]
  },
  {
    sitrep: "SITREP 04 // THE 72-HOUR DECISION",
    prompt: "NDPR Art. 2.10 requires notifying NITDA within 72 hours of becoming aware of a breach with risk to data subjects. What now?",
    options: [
      {
        label: "File a preliminary notification now — update it as facts develop",
        time: 2,
        deltas: { regulatory: -25, trust: 10 },
        consequence: "A preliminary filing, clearly marked as such, satisfies the spirit and letter of the 72-hour requirement."
      },
      {
        label: "Wait until the full forensic report is ready before notifying anyone",
        time: 50,
        deltas: { regulatory: 10, trust: -10 },
        consequence: "WAIT_FOR_FULL_REPORT"
      },
      {
        label: "Only notify once legal confirms certainty that harm occurred",
        time: 30,
        deltas: { regulatory: 15, trust: -5 },
        consequence: "Certainty is a high bar that breach response rarely affords. The deadline doesn't wait for it."
      }
    ]
  },
  {
    sitrep: "SITREP 05 // CUSTOMER COMMUNICATION",
    prompt: "Affected customers don't know yet. What do you tell them?",
    options: [
      {
        label: "Direct notification to every affected customer, with clear guidance on what to do",
        time: 4,
        deltas: { trust: 20, regulatory: -10, exposure: -5 },
        consequence: "It's an uncomfortable message to send, but customers hear it from you first — not from a headline."
      },
      {
        label: "A generic public statement, without specifics",
        time: 2,
        deltas: { regulatory: 5 },
        consequence: "Technically a disclosure, but vague enough that affected users won't know to protect themselves."
      },
      {
        label: "Delay any communication until the investigation fully closes",
        time: 15,
        deltas: { trust: -20, regulatory: 10 },
        consequence: "Silence buys you time but not goodwill — and if word leaks before you speak, it will look like concealment."
      }
    ]
  },
  {
    sitrep: "SITREP 06 // REMEDIATION",
    prompt: "How do you close the door the attacker came through?",
    options: [
      {
        label: "Force password resets and enforce MFA org-wide, immediately",
        time: 6,
        deltas: { containment: 15, exposure: -15, trust: 5 },
        consequence: "Disruptive for users, but it closes the most obvious re-entry point fast."
      },
      {
        label: "Roll it out gradually to avoid overwhelming support",
        time: 12,
        deltas: { containment: 5, exposure: 5 },
        consequence: "Support stays manageable, but the same door stays open a little longer for some users."
      },
      {
        label: "Hold remediation until the investigation fully closes",
        time: 20,
        deltas: { containment: -10, exposure: 15, trust: -10 },
        consequence: "The investigation drags on, and so does the exposure window."
      }
    ]
  },
  {
    sitrep: "SITREP 07 // AFTER ACTION",
    prompt: "The immediate crisis is over. How do you close this out?",
    options: [
      {
        label: "Run a full DPIA, document lessons learned, brief the board",
        time: 6,
        deltas: { regulatory: -10, trust: 10, containment: 5 },
        consequence: "The incident becomes evidence of a maturing security program rather than just a scar."
      },
      {
        label: "Close the ticket once systems are restored",
        time: 1,
        deltas: { regulatory: 5 },
        consequence: "Quietly closing it out is the path of least resistance — and a missed opportunity to fix the root cause."
      },
      {
        label: "Publicly attribute the breach to a third-party vendor's failure",
        time: 1,
        deltas: { trust: -15, regulatory: 5 },
        consequence: "NDPR still holds the controller accountable regardless of where the failure originated. The deflection doesn't land well."
      }
    ]
  }
];

const NOTIFICATION_DECISION_INDEX = 3; // SITREP 04
const NOTIFICATION_WAIT_OPTION_LABEL = "Wait until the full forensic report is ready before notifying anyone";

// ---------------------------------------------------------------
// State
// ---------------------------------------------------------------

let metrics = { containment: 50, exposure: 50, regulatory: 50, trust: 50 };
let elapsedHours = 0;
let currentDecision = 0;
let log = [];
let choiceHistory = []; // { decisionIndex, optionLabel, consequence, deltas }
let lateNotification = false;

// ---------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------

const screens = {
  briefing: document.getElementById("briefing"),
  warroom: document.getElementById("warroom"),
  debrief: document.getElementById("debrief")
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("screen--active"));
  screens[name].classList.add("screen--active");
}

document.getElementById("startBtn").addEventListener("click", () => {
  resetState();
  showScreen("warroom");
  renderDecision();
});

document.getElementById("replayBtn").addEventListener("click", () => {
  resetState();
  showScreen("briefing");
});

function resetState() {
  metrics = { containment: 50, exposure: 50, regulatory: 50, trust: 50 };
  elapsedHours = 0;
  currentDecision = 0;
  log = [];
  choiceHistory = [];
  lateNotification = false;
}

// ---------------------------------------------------------------
// Clock
// ---------------------------------------------------------------

function updateClock() {
  const remaining = 72 - elapsedHours;
  const clockEl = document.getElementById("clockValue");
  const display = formatHours(Math.abs(remaining));
  clockEl.textContent = remaining >= 0 ? display : `+${display} OVERDUE`;

  clockEl.classList.remove("warn", "critical");
  if (remaining < 0) clockEl.classList.add("critical");
  else if (remaining < 24) clockEl.classList.add("critical");
  else if (remaining < 48) clockEl.classList.add("warn");
}

function formatHours(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}

// ---------------------------------------------------------------
// Render a decision
// ---------------------------------------------------------------

function renderDecision() {
  const d = DECISIONS[currentDecision];
  document.getElementById("sitrepLabel").textContent = d.sitrep;
  document.getElementById("decisionPrompt").textContent = d.prompt;
  document.getElementById("decisionCount").textContent = `Decision ${currentDecision + 1} of ${DECISIONS.length}`;
  document.getElementById("consequence").hidden = true;

  const optionsEl = document.getElementById("decisionOptions");
  optionsEl.innerHTML = "";
  d.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerHTML = `${escapeHtml(opt.label)}<span class="option-time">~${opt.time}h</span>`;
    btn.addEventListener("click", () => selectOption(opt));
    optionsEl.appendChild(btn);
  });

  updateClock();
  renderMetrics("metrics");
  renderLog();
}

function selectOption(opt) {
  elapsedHours += opt.time;
  Object.keys(opt.deltas).forEach(k => {
    metrics[k] = clamp(metrics[k] + opt.deltas[k], 0, 100);
  });

  let consequenceText = opt.consequence;

  // Dynamic check: the centerpiece 72-hour rule
  if (currentDecision === NOTIFICATION_DECISION_INDEX && opt.label === NOTIFICATION_WAIT_OPTION_LABEL) {
    if (elapsedHours > 72) {
      metrics.regulatory = clamp(metrics.regulatory + 30, 0, 100);
      lateNotification = true;
      consequenceText = `The forensic report finally lands at the ${formatHours(elapsedHours)} mark — past the 72-hour window. This is now a regulatory violation, not just a slow response.`;
      log.push({ text: `⚠ NDPR Art. 2.10 violation — NITDA notified after ${formatHours(elapsedHours)}, beyond the 72-hour window.`, warn: true });
    } else {
      consequenceText = "The full report arrives just inside the window — but it was closer than it needed to be.";
    }
  }

  choiceHistory.push({
    decisionIndex: currentDecision,
    prompt: DECISIONS[currentDecision].prompt,
    optionLabel: opt.label,
    consequence: consequenceText,
    deltas: opt.deltas
  });

  log.push({ text: `+${opt.time}h — ${opt.label}` });

  document.getElementById("consequenceText").textContent = consequenceText;
  document.getElementById("consequence").hidden = false;
  document.getElementById("decisionOptions").querySelectorAll(".option-btn").forEach(b => b.disabled = true);

  updateClock();
  renderMetrics("metrics");
  renderLog();
}

document.getElementById("continueBtn").addEventListener("click", () => {
  currentDecision++;
  if (currentDecision >= DECISIONS.length) {
    buildDebrief();
    showScreen("debrief");
  } else {
    renderDecision();
  }
});

// ---------------------------------------------------------------
// Metrics + log rendering
// ---------------------------------------------------------------

function renderMetrics(targetId) {
  const wrap = document.getElementById(targetId);
  wrap.innerHTML = "";
  Object.entries(METRICS_CONFIG).forEach(([key, cfg]) => {
    const value = metrics[key];
    const goodness = cfg.higherIsBetter ? value : 100 - value;
    const color = goodness >= 70 ? "var(--green)" : goodness >= 40 ? "var(--amber)" : "var(--red)";

    const el = document.createElement("div");
    el.className = "metric";
    el.innerHTML = `
      <div class="metric__top">
        <span class="metric__name">${cfg.label}</span>
        <span class="metric__value" style="color:${color}">${Math.round(value)}</span>
      </div>
      <div class="metric__track"><div class="metric__fill" style="width:${value}%; background:${color};"></div></div>
    `;
    wrap.appendChild(el);
  });
}

function renderLog() {
  const listEl = document.getElementById("logList");
  listEl.innerHTML = log.map(entry =>
    `<div class="log-entry${entry.warn ? " warn" : ""}">${escapeHtml(entry.text)}</div>`
  ).join("");
  listEl.scrollTop = listEl.scrollHeight;
}

// ---------------------------------------------------------------
// Debrief
// ---------------------------------------------------------------

function buildDebrief() {
  const overall = (
    metrics.containment +
    (100 - metrics.exposure) +
    (100 - metrics.regulatory) +
    metrics.trust
  ) / 4;

  let title, sub;
  if (lateNotification) {
    title = "Regulatory Breach";
    sub = "The incident itself was survivable. Missing the 72-hour NITDA window turned it into a compliance failure on top of a security one.";
  } else if (overall >= 80) {
    title = "Textbook Response";
    sub = "Fast containment, clear internal escalation, and a notification filed inside the deadline. This is close to how it should go.";
  } else if (overall >= 60) {
    title = "Contained, but Costly";
    sub = "The breach was handled and notifications went out, but slower decisions or weaker communication cost you trust and time you didn't have to lose.";
  } else if (overall >= 40) {
    title = "Exposure Mounted";
    sub = "Containment lagged and communication gaps let exposure and regulatory risk build up across the response.";
  } else {
    title = "Total Loss of Control";
    sub = "Slow containment, delayed notification, and poor communication compounded into the worst version of this incident.";
  }

  document.getElementById("verdictTitle").textContent = title;
  document.getElementById("verdictSub").textContent = sub;
  renderMetrics("finalMetrics");

  const reviewEl = document.getElementById("reviewList");
  reviewEl.innerHTML = "";
  choiceHistory.forEach(c => {
    const netDelta = Object.entries(c.deltas).reduce((sum, [k, v]) => {
      const cfg = METRICS_CONFIG[k];
      return sum + (cfg.higherIsBetter ? v : -v);
    }, 0);
    const good = netDelta >= 0;
    const item = document.createElement("div");
    item.className = `review-item ${good ? "good" : "bad"}`;
    item.innerHTML = `
      <span class="review-item__mark">${good ? "✓" : "!"}</span>
      <div class="review-item__body">
        <span class="review-item__choice">${escapeHtml(c.optionLabel)}</span>
        <span class="review-item__note">${escapeHtml(c.consequence)}</span>
      </div>
    `;
    reviewEl.appendChild(item);
  });
}

// ---------------------------------------------------------------
// Utils
// ---------------------------------------------------------------

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

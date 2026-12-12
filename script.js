
"use strict";

/*
  SUPPORT.GPPICT — SEMESTER 3

  PRICE: ₹10 per subject.

  IMPORTANT:
  This is a front-end prototype. Codes written here are visible
  to anyone who inspects the JavaScript. Do not use this code-only
  system to protect valuable paid content on a public website.

  Add your real study material in the RESOURCES object below.
*/

const PRICE_PER_SUBJECT = 10;

const SUBJECTS = [
  { id: "DLD", name: "Digital Logic Design", short: "DLD", icon: "⌘" },
  { id: "JP", name: "Java Programming", short: "JP", icon: "{ }" },
  { id: "DSA", name: "Data Structures & Algorithms", short: "DSA", icon: "⌘" },
  { id: "CN", name: "Computer Networks", short: "CN", icon: "◎" },
  {
    id: "PEC",
    name: "Principles of Electronics Communication",
    short: "PEC",
    icon: "⌁"
  }
];

/*
  Add access codes after arranging payment manually.

  Example:
  DLD: "DLD-AB12-CD34"

  These codes are NOT secure while stored in this file.
*/
const ACCESS_CODES = {
  DLD: "",
  JP: "",
  DSA: "",
  CN: "",
  PEC: ""
};

/*
  Coupon codes unlock only the subject specified.
  Example:
  "DLD-FREE": { subject: "DLD" }

  Replace the examples with your own private codes.
  Do not publish active codes in a public website.
*/
const COUPON_CODES = {
  // "YOUR-DLD-COUPON": { subject: "DLD" },
  // "YOUR-JP-COUPON": { subject: "JP" },
  // "YOUR-ALL-COUPON": { subject: "ALL" }
};

/*
  Add your actual study material here.

  Resource format:
  {
    title: "Question title",
    content: "Question or resource content",
    answer: "Detailed answer (Top 25 only)"
  }

  Do not use invented questions as real GTU predictions.
  Add questions and answers that you have checked.
*/

const RESOURCES = {
  DLD: {
    PYQ: [],
    Notes: [],
    Flowcharts: [],
    Top25: []
  },

  JP: {
    PYQ: [],
    Notes: [],
    Flowcharts: [],
    Top25: []
  },

  DSA: {
    PYQ: [],
    Notes: [],
    Flowcharts: [],
    Top25: []
  },

  CN: {
    PYQ: [],
    Notes: [],
    Flowcharts: [],
    Top25: []
  },

  PEC: {
    PYQ: [],
    Notes: [],
    Flowcharts: [],
    Top25: []
  }
};

const state = {
  subject: null,
  category: "PYQ",
  unlocked: new Set()
};

const elements = {
  subjectGrid: document.getElementById("subjectGrid"),
  resourceSection: document.getElementById("resources"),
  resourceHeading: document.getElementById("resourceHeading"),
  resourceKicker: document.getElementById("resourceKicker"),
  resourceSubheading: document.getElementById("resourceSubheading"),
  subjectBadge: document.getElementById("activeSubjectBadge"),
  resourceList: document.getElementById("resourceList"),
  top25Gate: document.getElementById("top25Gate"),
  accessCode: document.getElementById("accessCode"),
  unlockButton: document.getElementById("unlockButton"),
  gateMessage: document.getElementById("gateMessage"),
  tabs: document.getElementById("resourceTabs"),
  backButton: document.getElementById("backToSubjects"),
  mobileMenu: document.getElementById("mobileMenu"),
  mobileNav: document.getElementById("mobileNav"),
  toast: document.getElementById("toast")
};

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2600);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

function renderSubjects() {
  elements.subjectGrid.replaceChildren();

  SUBJECTS.forEach(subject => {
    const card = createElement("button", "subject-card");
    card.type = "button";
    card.setAttribute("aria-label", `Open ${subject.name}`);

    const top = createElement("div", "subject-card-top");
    const symbol = createElement("span", "subject-symbol", subject.icon);
    const arrow = createElement("span", "subject-arrow", "↗");

    top.append(symbol, arrow);

    const title = createElement("h3", "", subject.short);
    const description = createElement("p", "", subject.name);
    const price = createElement(
      "span",
      "subject-price",
      `Top 25 answers · ₹${PRICE_PER_SUBJECT}`
    );

    card.append(top, title, description, price);

    card.addEventListener("click", () => openSubject(subject.id));

    elements.subjectGrid.appendChild(card);
  });
}

function openSubject(subjectId) {
  const subject = SUBJECTS.find(item => item.id === subjectId);

  if (!subject) return;

  state.subject = subjectId;
  state.category = "PYQ";

  elements.resourceHeading.textContent = `${subject.name}`;
  elements.resourceKicker.textContent = "SEMESTER 03 · SUBJECT RESOURCES";
  elements.resourceSubheading.textContent =
    "Choose a category to explore your study material.";
  elements.subjectBadge.textContent = subject.short;

  elements.resourceSection.classList.add("visible");

  renderResources();

  elements.resourceSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function isUnlocked(subjectId) {
  return state.unlocked.has(subjectId);
}

function setActiveTab(category) {
  document.querySelectorAll(".resource-tab").forEach(tab => {
    const active = tab.dataset.category === category;

    tab.classList.toggle("active", active);
    tab.setAttribute("aria-pressed", String(active));
  });
}

function renderResources() {
  if (!state.subject) return;

  setActiveTab(state.category);

  const isTop25 = state.category === "Top 25";
  const unlocked = isUnlocked(state.subject);

  elements.top25Gate.classList.toggle(
    "hidden",
    !isTop25 || unlocked
  );

  elements.gateMessage.textContent = "";
  elements.accessCode.value = "";

  if (isTop25 && !unlocked) {
    elements.resourceList.replaceChildren();
    return;
  }

  const categoryKey =
    state.category === "Top 25" ? "Top25" : state.category;

  const items = RESOURCES[state.subject]?.[categoryKey] || [];

  elements.resourceList.replaceChildren();

  if (!items.length) {
    const empty = createElement("div", "empty-state");
    const icon = createElement("span", "", "✧");
    const title = createElement("h3", "", "Study material coming soon");
    const description = createElement(
      "p",
      "",
      "This section is ready. Resources will appear here once they are added."
    );

    empty.append(icon, title, description);
    elements.resourceList.appendChild(empty);
    return;
  }

  items.forEach((item, index) => {
    const card = createElement("article", "resource-item");

    const number = createElement(
      "span",
      "question-number",
      state.category === "Top 25"
        ? `QUESTION ${String(index + 1).padStart(2, "0")}`
        : state.category.toUpperCase()
    );

    const title = createElement("h3", "", item.title || `Resource ${index + 1}`);
    const content = createElement("p", "", item.content || "");

    card.append(number, title, content);

    if (state.category === "Top 25" && item.answer) {
      const answerBox = createElement("div", "answer-block");
      const answerLabel = createElement("strong", "", "ANSWER");
      const answerText = createElement("p", "", item.answer);

      answerBox.append(answerLabel, answerText);
      card.appendChild(answerBox);
    }

    elements.resourceList.appendChild(card);
  });
}

function unlockCurrentSubject() {
  const subjectId = state.subject;

  if (!subjectId) {
    elements.gateMessage.textContent = "Please select a subject first.";
    return;
  }

  const enteredCode = elements.accessCode.value
    .trim()
    .toUpperCase();

  if (!enteredCode) {
    elements.gateMessage.textContent = "Enter your access or coupon code.";
    return;
  }

  const subjectCode = String(ACCESS_CODES[subjectId] || "")
    .trim()
    .toUpperCase();

  const coupon = COUPON_CODES[enteredCode];

  const validSubjectCode =
    subjectCode.length > 0 && enteredCode === subjectCode;

  const validCoupon =
    coupon &&
    (coupon.subject === subjectId || coupon.subject === "ALL");

  if (validSubjectCode || validCoupon) {
    state.unlocked.add(subjectId);
    elements.gateMessage.textContent = "Access unlocked for this subject.";
    showToast(`${subjectId} Top 25 unlocked.`);
    renderResources();
    return;
  }

  elements.gateMessage.textContent =
    "Invalid code for this subject. Please check your code and try again.";
}

function showSubjects() {
  elements.resourceSection.classList.remove("visible");

  document.getElementById("subjects").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

elements.tabs.addEventListener("click", event => {
  const tab = event.target.closest(".resource-tab");

  if (!tab) return;

  state.category = tab.dataset.category;
  renderResources();
});

elements.unlockButton.addEventListener("click", unlockCurrentSubject);

elements.accessCode.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    unlockCurrentSubject();
  }
});

elements.backButton.addEventListener("click", showSubjects);

elements.mobileMenu.addEventListener("click", () => {
  const open = elements.mobileNav.classList.toggle("open");
  elements.mobileMenu.setAttribute("aria-expanded", String(open));
  elements.mobileMenu.textContent = open ? "×" : "☰";
});

elements.mobileNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    elements.mobileNav.classList.remove("open");
    elements.mobileMenu.textContent = "☰";
    elements.mobileMenu.setAttribute("aria-expanded", "false");
  });
});

renderSubjects();

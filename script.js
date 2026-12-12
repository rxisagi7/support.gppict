
"use strict";

/* =========================================
   SUPPORT.GPPICT
   MADE BY ICT004
   LOCAL DEMONSTRATION VERSION
========================================= */

const DB_KEY = "support_gppict_database_v1";
const SESSION_KEY = "support_gppict_session_v1";

const ADMIN_EMAIL = "admin@support.gppict.com";
const ADMIN_PASSWORD = "ICT004@Admin123";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const SUBJECTS = {
  DLD: "Digital Logic Design",
  JP: "Java Programming",
  DSA: "Data Structures and Algorithms",
  CN: "Computer Networks",
  PEC: "Professional Ethics and Cyber Security"
};

const CATEGORIES = {
  "PYQ": ["📄", "Previous-year question papers"],
  "Notes": ["📚", "Study notes and materials"],
  "Top 25": ["🔒", "Important questions with answers"],
  "Flowcharts": ["🔄", "Flowcharts and diagrams"],
  "Syllabus": ["🎓", "Official syllabus and curriculum"]
};

let currentUser = null;
let selectedSemester = 3;
let selectedSubject = "DLD";
let selectedCategory = "PYQ";

/* =========================================
   DATABASE
========================================= */

function readDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    const db = raw ? JSON.parse(raw) : {};

    return {
      users: Array.isArray(db.users) ? db.users : [],
      documents: Array.isArray(db.documents) ? db.documents : [],
      feedback: Array.isArray(db.feedback) ? db.feedback : []
    };
  } catch {
    return { users: [], documents: [], feedback: [] };
  }
}

function saveDB(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error(error);
    toast("Storage full. Remove some documents or export a backup.");
    return false;
  }
}

function makeId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now() + "-" + Math.random().toString(36).slice(2);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* =========================================
   PASSWORD HASHING
   DEMO ONLY - NOT PRODUCTION SECURITY
========================================= */

function randomSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));

  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + password);

  const result = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(result))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyPassword(password, salt, hash) {
  return (await hashPassword(password, salt)) === hash;
}

async function createAdmin() {
  const db = readDB();

  if (!db.users.some(user => user.email === ADMIN_EMAIL)) {
    const salt = randomSalt();

    const passwordHash = await hashPassword(
      ADMIN_PASSWORD,
      salt
    );

    db.users.push({
      id: "admin-001",
      name: "SUPPORT Administrator",
      email: ADMIN_EMAIL,
      salt,
      passwordHash,
      role: "admin",
      createdAt: new Date().toISOString()
    });

    saveDB(db);
  }
}

/* =========================================
   SESSION
========================================= */

function loadSession() {
  try {
    const session = JSON.parse(
      localStorage.getItem(SESSION_KEY) || "null"
    );

    if (!session || !session.id) return null;

    const user = readDB().users.find(
      item => item.id === session.id
    );

    return user || null;
  } catch {
    return null;
  }
}

function saveSession(user) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ id: user.id })
  );

  currentUser = user;
  updateNavigation();
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;

  updateNavigation();
  showPage("home");
  toast("You have signed out.");
}

/* =========================================
   TOAST
========================================= */

function toast(message) {
  const element = document.getElementById("toast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

/* =========================================
   PAGE NAVIGATION
========================================= */

const PAGE_IDS = [
  "home",
  "semester",
  "subject",
  "login",
  "register",
  "reset",
  "feedback",
  "admin",
  "terms"
];

function showPage(page) {
  if (!PAGE_IDS.includes(page)) return;

  if (page === "admin" && currentUser?.role !== "admin") {
    toast("Administrator login required.");
    page = "login";
  }

  if (page === "feedback" && !currentUser) {
    toast("Please sign in to submit feedback.");
    page = "login";
  }

  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  document.getElementById(page).classList.remove("hidden");

  document.getElementById("navigation").classList.remove("open");

  if (page === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (page === "semester") renderSubjects();
  if (page === "subject") renderResources();
  if (page === "admin") renderAdmin();
}

function toggleMenu() {
  document.getElementById("navigation")
    .classList.toggle("open");
}

/* =========================================
   NAVIGATION BAR
========================================= */

function updateNavigation() {
  const area = document.getElementById("navButtons");

  if (!currentUser) {
    area.innerHTML = `
      <button class="btn outline" onclick="showPage('login')">
        Sign in
      </button>
      <button class="btn dark" onclick="showPage('register')">
        Get started
      </button>
    `;
  } else {
    area.innerHTML = `
      <span class="user-name">
        ${escapeHTML(currentUser.name.split(" ")[0])}
      </span>

      ${currentUser.role === "admin"
        ? `<button class="btn outline"
            onclick="showPage('admin')">Admin</button>`
        : ""}

      <button class="btn dark" onclick="logout()">Logout</button>
    `;
  }
}

/* =========================================
   SEMESTERS
========================================= */

function renderSemesters() {
  const grid = document.getElementById("semesterGrid");

  grid.innerHTML = "";

  for (let i = 1; i <= 6; i++) {
    const button = document.createElement("button");

    button.className = "semester-card";

    button.innerHTML = `
      <span class="semester-number">SEMESTER 0${i}</span>
      <h3>Semester ${i}</h3>
      <p>${i === 3
        ? "Five ICT subjects and complete study resources"
        : "Explore semester resources"}</p>

      ${i === 3
        ? `<span class="active-tag">FEATURED SEMESTER</span>`
        : ""}

      <span class="card-arrow">↗</span>
    `;

    button.addEventListener("click", () => {
      selectedSemester = i;
      showPage("semester");
    });

    grid.appendChild(button);
  }
}

/* =========================================
   SUBJECTS
========================================= */

function renderSubjects() {
  document.getElementById("semesterHeading").textContent =
    `Semester ${selectedSemester}`;

  document.getElementById("semesterDescription").textContent =
    selectedSemester === 3
      ? "Choose one of your five Diploma ICT subjects."
      : "Browse resources for this semester.";

  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = "";

  if (selectedSemester === 3) {
    Object.entries(SUBJECTS).forEach(([code, fullName]) => {
      const card = document.createElement("button");

      card.className = "subject-card";

      card.innerHTML = `
        <div>
          <h3>${code}</h3>
          <p>${escapeHTML(fullName)}</p>
        </div>
        <span class="subject-arrow">→</span>
      `;

      card.addEventListener("click", () => {
        selectedSubject = code;
        showPage("subject");
      });

      grid.appendChild(card);
    });
  } else {
    const card = document.createElement("div");

    card.className = "empty-state";

    card.innerHTML = `
      <h3>Semester ${selectedSemester}</h3>
      <p>Subject details and resources can be added by the administrator.</p>
    `;

    grid.appendChild(card);
  }
}

/* =========================================
   SUBJECT RESOURCES
========================================= */

function renderResources() {
  const fullName = SUBJECTS[selectedSubject];

  document.getElementById("subjectHeading").textContent =
    fullName || `Semester ${selectedSemester}`;

  document.getElementById("subjectEyebrow").textContent =
    `SEMESTER ${selectedSemester} / ${selectedSubject}`;

  const grid = document.getElementById("resourceGrid");
  grid.innerHTML = "";

  Object.entries(CATEGORIES).forEach(([name, info]) => {
    const card = document.createElement("button");

    card.className = "resource-card";

    card.innerHTML = `
      <span class="resource-icon">${info[0]}</span>
      <h3>${name}</h3>
      <p>${info[1]}</p>
      ${name === "Top 25"
        ? `<span class="lock-label">🔒 SIGN IN REQUIRED</span>`
        : ""}
    `;

    card.addEventListener("click", () => {
      selectedCategory = name;
      openCategory(name);
    });

    grid.appendChild(card);
  });

  document.getElementById("documentArea").classList.add("hidden");
}

/* =========================================
   CATEGORY FILTER
========================================= */

function openCategory(category) {
  selectedCategory = category;

  if (!currentUser) {
    toast("Please sign in to access study resources.");
    showPage("login");
    return;
  }

  document.getElementById("documentArea")
    .classList.remove("hidden");

  document.getElementById("documentHeading").textContent =
    category + " — " + (SUBJECTS[selectedSubject] || "Resources");

  renderDocuments();

  document.getElementById("documentArea").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function renderDocuments() {
  const db = readDB();

  const documents = db.documents.filter(doc =>
    doc.semester === selectedSemester &&
    doc.subject === selectedSubject &&
    doc.category === selectedCategory
  );

  const list = document.getElementById("documentList");

  list.innerHTML = "";

  if (!documents.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h3>No documents available yet.</h3>
        <p>The administrator has not published resources in this category.</p>
      </div>
    `;
    return;
  }

  documents.forEach(doc => {
    const card = document.createElement("div");

    card.className = "document-card";

    const info = document.createElement("div");
    info.className = "document-info";

    const heading = document.createElement("h3");
    heading.textContent = doc.title;

    const description = document.createElement("p");
    description.textContent =
      doc.description || doc.fileName;

    const category = document.createElement("p");
    category.textContent =
      doc.category + " · " + doc.fileName;

    info.append(heading, description, category);

    const download = document.createElement("button");
    download.className = "download-btn";
    download.textContent = "↓ Download";

    download.addEventListener("click", () => {
      downloadDocument(doc.id);
    });

    card.append(info, download);
    list.appendChild(card);
  });
}

/* =========================================
   DOWNLOAD
========================================= */

function downloadDocument(id) {
  if (!currentUser) {
    toast("Sign in to download documents.");
    showPage("login");
    return;
  }

  const doc = readDB().documents.find(item => item.id === id);

  if (!doc || !doc.data) {
    toast("Document is unavailable.");
    return;
  }

  try {
    const anchor = document.createElement("a");

    anchor.href = doc.data;
    anchor.download = doc.fileName || "document";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    toast("Download started.");
  } catch {
    toast("Unable to download this document.");
  }
}

/* =========================================
   REGISTRATION
========================================= */

document.getElementById("registerForm")
  .addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("registerName")
      .value.trim();

    const email = document.getElementById("registerEmail")
      .value.trim().toLowerCase();

    const password = document.getElementById("registerPassword")
      .value;

    const accepted = document.getElementById("acceptTerms").checked;

    if (!name || !email || password.length < 10) {
      toast("Please enter valid registration details.");
      return;
    }

    if (!accepted) {
      toast("Please accept the terms.");
      return;
    }

    const db = readDB();

    if (db.users.some(user => user.email === email)) {
      toast("This email is already registered.");
      return;
    }

    try {
      const salt = randomSalt();
      const passwordHash = await hashPassword(password, salt);

      const user = {
        id: makeId(),
        name,
        email,
        salt,
        passwordHash,
        role: "student",
        createdAt: new Date().toISOString()
      };

      db.users.push(user);

      if (!saveDB(db)) return;

      saveSession(user);
      event.target.reset();

      toast("Account created successfully!");
      showPage("home");

    } catch {
      toast("Registration failed.");
    }
  });

/* =========================================
   LOGIN
========================================= */

document.getElementById("loginForm")
  .addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("loginEmail")
      .value.trim().toLowerCase();

    const password = document.getElementById("loginPassword").value;

    const user = readDB().users.find(item => item.email === email);

    if (!user) {
      toast("Incorrect email or password.");
      return;
    }

    try {
      const valid = await verifyPassword(
        password,
        user.salt,
        user.passwordHash
      );

      if (!valid) {
        toast("Incorrect email or password.");
        return;
      }

      saveSession(user);
      event.target.reset();

      toast("Welcome back, " + user.name + "!");
      showPage(user.role === "admin" ? "admin" : "home");

    } catch {
      toast("Login failed.");
    }
  });

/* =========================================
   FORGOT PASSWORD
   LOCAL DEMO ONLY
========================================= */

function forgotPassword() {
  document.getElementById("resetForm").reset();
  showPage("reset");
}

document.getElementById("resetForm")
  .addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("resetEmail")
      .value.trim().toLowerCase();

    const password = document.getElementById("resetPassword").value;

    if (password.length < 10) {
      toast("Password must have at least 10 characters.");
      return;
    }

    const db = readDB();
    const user = db.users.find(item => item.email === email);

    if (!user) {
      toast("Account not found.");
      return;
    }

    try {
      const salt = randomSalt();
      const passwordHash = await hashPassword(password, salt);

      user.salt = salt;
      user.passwordHash = passwordHash;

      if (!saveDB(db)) return;

      toast("Password updated. Please sign in.");
      showPage("login");

    } catch {
      toast("Password reset failed.");
    }
  });

/* =========================================
   ADMIN SUBJECT SELECTOR
========================================= */

function updateAdminSubjects() {
  const semester = Number(
    document.getElementById("uploadSemester").value
  );

  const selector = document.getElementById("uploadSubject");

  selector.innerHTML = "";

  if (semester === 3) {
    Object.entries(SUBJECTS).forEach(([code, name]) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = code + " — " + name;
      selector.appendChild(option);
    });
  } else {
    const option = document.createElement("option");
    option.value = "GENERAL";
    option.textContent = "General Resources";
    selector.appendChild(option);
  }
}

document.getElementById("uploadSemester")
  .addEventListener("change", updateAdminSubjects);

/* =========================================
   ADMIN UPLOAD
========================================= */

document.getElementById("uploadForm")
  .addEventListener("submit", event => {
    event.preventDefault();

    if (currentUser?.role !== "admin") {
      toast("Administrator access required.");
      return;
    }

    const title = document.getElementById("uploadTitle")
      .value.trim();

    const description = document.getElementById("uploadDescription")
      .value.trim();

    const semester = Number(
      document.getElementById("uploadSemester").value
    );

    const subject = document.getElementById("uploadSubject").value;

    const category = document.getElementById("uploadCategory").value;

    const file = document.getElementById("uploadFile").files[0];

    if (!title || !file) {
      toast("Please complete all required fields.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast("File must be smaller than 2 MB.");
      return;
    }

    const allowed = [
      "pdf", "doc", "docx", "ppt", "pptx",
      "png", "jpg", "jpeg"
    ];

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowed.includes(extension)) {
      toast("Unsupported file format.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const db = readDB();

      const doc = {
        id: makeId(),
        title,
        description,
        semester,
        subject,
        category,
        fileName: file.name,
        data: reader.result,
        uploadedAt: new Date().toISOString()
      };

      db.documents.unshift(doc);

      if (!saveDB(db)) return;

      event.target.reset();
      updateAdminSubjects();

      renderAdmin();

      toast("Document published successfully!");
    };

    reader.onerror = () => {
      toast("Unable to read the file.");
    };

    reader.readAsDataURL(file);
  });

/* =========================================
   ADMIN DASHBOARD
========================================= */

function renderAdmin() {
  if (currentUser?.role !== "admin") {
    showPage("login");
    return;
  }

  updateAdminSubjects();

  const db = readDB();

  const documentList =
    document.getElementById("adminDocumentList");

  documentList.innerHTML = "";

  if (!db.documents.length) {
    documentList.innerHTML =
      '<div class="empty-state">No published documents yet.</div>';
  }

  db.documents.forEach(doc => {
    const row = document.createElement("div");
    row.className = "admin-document";

    const info = document.createElement("div");

    const heading = document.createElement("strong");
    heading.textContent = doc.title;

    const detail = document.createElement("small");
    detail.textContent =
      `Semester ${doc.semester} · ${doc.subject} · ${doc.category}`;

    info.append(heading, detail);

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";

    remove.addEventListener("click", () => deleteDocument(doc.id));

    row.append(info, remove);
    documentList.appendChild(row);
  });

  renderAdminFeedback(db);
}

function deleteDocument(id) {
  if (currentUser?.role !== "admin") return;

  if (!confirm("Delete this document permanently from this browser?")) {
    return;
  }

  const db = readDB();

  db.documents = db.documents.filter(doc => doc.id !== id);

  if (!saveDB(db)) return;

  renderAdmin();
  toast("Document deleted.");
}

/* =========================================
   FEEDBACK
========================================= */

document.getElementById("feedbackForm")
  .addEventListener("submit", event => {
    event.preventDefault();

    if (!currentUser) {
      toast("Please sign in first.");
      showPage("login");
      return;
    }

    const message = document.getElementById("feedbackMessage")
      .value.trim();

    const rating = Number(
      document.getElementById("feedbackRating").value
    );

    if (!message || message.length > 1000 ||
        !Number.isInteger(rating) || rating < 1 || rating > 5) {
      toast("Please enter valid feedback.");
      return;
    }

    const db = readDB();

    db.feedback.unshift({
      id: makeId(),
      userId: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      message,
      rating,
      date: new Date().toISOString()
    });

    if (!saveDB(db)) return;

    event.target.reset();
    toast("Thank you for your feedback!");
  });

function renderAdminFeedback(db) {
  const list = document.getElementById("adminFeedbackList");

  list.innerHTML = "";

  if (!db.feedback.length) {
    list.innerHTML =
      '<div class="empty-state">No feedback received yet.</div>';
    return;
  }

  db.feedback.forEach(item => {
    const card = document.createElement("div");
    card.className = "admin-document";

    const info = document.createElement("div");

    const heading = document.createElement("strong");
    heading.textContent =
      `${item.name} · ${"★".repeat(item.rating)}`;

    const email = document.createElement("small");
    email.textContent = item.email;

    const message = document.createElement("p");
    message.textContent = item.message;

    const date = document.createElement("small");
    date.textContent = new Date(item.date).toLocaleString();

    info.append(heading, email, message, date);
    card.append(info);

    list.appendChild(card);
  });
}

/* =========================================
   BACKUP EXPORT
========================================= */

function exportData() {
  if (currentUser?.role !== "admin") return;

  const db = readDB();

  const blob = new Blob(
    [JSON.stringify(db, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "support-gppict-backup.json";

  anchor.click();

  URL.revokeObjectURL(url);

  toast("Backup exported.");
}

/* =========================================
   CLEAR DATA
========================================= */

function clearWebsiteData() {
  if (currentUser?.role !== "admin") return;

  const confirmation = prompt(
    'Type DELETE to remove all website data from this browser.'
  );

  if (confirmation !== "DELETE") return;

  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(SESSION_KEY);

  currentUser = null;

  toast("Website data cleared.");

  location.reload();
}

/* =========================================
   INITIALIZATION
========================================= */

async function initializeWebsite() {
  try {
    if (!window.crypto?.subtle ||
        !window.crypto?.getRandomValues) {
      throw new Error(
        "Secure browser cryptography unavailable. Use localhost or HTTPS."
      );
    }

    await createAdmin();

    currentUser = loadSession();

    updateNavigation();
    renderSemesters();
    updateAdminSubjects();

    const params = new URLSearchParams(location.search);

    if (params.get("page") === "terms") {
      showPage("terms");
    } else {
      showPage("home");
    }

    console.log("SUPPORT.GPPICT initialized.");
    console.log("MADE BY ICT004");

  } catch (error) {
    console.error(error);
    toast(error.message || "Website initialization failed.");
  }
}

initializeWebsite();


const PRICE = 49;

const SUBJECTS = {
  1: [],
  2: [],
  3: ["DLD", "JP", "DSA", "CN", "PEC"],
  4: [],
  5: [],
  6: []
};

const $ = id => document.getElementById(id);

const getData = key => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const saveData = (key, data) =>
  localStorage.setItem(key, JSON.stringify(data));

let currentUser = JSON.parse(localStorage.getItem("sg_user") || "null");
let selectedSemester = 3;
let selectedSubject = "DLD";
let selectedType = "PYQ";
let authMode = "login";

function openModal(id) {
  $(id).classList.remove("hidden");
}

function closeModal(id) {
  $(id).classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => closeModal(button.dataset.close));
});

$("menuBtn").addEventListener("click", () =>
  $("navLinks").classList.toggle("open")
);

$("loginNav").addEventListener("click", () => {
  if (currentUser) {
    if (currentUser.role === "admin") {
      renderAdmin();
      openModal("adminModal");
    } else {
      logout();
    }
  } else {
    openAuth();
  }
});

function updateLoginButton() {
  $("loginNav").textContent = currentUser
    ? currentUser.role === "admin" ? "Admin Panel" : "Logout"
    : "Login";
}

function openAuth() {
  authMode = "login";
  $("authTitle").textContent = "Login";
  $("authName").classList.add("hidden");
  $("toggleAuth").textContent = "Create an account";
  $("authMessage").textContent = "";
  openModal("authModal");
}

$("toggleAuth").addEventListener("click", () => {
  authMode = authMode === "login" ? "register" : "login";
  $("authTitle").textContent = authMode === "login" ? "Login" : "Create account";
  $("authName").classList.toggle("hidden", authMode === "login");
  $("toggleAuth").textContent =
    authMode === "login" ? "Create an account" : "Already registered? Login";
});

async function hashPassword(password) {
  if (!window.crypto?.subtle) {
    throw new Error("Secure password hashing requires HTTPS or localhost.");
  }

  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("authEmail").value.trim().toLowerCase();
  const password = $("authPassword").value;

  try {
    const hashed = await hashPassword(password);

    if (authMode === "register") {
      const users = getData("sg_users");

      if (users.some(user => user.email === email)) {
        $("authMessage").textContent = "Account already exists.";
        return;
      }

      users.push({
        name: $("authName").value.trim(),
        email,
        password: hashed,
        role: "student"
      });

      saveData("sg_users", users);
      $("authMessage").textContent = "Account created. Please login.";
      return;
    }

    const users = getData("sg_users");

    const adminHash = await hashPassword("ICT004@Admin123");

    let user = users.find(u =>
      u.email === email && u.password === hashed
    );

    if (email === "admin@support.gppict.com" && hashed === adminHash) {
      user = {
        name: "ICT004 Admin",
        email,
        role: "admin"
      };
    }

    if (!user) {
      $("authMessage").textContent = "Incorrect email or password.";
      return;
    }

    currentUser = user;
    localStorage.setItem("sg_user", JSON.stringify(currentUser));
    closeModal("authModal");
    updateLoginButton();

    if (currentUser.role === "admin") {
      renderAdmin();
      openModal("adminModal");
    }
  } catch (error) {
    $("authMessage").textContent = error.message;
  }
});

function logout() {
  currentUser = null;
  localStorage.removeItem("sg_user");
  updateLoginButton();
}

function renderSemesters() {
  $("semesterGrid").innerHTML = "";

  for (let i = 1; i <= 6; i++) {
    const card = document.createElement("button");
    card.className = "semester-card";
    card.innerHTML = `
      <div class="number">0${i}</div>
      <h3>Semester ${i}</h3>
      <p>Explore study resources →</p>
    `;

    card.addEventListener("click", () => openSemester(i));
    $("semesterGrid").appendChild(card);
  }
}

function openSemester(semester) {
  selectedSemester = semester;

  $("subjectsSection").classList.remove("hidden");
  $("resourcesSection").classList.add("hidden");

  $("semesterEyebrow").textContent = `SEMESTER ${semester}`;
  $("semesterTitle").textContent = `Semester ${semester} subjects`;

  $("subjectGrid").innerHTML = "";

  const subjects = SUBJECTS[semester];

  if (!subjects.length) {
    $("subjectGrid").innerHTML = `
      <div class="resource-item">
        <h3>Subjects coming soon</h3>
        <p>Study material for this semester will be added soon.</p>
      </div>`;
  }

  subjects.forEach(subject => {
    const card = document.createElement("button");
    card.className = "subject-card";
    card.innerHTML = `
      <div class="subject-icon">📘</div>
      <h3>${subject}</h3>
      <p>Open subject resources →</p>
    `;
    card.addEventListener("click", () => openSubject(subject));
    $("subjectGrid").appendChild(card);
  });

  $("subjectsSection").scrollIntoView({ behavior: "smooth" });
}

function openSubject(subject) {
  selectedSubject = subject;

  $("resourcesSection").classList.remove("hidden");
  $("subjectEyebrow").textContent =
    `SEMESTER ${selectedSemester} • ${subject}`;

  $("resourceTitle").textContent = `${subject} resources`;

  $("resourcesSection").scrollIntoView({ behavior: "smooth" });
  showResources("PYQ");
}

$("backSemesters").addEventListener("click", () => {
  $("subjectsSection").classList.add("hidden");
  $("resourcesSection").classList.add("hidden");
  $("semesters").scrollIntoView({ behavior: "smooth" });
});

$("backSubjects").addEventListener("click", () => {
  $("resourcesSection").classList.add("hidden");
  $("subjectsSection").scrollIntoView({ behavior: "smooth" });
});

$("resourceTabs").addEventListener("click", event => {
  const button = event.target.closest(".tab");
  if (!button) return;
  showResources(button.dataset.type);
});

function showResources(type) {
  selectedType = type;

  document.querySelectorAll(".tab").forEach(tab =>
    tab.classList.toggle("active", tab.dataset.type === type)
  );

  const resources = getData("sg_resources").filter(item =>
    item.semester === selectedSemester &&
    item.subject === selectedSubject &&
    item.type === type
  );

  $("resourceList").innerHTML = "";

  if (!resources.length) {
    $("resourceList").innerHTML = `
      <div class="resource-item">
        <h3>No resources added yet.</h3>
        <p>Study material will appear here when the admin adds it.</p>
      </div>`;
    return;
  }

  resources.forEach(resource => {
    const card = document.createElement("article");
    card.className = "resource-item";

    const heading = document.createElement("h3");
    heading.textContent = resource.title;

    const content = document.createElement("p");
    content.textContent = resource.content;

    card.append(heading, content);

    if (type === "Top 25" && resource.answer) {
      const answerBox = document.createElement("div");
      answerBox.className = "locked-answer";

      const answer = document.createElement("p");

      if (hasPaidAccess()) {
        answer.textContent = "Answer: " + resource.answer;
      } else {
        answer.textContent = "🔒 Detailed answer is locked.";
        const button = document.createElement("button");
        button.className = "primary-btn";
        button.textContent = "Unlock Top 25 Answers";
        button.addEventListener("click", () => {
          if (!currentUser) {
            openAuth();
            return;
          }
          openModal("paymentModal");
        });
        answerBox.append(answer, button);
      }

      card.appendChild(answerBox);
    }

    $("resourceList").appendChild(card);
  });
}

function hasPaidAccess() {
  if (!currentUser) return false;

  return getData("sg_payments").some(request =>
    request.email === currentUser.email &&
    request.status === "approved"
  );
}

$("priceDisplay").textContent = PRICE;

$("requestPayment").addEventListener("click", () => {
  if (!currentUser) {
    closeModal("paymentModal");
    openAuth();
    return;
  }

  const requests = getData("sg_payments");

  const existing = requests.find(request =>
    request.email === currentUser.email &&
    request.status !== "rejected"
  );

  if (existing) {
    $("paymentMessage").textContent =
      `Your request status: ${existing.status}.`;
    return;
  }

  requests.push({
    id: Date.now(),
    email: currentUser.email,
    name: currentUser.name,
    amount: PRICE,
    status: "pending"
  });

  saveData("sg_payments", requests);

  $("paymentMessage").textContent =
    "Request submitted. Contact the administrator for payment instructions.";

  renderAdmin();
});

$("resourceForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!currentUser || currentUser.role !== "admin") {
    alert("Admin access required.");
    return;
  }

  const resources = getData("sg_resources");

  resources.push({
    id: Date.now(),
    semester: Number($("adminSemester").value),
    subject: $("adminSubject").value,
    type: $("adminType").value,
    title: $("resourceName").value.trim(),
    content: $("resourceContent").value.trim(),
    answer: $("resourceAnswer").value.trim()
  });

  saveData("sg_resources", resources);
  event.target.reset();

  renderAdmin();
  showResources(selectedType);
  alert("Resource added successfully.");
});

function renderAdmin() {
  const resources = getData("sg_resources");
  const payments = getData("sg_payments");

  $("adminResourceList").innerHTML = "";
  $("paymentRequests").innerHTML = "";

  resources.forEach(resource => {
    const row = document.createElement("div");
    row.className = "admin-row";

    const title = document.createElement("strong");
    title.textContent =
      `S${resource.semester} • ${resource.subject} • ${resource.title}`;

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      saveData("sg_resources", getData("sg_resources").filter(
        item => item.id !== resource.id
      ));
      renderAdmin();
      showResources(selectedType);
    });

    row.append(title, document.createElement("br"), remove);
    $("adminResourceList").appendChild(row);
  });

  payments.forEach(request => {
    const row = document.createElement("div");
    row.className = "admin-row";

    const details = document.createElement("p");
    details.textContent =
      `${request.name} (${request.email}) • ₹${request.amount} • ${request.status}`;

    row.appendChild(details);

    if (request.status === "pending") {
      const approve = document.createElement("button");
      approve.textContent = "Approve";
      approve.addEventListener("click", () => updatePayment(request.id, "approved"));

      const reject = document.createElement("button");
      reject.textContent = "Reject";
      reject.addEventListener("click", () => updatePayment(request.id, "rejected"));

      row.append(approve, reject);
    }

    $("paymentRequests").appendChild(row);
  });
}

function updatePayment(id, status) {
  const payments = getData("sg_payments").map(request =>
    request.id === id ? { ...request, status } : request
  );

  saveData("sg_payments", payments);
  renderAdmin();

  if (currentUser) showResources(selectedType);
}

renderSemesters();
updateLoginButton();

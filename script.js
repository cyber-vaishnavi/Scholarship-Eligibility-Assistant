// Initial Scholarship List (Array of Objects - Unit IV)
let scholarships = JSON.parse(localStorage.getItem("scholarships")) || [
  { id: 1, title: "National Merit Scholarship", amount: 40000, minCgpa: 8.0, maxIncome: 500000, category: "GENERAL", deadline: "2026-12-20" },
  { id: 2, title: "Post-Matric OBC Scheme", amount: 30000, minCgpa: 6.5, maxIncome: 300000, category: "OBC", deadline: "2026-12-28" },
  { id: 3, title: "SC/ST Higher Education Grant", amount: 45000, minCgpa: 6.0, maxIncome: 250000, category: "SC", deadline: "2027-01-05" },
  { id: 4, title: "EWS Financial Support Yojana", amount: 35000, minCgpa: 7.0, maxIncome: 450000, category: "EWS", deadline: "2027-01-12" }
];

let profile = JSON.parse(localStorage.getItem("studentProfile")) || null;
let savedList = JSON.parse(localStorage.getItem("savedList")) || [];

function saveData() {
  localStorage.setItem("scholarships", JSON.stringify(scholarships));
  localStorage.setItem("studentProfile", JSON.stringify(profile));
  localStorage.setItem("savedList", JSON.stringify(savedList));
}

// Interactive Toast Message (Unit V DOM)
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.style.display = "block";
  setTimeout(function () {
    toast.style.display = "none";
  }, 2200);
}

// Date Function: Days left until deadline (Unit V)
function daysLeft(dateStr) {
  const today = new Date();
  const end = new Date(dateStr);
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + " days left" : "Closed";
}

// Eligibility Check Function (Unit IV Conditionals)
function isEligible(sch) {
  if (!profile) return null;
  if (profile.cgpa < sch.minCgpa) return false;
  if (profile.income > sch.maxIncome) return false;
  if (sch.category !== "GENERAL" && sch.category !== profile.category) return false;
  return true;
}

// Update Hero Stats Counters
function updateStats() {
  document.getElementById("total-count").textContent = scholarships.length;
  let count = 0;
  for (let i = 0; i < scholarships.length; i++) {
    if (isEligible(scholarships[i]) === true) count++;
  }
  document.getElementById("eligible-count").textContent = count;
}

// Display Scholarship Cards (Unit V DOM & Array Filter)
function showScholarships() {
  const container = document.getElementById("cards-container");
  const keyword = document.getElementById("search-box").value.toLowerCase();
  const cat = document.getElementById("cat-filter").value;
  const onlyElig = document.getElementById("eligible-only").checked;

  updateStats();

  const filtered = scholarships.filter(function (s) {
    const matchName = s.title.toLowerCase().includes(keyword);
    const matchCat = cat === "ALL" || s.category === cat;
    const matchElig = !onlyElig || isEligible(s) === true;
    return matchName && matchCat && matchElig;
  });

  container.innerHTML = "";
  if (filtered.length === 0) {
    container.innerHTML = "<p>No matching scholarships found.</p>";
    return;
  }

  for (let i = 0; i < filtered.length; i++) {
    const s = filtered[i];
    const status = isEligible(s);
    const isSaved = savedList.some((x) => x.id === s.id);

    let badge = "";
    if (status === true) badge = '<span class="tag-yes">&#10004; Eligible</span>';
    if (status === false) badge = '<span class="tag-no">&#10006; Not Eligible</span>';

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${s.title} ${badge}</h3>
      <div class="amount-box">&#8377; ${s.amount} / year</div>
      <p>&#127891; <strong>Min CGPA:</strong> ${s.minCgpa} | <strong>Max Income:</strong> &#8377;${s.maxIncome}</p>
      <p>&#128193; <strong>Category:</strong> ${s.category}</p>
      <p>&#9200; <strong>Deadline:</strong> ${s.deadline} (${daysLeft(s.deadline)})</p>
      <button class="btn btn-sm" onclick="saveScholarship(${s.id})">${isSaved ? "Saved &#10003;" : "+ Save"}</button>
      <button class="btn btn-gray btn-sm" onclick="editScholarship(${s.id})">Edit</button>
      <button class="btn btn-red btn-sm" onclick="deleteScholarship(${s.id})">Delete</button>
    `;
    container.appendChild(card);
  }
}

// Display Saved Table (Unit II Table & Unit V DOM)
function showSaved() {
  const tbody = document.getElementById("saved-body");
  document.getElementById("saved-count").textContent = savedList.length;
  tbody.innerHTML = "";

  if (savedList.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No saved scholarships yet. Click "+ Save" on any card above.</td></tr>';
    return;
  }

  for (let i = 0; i < savedList.length; i++) {
    const item = savedList[i];
    const s = scholarships.find((x) => x.id === item.id);
    if (!s) continue;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${s.title}</strong></td>
      <td>&#8377; ${s.amount}</td>
      <td>${s.deadline}</td>
      <td>
        <select onchange="changeStatus(${s.id}, this.value)">
          <option ${item.status === "Saved" ? "selected" : ""}>Saved</option>
          <option ${item.status === "Applied" ? "selected" : ""}>Applied</option>
          <option ${item.status === "Approved" ? "selected" : ""}>Approved</option>
        </select>
      </td>
      <td><button class="btn btn-red" onclick="removeSaved(${s.id})">Remove</button></td>
    `;
    tbody.appendChild(tr);
  }
}

// Save, Remove & Update Status
function saveScholarship(id) {
  if (!savedList.some((x) => x.id === id)) {
    savedList.push({ id: id, status: "Saved" });
    saveData();
    showScholarships();
    showSaved();
    showToast("Scholarship saved to your list!");
  } else {
    showToast("Already saved!");
  }
}

function removeSaved(id) {
  savedList = savedList.filter((x) => x.id !== id);
  saveData();
  showScholarships();
  showSaved();
  showToast("Removed from saved list.");
}

function changeStatus(id, val) {
  const item = savedList.find((x) => x.id === id);
  if (item) {
    item.status = val;
    saveData();
    showToast("Status updated to " + val);
  }
}

// Admin CRUD Functions
function editScholarship(id) {
  const s = scholarships.find((x) => x.id === id);
  if (!s) return;
  document.getElementById("edit-id").value = s.id;
  document.getElementById("a-title").value = s.title;
  document.getElementById("a-amount").value = s.amount;
  document.getElementById("a-cgpa").value = s.minCgpa;
  document.getElementById("a-income").value = s.maxIncome;
  document.getElementById("a-cat").value = s.category;
  document.getElementById("a-deadline").value = s.deadline;
  document.getElementById("admin-btn").textContent = "Update Scholarship";
  document.getElementById("admin-sec").scrollIntoView();
}

function deleteScholarship(id) {
  scholarships = scholarships.filter((x) => x.id !== id);
  savedList = savedList.filter((x) => x.id !== id);
  saveData();
  showScholarships();
  showSaved();
  showToast("Scholarship deleted.");
}

// Student Profile Form Submit with RegEx Validation (Unit V)
document.getElementById("profile-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("s-name").value.trim();
  const roll = document.getElementById("s-roll").value.trim();
  const email = document.getElementById("s-email").value.trim();
  const cgpa = parseFloat(document.getElementById("s-cgpa").value);
  const income = parseFloat(document.getElementById("s-income").value);
  const category = document.getElementById("s-cat").value;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const rollPattern = /^[a-zA-Z0-9]+$/;

  if (!rollPattern.test(roll) || !emailPattern.test(email)) {
    document.getElementById("form-error").textContent = "Please enter a valid Roll Number and Email.";
    return;
  }

  document.getElementById("form-error").textContent = "";
  profile = { name, roll, email, cgpa, income, category };
  document.getElementById("profile-msg").textContent = "Active Profile: " + name + " (Roll No: " + roll + ") | CGPA: " + cgpa;
  saveData();
  showScholarships();
  showToast("Eligibility checked for " + name + "!");
});

document.getElementById("clear-btn").addEventListener("click", function () {
  profile = null;
  document.getElementById("profile-form").reset();
  document.getElementById("profile-msg").textContent = "";
  saveData();
  showScholarships();
  showToast("Profile reset.");
});

// Admin Form Submit
document.getElementById("admin-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const editId = document.getElementById("edit-id").value;
  const obj = {
    id: editId ? Number(editId) : Date.now(),
    title: document.getElementById("a-title").value,
    amount: Number(document.getElementById("a-amount").value),
    minCgpa: parseFloat(document.getElementById("a-cgpa").value),
    maxIncome: Number(document.getElementById("a-income").value),
    category: document.getElementById("a-cat").value,
    deadline: document.getElementById("a-deadline").value
  };

  if (editId) {
    const index = scholarships.findIndex((x) => x.id === Number(editId));
    scholarships[index] = obj;
    document.getElementById("edit-id").value = "";
    document.getElementById("admin-btn").textContent = "Add Scholarship";
    showToast("Scholarship updated!");
  } else {
    scholarships.push(obj);
    showToast("New scholarship added!");
  }

  this.reset();
  saveData();
  showScholarships();
  showSaved();
});

// Live Search & Filter Events
document.getElementById("search-box").addEventListener("input", showScholarships);
document.getElementById("cat-filter").addEventListener("change", showScholarships);
document.getElementById("eligible-only").addEventListener("change", showScholarships);

// Initial Page Load
showScholarships();
showSaved();

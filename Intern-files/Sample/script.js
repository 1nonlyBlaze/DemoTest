// =====================================================
//  Student Record System
// =====================================================

// ===== 1. Data =====
let students = loadStudents();   // all students (kept in localStorage)
let editIndex = -1;              // -1 = adding, otherwise = index being edited

// every input id in the form
const fields = ["id", "name", "age", "gender", "phone", "dob", "gmail", "address"];

const btnAdd    = document.getElementById("btnAdd");
const btnCancel = document.getElementById("btnCancel");
const tableBody = document.getElementById("tableBody");


// ===== 2. Save / load in the browser (data stays after refresh) =====
function loadStudents() {
  try {
    const saved = localStorage.getItem("students");
    if (saved === null) return sampleStudents();   // first visit -> show examples
    return JSON.parse(saved);
  } catch (e) {
    return sampleStudents();
  }
}

// placeholder data so the table isn't empty the first time
function sampleStudents() {
  return [
    {
      id: "S001",
      name: "Sok Dara",
      age: calcAge("2005-03-14"),
      gender: "Male",
      phone: "012345678",
      dob: "2005-03-14",
      gmail: "sokdara@gmail.com",
      address: "Street 271, Phnom Penh"
    },
    {
      id: "S002",
      name: "Chan Sreyna",
      age: calcAge("2006-07-22"),
      gender: "Female",
      phone: "0987654321",
      dob: "2006-07-22",
      gmail: "chansreyna@gmail.com",
      address: "Svay Dangkum, Siem Reap"
    }
  ];
}

function saveToStorage() {
  try {
    localStorage.setItem("students", JSON.stringify(students));
  } catch (e) {
    // storage blocked (private window) - the app still works, just no saving
  }
}


// ===== 3. Error messages under each field =====
// Create a <small class="error"> under every input automatically
fields.forEach(function (f) {
  const input = document.getElementById(f);

  const small = document.createElement("small");
  small.className = "error";
  small.id = "err-" + f;
  input.parentElement.appendChild(small);

  // remove the warning as soon as the user fixes the field
  input.addEventListener("input",  function () { clearError(f); });
  input.addEventListener("change", function () { clearError(f); });

  // press Enter in any field = click Add / Update
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") saveStudent();
  });
});

function showError(field, message) {
  document.getElementById("err-" + field).textContent = message;
  document.getElementById(field).classList.add("invalid");
}

function clearError(field) {
  document.getElementById("err-" + field).textContent = "";
  document.getElementById(field).classList.remove("invalid");
}

function clearAllErrors() {
  fields.forEach(clearError);
}


// ===== 4. Helper functions =====
function getValue(field) {
  return document.getElementById(field).value.trim();
}

// today as "YYYY-MM-DD" (same format as <input type="date">)
function todayString() {
  const t = new Date();
  const mm = String(t.getMonth() + 1).padStart(2, "0");
  const dd = String(t.getDate()).padStart(2, "0");
  return t.getFullYear() + "-" + mm + "-" + dd;
}

// work out someone's age from their date of birth
function calcAge(dob) {
  const parts = dob.split("-");               // "2005-03-14" -> ["2005","03","14"]
  const birth = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  // birthday hasn't happened yet this year -> one year younger
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// true if another student already has this value
// (skips the student we are editing, so they don't clash with themselves)
function isDuplicate(key, value) {
  return students.some(function (s, i) {
    return i !== editIndex && String(s[key]).toLowerCase() === value.toLowerCase();
  });
}

// stop people typing HTML/scripts into the table
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// make the duck say something (only if the duck is on the page)
function duckSay(text) {
  const bubble = document.querySelector(".bubble");
  const msg    = document.querySelector(".msg");
  const dots   = document.querySelector(".dots");
  if (!bubble || !msg) return;

  msg.textContent = text;
  if (dots) dots.style.display = "none";

  // restart the pop-in animation
  bubble.style.animation = "none";
  msg.style.animation = "none";
  void bubble.offsetWidth;          // trick: forces the browser to reset
  bubble.style.animation = "popIn 0.4s ease-out forwards";
  msg.style.maxWidth = "220px";
  msg.style.opacity = "1";
}


// ===== 5. Validation =====
function validate(s) {
  clearAllErrors();
  let firstBad = "";

  function fail(field, message) {
    showError(field, message);
    if (firstBad === "") firstBad = field;
  }

  // --- ID ---
  if (s.id === "") {
    fail("id", "ID is required");
  } else if (!/^[A-Za-z0-9-]{3,10}$/.test(s.id)) {
    fail("id", "ID must be 3-10 letters or numbers, no spaces");
  } else if (isDuplicate("id", s.id)) {
    fail("id", "This ID already exists");
  }

  // --- Name ---
  if (s.name === "") {
    fail("name", "Name is required");
  } else if (!/^[\p{L}\s.'-]{2,50}$/u.test(s.name)) {
    fail("name", "Name can only have letters and spaces (2-50 characters)");
  }

  // --- Gender ---
  if (s.gender === "") {
    fail("gender", "Please select a gender");
  }

  // --- Date of birth ---
  if (s.dob === "") {
    fail("dob", "Date of birth is required");
  } else if (s.dob > todayString()) {
    fail("dob", "Date of birth can't be in the future");
  }

  // --- Age ---
  if (s.age === "") {
    fail("age", "Age is required");
  } else if (!/^\d+$/.test(s.age)) {
    fail("age", "Age must be a whole number");
  } else if (Number(s.age) < 15 || Number(s.age) > 60) {
    fail("age", "Age must be between 15 and 60");
  } else if (s.dob !== "" && s.dob <= todayString() && calcAge(s.dob) !== Number(s.age)) {
    fail("age", "Age doesn't match date of birth (should be " + calcAge(s.dob) + ")");
  }

  // --- Phone (optional, but must be valid if typed) ---
  if (s.phone !== "") {
    if (!/^\d+$/.test(s.phone)) {
      fail("phone", "Phone can only contain numbers");
    } else if (s.phone.length < 9 || s.phone.length > 10) {
      fail("phone", "Phone must be 9-10 digits (you typed " + s.phone.length + ")");
    } else if (s.phone[0] !== "0") {
      fail("phone", "Phone must start with 0");
    } else if (isDuplicate("phone", s.phone)) {
      fail("phone", "This phone number is already used");
    }
  }

  // --- Gmail ---
  if (s.gmail === "") {
    fail("gmail", "Gmail is required");
  } else if (!/^[a-z0-9.]+@gmail\.com$/i.test(s.gmail)) {
    fail("gmail", "Must be a valid Gmail, e.g. name@gmail.com");
  } else if (isDuplicate("gmail", s.gmail)) {
    fail("gmail", "This Gmail is already used");
  }

  // --- Address ---
  if (s.address === "") {
    fail("address", "Address is required");
  } else if (s.address.length < 5) {
    fail("address", "Address is too short");
  }

  // put the cursor in the first wrong field
  if (firstBad !== "") {
    document.getElementById(firstBad).focus();
    return false;
  }
  return true;
}


// ===== 6. Add / Update =====
function saveStudent() {
  // Input
  let student = {
    id:      getValue("id").toUpperCase(),
    name:    getValue("name").replace(/\s+/g, " "),       // remove double spaces
    age:     getValue("age"),
    gender:  getValue("gender"),
    phone:   getValue("phone").replace(/[\s-]/g, ""),     // "012 345-678" -> "012345678"
    dob:     getValue("dob"),
    gmail:   getValue("gmail").toLowerCase(),
    address: getValue("address")
  };

  // Process: check everything
  if (!validate(student)) {
    duckSay("Check the form ⚠️");
    return;
  }

  student.age = Number(student.age);

  if (editIndex === -1) {
    students.push(student);                 // add new
    duckSay("Added " + student.name.split(" ")[0] + "! ✅");
  } else {
    students[editIndex] = student;          // replace old
    duckSay("Updated! ✏️");
  }

  // Output
  saveToStorage();
  showTable();
  resetForm();
}


// ===== 7. Show the table =====
function showTable() {
  tableBody.innerHTML = "";

  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="10" class="empty">No students yet. Add one above</td></tr>`;
    return;
  }

  for (let i = 0; i < students.length; i++) {
    const s = students[i];

    tableBody.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(s.id)}</td>
        <td>${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.age)}</td>
        <td>${escapeHtml(s.gender)}</td>
        <td>${s.phone === "" ? "-" : escapeHtml(s.phone)}</td>
        <td>${escapeHtml(s.address)}</td>
        <td>${escapeHtml(s.dob)}</td>
        <td>${escapeHtml(s.gmail)}</td>
        <td>
          <button class="edit-btn" onclick="editStudent(${i})">Edit</button>
          <button class="delete-btn" onclick="delStudent(${i})">Delete</button>
        </td>
      </tr>`;
  }
}


// ===== 8. Edit =====
function editStudent(index) {
  const s = students[index];

  fields.forEach(function (f) {
    document.getElementById(f).value = s[f];
  });

  document.getElementById("id").disabled = true;   // ID can't be changed
  editIndex = index;
  btnAdd.textContent = "Update";
  clearAllErrors();

  window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("name").focus();
}


// ===== 9. Delete (with the duck popup) =====
const deleteModal      = document.getElementById("deleteModal");
const btnKeep          = document.getElementById("btnKeep");
const btnConfirmDelete = document.getElementById("btnConfirmDelete");
let deleteIndex = -1;    // which student is waiting to be deleted

// Step 1: Delete button clicked -> open the popup
function delStudent(index) {
  deleteIndex = index;
  document.getElementById("deleteName").textContent = students[index].name;
  deleteModal.classList.add("show");
  // select the safer choice first (wait a moment until the popup is visible)
  setTimeout(function () { btnKeep.focus(); }, 300);
}

// Step 2a: "No, keep it" -> just close
function closeDeleteModal() {
  deleteModal.classList.remove("show");
  deleteIndex = -1;
}

// Step 2b: "Yes, delete" -> really delete
function confirmDelete() {
  const index = deleteIndex;
  closeDeleteModal();
  if (index === -1) return;

  students.splice(index, 1);

  // keep editIndex pointing at the right student
  if (editIndex === index) {
    resetForm();
  } else if (editIndex > index) {
    editIndex--;
  }

  saveToStorage();
  showTable();
  duckSay("Deleted 🗑️");
}

btnKeep.addEventListener("click", closeDeleteModal);
btnConfirmDelete.addEventListener("click", confirmDelete);

// click the dark background (outside the box) = cancel
deleteModal.addEventListener("click", function (e) {
  if (e.target === deleteModal) closeDeleteModal();
});

// press Esc = cancel
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && deleteModal.classList.contains("show")) {
    closeDeleteModal();
  }
});


// ===== 10. Reset / Cancel =====
function resetForm() {
  fields.forEach(function (f) {
    document.getElementById(f).value = "";
  });

  document.getElementById("id").disabled = false;
  editIndex = -1;
  btnAdd.textContent = "Add";
  clearAllErrors();
}

btnCancel.addEventListener("click", resetForm);


// ===== 11. Extras =====
// can't pick a birthday in the future
document.getElementById("dob").max = todayString();

// pick a date of birth -> age fills in by itself
document.getElementById("dob").addEventListener("change", function () {
  const dob = getValue("dob");
  if (dob !== "" && dob <= todayString()) {
    document.getElementById("age").value = calcAge(dob);
    clearError("age");
  }
});


// ===== 12. Start =====
showTable();
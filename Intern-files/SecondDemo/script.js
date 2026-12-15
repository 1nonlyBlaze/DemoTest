// ================= DATA =================
let students = [];     // all students
let nextId = 1;        // counter for auto ID 
let editIndex = -1;    // -1 = adding, other number = editing that student
let deleteIndex = -1;  // which student is waiting to be deleted

// every field the user fills in (ID is automatic, so it's not here)
const fields = ["name", "age", "gender", "phone", "dob", "gmail", "address"];


// ================= AUTO ID =================
// nextId = 1  ->  "S001"  ->  put it in the ID box
function showNextId() {
  let newId = "S" + String(nextId).padStart(3, "0");
  document.getElementById("id").value = newId;
}

// make an empty <small class="error"> under every input
function createErrorBoxes() {
  for (let i = 0; i < fields.length; i++) {
    let input = document.getElementById(fields[i]);

    let small = document.createElement("small");
    small.className = "error";
    small.id = "err-" + fields[i];
    input.parentElement.appendChild(small);

    // when the user types again, remove that field's error
    input.addEventListener("input", function () {
      clearError(fields[i]);
    });
  }
}

// show red text under one field + red border
function showError(field, message) {
  document.getElementById("err-" + field).textContent = message;
  document.getElementById(field).classList.add("invalid");
}

// remove red text from one field
function clearError(field) {
  document.getElementById("err-" + field).textContent = "";
  document.getElementById(field).classList.remove("invalid");
}

// remove red text from all fields
function clearAllErrors() {
  for (let i = 0; i < fields.length; i++) {
    clearError(fields[i]);
  }
}


// ================= DATE OF BIRTH -> AGE =================
// "2005-03-14" -> 21
function calcAge(dob) {
  let birth = new Date(dob);
  let today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  // birthday hasn't happened yet this year -> 1 year younger
  let monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// when the user picks a date of birth -> fill the age box by itself
document.getElementById("dob").addEventListener("change", function () {
  let dob = document.getElementById("dob").value;
  if (dob !== "") {
    document.getElementById("age").value = calcAge(dob);
    clearError("age");
    clearError("dob");
  }
});


// ================= CHECK EVERYTHING =================
// returns true if all good, false if something is wrong
function validate(s) {
  clearAllErrors();
  let ok = true;

  // Name
  if (s.name === "") {
    showError("name", "Name is required");
    ok = false;
  } else if (!/^[A-Za-z\s]+$/.test(s.name)) {
    showError("name", "Name can only have letters");
    ok = false;
  }

  // Date of birth
  let today = new Date().toISOString().slice(0, 10);   // "2026-12-08"
  if (s.dob === "") {
    showError("dob", "Date of birth is required");
    ok = false;
  } else if (s.dob > today) {
    showError("dob", "Date of birth can't be in the future");
    ok = false;
  }

  // Age
  if (s.age === "") {
    showError("age", "Age is required (pick a date of birth)");
    ok = false;
  } else if (s.age < 15 || s.age > 60) {
    showError("age", "Age must be between 15 and 60");
    ok = false;
  }

  // Gender
  if (s.gender === "") {
    showError("gender", "Please select a gender");
    ok = false;
  }

  // Phone: numbers only, 9-10 digits, not used by someone else
  if (s.phone === "") {
    showError("phone", "Phone is required");
    ok = false;
  } else if (!/^[0-9]+$/.test(s.phone)) {
    showError("phone", "Phone can only have numbers");
    ok = false;
  } else if (s.phone.length < 9 || s.phone.length > 10) {
    showError("phone", "Phone must be 9-10 digits");
    ok = false;
  } else if (isDuplicate("phone", s.phone)) {
    showError("phone", "This phone number is already used");
    ok = false;
  }

  // Gmail: must look like name@gmail.com, not used by someone else
  if (s.gmail === "") {
    showError("gmail", "Gmail is required");
    ok = false;
  } else if (!/^[a-zA-Z0-9.]+@gmail\.com$/.test(s.gmail)) {
    showError("gmail", "Gmail must look like name@gmail.com");
    ok = false;
  } else if (isDuplicate("gmail", s.gmail)) {
    showError("gmail", "This Gmail is already used");
    ok = false;
  }

  // Address
  if (s.address === "") {
    showError("address", "Address is required");
    ok = false;
  }

  return ok;
}

// is this value already used by ANOTHER student?
// (skip the student we are editing, or they clash with themselves)
function isDuplicate(key, value) {
  for (let i = 0; i < students.length; i++) {
    if (i !== editIndex && students[i][key].toLowerCase() === value.toLowerCase()) {
      return true;
    }
  }
  return false;
}


// ================= ADD / UPDATE =================
function saveStudent() {
  // 1. Input: read every box
  let student = {
    id: document.getElementById("id").value,
    name: document.getElementById("name").value.trim(),
    age: document.getElementById("age").value.trim(),
    gender: document.getElementById("gender").value,
    phone: document.getElementById("phone").value.trim(),
    dob: document.getElementById("dob").value,
    gmail: document.getElementById("gmail").value.trim(),
    address: document.getElementById("address").value.trim()
  };

  // 2. Check: if something is wrong, stop here (red text is already shown)
  if (!validate(student)) {
    duckSay("Check the form ⚠️");
    return;
  }

  // 3. Save
  if (editIndex === -1) {
    students.push(student);
    nextId++;
    duckSay("Added! ✅");
  } else {
    students[editIndex] = student;
    duckSay("Updated! ✏️");
  }

  // 4. Output
  showTable();
  resetForm();
}


// ================= SHOW TABLE =================
function showTable() {
  let tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";
  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="10" class="empty">No students yet</td></tr>`;
    return;
  }

  for (let i = 0; i < students.length; i++) {
    tableBody.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${students[i].id}</td>
        <td>${students[i].name}</td>
        <td>${students[i].age}</td>
        <td>${students[i].gender}</td>
        <td>${students[i].phone}</td>
        <td>${students[i].address}</td>
        <td>${students[i].dob}</td>
        <td>${students[i].gmail}</td>
        <td>
          <button class="edit-btn" onclick="editStudent(${i})">Edit</button>
          <button class="delete-btn" onclick="delStudent(${i})">Delete</button>
        </td>
      </tr>`;
  }
}


// ================= EDIT =================
// put the student's info back into the boxes, Add -> Update
function editStudent(i) {
  document.getElementById("id").value = students[i].id;
  document.getElementById("name").value = students[i].name;
  document.getElementById("age").value = students[i].age;
  document.getElementById("gender").value = students[i].gender;
  document.getElementById("phone").value = students[i].phone;
  document.getElementById("dob").value = students[i].dob;
  document.getElementById("gmail").value = students[i].gmail;
  document.getElementById("address").value = students[i].address;

  editIndex = i;
  document.getElementById("btnAdd").textContent = "Update";
  clearAllErrors();
  window.scrollTo({ top: 0, behavior: "smooth" });
}


// cancel and reset
// empty the boxes, Update -> Add, show the next ID
function resetForm() {
  for (let i = 0; i < fields.length; i++) {
    document.getElementById(fields[i]).value = "";
  }
  editIndex = -1;
  document.getElementById("btnAdd").textContent = "Add";
  clearAllErrors();
  showNextId();
}

document.getElementById("btnCancel").addEventListener("click", resetForm);


// delete companion popup
// 1. Delete clicked -> open the popup
function delStudent(i) {
  deleteIndex = i;
  document.getElementById("deleteName").textContent = students[i].name;
  document.getElementById("deleteModal").classList.add("show");
}

//  "No, keep it" -> close the popup
function closeDeleteModal() {
  document.getElementById("deleteModal").classList.remove("show");
  deleteIndex = -1;
}

// 2b. "Yes, delete" -> really delete
function confirmDelete() {
  students.splice(deleteIndex, 1);

  // if we deleted the student being edited -> reset the form
  if (deleteIndex === editIndex) {
    resetForm();
  } else if (deleteIndex < editIndex) {
    editIndex--;
  }

  closeDeleteModal();
  showTable();
  duckSay("Deleted 🗑️");
}

document.getElementById("btnKeep").addEventListener("click", closeDeleteModal);
document.getElementById("btnConfirmDelete").addEventListener("click", confirmDelete);


// ================= DUCK MESSAGE =================
function duckSay(text) {
  let bubble = document.querySelector(".bubble");
  let msg = document.querySelector(".msg");
  document.querySelector(".dots").style.display = "none";

  msg.textContent = text;
  msg.style.animation = "none";
  msg.style.maxWidth = "200px";
  msg.style.opacity = "1";

  bubble.style.animation = "none";
  void bubble.offsetWidth;
  bubble.style.animation = "popIn 0.4s ease-out forwards";
}


// ================= START =================
createErrorBoxes();
showNextId();
showTable();
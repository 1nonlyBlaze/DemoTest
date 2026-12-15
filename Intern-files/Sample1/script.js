// ===== Declare =====
let students = [
  { id: "S001", name: "Sok Dara",    gender: "Male",   age: 20, score: 85 },
  { id: "S002", name: "Chan Sreyna", gender: "Female", age: 19, score: 92 },
  { id: "S003", name: "Keo Visal",   gender: "Male",   age: 21, score: 48 },
  { id: "S004", name: "Lim Sophea",  gender: "Female", age: 20, score: 74 }
];

let editIndex = -1;      // -1 = adding, otherwise = index being edited
let sortKey = "";
let sortAsc = true;

const form      = document.getElementById("studentForm");
const tableBody = document.getElementById("tableBody");
const searchBox = document.getElementById("search");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

// ===== Process: helper functions =====
function getGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  if (score >= 50) return "E";
  return "F";
}

function resetForm() {
  form.reset();
  editIndex = -1;
  submitBtn.textContent = "Add";
  cancelBtn.classList.add("hidden");
  document.getElementById("studentId").disabled = false;
}

// ===== Output: draw the table =====
function renderTable() {
  const keyword = searchBox.value.toLowerCase();

  // Filter by search
  let list = students.filter(s =>
    s.id.toLowerCase().includes(keyword) ||
    s.name.toLowerCase().includes(keyword)
  );

  // Sort if a column was clicked
  if (sortKey !== "") {
    list.sort((a, b) => {
      if (a[sortKey] < b[sortKey]) return sortAsc ? -1 : 1;
      if (a[sortKey] > b[sortKey]) return sortAsc ? 1 : -1;
      return 0;
    });
  }

  tableBody.innerHTML = "";

  if (list.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="8" class="empty">No students found</td></tr>`;
  }

  list.forEach((s, i) => {
    const grade = getGrade(s.score);
    const realIndex = students.indexOf(s);   // index in the original array

    tableBody.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${s.id}</td>
        <td>${s.name}</td>
        <td>${s.gender}</td>
        <td>${s.age}</td>
        <td>${s.score}</td>
        <td class="grade-${grade}">${grade}</td>
        <td>
          <button class="edit-btn"   onclick="editStudent(${realIndex})">Edit</button>
          <button class="delete-btn" onclick="deleteStudent(${realIndex})">Delete</button>
        </td>
      </tr>`;
  });

  // Footer: total + average
  let total = 0;
  for (let i = 0; i < students.length; i++) {
    total += students[i].score;
  }
  const avg = students.length > 0 ? (total / students.length).toFixed(2) : 0;

  document.getElementById("totalCount").textContent = students.length;
  document.getElementById("avgScore").textContent = avg;
}

// ===== Input: add / update =====
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const student = {
    id:     document.getElementById("studentId").value.trim(),
    name:   document.getElementById("name").value.trim(),
    gender: document.getElementById("gender").value,
    age:    parseInt(document.getElementById("age").value),
    score:  parseFloat(document.getElementById("score").value)
  };

  if (editIndex === -1) {
    // Check duplicate ID
    if (students.some(s => s.id === student.id)) {
      alert("Student ID already exists!");
      return;
    }
    students.push(student);
  } else {
    students[editIndex] = student;
  }

  resetForm();
  renderTable();
});

// ===== Edit =====
function editStudent(index) {
  const s = students[index];
  document.getElementById("studentId").value = s.id;
  document.getElementById("studentId").disabled = true;   // ID can't change
  document.getElementById("name").value   = s.name;
  document.getElementById("gender").value = s.gender;
  document.getElementById("age").value    = s.age;
  document.getElementById("score").value  = s.score;

  editIndex = index;
  submitBtn.textContent = "Update";
  cancelBtn.classList.remove("hidden");
}

// ===== Delete =====
function deleteStudent(index) {
  if (confirm(`Delete ${students[index].name}?`)) {
    students.splice(index, 1);
    resetForm();
    renderTable();
  }
}

// ===== Search & Sort & Cancel =====
searchBox.addEventListener("input", renderTable);
cancelBtn.addEventListener("click", resetForm);

document.querySelectorAll("th[data-key]").forEach(th => {
  th.addEventListener("click", function () {
    const key = th.dataset.key;
    sortAsc = (sortKey === key) ? !sortAsc : true;   // click again = reverse
    sortKey = key;
    renderTable();
  });
});

// ===== Start =====
renderTable();
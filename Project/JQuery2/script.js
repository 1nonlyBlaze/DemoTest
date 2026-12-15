$(document).ready(function () {

  // ================= DATA =================
  let students = [];      // every student object
  let nextId = 1;         // counter for the auto ID
  let editId = null;      // null = Add mode, "S003" = editing S003
  let deleteIds = [];     // ids waiting for the delete confirm

  const fields = ["name", "sex", "dob", "email", "phone"];

  // Bootstrap objects we control from code
  const studentModal = new bootstrap.Modal("#studentModal");
  const deleteModal = new bootstrap.Modal("#deleteModal");
  const toast = new bootstrap.Toast("#toast", { delay: 2500 });

  // ================= PHONE: intl-tel-input =================
  const iti = intlTelInput($("#phone")[0], {
    initialCountry: "kh",                   // start on Cambodia
    countryOrder: ["kh", "th", "vn", "us"],
    separateDialCode: true,                 // show +855 next to the flag
    strictMode: true                        // block letters while typing
  });

  // ================= TABLE: bootstrap-table =================
  $("#studentTable").bootstrapTable({
    data: students,
    uniqueId: "id",
    toolbar: "#toolbar",        // put our Add / Remove buttons next to the search
    search: true,
    pagination: true,
    pageSize: 5,
    pageList: [5, 10, 25],
    clickToSelect: false,
    classes: "table table-hover",
    formatNoMatches: () =>
      '<div class="py-4 text-body-secondary"><i class="bi bi-inbox fs-2 d-block mb-1"></i>No students yet</div>',
    columns: [
      { field: "state", checkbox: true },
      { field: "id", title: "ID", sortable: true },
      { field: "name", title: "Full Name", sortable: true, formatter: nameFormatter },
      { field: "sex", title: "Sex", formatter: sexFormatter },
      { field: "dob", title: "Date of Birth", sortable: true },
      { field: "age", title: "Age", sortable: true },
      { field: "email", title: "Email" },
      { field: "phone", title: "Phone" },
      { field: "action", title: "Action", align: "center", formatter: actionFormatter }
    ]
  });

  // name -> letter avatar + name
  function nameFormatter(value) {
    return `<span class="avatar">${value[0]}</span>${value}`;
  }

  // sex -> colored badge
  function sexFormatter(value) {
    const color = value === "Male" ? "text-bg-info" : "text-bg-danger";
    return `<span class="badge rounded-pill ${color} bg-opacity-75">${value}</span>`;
  }

  // Edit + Delete buttons, only made when a row exists
  function actionFormatter(value, row) {
    return `
      <button class="btn btn-sm btn-outline-brand btn-edit" data-id="${row.id}" title="Edit">
        <i class="bi bi-pencil-square"></i>
      </button>
      <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${row.id}" title="Delete">
        <i class="bi bi-trash3"></i>
      </button>`;
  }

  // reload table + stats. flashId = row to highlight
  function refresh(flashId) {
    $("#studentTable").bootstrapTable("load", students);
    $("#statTotal").text(students.length);
    $("#statMale").text(students.filter(s => s.sex === "Male").length);
    $("#statFemale").text(students.filter(s => s.sex === "Female").length);
    updateRemoveButton();
    if (flashId) {
      $(`#studentTable tr[data - uniqueid= "${flashId}"]`).addClass("row-flash");
    }
  }

  // ================= HELPERS =================
  function makeId(n) {
    return "S" + String(n).padStart(3, "0");   // 1 -> "S001"
  }

  function calcAge(dob) {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  }

  function todayString() {
    const d = new Date();
    return `${d.getFullYear()} -${String(d.getMonth() + 1).padStart(2, "0")} -${String(d.getDate()).padStart(2, "0")} `;
  }
  $("#dob").attr("max", todayString());   // calendar can't pick future dates

  // show a small message in the bottom-right corner
  function notify(text, color = "success") {
    $("#toast").attr("class", `toast align - items - center border - 0 text - bg - ${color} `);
    $("#toastText").html(text);
    toast.show();
  }

  // ================= ERRORS =================
  function showError(field, message) {
    $("#" + field).addClass("is-invalid");
    $("#err-" + field).text(message).addClass("d-block");
  }

  function clearError(field) {
    $("#" + field).removeClass("is-invalid");
    $("#err-" + field).text("").removeClass("d-block");
  }

  function clearAllErrors() {
    fields.forEach(clearError);
  }

  // typing again removes that field's error
  $("#studentForm").on("input change", "input, select", function () {
    clearError(this.id);
  });

  // ================= SPACE / INPUT RULES (while typing) =================
  // Name: letters only, no space at the start, never 2 spaces in a row
  $("#name").on("input", function () {
    const cleaned = $(this).val()
      .replace(/[^A-Za-z\s]/g, "")   // remove numbers + symbols
      .replace(/^\s+/, "")           // no space at the start
      .replace(/\s{2,}/g, " ");      // 2+ spaces -> 1 space
    $(this).val(cleaned);
  });

  // Name: when leaving the box, remove the end space + "sok dara" -> "Sok Dara"
  $("#name").on("blur", function () {
    const titled = $(this).val().trim().toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
    $(this).val(titled);
  });

  // Email: no spaces at all, lowercase
  $("#email").on("input", function () {
    $(this).val($(this).val().replace(/\s/g, "").toLowerCase());
  });

  // DOB picked -> show the age under the box
  $("#dob").on("change", function () {
    const dob = $(this).val();
    $("#ageHint").text(dob ? `Age: ${calcAge(dob)} years old` : "Age is calculated automatically");
  });

  // ================= VALIDATION =================
  // is this value already used by ANOTHER student? (skip the one being edited)
  function isTaken(key, value) {
    return students.some(s => s.id !== editId && s[key].toLowerCase() === value.toLowerCase());
  }

  function validate(s) {
    clearAllErrors();
    let ok = true;

    // Full name
    if (s.name === "") {
      showError("name", "Full name is required"); ok = false;
    } else if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(s.name)) {
      showError("name", "Enter first and last name, one space between"); ok = false;
    } else if (students.some(st => st.id !== editId && st.name.toLowerCase() === s.name.toLowerCase() && st.dob === s.dob)) {
      showError("name", "This student already exists"); ok = false;
    }

    // Sex
    if (!s.sex) {
      showError("sex", "Please choose a sex"); ok = false;
    }

    // Date of birth
    if (s.dob === "") {
      showError("dob", "Date of birth is required"); ok = false;
    } else if (s.dob > todayString()) {
      showError("dob", "Date of birth can't be in the future"); ok = false;
    } else if (s.age < 15 || s.age > 60) {
      showError("dob", "Age must be between 15 and 60"); ok = false;
    }

    // Email
    if (s.email === "") {
      showError("email", "Email is required"); ok = false;
    } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(s.email)) {
      showError("email", "Enter a valid email, like name@example.com"); ok = false;
    } else if (isTaken("email", s.email)) {
      showError("email", "This email is already used"); ok = false;
    }

    // Phone (intl-tel-input knows the rules for each country)
    if ($("#phone").val().trim() === "") {
      showError("phone", "Phone number is required"); ok = false;
    } else if (!iti.isValidNumber()) {
      showError("phone", "Invalid number for " + (iti.getSelectedCountry()?.name || "this country")); ok = false;
    } else if (isTaken("phoneE164", s.phoneE164)) {
      showError("phone", "This phone number is already used"); ok = false;
    }

    return ok;
  }

  // ================= ADD =================
  function resetForm() {
    $("#studentForm")[0].reset();
    iti.setNumber("");
    clearAllErrors();
    $("#ageHint").text("Age is calculated automatically");
    editId = null;
  }

  $("#btnAdd").on("click", function () {
    resetForm();
    $("#modalTitle").html('<i class="bi bi-person-plus-fill me-2"></i>Add New');
    $("#btnSaveText").text("Create");
    studentModal.show();
  });

  // focus the first box when the modal is open
  $("#studentModal").on("shown.bs.modal", function () {
    $("#name").trigger("focus");
  });

  // ================= SAVE (Create or Update) =================
  $("#btnSave").on("click", function () {
    // 1. read every box into one object
    const dob = $("#dob").val();
    const student = {
      id: editId || makeId(nextId),
      name: $("#name").val().trim(),
      sex: $("#sex").val(),
      dob: dob,
      age: dob ? calcAge(dob) : "",
      email: $("#email").val().trim(),
      phone: iti.getNumber("INTERNATIONAL"),   // "+855 12 345 678" (shown in the table)
      phoneE164: iti.getNumber()               // "+85512345678"   (used for duplicate check)
    };

    // 2. check
    if (!validate(student)) {
      const box = $("#studentModal .modal-content");
      box.removeClass("shake");
      void box[0].offsetWidth;   // restart the animation
      box.addClass("shake");
      return;
    }

    // 3. save
    if (editId === null) {
      students.push(student);
      nextId++;
      notify(`< i class="bi bi-check-circle-fill me-2" ></i > ${student.name} added`);
    } else {
      const i = students.findIndex(s => s.id === editId);
      students[i] = student;
      notify(`< i class="bi bi-pencil-fill me-2" ></i > ${student.name} updated`, "brand");
    }

    // 4. show
    refresh(student.id);
    studentModal.hide();
  });

  // Enter key inside the form = Save
  $("#studentForm").on("keydown", "input", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      $("#btnSave").trigger("click");
    }
  });

  // ================= EDIT =================
  // delegation: the buttons are created later, so listen on the table
  $("#studentTable").on("click", ".btn-edit", function () {
    const s = students.find(st => st.id === $(this).data("id"));

    resetForm();
    editId = s.id;
    $("#name").val(s.name);
    $("#sex").val(s.sex);
    $("#dob").val(s.dob).trigger("change");
    $("#email").val(s.email);
    iti.setNumber(s.phoneE164);

    $("#modalTitle").html(`< i class="bi bi-pencil-square me-2" ></i > Edit ${s.id} `);
    $("#btnSaveText").text("Update");
    studentModal.show();
  });

  // ================= DELETE (one row) =================
  $("#studentTable").on("click", ".btn-delete", function () {
    const s = students.find(st => st.id === $(this).data("id"));
    deleteIds = [s.id];
    $("#deleteText").html(`Delete < b > ${s.name}</b >? This can't be undone.`);
    deleteModal.show();
  });

  // ================= REMOVE (checked rows) =================
  function updateRemoveButton() {
    const count = $("#studentTable").bootstrapTable("getSelections").length;
    $("#btnRemove").prop("disabled", count === 0);
    $("#selCount").text(count).toggleClass("d-none", count === 0);
  }

  // bootstrap-table fires these when checkboxes change
  $("#studentTable").on("check.bs.table uncheck.bs.table check-all.bs.table uncheck-all.bs.table", updateRemoveButton);

  $("#btnRemove").on("click", function () {
    const selected = $("#studentTable").bootstrapTable("getSelections");
    deleteIds = selected.map(s => s.id);
    $("#deleteText").html(`Delete <b>${selected.length}</b> selected student${selected.length > 1 ? "s" : ""}? This can't be undone.`);
    deleteModal.show();
  });

  // ================= CONFIRM DELETE =================
  $("#btnConfirmDelete").on("click", function () {
    const count = deleteIds.length;
    students = students.filter(s => !deleteIds.includes(s.id));
    deleteIds = [];
    refresh();
    deleteModal.hide();
    notify(`<i class="bi bi-trash3-fill me-2"></i>${count} student${count > 1 ? "s" : ""} deleted`, "danger");
  });

  // ================= LIGHT / DARK MODE =================
  $("#btnTheme").on("click", function () {
    const isDark = $("html").attr("data-bs-theme") === "dark";
    $("html").attr("data-bs-theme", isDark ? "light" : "dark");
    $(this).find("i").attr("class", isDark ? "bi bi-moon-stars-fill" : "bi bi-sun-fill");
  });

  // ================= START =================
  refresh();
});
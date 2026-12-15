// =====================================================
//  STUDENT RECORD  -  jQuery + Bootstrap + bootstrap-table
// =====================================================

$(function () {

  // ================= DATA =================
  let students = [];   // every student object lives here
  let nextId = 1;      // counter for the auto ID
  let editId = null;   // null = Add mode, "S003" = editing student S003
  let deleteId = null; // which student is waiting for delete confirm

  function catSVG() {
    const Y = "#FFC21A";
    const K = "#15171E";
    return `
    <svg class="cat cat--idle" viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="238" rx="64" ry="7" fill="${K}" opacity="0.9"/>
      <g class="body">
        <polygon class="ear-l" points="40,82 52,8 100,50" fill="${K}"/>
        <polygon class="ear-r" points="100,50 150,12 162,84" fill="${K}"/>
        <ellipse cx="48" cy="180" rx="14" ry="36" fill="${K}" transform="rotate(16 48 180)"/>
        <ellipse cx="152" cy="180" rx="14" ry="36" fill="${K}" transform="rotate(-16 152 180)"/>
        <rect x="58" y="138" width="84" height="98" rx="30" fill="${K}"/>
        <ellipse cx="100" cy="104" rx="74" ry="64" fill="${K}"/>
        <path d="M97 208 h6 v30 h-6z" fill="#fff" opacity="0.9"/>

        <g class="eyes-normal">
          <ellipse cx="70" cy="102" rx="27" ry="31" fill="${Y}"/>
          <ellipse cx="130" cy="104" rx="27" ry="31" fill="${Y}"/>
          <g class="pupils">
            <ellipse class="pupil" cx="74" cy="104" rx="8" ry="17" fill="${K}"/>
            <ellipse class="pupil" cx="134" cy="106" rx="8" ry="17" fill="${K}"/>
          </g>
          <ellipse cx="60" cy="88" rx="6" ry="4" fill="#fff" opacity="0.55" transform="rotate(-30 60 88)"/>
          <ellipse cx="120" cy="90" rx="6" ry="4" fill="#fff" opacity="0.55" transform="rotate(-30 120 90)"/>
          <g class="lids">
            <rect x="42" y="70" width="56" height="64" fill="${K}"/>
            <rect x="102" y="72" width="56" height="64" fill="${K}"/>
          </g>
          <g class="brows">
            <polygon points="40,66 100,96 100,66" fill="${K}"/>
            <polygon points="100,96 160,68 100,68" fill="${K}"/>
          </g>
        </g>

        <g class="eyes-happy" fill="none" stroke="${Y}" stroke-width="8" stroke-linecap="round">
          <path d="M48 110 q22 -28 44 0"/>
          <path d="M108 112 q22 -28 44 0"/>
        </g>

        <g class="blush" fill="#FF7AA2" opacity="0.8">
          <ellipse cx="46" cy="130" rx="10" ry="5"/>
          <ellipse cx="154" cy="132" rx="10" ry="5"/>
        </g>

        <g fill="none" stroke="${Y}" stroke-width="3.5" stroke-linecap="round">
          <path class="mouth mouth-smile" d="M88 142 q6 8 12 0 q6 8 12 0"/>
          <path class="mouth mouth-sad" d="M90 150 q10 -10 20 0"/>
          <ellipse class="mouth mouth-o" cx="100" cy="147" rx="5" ry="7"/>
        </g>

        <path class="tear" d="M58 132 q-6 10 0 14 q6 -4 0 -14z" fill="#5AB0FF"/>
        <path class="sweat" d="M166 52 q-8 12 0 16 q8 -4 0 -16z" fill="#5AB0FF"/>
        <path class="heart" d="M150 30 c-6 -10 -20 -2 -12 8 l12 12 l12 -12 c8 -10 -6 -18 -12 -8z" fill="#FF5D7A"/>
      </g>
      <g class="zzz" fill="${K}" font-family="Fredoka, sans-serif" font-weight="700">
        <text x="150" y="40" font-size="20">z</text>
        <text x="166" y="22" font-size="16">z</text>
        <text x="180" y="8" font-size="12">z</text>
      </g>
    </svg>`;
  }

  $(".cat-slot").each(function () {
    $(this).html(catSVG());
    $(this).find("svg").attr("class", "cat cat--" + $(this).data("mood"));
  });

  const $cat = $("#helperCat svg");
  let mood = "idle";
  let moodTimer;

  // change the helper cat's mood. ms = go back to idle after that long
  function setMood(newMood, ms) {
    mood = newMood;
    $cat.attr("class", "cat");          // remove old mood
    void $cat[0].getBoundingClientRect(); // reflow, so the same animation can replay
    $cat.attr("class", "cat cat--" + newMood);

    clearTimeout(moodTimer);
    if (ms) {
      moodTimer = setTimeout(() => setMood("idle"), ms);
    }
  }

  // cat talks + changes mood together
  function catSay(text, newMood, ms = 2500) {
    const bubble = $(".bubble");
    $(".msg").html(text);
    bubble.css("animation", "none");
    void bubble[0].offsetWidth;
    bubble.css("animation", "popIn 0.4s both");
    setMood(newMood, ms);
  }

  // pupils follow a point on the screen (x, y)
  function lookAt(x, y) {
    $(".cat").each(function () {
      const box = this.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height * 0.42;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.max(Math.hypot(dx, dy), 1);
      const moveX = (dx / dist) * Math.min(dist / 40, 1) * 9;
      const moveY = (dy / dist) * Math.min(dist / 40, 1) * 8;
      $(this).find(".pupils").attr("transform", `translate(${moveX.toFixed(1)} ${moveY.toFixed(1)})`);
    });
  }

  // the fields the user fills in (ID and age are automatic)
  const fields = ["name", "dob", "gender", "phone", "gmail", "address"];

  // Bootstrap modal objects, so we can open/close them from code
  const studentModal = new bootstrap.Modal("#studentModal");
  const deleteModal = new bootstrap.Modal("#deleteModal");

  // ================= PHONE: intl-tel-input =================
  // turns the plain phone box into a box with a country flag dropdown
  const iti = intlTelInput($("#phone")[0], {
    initialCountry: "kh",                 // start on Cambodia
    countryOrder: ["kh", "th", "vn", "us"],
    separateDialCode: true,               // show +855 next to the flag
    strictMode: true                      // block letters while typing
  });

  // ================= TABLE: bootstrap-table =================
  $("#studentTable").bootstrapTable({
    data: students,
    uniqueId: "id",          // each row is identified by its "id"
    search: true,            // search box
    pagination: true,        // page buttons
    pageSize: 5,
    pageList: [5, 10, 25],
    classes: "table table-hover align-middle",
    theadClasses: "table-dark",
    locale: "en-US",
    formatNoMatches: function () {
      return '<div class="py-4 text-secondary"><i class="bi bi-inbox fs-3 d-block mb-1"></i>No students yet. Click <b>Add New</b> to start.</div>';
    },
    columns: [
      { title: "No", formatter: function (value, row, index) { return index + 1; } },
      { field: "id", title: "ID", sortable: true },
      { field: "name", title: "Full Name", sortable: true, formatter: nameWithAvatar },
      { field: "dob", title: "Date of Birth", sortable: true, formatter: orDash },
      { field: "age", title: "Age", sortable: true, formatter: orDash },
      { field: "gender", title: "Sex", formatter: genderPill },
      { field: "phone", title: "Phone", formatter: orDash },
      { field: "gmail", title: "Email", formatter: orDash },
      { field: "address", title: "Address", formatter: orDash },
      { field: "action", title: "Action", align: "center", formatter: actionButtons }
    ]
  });

  // name -> round avatar with the first letter + the name
  function nameWithAvatar(value) {
    const colors = ["#15171E", "#157F55", "#C93A3A", "#2C44A8", "#9A5B00"];
    const color = colors[value.length % colors.length];   // same name = same color
    return `<span class="avatar" style="background:${color}">${value[0]}</span>${value}`;
  }

  // optional fields: show a grey dash when empty
  function orDash(value) {
    return value === "" || value == null ? '<span class="text-secondary">—</span>' : value;
  }

  // gender -> colored pill (or a dash if not chosen)
  function genderPill(value) {
    if (!value) return orDash(value);
    return `<span class="pill pill-${value.toLowerCase()}">${value}</span>`;
  }

  // Edit + Delete buttons, built for each row only when a row exists
  function actionButtons(value, row) {
    return `
      <button class="btn btn-icon btn-soft-edit btn-edit" data-id="${row.id}" title="Edit">
        <i class="bi bi-pencil-fill"></i>
      </button>
      <button class="btn btn-icon btn-soft-delete btn-delete" data-id="${row.id}" title="Delete">
        <i class="bi bi-trash3-fill"></i>
      </button>`;
  }

  // reload the table + update the stat cards
  // flashId = the row to highlight (the one just added/updated)
  function refresh(flashId) {
    $("#studentTable").bootstrapTable("load", students);
    updateStats();
    if (flashId) {
      $(`#studentTable tr[data-uniqueid="${flashId}"]`).addClass("row-flash");
    }
  }

  function updateStats() {
    const total = students.length;
    const male = students.filter(s => s.gender === "Male").length;
    const female = students.filter(s => s.gender === "Female").length;
    const withAge = students.filter(s => s.age !== "");   // skip students with no birthday
    let avg = 0;
    if (withAge.length > 0) {
      avg = withAge.reduce((sum, s) => sum + s.age, 0) / withAge.length;
    }
    $("#statTotal").text(total);
    $("#statMale").text(male);
    $("#statFemale").text(female);
    $("#statAge").text(avg.toFixed(1));
  }

  // ================= HELPERS =================
  // 1 -> "S001"
  function makeId(n) {
    return "S" + String(n).padStart(3, "0");
  }

  // "2005-03-14" -> 21
  function calcAge(dob) {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;   // birthday not reached yet this year
    }
    return age;
  }

  // today as "YYYY-MM-DD" (local time), used to block future dates
  function todayString() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }
  $("#dob").attr("max", todayString());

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
    clearError("age");
  }

  // typing again in a field removes its error
  $("#studentForm").on("input change", "input, select", function () {
    clearError(this.id);
  });

  // ================= LIVE INPUT CLEANUP =================
  // Name: no space at the start, never two spaces in a row, letters only
  $("#name").on("input", function () {
    const cleaned = $(this).val()
      .replace(/[^A-Za-z\s]/g, "")  // drop numbers and symbols
      .replace(/^\s+/, "")          // no space at the start
      .replace(/\s{2,}/g, " ");     // collapse double spaces into one
    $(this).val(cleaned);
  });

  // when leaving the box: remove the space at the end too
  $("#name, #address, #gmail").on("blur", function () {
    $(this).val($(this).val().trim());
  });

  // Name: "sok dara" -> "Sok Dara" when leaving the box
  $("#name").on("blur", function () {
    const titled = $(this).val().toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
    $(this).val(titled);
  });

  // Address: no space at the start, no double spaces
  $("#address").on("input", function () {
    $(this).val($(this).val().replace(/^\s+/, "").replace(/\s{2,}/g, " "));
  });

  // Gmail: no spaces at all, always lowercase
  $("#gmail").on("input", function () {
    $(this).val($(this).val().replace(/\s/g, "").toLowerCase());
  });

  // DOB picked -> fill age automatically
  $("#dob").on("change", function () {
    const dob = $(this).val();
    $("#age").val(dob ? calcAge(dob) : "");
    clearError("age");
  });

  // ================= VALIDATION =================
  // is this value already used by ANOTHER student?
  // (skip the student being edited, or they clash with themselves)
  function isDuplicate(key, value) {
    if (value === "") return false;   // empty optional fields never count as duplicates
    return students.some(s => s.id !== editId && s[key].toLowerCase() === value.toLowerCase());
  }

  function validate(s) {
    clearAllErrors();
    let ok = true;

    // Name
    if (s.name === "") {
      showError("name", "Full name is required"); ok = false;
    } else if (!/^[A-Za-z]+( [A-Za-z]+)*$/.test(s.name)) {
      showError("name", "Letters only, single spaces between names"); ok = false;
    } else if (s.name.length < 3) {
      showError("name", "Name is too short"); ok = false;
    } else if (students.some(st => st.id !== editId &&
      st.name.toLowerCase() === s.name.toLowerCase() && st.dob === s.dob)) {
      showError("name", "A student with this name and birthday already exists"); ok = false;
    }

    // ----- every field is REQUIRED: each one shows its own error -----

    // Date of birth + age
    if (s.dob === "") {
      showError("dob", "Date of birth is required"); ok = false;
      showError("age", "Age is required (pick a date of birth)");
    } else if (s.dob > todayString()) {
      showError("dob", "Date of birth can't be in the future"); ok = false;
    } else if (s.age < 15 || s.age > 60) {
      showError("age", "Age must be between 15 and 60"); ok = false;
    }

    // Sex
    if (s.gender === "") {
      showError("gender", "Sex is required"); ok = false;
    }

    // Phone (intl-tel-input checks the real number rules per country)
    if ($("#phone").val().trim() === "") {
      showError("phone", "Phone number is required"); ok = false;
    } else if (!iti.isValidNumber()) {
      showError("phone", "Invalid number for " + (iti.getSelectedCountry()?.name || "this country")); ok = false;
    } else if (isDuplicate("phoneE164", s.phoneE164)) {
      showError("phone", "This phone number is already used"); ok = false;
    }

    // Email
    if (s.gmail === "") {
      showError("gmail", "Email is required"); ok = false;
    } else if (!/^[a-z0-9.]+@gmail\.com$/.test(s.gmail)) {
      showError("gmail", "Must look like name@gmail.com"); ok = false;
    } else if (isDuplicate("gmail", s.gmail)) {
      showError("gmail", "This email is already used"); ok = false;
    }

    // Address
    if (s.address === "") {
      showError("address", "Address is required"); ok = false;
    } else if (s.address.length < 3) {
      showError("address", "Address is too short"); ok = false;
    }

    return ok;
  }

  // ================= OPEN: ADD MODE =================
  function resetForm() {
    $("#studentForm")[0].reset();   // native form reset clears every box
    iti.setNumber("");
    clearAllErrors();
    editId = null;
  }

  $("#btnAdd").on("click", function () {
    resetForm();
    $("#id").val(makeId(nextId));
    $("#modalTitle").text("Add New");
    $("#btnSaveText").text("Create");
    studentModal.show();
  });

  // focus the name box once the modal has finished opening
  $("#studentModal").on("shown.bs.modal", function () {
    $("#name").trigger("focus");
  });

  // ================= SAVE (CREATE or UPDATE) =================
  $("#btnSave").on("click", function () {
    // 1. Input: read every box into one object
    const dob = $("#dob").val();
    const hasPhone = $("#phone").val().trim() !== "";
    const student = {
      id: $("#id").val(),
      name: $("#name").val().trim(),
      dob: dob,
      age: dob ? calcAge(dob) : "",
      gender: $("#gender").val() || "",       // nothing picked -> ""
      phone: hasPhone ? iti.getNumber("INTERNATIONAL") : "", // "+855 12 345 678" (for showing)
      phoneE164: hasPhone ? iti.getNumber() : "",                                          // "+85512345678" (for duplicate check)
      gmail: $("#gmail").val().trim().toLowerCase(),
      address: $("#address").val().trim()
    };

    // 2. Check: stop here if anything is wrong
    if (!validate(student)) {
      shakeModal();
      const count = $(".invalid-feedback.d-block").length;
      catSay(`${count} box${count > 1 ? "es" : ""} need fixing 😿`, "sad");
      return;
    }

    // 3. Save
    if (editId === null) {
      students.push(student);
      nextId++;
      // first student ever -> extra happy
      catSay(`Added ${student.name}! ✅`, students.length === 1 ? "love" : "happy");
    } else {
      const index = students.findIndex(s => s.id === editId);
      students[index] = student;
      catSay(`Updated ${student.name} ✏️`, "happy");
    }

    // 4. Output
    refresh(student.id);
    studentModal.hide();
  });

  // pressing Enter inside the form = click Save
  $("#studentForm").on("keydown", "input", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      $("#btnSave").trigger("click");
    }
  });

  function shakeModal() {
    const box = $("#studentModal .modal-content");
    box.removeClass("shake");
    void box[0].offsetWidth;   // restart the animation
    box.addClass("shake");
  }

  // ================= EDIT =================
  // delegation: the buttons are created later, so listen on the table
  $("#studentTable").on("click", ".btn-edit", function () {
    const id = $(this).data("id");
    const s = students.find(st => st.id === id);

    resetForm();
    editId = id;
    $("#id").val(s.id);
    $("#name").val(s.name);
    $("#dob").val(s.dob);
    $("#age").val(s.age);
    $("#gender").val(s.gender || "");
    iti.setNumber(s.phoneE164 || "");
    $("#gmail").val(s.gmail);
    $("#address").val(s.address);

    $("#modalTitle").text("Edit Student");
    $("#btnSaveText").text("Update");
    studentModal.show();
  });

  // ================= DELETE =================
  $("#studentTable").on("click", ".btn-delete", function () {
    deleteId = $(this).data("id");
    const s = students.find(st => st.id === deleteId);
    $("#deleteName").text(s.name);
    deleteModal.show();
    catSay(`Delete ${s.name}?! 🙀`, "scared", 0);
  });

  $("#btnConfirmDelete").on("click", function () {
    const name = students.find(s => s.id === deleteId).name;
    students = students.filter(s => s.id !== deleteId);
    deleteId = null;   // set to null BEFORE hiding, so "Phew" doesn't show
    refresh();
    deleteModal.hide();
    catSay(`Bye bye ${name}... 😿`, "sad", 2500);
  });

  // ================= CAT REACTIONS =================
  // eyes follow the mouse
  $(document).on("mousemove", function (e) {
    lookAt(e.clientX, e.clientY);
  });

  // typing in the form -> cat watches the box you're typing in
  $("#studentForm").on("focus input", "input, select", function () {
    const box = this.getBoundingClientRect();
    lookAt(box.left + box.width / 2, box.top + box.height / 2);
    if (mood === "idle" || mood === "typing") setMood("typing", 4000);
  });

  // DOB picked -> cat comments on the age
  $("#dob").on("change", function () {
    const age = Number($("#age").val());
    if (!$(this).val()) return;
    if (age < 15 || age > 60) {
      catSay(`${age} years old? Must be 15 to 60 🙀`, "surprised");
    } else {
      catSay(`${age} years old, nice! 😺`, "happy", 1800);
    }
  });

  // phone box: leaving it with a bad number -> sad
  $("#phone").on("blur", function () {
    if ($(this).val().trim() !== "" && !iti.isValidNumber()) {
      catSay("Hmm, that phone number looks wrong 📞", "sad");
    }
  });

  // modal opened / closed
  $("#studentModal").on("show.bs.modal", function () {
    catSay(editId ? "Let's fix this one ✏️" : "A new student? Yay! 🐾", "surprised", 1500);
  });
  $("#studentModal").on("hidden.bs.modal", function () {
    if (mood === "typing" || mood === "sad" || mood === "surprised") setMood("idle");
  });

  // hovering a delete button -> scared
  $("#studentTable").on("mouseenter", ".btn-delete", function () {
    setMood("scared");
  });
  $("#studentTable").on("mouseleave", ".btn-delete", function () {
    if (mood === "scared" && deleteId === null) setMood("idle");   // stay scared if the delete pop-up opened
  });

  // delete pop-up: kept the student -> relieved
  $("#deleteModal").on("hidden.bs.modal", function () {
    if (deleteId !== null) {
      deleteId = null;
      catSay("Phew! Kept them 😮‍💨", "happy", 2000);
    }
  });

  // search -> cat reacts to the result
  $("#studentTable").on("search.bs.table", function (e, text) {
    if (text === "") { setMood("idle"); return; }
    const found = $("#studentTable").bootstrapTable("getData").length;
    if (found === 0) {
      catSay(`No one matches "${text}" 🤔`, "surprised");
    } else {
      catSay(`Found ${found}! 🔍`, "happy", 1500);
    }
  });

  // click the cat -> tip. Poke it too much -> angry
  const tips = [
    "Tip: use the search box to find a student 🔍",
    "Tip: click a column title to sort ↕️",
    "Tip: press Enter to save the form ⏎",
    "Phone must be valid for the country 📞",
    "Same phone or email twice? Not on my watch 😼"
  ];
  let pokes = 0;
  let pokeTimer;
  $("#helperCat").on("click", function () {
    pokes++;
    clearTimeout(pokeTimer);
    pokeTimer = setTimeout(() => { pokes = 0; }, 1500);

    if (pokes >= 5) {
      catSay("STOP poking me! 😾", "angry", 2500);
      pokes = 0;
    } else {
      catSay(tips[Math.floor(Math.random() * tips.length)], "love", 2000);
    }
  });

  // no activity for 25 seconds -> falls asleep. Any activity -> wakes up
  let idleTimer;
  function resetIdle() {
    if (mood === "sleepy") {
      catSay("Huh?! I'm awake! 🙀", "surprised", 1500);
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      catSay("zzz... 💤", "sleepy", 0);
    }, 25000);
  }
  $(document).on("mousemove keydown click scroll", resetIdle);
  resetIdle();

  // ================= START =================
  $("#today").text(new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
  updateStats();
});
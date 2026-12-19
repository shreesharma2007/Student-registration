/* ===== Registration form: validation, storage, navigation ===== */
(function () {
  "use strict";

  var STORAGE_KEY = "studentRegistrationData";
  var REF_KEY = "studentRegistrationRef";
  var CONFIRM_KEY = "studentRegistrationConfirmed";

  var form = document.getElementById("regForm");
  var successBox = document.getElementById("successBox");
  var errorBox = document.getElementById("errorBox");

  var SPECIALISATIONS = {
    "BCA": ["Software Development", "Web Technologies", "Data Science", "Cyber Security", "Cloud Computing"],
    "BBA": ["Marketing", "Finance", "Human Resources", "International Business", "Entrepreneurship"],
    "B.Tech": ["Computer Science", "Electronics & Communication", "Mechanical Engineering", "Civil Engineering", "Information Technology"],
    "B.Com": ["Accounting & Finance", "Taxation", "Banking & Insurance", "Business Analytics"],
    "BA": ["English", "History", "Political Science", "Economics", "Psychology"],
    "B.Sc": ["Physics", "Chemistry", "Mathematics", "Computer Science", "Biotechnology"]
  };

  var TEXT_FIELDS = ["fullName", "dob", "mobile", "email", "street", "city", "state", "pin", "country",
    "programme", "semester", "specialisation", "prevQualification", "prevInstitution", "prevBoard",
    "scoreType", "score", "guardianName", "relation", "guardianMobile", "guardianEmail"];

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value.trim(); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function fillSpecialisations(programme, selected) {
    var sel = $("specialisation");
    sel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = programme ? "-- Select specialisation --" : "-- Select programme first --";
    sel.appendChild(first);
    (SPECIALISATIONS[programme] || []).forEach(function (s) {
      var o = document.createElement("option");
      o.value = s; o.textContent = s;
      sel.appendChild(o);
    });
    if (selected) sel.value = selected;
  }

  function showError(id, msg) {
    var wrap = document.querySelector('[data-field="' + id + '"]');
    var err = $(id + "-err");
    if (wrap) { wrap.classList.add("invalid"); wrap.classList.remove("valid"); }
    if (err) err.textContent = msg;
    var input = $(id);
    if (input) input.setAttribute("aria-invalid", "true");
  }

  function clearError(id, markValid) {
    var wrap = document.querySelector('[data-field="' + id + '"]');
    var err = $(id + "-err");
    if (wrap) { wrap.classList.remove("invalid"); if (markValid) wrap.classList.add("valid"); }
    if (err) err.textContent = "";
    var input = $(id);
    if (input) input.removeAttribute("aria-invalid");
  }

  /* ---------- validators: return error message or "" ---------- */
  var RULES = {
    fullName: function (v) {
      if (!v) return "Enter your full name.";
      if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(v) || v.length < 3) return "Use letters only (at least 3 characters). Numbers are not allowed.";
      return "";
    },
    dob: function (v) {
      if (!v) return "Select your date of birth.";
      var d = new Date(v), now = new Date();
      if (isNaN(d.getTime())) return "Enter a valid date of birth.";
      if (d > now) return "Date of birth cannot be in the future.";
      var age = now.getFullYear() - d.getFullYear();
      var m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      if (age < 15) return "You must be at least 15 years old to register.";
      if (age > 80) return "Check the year of your date of birth.";
      return "";
    },
    gender: function () {
      return document.querySelector('input[name="gender"]:checked') ? "" : "Select your gender.";
    },
    mobile: function (v) {
      if (!v) return "Enter your mobile number.";
      if (!/^[6-9]\d{9}$/.test(v)) return "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
      return "";
    },
    email: function (v) {
      if (!v) return "Enter your email address.";
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v)) return "Enter a valid email address, for example name@example.com.";
      return "";
    },
    street: function (v) {
      if (!v) return "Enter your house number / street address.";
      if (v.length < 5) return "Address is too short. Enter the full address.";
      return "";
    },
    city: function (v) {
      if (!v) return "Enter your city.";
      if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v)) return "City name can contain letters only.";
      return "";
    },
    state: function (v) { return v ? "" : "Select your state."; },
    pin: function (v) {
      if (!v) return "Enter your PIN code.";
      if (!/^[1-9]\d{5}$/.test(v)) return "Enter a valid 6-digit PIN code (it cannot start with 0).";
      return "";
    },
    country: function (v) { return v ? "" : "Select your country."; },
    programme: function (v) { return v ? "" : "Select a programme / department."; },
    semester: function (v) { return v ? "" : "Select your academic year / semester."; },
    specialisation: function (v) { return v ? "" : "Select a preferred subject / specialisation."; },
    prevQualification: function (v) { return v ? "" : "Select your previous qualification."; },
    prevInstitution: function (v) { return v ? "" : "Enter your previous institution name."; },
    prevBoard: function (v) { return v ? "" : "Select your previous examination / board."; },
    score: function (v) {
      if (v === "") return "Enter your percentage or CGPA.";
      var n = Number(v);
      if (isNaN(n) || n < 0) return "Enter a valid number.";
      if ($("scoreType").value === "CGPA") {
        if (n > 10) return "CGPA must be between 0 and 10.";
      } else if (n > 100) {
        return "Percentage must be between 0 and 100.";
      }
      return "";
    },
    guardianName: function (v) {
      if (!v) return "Enter the parent / guardian name.";
      if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(v) || v.length < 3) return "Use letters only (at least 3 characters).";
      return "";
    },
    relation: function (v) { return v ? "" : "Select the relationship with the student."; },
    guardianMobile: function (v) {
      if (!v) return "Enter the parent / guardian mobile number.";
      if (!/^[6-9]\d{9}$/.test(v)) return "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
      return "";
    },
    guardianEmail: function (v) {
      if (!v) return ""; // optional
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v)) return "Enter a valid email address or leave this field empty.";
      return "";
    }
  };

  var LABELS = {
    fullName: "Full Name", dob: "Date of Birth", gender: "Gender", mobile: "Mobile Number", email: "Email Address",
    street: "Street Address", city: "City", state: "State", pin: "PIN Code", country: "Country",
    programme: "Programme", semester: "Year / Semester", specialisation: "Specialisation",
    prevQualification: "Previous Qualification", prevInstitution: "Previous Institution", prevBoard: "Examination / Board",
    score: "Percentage / CGPA", guardianName: "Guardian Name", relation: "Relationship",
    guardianMobile: "Guardian Mobile", guardianEmail: "Guardian Email", declaration: "Declaration"
  };

  function validateField(id, silent) {
    var msg;
    if (id === "gender") msg = RULES.gender();
    else if (id === "declaration") msg = $("declaration").checked ? "" : "You must accept the declaration to continue.";
    else msg = RULES[id](val(id));

    if (id === "declaration") {
      var box = $("declBox");
      $("declaration-err").textContent = msg;
      box.classList.toggle("invalid", !!msg);
      return msg;
    }
    if (!silent) { msg ? showError(id, msg) : clearError(id, id !== "guardianEmail" || !!val(id)); }
    return msg;
  }

  function validateAll() {
    var errors = [];
    var ids = Object.keys(RULES).concat(["declaration"]);
    var firstBad = null;
    ids.forEach(function (id) {
      var msg = validateField(id);
      if (msg) {
        errors.push({ id: id, msg: msg });
        if (!firstBad) firstBad = id;
      }
    });
    return { errors: errors, firstBad: firstBad };
  }

  /* ---------- alerts ---------- */
  function hideAlerts() {
    successBox.classList.remove("show"); successBox.textContent = "";
    errorBox.classList.remove("show"); errorBox.innerHTML = "";
  }
  function showSuccess(msg) {
    hideAlerts();
    successBox.textContent = msg;
    successBox.classList.add("show");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function showErrors(errors) {
    hideAlerts();
    var html = "Information is incomplete or incorrect. Please fix the following " + errors.length +
      (errors.length === 1 ? " field" : " fields") + ":<ul>";
    errors.forEach(function (e) {
      html += "<li><strong>" + LABELS[e.id] + ":</strong> " + e.msg + "</li>";
    });
    html += "</ul>";
    errorBox.innerHTML = html;
    errorBox.classList.add("show");
  }

  /* ---------- storage ---------- */
  function collect() {
    var data = {};
    TEXT_FIELDS.forEach(function (id) { data[id] = val(id); });
    var g = document.querySelector('input[name="gender"]:checked');
    data.gender = g ? g.value : "";
    data.declaration = $("declaration").checked;
    return data;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collect()));
      return true;
    } catch (e) { return false; }
  }

  function load() {
    var raw;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return; }
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (!data || typeof data !== "object") return;
    TEXT_FIELDS.forEach(function (id) {
      if (id === "specialisation") return;
      if (data[id] != null && $(id)) $(id).value = data[id];
    });
    fillSpecialisations(data.programme || "", data.specialisation || "");
    if (data.gender) {
      var r = document.querySelector('input[name="gender"][value="' + data.gender + '"]');
      if (r) r.checked = true;
    }
    $("declaration").checked = data.declaration === true;
  }

  function makeRef() {
    var existing = null;
    try { existing = localStorage.getItem(REF_KEY); } catch (e) {}
    if (existing) return existing;
    var y = new Date().getFullYear();
    var n = String(Math.floor(100000 + Math.random() * 900000));
    var ref = "SRP-" + y + "-" + n;
    try { localStorage.setItem(REF_KEY, ref); } catch (e) {}
    return ref;
  }

  /* ---------- events ---------- */
  $("dob").max = todayISO();

  $("programme").addEventListener("change", function () {
    fillSpecialisations(this.value, "");
    clearError("specialisation");
  });

  $("scoreType").addEventListener("change", function () {
    $("score").max = this.value === "CGPA" ? 10 : 100;
    $("score").placeholder = this.value === "CGPA" ? "e.g. 8.2" : "e.g. 78.5";
    if (val("score")) validateField("score");
  });

  // Only digits in phone / PIN fields
  ["mobile", "guardianMobile", "pin"].forEach(function (id) {
    $(id).addEventListener("input", function () { this.value = this.value.replace(/\D/g, ""); });
  });

  // Live validation after the user leaves a field, and re-check while typing in an invalid field
  Object.keys(RULES).forEach(function (id) {
    var el = id === "gender" ? null : $(id);
    if (el) {
      el.addEventListener("blur", function () { if (val(id) !== "" || el.tagName === "SELECT") validateField(id); });
      el.addEventListener("input", function () {
        var wrap = document.querySelector('[data-field="' + id + '"]');
        if (wrap && wrap.classList.contains("invalid")) validateField(id);
      });
      el.addEventListener("change", function () { if (val(id) !== "") validateField(id); });
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="gender"]'), function (r) {
    r.addEventListener("change", function () { validateField("gender"); });
  });
  $("declaration").addEventListener("change", function () { validateField("declaration"); });

  // Save Details: saves progress even if the form is incomplete
  $("saveBtn").addEventListener("click", function () {
    if (save()) {
      var res = validateAll();
      if (res.errors.length === 0) {
        showSuccess("Details saved successfully. All required fields are valid. You can now preview your registration.");
      } else {
        hideAlerts();
        successBox.textContent = "Details saved on this device. " + res.errors.length + " required " +
          (res.errors.length === 1 ? "field is" : "fields are") + " still incomplete or invalid.";
        successBox.classList.add("show");
        var wrap = document.querySelector(".invalid");
        if (wrap) wrap.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else {
      showErrors([{ id: "fullName", msg: "Your browser blocked saving. Enable local storage and try again." }]);
    }
  });

  // Reset Form
  $("resetBtn").addEventListener("click", function () {
    if (!window.confirm("This will clear all entered details. Do you want to continue?")) return;
    form.reset();
    fillSpecialisations("", "");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(REF_KEY);
      localStorage.removeItem(CONFIRM_KEY);
    } catch (e) {}
    Object.keys(RULES).concat(["declaration"]).forEach(function (id) { clearError(id); });
    $("declBox").classList.remove("invalid");
    $("declaration-err").textContent = "";
    hideAlerts();
    $("score").max = 100;
    showSuccess("Form has been reset. You can start again.");
  });

  // Preview Registration: validate, store, go to summary.html
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var res = validateAll();
    if (res.errors.length) {
      showErrors(res.errors);
      var target = res.firstBad === "gender" ? document.querySelector('input[name="gender"]') :
        res.firstBad === "declaration" ? $("declaration") : $(res.firstBad);
      if (target) { target.scrollIntoView({ behavior: "smooth", block: "center" }); try { target.focus({ preventScroll: true }); } catch (x) {} }
      return;
    }
    if (!save()) {
      showErrors([{ id: "fullName", msg: "Your browser blocked saving. Enable local storage and try again." }]);
      return;
    }
    makeRef();
    try { localStorage.removeItem(CONFIRM_KEY); } catch (x) {}
    showSuccess("All details are valid. Opening your registration summary...");
    setTimeout(function () { window.location.href = "summary.html"; }, 700);
  });

  load();
  if ($("programme").value && !$("specialisation").value) fillSpecialisations($("programme").value, "");
  if ($("scoreType").value === "CGPA") $("score").max = 10;
})();

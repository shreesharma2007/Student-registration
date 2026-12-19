/* ===== Summary page: read saved data, display, confirm ===== */
(function () {
  "use strict";

  var STORAGE_KEY = "studentRegistrationData";
  var REF_KEY = "studentRegistrationRef";
  var CONFIRM_KEY = "studentRegistrationConfirmed";

  var root = document.getElementById("summaryContent");
  var banner = document.getElementById("confirmBanner");
  var confirmText = document.getElementById("confirmText");

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function clean(v) {
    if (v === undefined || v === null) return "";
    var s = String(v).trim();
    if (s === "" || s === "undefined" || s === "null") return "";
    return s;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    var s = clean(iso);
    if (!s) return "";
    var d = new Date(s + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
  }

  function row(label, value) {
    var v = clean(value);
    return '<div class="row"><dt>' + esc(label) + '</dt><dd' + (v ? "" : ' class="na"') + ">" +
      (v ? esc(v) : "Not provided") + "</dd></div>";
  }

  function card(title, rows, wide) {
    return '<section class="card' + (wide ? " wide" : "") + '"><h2>' + esc(title) + "</h2><dl>" + rows.join("") + "</dl></section>";
  }

  function emptyState() {
    root.innerHTML =
      '<div class="empty-state"><h2>No registration details found</h2>' +
      "<p>You have not filled in the registration form yet, or your saved details were cleared.</p>" +
      '<a class="btn btn-primary" href="register.html">Go to Registration Form</a> ' +
      '<a class="btn btn-outline" href="index.html">Back to Home</a></div>';
  }

  function render() {
    var raw = read(STORAGE_KEY), d = null;
    if (raw) { try { d = JSON.parse(raw); } catch (e) { d = null; } }
    if (!d || typeof d !== "object" || Object.keys(d).length === 0) { emptyState(); return; }

    var ref = clean(read(REF_KEY));
    if (!ref) {
      ref = "SRP-" + new Date().getFullYear() + "-" + String(Math.floor(100000 + Math.random() * 900000));
      try { localStorage.setItem(REF_KEY, ref); } catch (e) {}
    }
    var confirmed = read(CONFIRM_KEY);
    var isConfirmed = !!confirmed;

    var score = clean(d.score);
    var scoreText = score ? score + (d.scoreType === "CGPA" ? " CGPA" : " %") : "";
    var declared = d.declaration === true;

    var html = "";
    html += '<div class="ref-bar"><div><div style="font-size:.85rem;color:#4a5a73">Registration Reference Number</div>' +
      '<div class="ref-no">' + esc(ref) + "</div></div>" +
      '<span class="status ' + (isConfirmed ? "done" : "pending") + '" id="statusTag">' +
      (isConfirmed ? "Confirmed" : "Pending confirmation") + "</span></div>";

    html += '<div class="summary-grid">';
    html += card("Personal Information", [
      row("Full Name", d.fullName), row("Date of Birth", formatDate(d.dob)), row("Gender", d.gender),
      row("Mobile Number", d.mobile), row("Email Address", d.email)
    ]);
    html += card("Address Information", [
      row("Street Address", d.street), row("City", d.city), row("State", d.state),
      row("PIN Code", d.pin), row("Country", d.country)
    ]);
    html += card("Academic Information", [
      row("Programme / Department", d.programme), row("Year / Semester", d.semester),
      row("Specialisation", d.specialisation), row("Previous Qualification", d.prevQualification),
      row("Previous Institution", d.prevInstitution), row("Examination / Board", d.prevBoard),
      row("Percentage / CGPA", scoreText)
    ]);
    html += card("Parent / Guardian Information", [
      row("Name", d.guardianName), row("Relationship", d.relation),
      row("Mobile Number", d.guardianMobile), row("Email Address", d.guardianEmail)
    ]);
    html += card("Declaration Status", [
      '<div class="row"><dt>Declaration</dt><dd>' +
      (declared ? "Accepted. The student confirms that the information provided is correct." :
        '<span style="color:#b42318">Not accepted. Please go back and accept the declaration.</span>') + "</dd></div>"
    ], true);
    html += "</div>";

    html += '<div class="summary-actions" id="actions">' +
      '<a class="btn btn-outline" href="register.html" id="editBtn">Edit Details</a>' +
      '<button type="button" class="btn btn-primary" id="confirmBtn"' + (declared ? "" : " disabled") + ">Confirm Registration</button>" +
      '<a class="btn btn-accent" href="index.html">Back to Home</a></div>';

    root.innerHTML = html;

    if (isConfirmed) showConfirmed(ref, confirmed, true);

    var btn = document.getElementById("confirmBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        var stamp = new Date().toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" });
        try { localStorage.setItem(CONFIRM_KEY, stamp); } catch (e) {}
        showConfirmed(ref, stamp, false);
      });
    }
  }

  function showConfirmed(ref, stamp, quiet) {
    confirmText.textContent = "Your registration has been confirmed on " + stamp +
      ". Please note your reference number: " + ref + ".";
    banner.classList.add("show");
    var tag = document.getElementById("statusTag");
    if (tag) { tag.className = "status done"; tag.textContent = "Confirmed"; }
    var btn = document.getElementById("confirmBtn");
    if (btn) { btn.disabled = true; btn.textContent = "Registration Confirmed"; }
    var edit = document.getElementById("editBtn");
    if (edit) edit.textContent = "Edit Details";
    if (!quiet) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  render();
})();

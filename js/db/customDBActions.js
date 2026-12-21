function formatRangeTime(hms) {
  if (!hms) return "";
  return hms.startsWith("00:") ? hms.slice(3) : hms;
}

function setDbConf() {
  currentDB = getLocalStorageValue("currentDB");

  if (currentDB !== getLocalStorageValue("latestDB") || currentDB === null) {
    setLocalStorage("currentDB", DB_VERSION);
    setLocalStorage("latestDB", DB_VERSION);
    latestDB = DB_VERSION;
  }
}

function getSelectedIDs() {
  return Array.from(
    speakers.querySelectorAll(".result-checkbox:checked"),
    (checkbox) => Number(checkbox.value),
  );
}

function setResultChecks(checked) {
  speakers.querySelectorAll(".result-checkbox").forEach((checkbox) => {
    checkbox.checked = checked;
  });
}

function countTimetable() {
  if (!db) {
    showSnackbar("Results storage is unavailable.", 4000);
    return;
  }
  let transaction = db
    .transaction(["timeTable"], "readonly")
    .objectStore("timeTable")
    .count();
  transaction.onsuccess = function () {
    if (transaction.result > 0) {
      imgMultiple.src = "img/icons-svg/checkbox-outline.svg";
      multipleEnabled = false;
      document.getElementById("btnEdit").classList.add("hiddenObject");
      tickAll.checked = true;
      tickAll.indeterminate = false;
      syncResultCheckboxes();
      printTable();
      titleMeeting.textContent =
        lngObject.meetingAt + " " + moment().format(dateFormat);
      dialogTimeTable.showModal();
    } else showSnackbar(lngObject.noSpeakers);
  };
}

function syncResultCheckboxes() {
  document.getElementById("thDel").classList.toggle("hiddenObject", !multipleEnabled);
  speakers.querySelectorAll(".tdDel").forEach((cell) => {
    cell.classList.toggle("hiddenObject", !multipleEnabled);
  });
}

function updateResultDisplay() {
  const header = document.getElementById("resultRoleHeader");
  header.dataset.tag = isCompressMode ? "range" : "chooseSpeech";
  header.textContent = lngObject[header.dataset.tag];
  document.getElementById("tblResults").classList.toggle("show-range", isCompressMode);
  const rows = Array.from(speakers.rows);
  const showHours = rows.some(row => getSeconds(row.dataset.time) >= 3600);
  for (const row of rows) {
    row.cells[2].textContent = isCompressMode ? row.dataset.range : row.dataset.role;
    row.cells[3].textContent = showHours ? row.dataset.time : formatRangeTime(row.dataset.time);
  }
}

function getContrastColor(hex) {
  hex = hex.replace("#", "");

  // Support #rgb, #rgba, #rrggbb, #rrggbbaa (alpha ignored)
  if (hex.length === 3 || hex.length === 4) {
    hex = [...hex].map(c => c + c).join("");
  }
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) return "#000";

  // sRGB -> linear
  const [r, g, b] = [0, 2, 4].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  // Linear sRGB -> OKLab lightness (Björn Ottosson)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;

  return L > 0.64 ? "#000" : "#fff";
}

function printTable() {
  if (!db) return;
  const request = db.transaction(["timeTable"], "readonly").objectStore("timeTable").getAll();
  request.onsuccess = () => {
    const colors = { green: greenBgnCss, yellow: yellowBgnCss, red: redBgnCss };
    speakers.replaceChildren();
    for (const result of request.result) {
      const row = speakers.insertRow();
      row.id = "tr" + result.id;
      row.dataset.time = result.time;
      row.dataset.role = result.role;
      row.dataset.range = formatRangeTime(result.min) + " - " + formatRangeTime(result.max);
      const elapsed = getSeconds(result.time);
      const minimum = getSeconds(result.min);
      let background = colors[result.lastColor] || "#FFFFFF";
      if (minimum - 30 <= elapsed && elapsed < minimum) {
        background = "#CCFFCC";
      }

      if (result.disqualified) {
        background = "#000000";
      }

      row.style.background = background;
      row.style.color = getContrastColor(background);
      const selectCell = row.insertCell();
      selectCell.className = "tdDel ui-data-table__cell--non-numeric timer-check-cell";
      selectCell.classList.toggle("hiddenObject", !multipleEnabled);
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "ui-checkbox result-checkbox";
      checkbox.value = result.id;
      checkbox.checked = true;
      checkbox.setAttribute("aria-label", result.member || lngObject.pMember);
      selectCell.append(checkbox);
      for (const text of [result.member, "", ""]) {
        const cell = row.insertCell();
        cell.className = "ui-data-table__cell--non-numeric";
        cell.textContent = text;
      }
    }
    updateResultDisplay();
    syncResultSelection();
  };
}

let editingSpeakerId;
function setNewSpeaker(value) {
  const member = value.trim();
  const id = editingSpeakerId;
  if (!member || id == null) return;
  editingSpeakerId = null;
  const transaction = db.transaction(["timeTable"], "readwrite");
  const store = transaction.objectStore("timeTable");
  const request = store.get(id);
  request.onsuccess = () => {
    if (!request.result) return;
    request.result.member = member;
    store.put(request.result);
  };
  transaction.oncomplete = () => {
    if (!request.result) return;
    const row = document.getElementById("tr" + id);
    if (row) {
      row.cells[1].textContent = member;
      row.querySelector(".result-checkbox").setAttribute("aria-label", member);
    }
    saveData();
    dialogEditSpeaker.close();
  };
}

let pendingDeleteIds = [];

function deleteTimetable() {
  const all = Array.from(speakers.querySelectorAll(".result-checkbox"), box => Number(box.value));
  if (!all.length || !db) return;
  const selected = getSelectedIDs();
  const ids = selected.length ? selected : all;
  pendingDeleteIds = ids;
  const deletingAll = ids.length === all.length;
  const question = deletingAll ? lngObject.deleteAllItems :
    ids.length === 1 ? lngObject.deleteOne : lngObject.deleteConfirmation;
  document.getElementById("confirmBody").textContent =
    deletingAll ? question + " " + lngObject.deleteWarning : question;
  dialogConfirm.showModal();
}

function deleteByIDs() {
  const ids = pendingDeleteIds;
  const transaction = db.transaction(["timeTable"], "readwrite");
  const store = transaction.objectStore("timeTable");
  for (const id of ids) store.delete(id);
  const count = store.count();
  transaction.oncomplete = () => {
    for (const id of ids) document.getElementById("tr" + id)?.remove();
    updateResultDisplay();
    syncResultSelection();
    if (count.result === 0) {
      showSnackbar(lngObject.noSpeakers);
      dialogTimeTable.close();
    }
    saveData();
  };
  dialogConfirm.close();
}

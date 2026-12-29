const today = new Date();
const day = today.getDay();
console.log(day);
const college = ["Govt exam study", "Walk", "Coding and placement prep", "Speaking practice"];
const free = ["Govt exam study", "Coding practice", "Project work", "Aptitude practice", "Walk", "Speaking practice"];
const sunday = ["Mock test", "Review recordings", "Rest"];

let tasks;
if (day === 1 || day === 2) {
  tasks = college;
} else if (day === 0) {
  tasks = sunday;
} else {
  tasks = free;
}
console.log(tasks);
const list = document.getElementById("tasks");

const key = "ticks-" + today.toDateString();
const saved = JSON.parse(localStorage.getItem(key)) || {};

tasks.forEach(function (task) {
  const item = document.createElement("li");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = saved[task] === true;
  box.addEventListener("change", function () {
    saved[task] = box.checked;
    localStorage.setItem(key, JSON.stringify(saved));
  });
  item.append(box, " " + task);
  list.append(item);
});
const note = document.getElementById("note");
const noteKey = "note-" + today.toDateString();

note.value = localStorage.getItem(noteKey) || "";

note.addEventListener("input", function () {
  localStorage.setItem(noteKey, note.value);
});
const mood = document.getElementById("mood");
const moodKey = "mood-" + today.toDateString();

mood.value = localStorage.getItem(moodKey) || "";

mood.addEventListener("change", function () {
  localStorage.setItem(moodKey, mood.value);
});
function report(name, days) {
  let used = 0, done = 0, total = 0;

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const text = localStorage.getItem("ticks-" + date.toDateString());

    if (text) {
      const ticks = JSON.parse(text);
      const d = date.getDay();
      const dayTasks = d === 1 || d === 2 ? college : d === 0 ? sunday : free;
      used++;
      done += dayTasks.filter(function (t) { return ticks[t]; }).length;
      total += dayTasks.length;
    }
  }

  const percent = total ? Math.round((done / total) * 100) : 0;
  const line = document.createElement("p");
  line.textContent = name + ": " + used + " days tracked, " + percent + "% done";
  document.getElementById("progress").append(line);
}

report("Last 7 days", 7);
report("Last 30 days", 30);
report("Last 365 days", 365);
document.getElementById("backup").addEventListener("click", function () {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith("ticks-") || k.startsWith("note-") || k.startsWith("mood-")) {
      data[k] = localStorage.getItem(k);
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)]));
  link.download = "planner-backup.txt";
  link.click();
});
document.getElementById("restore").addEventListener("change", async function (event) {
  const file = event.target.files[0];
  if (!file) return;
  const data = JSON.parse(await file.text());
  for (const k in data) {
    localStorage.setItem(k, data[k]);
  }
  location.reload();
});
document.getElementById("old").addEventListener("change", function (event) {
  const date = new Date(event.target.value + "T00:00").toDateString();
  const ticks = JSON.parse(localStorage.getItem("ticks-" + date)) || {};
  const done = Object.keys(ticks).filter(function (t) { return ticks[t]; });

  document.getElementById("result").textContent =
    "Done: " + (done.join(", ") || "nothing saved") +
    "\nMood: " + (localStorage.getItem("mood-" + date) || "not saved") +
    "\nDiary: " + (localStorage.getItem("note-" + date) || "not saved");
});
function showEntries(days) {
  const area = document.getElementById("entries");
  area.textContent = "";

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const name = date.toDateString();

    const text = localStorage.getItem("ticks-" + name);
    const mood = localStorage.getItem("mood-" + name);
    const note = localStorage.getItem("note-" + name);
    if (!text && !mood && !note) continue;

    const ticks = JSON.parse(text) || {};
    const done = Object.keys(ticks).filter(function (t) { return ticks[t]; });

    const entry = document.createElement("p");
    entry.textContent = name +
      "\nDone: " + (done.join(", ") || "none") +
      "\nMood: " + (mood || "not saved") +
      "\nDiary: " + (note || "not saved");
    area.append(entry);
  }
}
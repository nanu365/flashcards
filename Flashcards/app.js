const STORAGE_KEY = "igcse0547_flashcards_v1";
const state = {
  words: [],
  current: null,
  options: [],
  seconds: 3,
  timer: null,
  remaining: 3,
  locked: false,
  stats: { correct: 0, wrong: 0, reviewed: 0 },
  showPinyin: true,
  timerOn: true,
  selectedBox: null
};
const $ = (s) => document.querySelector(s);
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function load() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  state.words = VOCAB.map((w) => ({ ...w, box: saved.boxes?.[w.id] || 1, seen: saved.seen?.[w.id] || 0 }));
  state.stats = saved.stats || { correct: 0, wrong: 0, reviewed: 0 };
  state.seconds = saved.seconds || 3;
  state.timerOn = saved.timerOn !== false;
  $("#timerToggle").checked = state.timerOn;
  $("#timerSeconds").value = state.seconds;
  updateStats();
  renderVocabList();
  nextCard();
}

function persist() {
  const boxes = {}, seen = {};
  state.words.forEach((w) => { boxes[w.id] = w.box; seen[w.id] = w.seen; });
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ boxes, seen, stats: state.stats, seconds: state.seconds, timerOn: state.timerOn }));
}

function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function candidatesFor(word) {
  return state.words.filter((w) => w.id !== word.id && w.box === word.box);
}

function nextCard() {
  clearInterval(state.timer);
  state.locked = false;
  $("#nextBtn").disabled = true;

  let due;
  if (state.selectedBox !== null) {
    due = state.words.filter((w) => w.box === state.selectedBox);
    if (!due.length) {
      $("#cardArea").innerHTML = `<div class="done"><h2>Box ${state.selectedBox} is empty</h2><p>No words are in Box ${state.selectedBox} right now. Click another box or click Box ${state.selectedBox} again for all boxes.</p></div>`;
      $("#timerText").textContent = state.timerOn ? `${state.seconds}.0s` : "OFF";
      $("#timerFill").style.width = "100%";
      return;
    }
  } else {
    const pool = state.words.filter((w) => w.box < 6);
    if (!pool.length) {
      $("#cardArea").innerHTML = `<div class="done"><h2>All words mastered!</h2><p>You moved every card to Box 5.</p></div>`;
      return;
    }
    const minBox = Math.min(...pool.map((w) => w.box));
    due = pool.filter((w) => w.box === minBox);
  }

  state.current = due[Math.floor(Math.random() * due.length)];
  state.current.seen++;
  const distractors = shuffle(candidatesFor(state.current)).slice(0, 3);
  state.options = shuffle([state.current, ...distractors]);
  renderCard();
  updateStats();
  persist();
  if (state.timerOn) startTimer();
}

function renderCard() {
  const w = state.current;
  $("#cardArea").innerHTML = `
    <div class="question-label">CHOOSE THE CORRECT HANZI</div>
    <div class="prompt">${escapeHtml(w.english)}</div>
    <div class="hint">Select the Chinese word with its pinyin.</div>
    <div class="options">${state.options.map((o) => `
      <button type="button" class="option" data-id="${o.id}">
        <span class="hanzi">${escapeHtml(o.hanzi)}</span>
        <span class="pinyin">${state.showPinyin ? escapeHtml(o.pinyin) : "••••••"}</span>
      </button>`).join("")}</div>
    <div class="feedback" id="feedback"></div>`;
  document.querySelectorAll(".option").forEach((btn) => btn.addEventListener("click", () => answer(Number(btn.dataset.id))));
  $("#timerText").textContent = state.timerOn ? `${state.seconds}.0s` : "OFF";
  $("#timerFill").style.width = "100%";
}

function startTimer() {
  state.remaining = state.seconds;
  const started = Date.now();
  state.timer = setInterval(() => {
    const elapsed = (Date.now() - started) / 1000;
    state.remaining = Math.max(0, state.seconds - elapsed);
    $("#timerText").textContent = `${state.remaining.toFixed(1)}s`;
    $("#timerFill").style.width = `${(100 * state.remaining) / state.seconds}%`;
    if (state.remaining <= 0) {
      clearInterval(state.timer);
      answer(-1);
    }
  }, 60);
}

function answer(id) {
  if (state.locked) return;
  state.locked = true;
  clearInterval(state.timer);
  const correct = id === state.current.id;
  state.stats.reviewed++;
  if (correct) {
    state.stats.correct++;
    state.current.box = Math.min(5, state.current.box + 1);
  } else {
    state.stats.wrong++;
    state.current.box = 1;
  }
  persist();
  updateStats();
  renderVocabList();
  document.querySelectorAll(".option").forEach((btn) => {
    const bid = Number(btn.dataset.id);
    btn.disabled = true;
    if (bid === state.current.id) btn.classList.add("correct");
    else if (bid === id) btn.classList.add("wrong");
  });
  const msg = correct
    ? `Correct! ${state.current.hanzi} · ${state.current.pinyin} · ${state.current.english}`
    : (id === -1 ? "Time is up. Back to Box 1. " : "Not quite. Back to Box 1. ") + `${state.current.hanzi} · ${state.current.pinyin} · ${state.current.english}`;
  $("#feedback").innerHTML = `<strong>${correct ? "✓" : "✕"} ${escapeHtml(msg)}</strong><span>Moved to Box ${state.current.box}</span>`;
  $("#nextBtn").disabled = false;
}

function updateStats() {
  $("#correctCount").textContent = state.stats.correct;
  $("#wrongCount").textContent = state.stats.wrong;
  $("#reviewCount").textContent = state.stats.reviewed;
  $("#accuracy").textContent = state.stats.reviewed ? `${Math.round((100 * state.stats.correct) / state.stats.reviewed)}%` : "—";
  for (let b = 1; b <= 5; b++) $("#box" + b).textContent = state.words.filter((w) => w.box === b).length;
  $("#totalWords").textContent = state.words.length;
  $("#studyMode").textContent = state.selectedBox ? `BOX ${state.selectedBox}` : "ALL BOXES";
  document.querySelectorAll(".box-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.box) === state.selectedBox);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".box-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const b = Number(btn.dataset.box);
      state.selectedBox = state.selectedBox === b ? null : b;
      updateStats();
      renderVocabList();
      nextCard();
    });
  });

  $("#nextBtn").addEventListener("click", () => { $("#nextBtn").disabled = true; nextCard(); });
  $("#timerToggle").addEventListener("change", (e) => { state.timerOn = e.target.checked; persist(); nextCard(); });
  $("#timerSeconds").addEventListener("change", (e) => { state.seconds = Math.max(1, Math.min(10, Number(e.target.value) || 3)); persist(); nextCard(); });
  $("#pinyinToggle").addEventListener("change", (e) => { state.showPinyin = e.target.checked; if (state.current) renderCard(); });
  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Reset all box progress and statistics?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state.stats = { correct: 0, wrong: 0, reviewed: 0 };
    state.selectedBox = null;
    load();
  });
  $("#showAllBtn").addEventListener("click", () => {
    const list = $("#vocabList");
    list.hidden = !list.hidden;
    $("#showAllBtn").textContent = list.hidden ? "Show vocabulary list" : "Hide vocabulary list";
  });

  load();
});

function renderVocabList() {
  const list = state.selectedBox ? state.words.filter((w) => w.box === state.selectedBox) : state.words;
  $("#vocabList").innerHTML =
    `<div class="list-head"><span>Hanzi</span><span>Pinyin</span><span>English</span><span>Box</span></div>` +
    (list.length
      ? list.map((w) => `<div class="list-row"><b>${escapeHtml(w.hanzi)}</b><span>${escapeHtml(w.pinyin)}</span><span>${escapeHtml(w.english)}</span><small>${w.box}</small></div>`).join("")
      : `<div class="list-row"><span style="grid-column:1/-1;color:var(--muted)">No words in Box ${state.selectedBox}.</span></div>`);
}
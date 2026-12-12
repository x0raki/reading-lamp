const main = document.querySelector("main");
const timer = document.querySelector("#timer");
const form = document.querySelector("form");
const modes = form.querySelector("fieldset");
const note = form.querySelector("[role=status]");
const start = document.querySelector("#start");
const end = document.querySelector("#end");
const share = document.querySelector("#share");
const sound = document.querySelector("#sound");

let total, remaining, deadline, interval;
let soundEnabled = false;
let audio;
let shareSeconds = 0;

function renderTime() {
  const done = main.dataset.state === "done";
  const seconds = done ? shareSeconds : Math.ceil(remaining / 1000);
  timer.setAttribute("aria-label", done ? "読書時間" : "残り時間");
  timer.textContent = [Math.floor(seconds / 60), seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
  document.title = main.dataset.state === "running" ? timer.textContent + " ｜ 読書灯" : "読書灯";
}

function show(state) {
  main.dataset.state = state;
  const active = state === "running" || state === "paused";
  modes.hidden = active || state === "done";
  end.hidden = state === "idle";
  end.textContent = state === "done" ? "時間を選ぶ" : "終了";
  shareSeconds = Math.floor((total - remaining) / 1000);
  share.hidden = state === "running" || !shareSeconds;
  note.textContent = { running: "読書中", paused: "ひと休み", done: "読書時間" }[state] || "";
  start.querySelector("span").textContent = {
    idle: "灯す", running: "一時停止", paused: "再開", done: "もう一度"
  }[state];
  start.querySelector("svg").style.display = active ? "none" : "";
  renderTime();
}

function reset() {
  clearInterval(interval);
  remaining = total = Number(form.elements.minutes.value) * 60000;
  show("idle");
}

function tick() {
  if (main.dataset.state !== "running") return;
  remaining = Math.max(0, deadline - Date.now());
  if (remaining > 0) return renderTime();
  clearInterval(interval);
  show("done");
  softChime();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (main.dataset.state === "running") {
    tick();
    clearInterval(interval);
    if (remaining) show("paused");
    return;
  }
  if (main.dataset.state === "done") reset();
  if (soundEnabled) audio?.resume();
  deadline = Date.now() + remaining;
  show("running");
  interval = setInterval(tick, 250);
});

document.addEventListener("visibilitychange", tick);
modes.addEventListener("change", reset);
end.addEventListener("click", () => {
  if (main.dataset.state === "done") {
    reset();
  } else {
    tick();
    clearInterval(interval);
    show("done");
  }
  start.focus();
});
share.addEventListener("click", shareToX);
sound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled && window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
  }
  sound.setAttribute("aria-pressed", String(soundEnabled));
  sound.querySelector("span").textContent = soundEnabled ? "オン" : "オフ";
});
reset();

function shareToX() {
  const minutes = Math.max(1, Math.floor(shareSeconds / 60));
  const text = shareSeconds < 60
    ? "読書灯で少し読みました。"
    : `読書灯で${minutes}分読みました。`;
  const pageUrl = window.location.protocol === "file:"
    ? "https://x0raki.github.io/reading-lamp/"
    : window.location.href;
  const params = new URLSearchParams({
    text,
    url: pageUrl,
    hashtags: "読書灯",
  });
  const shareUrl = `https://twitter.com/intent/tweet?${params.toString()}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer");
}

function softChime() {
  if (!soundEnabled || !audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(660, audio.currentTime);
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.06, audio.currentTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.8);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.85);
}

const timer = document.querySelector("#timer");
const form = document.querySelector("#sessionForm");
const startButton = document.querySelector("#startButton");
const closeButton = document.querySelector("#closeButton");
const shareButton = document.querySelector("#shareButton");
const soundButton = document.querySelector("#soundButton");
const sessionNote = document.querySelector("#sessionNote");
const lampRing = document.querySelector(".lamp-ring");
const modeInputs = Array.from(document.querySelectorAll('input[name="mode"]'));

const modeCopy = {
  settle: {
    idle: "小さく知らせます",
    running: "灯っています",
    done: "閉じました",
  },
  short: {
    idle: "少しだけ",
    running: "灯っています",
    done: "読めました",
  },
  deep: {
    idle: "深く読む",
    running: "灯っています",
    done: "閉じました",
  },
};

let selectedMode = "settle";
let totalSeconds = 0;
let remainingSeconds = totalSeconds;
let intervalId = null;
let running = false;
let soundEnabled = false;
let shareSeconds = 0;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function render() {
  timer.textContent = formatTime(remainingSeconds);
  lampRing.dataset.state = running ? "running" : "idle";
  const elapsedRatio = totalSeconds ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  lampRing.style.setProperty("--progress", `${Math.max(0, Math.min(1, elapsedRatio)) * 360}deg`);
  startButton.textContent = running ? "一息つく" : remainingSeconds === totalSeconds ? "灯す" : "また灯す";
}

function selectedModeInput() {
  return modeInputs.find((input) => input.checked) ?? modeInputs[0];
}

function elapsedSeconds() {
  return Math.max(0, totalSeconds - remainingSeconds);
}

function resetSession(mode = selectedMode) {
  selectedMode = mode;
  totalSeconds = Number(selectedModeInput().dataset.minutes) * 60;
  remainingSeconds = totalSeconds;
  running = false;
  clearInterval(intervalId);
  intervalId = null;
  shareSeconds = 0;
  shareButton.hidden = true;
  sessionNote.textContent = modeCopy[selectedMode].idle;
  render();
}

function showShareButton(seconds) {
  shareSeconds = seconds;
  shareButton.hidden = shareSeconds <= 0;
}

function shareToX() {
  const minutes = Math.max(1, Math.round(shareSeconds / 60));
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
  if (!soundEnabled || !window.AudioContext) return;
  const audio = new AudioContext();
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

function finishSession() {
  running = false;
  clearInterval(intervalId);
  intervalId = null;
  remainingSeconds = 0;
  sessionNote.textContent = modeCopy[selectedMode].done;
  startButton.textContent = "もう一度";
  showShareButton(totalSeconds);
  lampRing.dataset.state = "idle";
  softChime();
}

function tick() {
  remainingSeconds -= 1;
  if (remainingSeconds <= 0) {
    finishSession();
    render();
    return;
  }
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (remainingSeconds <= 0) {
    resetSession(selectedMode);
  }

  running = !running;
  clearInterval(intervalId);
  shareButton.hidden = true;

  if (running) {
    sessionNote.textContent = modeCopy[selectedMode].running;
    intervalId = window.setInterval(tick, 1000);
  } else {
    sessionNote.textContent = "ひと休み";
    showShareButton(elapsedSeconds());
  }

  render();
});

closeButton.addEventListener("click", () => {
  const currentElapsedSeconds = elapsedSeconds();
  resetSession(selectedMode);
  sessionNote.textContent = "閉じました";
  showShareButton(currentElapsedSeconds);
});

shareButton.addEventListener("click", shareToX);

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute(
    "aria-label",
    soundEnabled ? "終了音はオン" : "終了音はオフ",
  );
  sessionNote.textContent = soundEnabled ? "音あり" : "音なし";
});

modeInputs.forEach((input) => {
  input.addEventListener("change", () => {
    resetSession(selectedModeInput().value);
  });
});

resetSession(selectedMode);

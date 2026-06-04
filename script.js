const timer = document.querySelector("#timer");
const form = document.querySelector("#sessionForm");
const startButton = document.querySelector("#startButton");
const closeButton = document.querySelector("#closeButton");
const soundButton = document.querySelector("#soundButton");
const sessionNote = document.querySelector("#sessionNote");
const lampRing = document.querySelector(".lamp-ring");
const intention = document.querySelector("#intention");
const modeInputs = Array.from(document.querySelectorAll('input[name="mode"]'));

const modeCopy = {
  settle: {
    minutes: 25,
    idle: "終わりは小さく知らせます",
    running: "本に入るための灯りがついています",
    done: "ここで、静かに閉じます",
  },
  short: {
    minutes: 10,
    idle: "少しだけ読む時間を灯します",
    running: "短い読書時間をそっと支えています",
    done: "少し読めた時間を、そのまま置きます",
  },
  deep: {
    minutes: 40,
    idle: "深く読む時間を静かに始めます",
    running: "灯りを落とさず、ページのそばにいます",
    done: "読書時間を閉じます",
  },
};

let selectedMode = "settle";
let totalSeconds = modeCopy[selectedMode].minutes * 60;
let remainingSeconds = totalSeconds;
let intervalId = null;
let running = false;
let soundEnabled = false;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function render() {
  timer.textContent = formatTime(remainingSeconds);
  lampRing.dataset.state = running ? "running" : "idle";
  startButton.textContent = running ? "一息つく" : remainingSeconds === totalSeconds ? "灯す" : "また灯す";
}

function selectedModeInput() {
  return modeInputs.find((input) => input.checked) ?? modeInputs[0];
}

function resetSession(mode = selectedMode) {
  selectedMode = mode;
  totalSeconds = modeCopy[selectedMode].minutes * 60;
  remainingSeconds = totalSeconds;
  running = false;
  clearInterval(intervalId);
  intervalId = null;
  sessionNote.textContent = modeCopy[selectedMode].idle;
  render();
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

  if (running) {
    sessionNote.textContent = intention.value.trim()
      ? `「${intention.value.trim()}」をそばに置いて読みます`
      : modeCopy[selectedMode].running;
    intervalId = window.setInterval(tick, 1000);
  } else {
    sessionNote.textContent = "ページから少し目を離します";
  }

  render();
});

closeButton.addEventListener("click", () => {
  resetSession(selectedMode);
  intention.value = "";
  sessionNote.textContent = "読書時間を静かに閉じました";
});

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute(
    "aria-label",
    soundEnabled ? "終了音はオン" : "終了音はオフ",
  );
  sessionNote.textContent = soundEnabled ? "終了音を小さく入れました" : "終了音を切りました";
});

modeInputs.forEach((input) => {
  input.addEventListener("change", () => {
    resetSession(selectedModeInput().value);
  });
});

resetSession(selectedMode);

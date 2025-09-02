if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const datetimeInput = document.getElementById('datetime');

const soundCheckbox = document.getElementById('sound-checkbox');
const alarmAudio = document.getElementById('alarm');

const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const messageEl = document.getElementById('message');

let targetTime = null;
let intervalId = null;
let paused = false;
let pausedRemaining = 0;

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateDisplay(ms) {
  if (ms < 0) ms = 0;

  const secTotal = Math.floor(ms / 1000);
  const days = Math.floor(secTotal / (24 * 3600));
  const hours = Math.floor((secTotal % (24 * 3600)) / 3600);
  const minutes = Math.floor((secTotal % 3600) / 60);
  const seconds = secTotal % 60;

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);
}

// ✅ Timer tick function
function tick() {
  const now = new Date();
  const diff = targetTime - now;

  if (diff <= 0) {
    clearInterval(intervalId);
    intervalId = null;
    updateDisplay(0);

    messageEl.textContent = '🎉 The countdown is finished!';
    pauseBtn.disabled = true;
    resetBtn.disabled = false;
    startBtn.disabled = false;

    if (soundCheckbox.checked && alarmAudio) {
      alarmAudio.play().catch(err => console.warn('Sound blocked:', err));
    }

    // Show browser notification if allowed, else fallback alert
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("⏰ Time's up!", {
        body: "Your countdown has finished.",
        icon: "https://cdn-icons-png.flaticon.com/512/2088/2088617.png"
      });
    } else {
      alert("⏰ Time's up!");
    }

    return;
  }

  updateDisplay(diff);
}

// ✅ Start button
startBtn.addEventListener('click', () => {
  // Ask for notification permission inside a user gesture
  if ("Notification" in window && Notification.permission !== "granted") {
    Notification.requestPermission();
  }

  if (!paused) {
    const val = datetimeInput.value;
    if (!val) {
      messageEl.textContent = 'Please pick a valid date & time.';
      return;
    }
    targetTime = new Date(val);
    if (isNaN(targetTime) || targetTime <= new Date()) {
      messageEl.textContent = 'Target must be a valid future time.';
      return;
    }
  } else {
    // Resume from pause
    targetTime = new Date(Date.now() + pausedRemaining);
  }

  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(tick, 1000);
  tick();

  paused = false;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  resetBtn.disabled = false;
  messageEl.textContent = 'Countdown running...';
});

// ✅ Pause button
pauseBtn.addEventListener('click', () => {
  if (!intervalId) return;

  clearInterval(intervalId);
  intervalId = null;

  pausedRemaining = targetTime - new Date();
  paused = true;

  pauseBtn.disabled = true;
  startBtn.disabled = false;
  messageEl.textContent = 'Paused';
});

// ✅ Reset button
resetBtn.addEventListener('click', () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  targetTime = null;
  paused = false;
  pausedRemaining = 0;

  // Reset everything
  updateDisplay(0);
  messageEl.textContent = '';
  datetimeInput.value = ''; // 👈 clears the date-time input
  soundCheckbox.checked = false; // optional: uncheck sound
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = true;
});

// Initialize display
updateDisplay(0);

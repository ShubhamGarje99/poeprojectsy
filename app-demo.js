const phoneShell = document.querySelector(".phone-shell");
const screens = document.querySelectorAll(".app-screen");
const bottomTabs = document.querySelectorAll("[data-nav]");
const doseStack = document.querySelector("#doseStack");
const scheduleList = document.querySelector("#scheduleList");
const alertList = document.querySelector("#alertList");
const appToast = document.querySelector("#appToast");
const reminderModal = document.querySelector("#reminderModal");
const editPanel = document.querySelector("#editPanel");
const soundToggle = document.querySelector("#soundToggle");
const themeToggle = document.querySelector("#themeToggle");
const settingsThemeToggle = document.querySelector("#settingsThemeToggle");

const state = {
  active: "auth",
  deviceConnected: true,
  battery: 92,
  soundEnabled: true,
  theme: localStorage.getItem("pillPulseTheme") || "dark",
  medicines: [
    { id: 1, time: "8:00 AM", name: "Metformin 500mg", qty: "1 tablet", note: "After breakfast", status: "taken" },
    { id: 2, time: "12:00 PM", name: "Amlodipine 5mg", qty: "1 tablet", note: "After lunch", status: "taken" },
    { id: 3, time: "4:00 PM", name: "Glimepiride 1mg", qty: "1 tablet", note: "Before snack", status: "taken" },
    { id: 4, time: "8:00 PM", name: "Telmisartan 40mg", qty: "1 tablet", note: "After food", status: "taken" },
  ],
  alerts: [
    { type: "Reminder", title: "8:00 PM Telmisartan due soon", time: "Now" },
    { type: "Device", title: "Pill Pulse synced successfully", time: "2 min ago" },
    { type: "Refill", title: "Metformin stock low in 5 days", time: "Today" },
    { type: "Caregiver", title: "Weekly report shared with Aarav", time: "Yesterday" },
  ],
};

let audioContext;

const applyTheme = () => {
  phoneShell.dataset.theme = state.theme;
  const isLight = state.theme === "light";
  themeToggle.textContent = isLight ? "Light" : "Dark";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  settingsThemeToggle.textContent = isLight ? "Light mode active" : "Dark mode active";
  localStorage.setItem("pillPulseTheme", state.theme);
};

const toggleTheme = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  playSound("tap");
  showToast(`${state.theme === "light" ? "Light" : "Dark"} mode enabled.`);
};

const getAudioContext = () => {
  if (!state.soundEnabled) return null;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
};

const playTone = ({ frequency = 520, duration = 0.14, type = "sine", volume = 0.055, delay = 0 }) => {
  const context = getAudioContext();
  if (!context) return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
};

const playSound = (name) => {
  const patterns = {
    tap: [
      { frequency: 520, duration: 0.055, type: "triangle", volume: 0.035 },
    ],
    success: [
      { frequency: 440, duration: 0.08, type: "sine", volume: 0.045 },
      { frequency: 660, duration: 0.1, type: "sine", volume: 0.05, delay: 0.09 },
      { frequency: 880, duration: 0.12, type: "sine", volume: 0.045, delay: 0.19 },
    ],
    reminder: [
      { frequency: 740, duration: 0.18, type: "sine", volume: 0.06 },
      { frequency: 740, duration: 0.18, type: "sine", volume: 0.06, delay: 0.28 },
      { frequency: 988, duration: 0.22, type: "triangle", volume: 0.05, delay: 0.58 },
    ],
    caregiver: [
      { frequency: 392, duration: 0.12, type: "triangle", volume: 0.048 },
      { frequency: 523, duration: 0.12, type: "triangle", volume: 0.048, delay: 0.14 },
    ],
    sos: [
      { frequency: 880, duration: 0.12, type: "square", volume: 0.045 },
      { frequency: 880, duration: 0.12, type: "square", volume: 0.045, delay: 0.18 },
      { frequency: 660, duration: 0.34, type: "sawtooth", volume: 0.04, delay: 0.38 },
    ],
    snooze: [
      { frequency: 440, duration: 0.09, type: "sine", volume: 0.035 },
      { frequency: 330, duration: 0.12, type: "sine", volume: 0.03, delay: 0.1 },
    ],
  };
  patterns[name]?.forEach(playTone);
};

const showToast = (message) => {
  appToast.textContent = message;
  appToast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => appToast.classList.remove("show"), 2600);
};

const setScreen = (name) => {
  state.active = name;
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.dataset.screen === name);
  });
  document.querySelectorAll(".bottom-tabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.nav === name);
  });
};

const statusLabel = (status) => {
  if (status === "taken") return "Taken";
  if (status === "missed") return "Missed";
  return "Due";
};

const updateMetrics = () => {
  const taken = state.medicines.filter((item) => item.status === "taken").length;
  const missed = state.medicines.filter((item) => item.status === "missed").length;
  const adherence = missed > 0 ? 84 : 92;
  document.querySelector("#takenCount").textContent = taken;
  document.querySelector("#missedCount").textContent = missed;
  document.querySelector("#adherenceValue").textContent = `${adherence}%`;
  document.querySelector("#adherenceRing").style.background =
    `radial-gradient(circle, #102235 0 56%, transparent 57%), conic-gradient(var(--green) 0 ${adherence}%, rgba(255, 255, 255, 0.14) ${adherence}% 100%)`;
};

const renderDoses = () => {
  doseStack.innerHTML = state.medicines
    .slice(0, 3)
    .map(
      (dose) => `
        <div class="dose-item">
          <span class="dose-time">${dose.time}</span>
          <div>
            <strong>${dose.name}</strong>
            <small>${dose.qty} · ${dose.note}</small>
          </div>
          <span class="status-pill ${dose.status === "missed" ? "missed" : ""}">${statusLabel(dose.status)}</span>
        </div>
      `,
    )
    .join("");

  scheduleList.innerHTML = state.medicines
    .map(
      (dose) => `
        <div class="schedule-item">
          <div>
            <strong>${dose.time} · ${dose.name}</strong>
            <small>${dose.qty} · ${dose.note} · Daily repeat</small>
          </div>
          <button type="button" data-mark="${dose.id}">${dose.status === "taken" ? "Undo" : "Taken"}</button>
        </div>
      `,
    )
    .join("");

  updateMetrics();
};

const renderAlerts = () => {
  alertList.innerHTML = state.alerts
    .map(
      (alert) => `
        <div class="alert-item">
          <span class="dose-time">${alert.type}</span>
          <div>
            <strong>${alert.title}</strong>
            <small>${alert.time}</small>
          </div>
        </div>
      `,
    )
    .join("");
};

const addAlert = (type, title) => {
  state.alerts.unshift({ type, title, time: "Just now" });
  renderAlerts();
};

const enterApp = () => {
  playSound("success");
  phoneShell.dataset.auth = "app";
  setScreen("dashboard");
  showToast("OTP verified. Welcome to Pill Pulse.");
};

const runPairing = () => {
  enterApp();
  setScreen("device");
  const title = document.querySelector("#pairTitle");
  const copy = document.querySelector("#pairCopy");
  const bar = document.querySelector("#syncBar");
  const illustration = document.querySelector("#deviceIllustration");
  const deviceState = document.querySelector("#deviceState");
  const syncState = document.querySelector("#syncState");

  title.textContent = "Scanning nearby devices";
  copy.textContent = "Searching for Pill Pulse A12 over Bluetooth Low Energy.";
  bar.style.width = "12%";
  illustration.classList.add("syncing");
  deviceState.textContent = "Pairing";
  syncState.textContent = "Searching...";

  window.setTimeout(() => {
    bar.style.width = "62%";
    title.textContent = "Pairing Pill Pulse A12";
    copy.textContent = "Secure pairing key exchanged. Syncing compartments.";
  }, 700);

  window.setTimeout(() => {
    state.deviceConnected = true;
    bar.style.width = "100%";
    title.textContent = "BLE connected";
    copy.textContent = "Battery healthy, lid closed, all compartments synced.";
    illustration.classList.remove("syncing");
    deviceState.textContent = "Connected";
    syncState.textContent = "Synced just now";
    addAlert("Device", "Pill Pulse A12 paired and synced");
    playSound("success");
    showToast("Device connected. Battery 92%.");
  }, 1500);
};

const triggerReminder = () => {
  enterApp();
  setScreen("dashboard");
  reminderModal.classList.add("open");
  addAlert("Reminder", "Telmisartan reminder started");
  playSound("reminder");
};

const triggerCaregiver = () => {
  enterApp();
  setScreen("care");
  const missedDose = state.medicines.find((dose) => dose.status === "upcoming") || state.medicines[2];
  missedDose.status = "missed";
  renderDoses();
  addAlert("Caregiver", "Missed dose alert sent to Aarav Shah");
  playSound("caregiver");
  showToast("Caregiver alert sent for missed dose.");
};

document.querySelector("#enterDemo").addEventListener("click", enterApp);

document.querySelectorAll(".scenario").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".scenario").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const action = button.dataset.action;
    if (action === "login") enterApp();
    if (action === "pair") runPairing();
    if (action === "reminder") triggerReminder();
    if (action === "caregiver") triggerCaregiver();
  });
});

document.querySelectorAll("[data-nav]").forEach((button) => {
  button.addEventListener("click", () => {
    playSound("tap");
    if (phoneShell.dataset.auth === "login") enterApp();
    setScreen(button.dataset.nav);
  });
});

document.querySelector("#addMedicine").addEventListener("click", () => {
  editPanel.classList.toggle("open");
});

document.querySelector("#saveMedicine").addEventListener("click", () => {
  state.medicines.push({
    id: Date.now(),
    time: "20:30",
    name: "Calcium D3",
    qty: "1 tablet",
    note: "After dinner",
    status: "upcoming",
  });
  editPanel.classList.remove("open");
  renderDoses();
  addAlert("Schedule", "Calcium D3 added to daily schedule");
  playSound("success");
  showToast("Medicine schedule saved.");
});

scheduleList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-mark]");
  if (!button) return;
  const dose = state.medicines.find((item) => String(item.id) === button.dataset.mark);
  dose.status = dose.status === "taken" ? "upcoming" : "taken";
  renderDoses();
  playSound(dose.status === "taken" ? "success" : "tap");
  showToast(`${dose.name} marked ${dose.status === "taken" ? "taken" : "upcoming"}.`);
});

document.querySelector("#reconnectDevice").addEventListener("click", runPairing);

document.querySelector("#takeDose").addEventListener("click", () => {
  const dose = state.medicines.find((item) => item.name === "Telmisartan 40mg");
  if (dose) dose.status = "taken";
  reminderModal.classList.remove("open");
  renderDoses();
  addAlert("Adherence", "Telmisartan acknowledged as taken");
  playSound("success");
  showToast("Dose acknowledged. Caregiver report updated.");
});

document.querySelector("#snoozeDose").addEventListener("click", () => {
  reminderModal.classList.remove("open");
  addAlert("Reminder", "Telmisartan snoozed for 10 minutes");
  playSound("snooze");
  showToast("Reminder snoozed for 10 minutes.");
});

document.querySelector("#shareReport").addEventListener("click", () => {
  addAlert("Report", "Weekly adherence report shared with Aarav");
  playSound("caregiver");
  showToast("Report shared with caregiver.");
});

document.querySelector("#sosButton").addEventListener("click", () => {
  addAlert("SOS", "Emergency alert sent to Aarav and quick dial opened");
  playSound("sos");
  showToast("SOS sent. Emergency contact notified.");
});

soundToggle.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  soundToggle.textContent = state.soundEnabled ? "Sound on" : "Muted";
  soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
  if (state.soundEnabled) {
    playSound("success");
    showToast("Demo sounds enabled.");
  } else {
    showToast("Demo sounds muted.");
  }
});

themeToggle.addEventListener("click", toggleTheme);
settingsThemeToggle.addEventListener("click", toggleTheme);

applyTheme();
renderDoses();
renderAlerts();

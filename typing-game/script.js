/* ===== PARAGRAPHS ===== */
const paragraphs = [
  "The quick brown fox jumps over the lazy dog near the river bank on a sunny afternoon.",
  "Programming is the art of telling a computer what to do through precise instructions and logic.",
  "Every great developer was once a beginner who never gave up on learning and improving their skills.",
  "TypeScript adds static typing to JavaScript making code more reliable and easier to maintain.",
  "The internet has revolutionized communication connecting billions of people across the globe instantly.",
  "Practice makes perfect especially when it comes to developing speed and accuracy in typing.",
  "Artificial intelligence is transforming industries from healthcare to finance with remarkable innovations.",
  "Clean code is not written by following a set of rules but by practicing and gaining experience.",
  "The best way to predict the future is to create it with determination and hard work.",
  "Success is not final failure is not fatal it is the courage to continue that counts the most."
];

/* ===== SOUND MANAGER (Web Audio API) ===== */
let soundEnabled = JSON.parse(localStorage.getItem("soundEnabled") || "true");
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(freq, duration, type, volume) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch(e) {}
}

function playKeySound() {
  playTone(800 + Math.random() * 400, 0.05, "square", 0.06);
}

function playStartSound() {
  if (!soundEnabled) return;
  [523, 659, 784, 1047].forEach(function(freq, i) {
    setTimeout(function() { playTone(freq, 0.15, "sine", 0.12); }, i * 100);
  });
}

function playEndSound() {
  if (!soundEnabled) return;
  [1047, 784, 659, 523].forEach(function(freq, i) {
    setTimeout(function() { playTone(freq, 0.2, "triangle", 0.12); }, i * 120);
  });
}

function playMilestoneSound() {
  if (!soundEnabled) return;
  playTone(880, 0.1, "sine", 0.1);
  setTimeout(function() { playTone(1100, 0.15, "sine", 0.1); }, 80);
}

/* ===== TOAST ===== */
function showToast(msg, type) {
  var toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = "toast " + (type || "info");
  toast.classList.remove("hidden");
  setTimeout(function() { toast.classList.add("hidden"); }, 3000);
}

/* ===== STATE ===== */
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let timerInterval, timeLeft, startTime;
let paragraphIndex = 0;
let currentFullText = "";

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", function() {
  if (currentUser) {
    showApp();
  }
});

/* ===== AUTH ===== */
function signup() {
  var name = document.getElementById("fullName").value.trim();
  var nicVal = document.getElementById("nic").value.trim();
  var username = document.getElementById("signupUsername").value.trim();
  var emailVal = document.getElementById("email").value.trim();
  var password = document.getElementById("signupPassword").value;

  // Validations
  if (!name || !nicVal || !username || !emailVal || !password) {
    showToast("All fields are required", "error");
    return;
  }

  // NIC: exactly 10 digits
  if (!/^\d{10}$/.test(nicVal)) {
    showToast("NIC must be exactly 10 digits (numbers only)", "error");
    return;
  }

  // Gmail only
  if (!emailVal.toLowerCase().endsWith("@gmail.com")) {
    showToast("Only Gmail addresses allowed (e.g. user@gmail.com)", "error");
    return;
  }

  if (password.length < 4) {
    showToast("Password must be at least 4 characters", "error");
    return;
  }

  var users = JSON.parse(localStorage.getItem("users") || "[]");

  // Check duplicate NIC
  if (users.some(function(u) { return u.nic === nicVal; })) {
    showToast("This NIC is already registered. One NIC per account only.", "error");
    return;
  }

  // Check duplicate username
  if (users.some(function(u) { return u.username === username; })) {
    showToast("Username already taken", "error");
    return;
  }

  // Check duplicate email
  if (users.some(function(u) { return u.email.toLowerCase() === emailVal.toLowerCase(); })) {
    showToast("This email is already registered", "error");
    return;
  }

  users.push({ name: name, nic: nicVal, username: username, email: emailVal, password: password });
  localStorage.setItem("users", JSON.stringify(users));
  showToast("Account created! You can now sign in.", "success");
  closeSignup();
  openLogin();
}

function login() {
  var username = document.getElementById("loginUsername").value.trim();
  var password = document.getElementById("loginPassword").value;
  var users = JSON.parse(localStorage.getItem("users") || "[]");
  var user = users.find(function(u) { return u.username === username && u.password === password; });

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    currentUser = user;
    showApp();
    showToast("Welcome back, " + user.username + "!", "success");
  } else {
    showToast("Invalid username or password", "error");
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

/* ===== MODAL CONTROLS ===== */
function openLogin() { document.getElementById("loginModal").style.display = "flex"; }
function closeLogin() { document.getElementById("loginModal").style.display = "none"; }
function openSignup() { document.getElementById("signupModal").style.display = "flex"; }
function closeSignup() { document.getElementById("signupModal").style.display = "none"; }
function switchToSignup() { closeLogin(); openSignup(); }
function switchToLogin() { closeSignup(); openLogin(); }

/* ===== APP ===== */
function showApp() {
  document.getElementById("landingSection").classList.add("hidden");
  document.getElementById("appSection").classList.remove("hidden");
  document.getElementById("usernameDisplay").textContent = currentUser.username;
  closeLogin();
  closeSignup();
  updateSoundBtn();
  showGame();
}

function showGame() {
  document.getElementById("gameSection").classList.remove("hidden");
  document.getElementById("dashboardSection").classList.add("hidden");
  document.getElementById("gameBtn").classList.add("active");
  document.getElementById("dashBtn").classList.remove("active");
}

function showDashboard() {
  document.getElementById("gameSection").classList.add("hidden");
  document.getElementById("dashboardSection").classList.remove("hidden");
  document.getElementById("dashBtn").classList.add("active");
  document.getElementById("gameBtn").classList.remove("active");
  loadDashboard();
}

/* ===== TYPING GAME ===== */
function getNextParagraph() {
  var p = paragraphs[paragraphIndex % paragraphs.length];
  paragraphIndex++;
  return p;
}

function startGame() {
  playStartSound();

  timeLeft = parseInt(document.getElementById("timeInput").value) || 60;
  document.getElementById("timer").textContent = timeLeft;

  // Build initial text
  paragraphIndex = 0;
  currentFullText = getNextParagraph();

  var textInput = document.getElementById("textInput");
  textInput.disabled = false;
  textInput.value = "";
  textInput.placeholder = "Type here...";
  textInput.focus();

  document.getElementById("startBtn").classList.add("hidden");
  document.getElementById("stopBtn").classList.remove("hidden");
  document.getElementById("results").classList.add("hidden");

  startTime = Date.now();
  displayText();

  timerInterval = setInterval(function() {
    timeLeft--;
    document.getElementById("timer").textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function displayText() {
  var display = document.getElementById("textDisplay");
  display.innerHTML = "";
  var input = document.getElementById("textInput").value;

  currentFullText.split("").forEach(function(c, i) {
    var span = document.createElement("span");
    span.innerText = c;

    if (i < input.length) {
      span.classList.add(input[i] === c ? "correct" : "incorrect");
    } else if (i === input.length) {
      span.classList.add("cursor");
    }

    display.appendChild(span);
  });
}

document.getElementById("textInput").addEventListener("input", function() {
  if (!timerInterval) return;

  playKeySound();

  var input = this.value;

  // Auto-append next paragraph when near end
  if (input.length >= currentFullText.length - 10) {
    playMilestoneSound();
    currentFullText += " " + getNextParagraph();
  }

  displayText();
});

// Enter key handling for login
document.getElementById("loginUsername").addEventListener("keydown", function(e) { if (e.key === "Enter") login(); });
document.getElementById("loginPassword").addEventListener("keydown", function(e) { if (e.key === "Enter") login(); });

function endGame() {
  clearInterval(timerInterval);
  timerInterval = null;

  var textInput = document.getElementById("textInput");
  textInput.disabled = true;
  textInput.placeholder = "Start a session first...";

  document.getElementById("startBtn").classList.remove("hidden");
  document.getElementById("stopBtn").classList.add("hidden");

  playEndSound();

  // Calculate results
  var typed = textInput.value;
  var words = typed.trim().split(/\s+/).filter(Boolean).length;
  var timeUsed = (Date.now() - startTime) / 1000 / 60;
  var wpm = timeUsed > 0 ? Math.round(words / timeUsed) : 0;

  var correct = 0;
  for (var i = 0; i < typed.length; i++) {
    if (typed[i] === currentFullText[i]) correct++;
  }
  var accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 0;

  // Show results
  var results = document.getElementById("results");
  results.classList.remove("hidden");
  results.innerHTML =
    '<div class="result-card wpm"><span class="value">' + wpm + '</span><span class="label">WPM</span></div>' +
    '<div class="result-card acc"><span class="value">' + accuracy + '%</span><span class="label">Accuracy</span></div>' +
    '<div class="result-card chars"><span class="value">' + typed.length + '</span><span class="label">Characters</span></div>';

  // Save session
  var sessions = JSON.parse(localStorage.getItem("sessions") || "[]");
  sessions.push({ user: currentUser.username, wpm: wpm, accuracy: accuracy, chars: typed.length, date: new Date().toLocaleString() });
  localStorage.setItem("sessions", JSON.stringify(sessions));
}

/* ===== DASHBOARD ===== */
function loadDashboard() {
  updateSoundBtn();

  var sessions = JSON.parse(localStorage.getItem("sessions") || "[]").filter(function(s) { return s.user === currentUser.username; });

  // Stats
  var avgWpm = sessions.length > 0 ? Math.round(sessions.reduce(function(a, s) { return a + s.wpm; }, 0) / sessions.length) : 0;
  var bestWpm = sessions.length > 0 ? Math.max.apply(null, sessions.map(function(s) { return s.wpm; })) : 0;
  var avgAcc = sessions.length > 0 ? Math.round(sessions.reduce(function(a, s) { return a + (s.accuracy || 0); }, 0) / sessions.length) : 0;

  document.getElementById("statsGrid").innerHTML =
    '<div class="stat-card"><span class="value">' + sessions.length + '</span><span class="label">Games Played</span></div>' +
    '<div class="stat-card"><span class="value">' + avgWpm + '</span><span class="label">Avg WPM</span></div>' +
    '<div class="stat-card"><span class="value">' + bestWpm + '</span><span class="label">Best WPM</span></div>' +
    '<div class="stat-card"><span class="value">' + avgAcc + '%</span><span class="label">Avg Accuracy</span></div>';

  // User details
  document.getElementById("userDetails").innerHTML =
    '<p><span class="info-label">Name:</span><span class="info-value">' + currentUser.name + '</span></p>' +
    '<p><span class="info-label">NIC:</span>' +
    '<span class="info-value" style="font-family:monospace; padding:2px 8px; border-radius:6px; background:rgba(239,68,68,0.08); color:rgba(239,68,68,0.7); border:1px solid rgba(239,68,68,0.15);">' + currentUser.nic + '</span>' +
    '<span class="nic-lock-badge">🔒 Cannot be changed</span></p>' +
    '<p><span class="info-label">Username:</span><span class="info-value">' + currentUser.username + '</span></p>' +
    '<p><span class="info-label">Email:</span><span class="info-value">' + currentUser.email + '</span></p>';

  document.getElementById("editBtn").classList.remove("hidden");
}

function enableEdit() {
  document.getElementById("editBtn").classList.add("hidden");

  document.getElementById("userDetails").innerHTML =
    '<div class="form-field"><label>Name</label><input id="editName" value="' + currentUser.name + '"></div>' +
    '<div class="form-field"><label class="nic-locked-label">NIC (Locked) 🔒</label><input class="nic-locked" value="' + currentUser.nic + '" disabled></div>' +
    '<div class="form-field"><label>Username</label><input id="editUsername" value="' + currentUser.username + '"></div>' +
    '<div class="form-field"><label>Email (Gmail only)</label><input id="editEmail" value="' + currentUser.email + '"></div>' +
    '<div class="form-field"><label>New Password (leave blank to keep)</label><input type="password" id="editPassword" placeholder="Optional"></div>' +
    '<div style="display:flex;gap:10px;margin-top:12px;">' +
    '<button class="btn-success" onclick="saveUpdate()">💾 Save Changes</button>' +
    '<button class="btn-cancel" onclick="loadDashboard()">Cancel</button>' +
    '</div>';
}

function saveUpdate() {
  var name = document.getElementById("editName").value.trim();
  var username = document.getElementById("editUsername").value.trim();
  var emailVal = document.getElementById("editEmail").value.trim();
  var password = document.getElementById("editPassword").value;

  if (!name || !username || !emailVal) {
    showToast("All fields are required", "error");
    return;
  }

  if (!emailVal.toLowerCase().endsWith("@gmail.com")) {
    showToast("Only Gmail addresses allowed", "error");
    return;
  }

  var users = JSON.parse(localStorage.getItem("users") || "[]");

  // Check username uniqueness
  if (users.some(function(u) { return u.nic !== currentUser.nic && u.username === username; })) {
    showToast("Username already taken", "error");
    return;
  }

  currentUser.name = name;
  currentUser.username = username;
  currentUser.email = emailVal;
  if (password) currentUser.password = password;

  users = users.map(function(u) { return u.nic === currentUser.nic ? currentUser : u; });
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  document.getElementById("usernameDisplay").textContent = currentUser.username;

  showToast("Profile updated!", "success");
  loadDashboard();
}

/* ===== HISTORY ===== */
function showHistoryPopup() {
  var modal = document.getElementById("historyModal");
  modal.style.display = "flex";

  var sessions = JSON.parse(localStorage.getItem("sessions") || "[]").filter(function(s) { return s.user === currentUser.username; });

  // History list
  var content = document.getElementById("historyContent");
  if (sessions.length === 0) {
    content.innerHTML = '<p style="text-align:center;color:var(--muted);padding:20px;">No sessions yet. Start typing to track your progress!</p>';
  } else {
    content.innerHTML = sessions.slice().reverse().map(function(s) {
      return '<div class="history-item">' +
        '<span class="date">' + s.date + '</span>' +
        '<span class="stats">' +
        '<span class="wpm-val">' + s.wpm + ' WPM</span>' +
        '<span class="acc-val">' + (s.accuracy || 0) + '%</span>' +
        '<span class="char-val">' + (s.chars || 0) + ' chars</span>' +
        '</span></div>';
    }).join("");
  }

  drawChart(sessions);
}

function closeHistoryPopup() {
  document.getElementById("historyModal").style.display = "none";
}

/* ===== SOUND TOGGLE ===== */
function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("soundEnabled", JSON.stringify(soundEnabled));
  updateSoundBtn();
  showToast("Sound " + (soundEnabled ? "enabled" : "disabled"), "info");
}

function updateSoundBtn() {
  var btn = document.getElementById("soundBtn");
  if (btn) btn.textContent = (soundEnabled ? "🔊" : "🔇") + " Sound: " + (soundEnabled ? "ON" : "OFF");
}

/* ===== WPM CHART ===== */
function drawChart(sessions) {
  var canvas = document.getElementById("wpmChart");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  canvas.width = canvas.parentElement.offsetWidth - 24;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (sessions.length === 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No data yet", canvas.width / 2, canvas.height / 2);
    return;
  }

  var wpmValues = sessions.map(function(s) { return s.wpm; });
  var accValues = sessions.map(function(s) { return s.accuracy || 0; });
  var maxVal = Math.max(Math.max.apply(null, wpmValues), 100);
  var w = canvas.width;
  var h = canvas.height;
  var pad = 40;
  var graphW = w - pad * 2;
  var graphH = h - pad * 2;
  var stepX = graphW / Math.max(wpmValues.length - 1, 1);

  // Grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (var g = 0; g <= 4; g++) {
    var gy = pad + (graphH / 4) * g;
    ctx.beginPath();
    ctx.moveTo(pad, gy);
    ctx.lineTo(w - pad, gy);
    ctx.stroke();
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(Math.round(maxVal - (maxVal / 4) * g), pad - 6, gy + 4);
  }

  // WPM line
  ctx.beginPath();
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(34,211,238,0.4)";
  ctx.shadowBlur = 8;
  wpmValues.forEach(function(wpm, i) {
    var x = pad + stepX * i;
    var y = pad + graphH - (wpm / maxVal) * graphH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.shadowBlur = 0;

  // WPM dots
  wpmValues.forEach(function(wpm, i) {
    var x = pad + stepX * i;
    var y = pad + graphH - (wpm / maxVal) * graphH;
    ctx.beginPath();
    ctx.fillStyle = "#a78bfa";
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e5e7eb";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(wpm, x, y - 10);
  });

  // Accuracy line
  ctx.beginPath();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  accValues.forEach(function(acc, i) {
    var x = pad + stepX * i;
    var y = pad + graphH - (acc / maxVal) * graphH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Accuracy dots
  accValues.forEach(function(acc, i) {
    var x = pad + stepX * i;
    var y = pad + graphH - (acc / maxVal) * graphH;
    ctx.beginPath();
    ctx.fillStyle = "#22c55e";
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Legend
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(pad, h - 14, 12, 3);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("WPM", pad + 16, h - 10);

  ctx.fillStyle = "#22c55e";
  ctx.fillRect(pad + 70, h - 14, 12, 3);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("Accuracy %", pad + 86, h - 10);

  // Session labels
  ctx.fillStyle = "#64748b";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  wpmValues.forEach(function(_, i) {
    var x = pad + stepX * i;
    ctx.fillText("#" + (i + 1), x, h - 22);
  });
}

const $ = id => document.getElementById(id);
const MODULES = ["Introduction", "Core Concepts", "Hands-on Project", "Advanced Topics", "Revision Sprint", "Capstone"];
const state = { course: "", stake: 600, done: 0, streak: 0, days: 14 };
const squad = [
  { name: "Aarav", score: 3 },
  { name: "Simran", score: 2 },
  { name: "Kabir", score: 4 }
];

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

/* ---------- Pledge ---------- */
$("stake").addEventListener("input", e => {
  $("stakeOut").textContent = "₹" + e.target.value;
});

$("pledgeBtn").addEventListener("click", () => {
  state.course = $("course").value;
  state.stake = +$("stake").value;
  $("pledgeCard").classList.add("hidden");
  $("dash").classList.remove("hidden");
  $("dashCourse").textContent = state.course;
  $("stakeTag").textContent = "₹" + state.stake + " staked";
  renderModules();
  renderDash();
  renderBoard();
  toast("Pledge locked in. Good luck! 💪");
});

/* ---------- Dashboard ---------- */
function renderModules() {
  const ul = $("modules");
  ul.innerHTML = "";
  MODULES.forEach((m, i) => {
    const li = document.createElement("li");
    const isDone = i < state.done;
    if (isDone) li.classList.add("done");
    li.innerHTML = `<span>Module ${i + 1}: ${m}</span><button>${isDone ? "✓ Done" : "Complete"}</button>`;
    if (!isDone && i === state.done) {
      li.querySelector("button").onclick = () => completeModule();
    } else if (!isDone) {
      li.querySelector("button").disabled = true;
      li.querySelector("button").style.opacity = ".4";
    }
    ul.appendChild(li);
  });
}

function completeModule() {
  state.done++;
  state.streak++;
  state.days = Math.max(1, state.days - 1);
  renderModules();
  renderDash();
  renderBoard();
  toast("Module verified with quiz ✅");
}

function renderDash() {
  const pct = Math.round((state.done / MODULES.length) * 100);
  $("barFill").style.width = pct + "%";
  $("pct").textContent = pct + "%";
  $("streak").textContent = state.streak;
  $("days").textContent = state.days;
  $("finalBtn").disabled = state.done < MODULES.length;
}

$("rescueBtn").addEventListener("click", () => {
  state.days += 3;
  renderDash();
  toast("Learning Rescue on: +3 grace days, no penalty 💚");
  botSay("Take care of yourself. I've added 3 grace days and set a small restart target: just one module when you're back.");
});

/* ---------- Leaderboard ---------- */
function renderBoard() {
  const all = [...squad, { name: "You", score: state.done, you: true }]
    .sort((a, b) => b.score - a.score);
  $("board").innerHTML = all.map((p, i) =>
    `<li class="${p.you ? "you" : ""}"><span>${i + 1}. ${p.name}</span><span>${p.score} modules</span></li>`
  ).join("");
}
renderBoard();

/* ---------- AI Mentor (canned) ---------- */
function botSay(text) {
  const d = document.createElement("div");
  d.className = "msg bot";
  d.textContent = text;
  $("chat").appendChild(d);
  $("chat").scrollTop = $("chat").scrollHeight;
}

function reply(q) {
  q = q.toLowerCase();
  if (/stuck|hard|difficult|confus/.test(q)) return "Let's break that topic into 3 smaller parts. I'll queue a 5-question quiz on the basics before you retry.";
  if (/plan|schedule|syllabus/.test(q)) return "Your plan: 1 module per day, with a revision sprint before the final. I adjust it if you fall behind.";
  if (/deadline|late|behind/.test(q)) return "No stress. Use Learning Rescue for a grace period and I'll reset your targets.";
  if (/refund|money|stake/.test(q)) return "Your pledge is 100% refundable once you pass the verified final assessment.";
  return "Good question! Try asking about your plan, deadline, or a topic you're stuck on.";
}

function sendChat() {
  const v = $("chatInput").value.trim();
  if (!v) return;
  const m = document.createElement("div");
  m.className = "msg me";
  m.textContent = v;
  $("chat").appendChild(m);
  $("chatInput").value = "";
  setTimeout(() => botSay(reply(v)), 500);
}
$("sendBtn").addEventListener("click", sendChat);
$("chatInput").addEventListener("keydown", e => { if (e.key === "Enter") sendChat(); });

/* ---------- Final Assessment ---------- */
const QUIZ = [
  { q: "How does CommitLearn discourage fake watch-time?", o: ["Active signals + module quizzes", "Nothing", "Random popups only"], a: 0 },
  { q: "When do you get your pledge back?", o: ["Immediately", "After verified completion", "Never"], a: 1 },
  { q: "What happens if you fall behind due to illness?", o: ["You forfeit instantly", "Learning Rescue grants grace time", "Your account is deleted"], a: 1 }
];
let qi = 0, score = 0;

$("finalBtn").addEventListener("click", () => {
  qi = 0; score = 0;
  $("modal").classList.remove("hidden");
  showQ();
});

function showQ() {
  const q = QUIZ[qi];
  $("quizArea").innerHTML = `
    <p class="eyebrow">Final assessment · ${qi + 1}/${QUIZ.length}</p>
    <h3>${q.q}</h3>
    ${q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}`;
  document.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    if (+b.dataset.i === q.a) score++;
    qi++;
    qi < QUIZ.length ? showQ() : showResult();
  });
}

function showResult() {
  const pass = score >= 2;
  $("quizArea").innerHTML = pass
    ? `<div class="result">
         <p class="eyebrow">Verified ✓ Score ${score}/${QUIZ.length}</p>
         <b class="big green">₹${state.stake}</b>
         <h3>Refunded in full 🎉</h3>
         <p class="note">Plus your certificate, sponsor coupons and leaderboard points.</p>
         <button class="btn" onclick="closeModal()">Claim rewards</button>
       </div>`
    : `<div class="result">
         <p class="eyebrow">Score ${score}/${QUIZ.length}</p>
         <h3>Not quite yet</h3>
         <p class="note">The AI found your weak topics and unlocked guided revision before your retake. Your stake is safe.</p>
         <button class="btn" onclick="closeModal()">Back to revision</button>
       </div>`;
}

function closeModal() {
  $("modal").classList.add("hidden");
}
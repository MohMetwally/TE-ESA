/* Technical English 1 — Exam (Units 1–3)
   30 vocabulary questions (10 per unit: 7 picture + 3 text) + 10 grammar (4 + 3 + 3).
   URL options:  ?time=45   minutes (0 = no timer)
                 ?seed=ABC  same exam for everyone who opens this link (e.g. one class) */
(() => {
const P = new URLSearchParams(location.search);
const TIME_MIN = P.has("time") ? Math.max(0, +P.get("time") || 0) : 45;
const FIXED_SEED = (P.get("seed") || "").trim();
const VOCAB = { pic: 7, text: 3 }, GRAM = { 1: 4, 2: 3, 3: 3 };
const KEY = "te1exam-v1" + (FIXED_SEED ? "-" + FIXED_SEED : "");
const app = document.getElementById("app");
const $ = s => app.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
                set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
                del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

/* ---------- seeded random ---------- */
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
function rng(seed) { let a = hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const newSeed = () => Math.random().toString(36).slice(2, 8).toUpperCase();

/* ---------- build an exam ---------- */
const LOC = ["at the top / at the bottom", "in the middle / in the centre", "on the left / on the right", "to the left of / to the right of", "above", "below"];
const COL = ["red", "white", "yellow", "blue", "black", "green", "brown"];
function build(seed) {
  const R = rng(seed);
  const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const take = (a, n) => sh(a).slice(0, n);
  const qs = [];
  [1, 2, 3].forEach(u => {
    // picture questions: spread across the unit's 3 lessons
    const pool = PICQ.filter(p => p.u === u), byL = {};
    pool.forEach(p => (byL[p.ls] = byL[p.ls] || []).push(p));
    const lessons = Object.keys(byL).sort(), chosen = [];
    const shuffled = {}; lessons.forEach(l => shuffled[l] = sh(byL[l]));
    for (let i = 0; chosen.length < VOCAB.pic && i < 50; i++) { const l = lessons[i % lessons.length]; const p = shuffled[l].shift(); if (p) chosen.push(p); }
    chosen.forEach(p => {
      let group, text = "", inst = ["اختر الكلمة الصح للصورة", "Choose the correct word."];
      if (LOC.includes(p.en)) { group = LOC; text = "Where is the red dot?"; inst = ["وين النقطة الحمراء؟", "Choose the correct place."]; }
      else if (COL.includes(p.en)) { group = COL; text = "What colour is it?"; inst = ["وش اللون؟", "Choose the colour."]; }
      else if (p.hint && PICQ.filter(x => x.hint && x.ls === p.ls).length >= 4) { group = PICQ.filter(x => x.hint && x.ls === p.ls).map(x => x.en); text = `What is <b>${p.hint}</b>?`; inst = ["اختر اسم الجزء", "Name the part."]; }
      let ds;
      if (group) ds = take(group.filter(x => x !== p.en), 3);
      else {
        const ok = w => w.en !== p.en && !LOC.includes(w.en) && !COL.includes(w.en) && !w.hint && w.en.length < 34;
        const tiers = [PICQ.filter(w => ok(w) && w.u === u && w.ty === p.ty && w.ls === p.ls), PICQ.filter(w => ok(w) && w.u === u && w.ty === p.ty),
                       PICQ.filter(w => ok(w) && w.ty === p.ty), PICQ.filter(w => ok(w) && w.u === u)];
        ds = [];
        for (const t of tiers) { if (ds.length >= 3) break; ds = ds.concat(take(t.filter(w => !ds.some(d => d.en === w.en)), 3 - ds.length)); }
        if (ds.length < 3) ds = ds.concat(take(ALLW.filter(w => w.en !== p.en && !ds.includes(w)), 3 - ds.length));
        ds = ds.map(w => w.en);
      }
      qs.push({ part: "V", u, kind: "pic", img: p.img, text, inst, opts: sh([p.en, ...ds]), ans: p.en });
    });
    take(TEXTQ.filter(t => t[0] === u), VOCAB.text).forEach(t =>
      qs.push({ part: "V", u, kind: "text", text: t[1], inst: ["اختر الإجابة الصح", "Choose the correct answer."], opts: sh([t[2], ...t[3]]), ans: t[2] }));
  });
  // shuffle vocab inside each unit so picture/text are mixed, keep unit order
  const V = [1, 2, 3].flatMap(u => sh(qs.filter(q => q.u === u)));
  // grammar: different rules, one question from each
  const Gq = [];
  [1, 2, 3].forEach(u => {
    const rules = sh(GRAMMAR.filter(g => g.u === u)); let i = 0, used = new Set();
    while (Gq.filter(q => q.u === u).length < GRAM[u] && i < 40) {
      const g = rules[i % rules.length]; i++;
      const cand = sh(g.q).find(q => !used.has(q[0])); if (!cand) continue; used.add(cand[0]);
      Gq.push({ part: "G", u, kind: "gram", rule: g.en, text: cand[0], inst: ["اختر الإجابة الصح", "Choose the correct answer."], opts: sh(cand[1]), ans: cand[2], why: cand[3] });
    }
  });
  return [...V, ...Gq].map((q, i) => ({ ...q, n: i + 1 }));
}

/* ---------- state ---------- */
let S = null, tick = null;
const save = () => S && store.set(KEY, S);

function start(name, et, grp) {
  const seed = FIXED_SEED || newSeed();
  S = { name, et, grp, cls: `${et} · Group ${grp}`, seed, qs: build(seed), ans: {}, flag: {}, cur: 0, startedAt: Date.now(), done: false };
  save(); renderQ();
}

/* ---------- screens ---------- */
function home() {
  stopTimer();
  const old = store.get(KEY);
  if (old && !old.done) { S = old; return resume(); }
  const last = old && old.done ? old : null;
  app.innerHTML = `<div class="card">
    <h2>Final Exam · Units 1–3</h2>
    <div class="parts"><div class="part"><b>30</b>Vocabulary<br><span class="ar">كلمات</span></div><div class="part"><b>10</b>Grammar<br><span class="ar">قواعد</span></div></div>
    <div class="rules"><ul>
      <li>الامتحان فيه <b>٤٠ سؤال</b>: ٣٠ كلمات و١٠ قواعد من الوحدات ١ و٢ و٣.</li>
      <li>كل سؤال له إجابة وحدة صح. تقدر تتنقّل بين الأسئلة وتغيّر إجابتك قبل التسليم.</li>
      ${TIME_MIN ? `<li>الوقت: <b>${TIME_MIN} دقيقة</b>. لما يخلص الوقت يتسلّم الامتحان تلقائيًا.</li>` : ""}
      <li>علّم 🚩 على السؤال اللي تبي ترجع له.</li>
      <li>لا تحدّث الصفحة إلا إذا اضطريت — إجاباتك محفوظة على الجهاز.</li></ul></div>
    <label class="f" for="nm">Your name · اسمك</label><input class="t" id="nm" autocomplete="name" placeholder="Full name">
    <label class="f" for="et">ET ID · الرقم التدريبي</label><input class="t" id="et" inputmode="numeric" autocomplete="off" placeholder="e.g. 2601200123">
    <label class="f" for="gr">Group · المجموعة</label><select class="t" id="gr"><option value="">— اختر —</option>${"ABCDEFGHIJKLM".split("").map(g => `<option>${g}</option>`).join("")}</select>
    <div class="err" id="er"></div>
    <div style="margin-top:14px"><button class="btn primary big" id="go">ابدأ الامتحان ▶ Start</button></div>
    ${last ? `<div class="actions"><button class="btn" id="lastR">📄 Last result: ${score(last).total}/40</button></div>` : ""}
  </div>`;
  $("#go").onclick = () => { const n = $("#nm").value.trim(), et = $("#et").value.replace(/\s/g, ""), g = $("#gr").value;
    if (n.length < 2) { $("#er").textContent = "اكتب اسمك · Please write your name."; $("#nm").focus(); return; }
    if (!/^\d{3,}$/.test(et)) { $("#er").textContent = "اكتب الرقم التدريبي (أرقام بس) · Write your ET ID."; $("#et").focus(); return; }
    if (!g) { $("#er").textContent = "اختر مجموعتك · Choose your group."; $("#gr").focus(); return; }
    start(n, et, g); };
  const lr = $("#lastR"); if (lr) lr.onclick = () => { S = last; results(); };
}
function resume() {
  const left = remaining();
  if (TIME_MIN && left <= 0) return finish();
  app.innerHTML = `<div class="card" style="text-align:center"><h2>Welcome back, ${esc(S.name)}</h2>
    <p class="ar">عندك امتحان ما خلّص. جاوبت ${Object.keys(S.ans).length} من ٤٠.</p>
    <div class="actions"><button class="btn primary" id="cont">▶ كمّل الامتحان</button></div></div>`;
  $("#cont").onclick = renderQ;
}
const remaining = () => TIME_MIN ? TIME_MIN * 60 - Math.floor((Date.now() - S.startedAt) / 1000) : Infinity;
function stopTimer() { if (tick) clearInterval(tick); tick = null; }
function runTimer() {
  stopTimer(); if (!TIME_MIN) return;
  const up = () => { const t = remaining(), el = document.getElementById("tm"); if (t <= 0) { stopTimer(); finish(); return; }
    if (el) { el.textContent = `⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; el.classList.toggle("low", t < 300); } };
  up(); tick = setInterval(up, 1000);
}
function renderQ() {
  const q = S.qs[S.cur], n = S.qs.length, answered = Object.keys(S.ans).length;
  const sel = S.ans[S.cur];
  app.innerHTML = `<div class="bar"><span class="who">👤 ${esc(S.name)}</span>${TIME_MIN ? `<span class="timer" id="tm"></span>` : ""}<button class="btn" id="sub">Submit ✓</button></div>
    <div class="prog"><i style="width:${answered / n * 100}%"></i></div>
    <div class="card">
      <div class="qhead"><span class="qnum">Question ${q.n} / ${n}</span><span class="tag ${q.part === "G" ? "g" : ""}">${q.part === "G" ? "Grammar" : "Vocabulary"} · Unit ${q.u}</span><button class="flag ${S.flag[S.cur] ? "on" : ""}" id="fl">🚩 ${S.flag[S.cur] ? "Flagged" : "Flag"}</button></div>
      <div class="inst"><span>${q.inst[1]}</span>${q.inst[0]}</div>
      ${q.img ? `<div class="pic"><img src="${q.img}" alt="question picture"></div>` : ""}
      ${q.text ? `<div class="${q.img ? "hint" : "qtext"}">${q.text}</div>` : ""}
      <div class="opts">${q.opts.map((o, i) => `<button class="opt ${sel === o ? "sel" : ""}" data-o="${esc(o)}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="nav"><button class="btn" id="pv" ${S.cur ? "" : "disabled"}>← Previous</button><button class="btn primary" id="nx">${S.cur < n - 1 ? "Next →" : "Review & submit"}</button></div>
    </div>
    <div class="card"><b>Questions</b> <span class="ar" style="color:var(--muted);font-size:14px">— اضغط على الرقم عشان تروح للسؤال</span>
      <div class="grid">${S.qs.map((x, i) => `<button class="cell ${S.ans[i] !== undefined ? "ans" : ""} ${i === S.cur ? "cur" : ""} ${S.flag[i] ? "fl" : ""}" data-i="${i}">${i + 1}</button>`).join("")}</div>
      <div class="gl"><span><i style="background:var(--blue)"></i>answered</span><span><i style="background:#fff"></i>not answered</span><span><i style="background:#d39b18;border-radius:50%"></i>flagged</span><span>1–30 vocabulary · 31–40 grammar</span></div></div>`;
  runTimer();
  app.querySelectorAll(".opt").forEach(b => b.onclick = () => { S.ans[S.cur] = b.dataset.o; save();
    app.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b));
    const c = app.querySelector(`.cell[data-i="${S.cur}"]`); c.classList.add("ans");
    app.querySelector(".prog i").style.width = Object.keys(S.ans).length / n * 100 + "%"; });
  $("#fl").onclick = () => { S.flag[S.cur] = !S.flag[S.cur]; if (!S.flag[S.cur]) delete S.flag[S.cur]; save(); renderQ(); };
  $("#pv").onclick = () => { S.cur--; save(); renderQ(); };
  $("#nx").onclick = () => { if (S.cur < n - 1) { S.cur++; save(); renderQ(); } else confirmSubmit(); };
  $("#sub").onclick = confirmSubmit;
  app.querySelectorAll(".cell").forEach(c => c.onclick = () => { S.cur = +c.dataset.i; save(); renderQ(); });
  window.scrollTo({ top: 0 });
}
function confirmSubmit() {
  const n = S.qs.length, left = S.qs.filter((q, i) => S.ans[i] === undefined).map(q => q.n), fl = Object.keys(S.flag).length;
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="card"><h2>Submit the exam?</h2>
    <p class="ar">${left.length ? `باقي <b>${left.length}</b> سؤال ما جاوبت عليه: ${left.slice(0, 12).join("، ")}${left.length > 12 ? "…" : ""}` : "جاوبت على كل الأسئلة 👍"}${fl ? `<br>وعندك ${fl} سؤال معلّم عليه 🚩` : ""}</p>
    <p class="ar">بعد التسليم ما تقدر تغيّر إجاباتك.</p>
    <div class="row"><button class="btn" id="mBack">رجوع</button><button class="btn primary" id="mGo">سلّم ✓</button></div></div>`;
  document.body.appendChild(m);
  m.querySelector("#mBack").onclick = () => m.remove();
  m.querySelector("#mGo").onclick = () => { m.remove(); finish(); };
}
function score(st) {
  const r = { total: 0, V: 0, G: 0, u: { 1: [0, 0], 2: [0, 0], 3: [0, 0] } };
  st.qs.forEach((q, i) => { const ok = st.ans[i] === q.ans; if (ok) { r.total++; r[q.part]++; r.u[q.u][0]++; } r.u[q.u][1]++; });
  return r;
}
function finish() { stopTimer(); S.done = true; S.endedAt = Date.now(); S.attemptId = S.attemptId || (S.seed + "-" + S.startedAt.toString(36)); S.sent = false; save(); results(); }
/* ---------- send result to the teacher's Google Sheet ---------- */
function payload(st) {
  const r = score(st), n = st.qs.length;
  const unit = u => { const a = st.qs.map((q, i) => [q, i]).filter(([q]) => q.u === u); return `${a.filter(([q, i]) => st.ans[i] === q.ans).length}/${a.length}`; };
  return { attemptId: st.attemptId, name: st.name, etid: st.et || "", group: st.grp || "", test: (typeof TEST_NAME !== "undefined" && TEST_NAME) || "ESA Units 1-3",
    score: `${r.total} / ${n}`, pct: Math.round(r.total / n * 100) + "%", seed: st.seed, vocab: `${r.V} / 30`, grammar: `${r.G} / 10`,
    u1: unit(1), u2: unit(2), u3: unit(3), minutes: Math.max(1, Math.round((st.endedAt - st.startedAt) / 60000)),
    unanswered: st.qs.filter((q, i) => st.ans[i] === undefined).length,
    wrong: st.qs.filter((q, i) => st.ans[i] !== q.ans).map(q => q.n).join(", "),
    answers: st.qs.map((q, i) => `${q.n}:${st.ans[i] === undefined ? "-" : st.ans[i] === q.ans ? "✓" : "✗ " + st.ans[i]}`).join(" | ") };
}
function setSendStatus(t, cls) { const el = document.getElementById("sendSt"); if (el) { el.innerHTML = t; el.className = "send " + (cls || ""); } }
function send() {
  if (typeof SHEET_URL === "undefined" || !SHEET_URL || !S || !S.done) return;
  if (S.sent) { setSendStatus("✅ نتيجتك وصلت للمعلّم · Result sent", "ok"); return; }
  setSendStatus("⏳ جاري إرسال النتيجة للمعلّم…");
  fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload(S)) })
    .then(() => { S.sent = true; save(); setSendStatus("✅ نتيجتك وصلت للمعلّم · Result sent", "ok"); })
    .catch(() => { setSendStatus(`⚠️ ما وصلت النتيجة — تأكد من الإنترنت <button class="btn" id="resend">🔁 أرسل مرة ثانية</button>`, "bad");
      const b = document.getElementById("resend"); if (b) b.onclick = send; });
}
function results(filter) {
  stopTimer();
  const r = score(S), n = S.qs.length, pct = Math.round(r.total / n * 100);
  const msg = pct >= 90 ? "🎉 ممتاز! كفو" : pct >= 75 ? "👏 زين مرة!" : pct >= 60 ? "👍 جيد، راجع أخطاءك" : pct >= 50 ? "💪 ناجح، بس تحتاج مراجعة" : "📚 راجع الكلمات والقواعد وجرّب مرة ثانية";
  const mins = S.endedAt ? Math.max(1, Math.round((S.endedAt - S.startedAt) / 60000)) : null;
  const f = filter || "all";
  const list = S.qs.map((q, i) => ({ q, i, ok: S.ans[i] === q.ans })).filter(x => f === "all" || (f === "wrong" ? !x.ok : f === x.q.part));
  app.innerHTML = `<div class="card res">
      <div class="meta">${esc(S.name)}${S.cls ? " · " + esc(S.cls) : ""} · ${new Date(S.endedAt || Date.now()).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}${mins ? ` · ${mins} min` : ""} · Exam code <b>${S.seed}</b></div>
      <div class="score">${r.total} / ${n}</div><div class="pct">${pct}%</div><div class="msg">${msg}</div>
      <table class="br"><tr><th></th><th>Unit 1</th><th>Unit 2</th><th>Unit 3</th><th>Total</th></tr>
        <tr><td><b>Vocabulary</b></td>${[1, 2, 3].map(u => { const a = S.qs.map((q, i) => [q, i]).filter(([q]) => q.u === u && q.part === "V"); return `<td>${a.filter(([q, i]) => S.ans[i] === q.ans).length}/${a.length}</td>`; }).join("")}<td><b>${r.V}/30</b></td></tr>
        <tr><td><b>Grammar</b></td>${[1, 2, 3].map(u => { const a = S.qs.map((q, i) => [q, i]).filter(([q]) => q.u === u && q.part === "G"); return `<td>${a.filter(([q, i]) => S.ans[i] === q.ans).length}/${a.length}</td>`; }).join("")}<td><b>${r.G}/10</b></td></tr></table>
      <div class="actions"><button class="btn" id="pr">🖨️ Print / save PDF</button><button class="btn primary" id="nw">🔁 New exam</button></div>
      <div id="sendSt" class="send"></div>
      <p class="ar" style="font-size:13px;color:var(--muted)">${typeof SHEET_URL !== "undefined" && SHEET_URL ? "" : "صوّر هالصفحة أو اطبعها وسلّمها للمعلّم."}</p></div>
    <div class="card"><h2>Review · راجع إجاباتك</h2>
      <div class="filters">${[["all", "All"], ["wrong", "❌ Mistakes"], ["V", "Vocabulary"], ["G", "Grammar"]].map(([k, l]) => `<button class="chip ${f === k ? "on" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
      ${list.length ? list.map(({ q, i, ok }) => `<div class="rv ${ok ? "ok" : "no"}"><span class="n">${q.n}</span>${q.img ? `<img src="${q.img}" alt="">` : ""}
        <div class="b"><div class="q">${q.text || q.inst[1]}</div>
        <div class="a">${ok ? `✓ <b>${esc(q.ans)}</b>` : `${S.ans[i] !== undefined ? `Your answer: <s>${esc(S.ans[i])}</s> · ` : "No answer · "}Correct: <b>${esc(q.ans)}</b>`}</div>
        ${q.why ? `<div class="why">💡 ${q.why}</div>` : ""}</div></div>`).join("") : `<p>No questions here 🎉</p>`}
    </div>`;
  $("#pr").onclick = () => window.print();
  $("#nw").onclick = () => { const m = document.createElement("div"); m.className = "modal";
    m.innerHTML = `<div class="card"><h2>Start a new exam?</h2><p class="ar">${FIXED_SEED ? "هذا الرابط يعطي نفس الأسئلة." : "بتطلع لك أسئلة جديدة."} نتيجتك الحالية بتنمسح، صوّرها أول إذا تحتاجها.</p><div class="row"><button class="btn" id="mB">رجوع</button><button class="btn primary" id="mG">ابدأ</button></div></div>`;
    document.body.appendChild(m); m.querySelector("#mB").onclick = () => m.remove();
    m.querySelector("#mG").onclick = () => { m.remove(); const a = [S.name, S.et, S.grp]; store.del(KEY); start(...a); }; };
  app.querySelectorAll(".chip").forEach(c => c.onclick = () => results(c.dataset.f));
  if (S.done && S.attemptId) send();
}
window.addEventListener("beforeunload", save);
home();
})();

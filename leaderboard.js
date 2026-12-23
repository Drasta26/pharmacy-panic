// Script Happens: optional leaderboard. Play works fully without signing in.
(() => {
"use strict";
const $ = id => document.getElementById(id);
const cfg = window.LEADERBOARD || {};
const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
const PENDING = "scriptHappens.pendingScore";
let sb = null, user = null, tab = "daily";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const show = id => { document.querySelectorAll(".screen").forEach(s => s.classList.remove("active")); $(id).classList.add("active"); };

function loadClient() {
  return new Promise((ok, fail) => {
    if (window.supabase) return ok();
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
    s.onload = ok; s.onerror = fail; document.head.appendChild(s);
  });
}
async function init() {
  if (!enabled) return;
  try {
    await loadClient();
    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const { data } = await sb.auth.getSession();
    user = data.session && data.session.user;
    sb.auth.onAuthStateChange((_e, session) => { user = session && session.user; if (user) flushPending(); renderAuth(); });
    if (user) flushPending();
    renderAuth();
  } catch { sb = null; }
}
function renderAuth() {
  const el = $("lbAuth"); if (!el) return;
  el.innerHTML = !enabled ? "" : user
    ? `Signed in as <b>${esc((user.user_metadata && user.user_metadata.name) || user.email)}</b> · <button class="linkbtn" id="lbOut">Sign out</button>`
    : `Scores are only posted if you choose to sign in.`;
  const o = $("lbOut"); if (o) o.onclick = async () => { await sb.auth.signOut(); user = null; renderAuth(); };
}

async function fetchBoard() {
  const body = $("lbBody");
  if (!enabled || !sb) {
    body.innerHTML = `<p class="tag">The global leaderboard isn't switched on yet. You can keep playing as normal: your personal bests are saved on this device.</p>`;
    return;
  }
  body.innerHTML = `<p class="tag">Loading…</p>`;
  const day = window.__game.todayNo();
  let q = sb.from("scores").select("name,score,right_count,created_at").eq("mode", tab).order("score", { ascending: false }).limit(25);
  if (tab === "daily") q = q.eq("day", day);
  const { data, error } = await q;
  if (error) { body.innerHTML = `<p class="tag">Couldn't load the leaderboard. Try again later.</p>`; return; }
  if (!data.length) { body.innerHTML = `<p class="tag">No scores yet. Be the first!</p>`; return; }
  body.innerHTML = `<ol class="lb">` + data.map((r, i) =>
    `<li><span class="pos">${i + 1}</span><span class="nm">${esc(r.name)}</span><span class="sc">${tab === "daily" ? esc(r.right_count) + "/10 · " : ""}${Number(r.score).toLocaleString()}</span></li>`).join("") + `</ol>`;
}

function openBoard(t) {
  tab = t || tab;
  document.querySelectorAll(".lbtab").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  show("leader"); renderAuth(); fetchBoard();
}

async function postScore(entry) {
  if (!sb || !user) return false;
  const { error } = await sb.from("scores").insert({ name: entry.name, mode: entry.mode, day: entry.day, score: entry.score, right_count: entry.right });
  return !error;
}
async function flushPending() {
  let p; try { p = JSON.parse(localStorage.getItem(PENDING)); } catch {}
  if (!p) return;
  if (await postScore(p)) { localStorage.removeItem(PENDING); toastLB("Score posted!"); }
}
function toastLB(msg) { const b = $("btnPost"); if (b) { b.textContent = msg; b.disabled = true; } }

async function onPost() {
  const S = window.__game.state; if (!S || S.mode === "practice" || S.replay) return;
  if (!enabled) { openBoard(S.mode); return; }
  const entry = { mode: S.mode, day: S.day || window.__game.todayNo(), score: S.score, right: S.right, name: localStorage.getItem("scriptHappens.name") || "" };
  if (user && entry.name) { toastLB((await postScore(entry)) ? "Score posted!" : "Couldn't post, try again"); return; }
  $("lbModal").classList.add("show");
  $("lbName").value = entry.name;
  $("lbForm").onsubmit = async e => {
    e.preventDefault();
    entry.name = $("lbName").value.trim().slice(0, 20);
    if (entry.name.length < 2) return;
    localStorage.setItem("scriptHappens.name", entry.name);
    if (user) { $("lbModal").classList.remove("show"); toastLB((await postScore(entry)) ? "Score posted!" : "Couldn't post, try again"); return; }
    const email = $("lbEmail").value.trim();
    localStorage.setItem(PENDING, JSON.stringify(entry));
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split("#")[0], data: { name: entry.name } } });
    $("lbMsg").textContent = error ? "Couldn't send the link. Check the email and try again." : "Check your inbox for a sign-in link. Your score posts automatically after you sign in.";
  };
}

// wiring
// My stats and the leaderboard share one page with two tabs
document.querySelectorAll(".seg button").forEach(b => b.onclick = () => b.dataset.v === "leader" ? openBoard("daily") : $("btnStats").click());
$("btnLeaderBack").onclick = () => $("btnHome").click();
document.querySelectorAll(".lbtab").forEach(b => b.onclick = () => openBoard(b.dataset.t));
$("btnPost").onclick = onPost;
$("lbClose").onclick = () => $("lbModal").classList.remove("show");
$("lbEmailRow").style.display = "";
// reset the post button each time a result is shown
new MutationObserver(() => {
  if ($("result").classList.contains("active")) {
    const b = $("btnPost"), S = window.__game.state;
    b.disabled = false; b.textContent = "Post to leaderboard (optional)";
    b.style.display = S && S.mode !== "practice" && !S.replay ? "" : "none";
  }
}).observe($("result"), { attributes: true, attributeFilter: ["class"] });
init();
})();

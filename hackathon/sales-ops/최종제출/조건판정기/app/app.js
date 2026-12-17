// 조건판정기 화면. 판정은 engine.js 규칙, AI는 공문 읽기와 문구 초안만(서버가 있으면 실시간, 없으면 저장본).
const CONFIG = {
  appName: "조건판정기",
  appDesc: "공문은 AI가 조건표로, 판정은 규칙이 전 건, 사람은 결정만 · BMW 공식 딜러 A사 영업관리팀",
  today: "2026-12-17", aiRunAt: "08:30", user: "한서윤 대리",
  order: ["subsidy", "delivery", "incentive"],
  labels: { ok: "정상", check: "확인 필요", hold: "보류" },
  timeoutMs: 30000,
};

// ---------- 공통 ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const order = { check: 0, hold: 1, ok: 2 };
const T = id => TASKS[id];
const draftVal = d => { const o = {}; for (const k in d) o[k] = structuredClone(d[k].value); return o; };
function badge(st) { const cls = { ok: "ok", check: "danger", hold: "warn" }[st]; return `<span class="badge ${cls}">${CONFIG.labels[st]}</span>`; }
function cell(r, col) {
  const [, f, fmt] = col;
  if (f.includes("|")) return f.split("|").map(x => esc(r[x])).join(" · ");
  const v = r[f];
  if (fmt === "won") return won(v);
  if (fmt === "pct") return v + "%";
  if (fmt === "count3") return v.length + "/3";
  return v === "" || v == null ? "—" : esc(v);
}

// ---------- 상태 ----------
let state, epoch = 0;
function freshTask(id) {
  const t = T(id), rule = structuredClone(t.rule), c = AI_CACHE.rules[id];
  return { rule, ruleLabel: t.old.label, results: judgeAll(t, rule), prev: null, changed: new Set(),
    draft: structuredClone(c.draft), draftSource: "cache", draftSec: c.seconds, editing: draftVal(c.draft), confirmed: false,
    filter: "all", selected: null, decisions: {}, msgs: {}, sub: "inbox", flash: false };
}
function freshState() { const s = { view: "home", tasks: {}, scene: 1 }; CONFIG.order.forEach(id => { s.tasks[id] = freshTask(id); }); return s; }
const cur = () => state.tasks[state.view];

// ---------- AI(서버: 이 PC의 Claude Code. 없으면 저장된 실제 출력) ----------
const AI = { live: false, checking: false };
function cachedMsg(id, r, res) { return (AI_CACHE.msgs[id + "|" + r.id + "|" + reasonsKey(res.out)] || {}).text || null; }
async function post(path, body) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), CONFIG.timeoutMs);
  try {
    const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || "서버 오류"); return j;
  } catch (e) { throw new Error(e.name === "AbortError" ? "30초 안에 답이 없어 저장된 결과를 씁니다" : e.message); }
  finally { clearTimeout(tm); }
}
async function checkAI() {
  if (!location.protocol.startsWith("http")) { renderPill(); return; }
  AI.checking = true; renderPill();
  try {
    const h = await (await fetch("/api/health")).json();
    if (h.ok) { const p = await post("/api/ping", {}); AI.live = !!p.ok; }
  } catch (e) { AI.live = false; }
  AI.checking = false; renderPill();
}
function renderPill() {
  const p = $("aiPill");
  p.className = "ai-pill" + (AI.live ? " live" : "");
  p.textContent = AI.checking ? "AI 연결 확인 중" : AI.live ? "AI 실시간 연결(Claude)" : "AI 저장된 결과 사용";
}
function fieldsOf(t) { const f = []; t.conds.forEach(c => { if (c.kind === "range") f.push({ key: c.from, kind: "range", name: c.name + " 시작" }, { key: c.to, kind: "range", name: c.name + " 끝" }); else f.push({ key: c.key, kind: c.kind, name: c.name }); }); return f; }
async function readNotice() {
  const id = state.view, t = T(id), s = cur(), my = epoch;
  const st = $("ruleStatus");
  if (!AI.live) { st.classList.remove("err"); st.textContent = `AI 서버가 꺼져 있어 오늘 ${CONFIG.aiRunAt}에 AI가 읽어 둔 결과를 씁니다. 시작.bat으로 켜면 실시간으로 다시 읽습니다.`; return; }
  $("readBtn").disabled = true; st.classList.remove("err"); st.textContent = "AI가 공문을 읽는 중입니다… (보통 10~20초)";
  try {
    const j = await post("/api/rules", { name: t.name, title: t.notice.title, date: t.notice.date, lines: t.notice.lines.map(l => l[1]), fields: fieldsOf(t), current: s.rule });
    if (my !== epoch || state.view !== id) return; // 기다리는 동안 초기화·화면 바꾸기 → 늦게 온 답은 버린다
    s.draft = j.draft; s.draftSource = "live"; s.draftSec = j.seconds; s.editing = draftVal(j.draft);
    render(); toast(`AI가 공문을 다시 읽었어요 · ${j.seconds}초`);
  } catch (e) {
    if (my !== epoch) return;
    st.classList.add("err"); st.textContent = e.message + " — 저장된 결과를 그대로 씁니다.";
  } finally { if ($("readBtn")) $("readBtn").disabled = false; }
}
async function redraftMsg() {
  const id = state.view, t = T(id), s = cur(), r = t.rows.find(x => x.id === s.selected), my = epoch;
  if (!r) return;
  const res = s.results[r.id], box = $("msgStatus");
  if (!AI.live) { box.textContent = "AI 서버가 꺼져 있어 저장된 초안을 씁니다."; return; }
  box.textContent = "AI가 문구를 쓰는 중입니다…";
  try {
    const j = await post("/api/draft", { task: t.name, manager: CONFIG.user, id: r.id, branch: r.branch, sc: r.sc, model: r.model,
      status: res.st === "hold" ? "보류" : "확인 필요", reasons: res.out.map(o => o.why) });
    if (my !== epoch || s.selected !== r.id) return;
    s.msgs[r.id] = { text: j.text, src: "live", sec: j.seconds }; renderDetail(); toast(`AI가 문구를 다시 썼어요 · ${j.seconds}초`);
  } catch (e) { if (my === epoch && $("msgStatus")) $("msgStatus").textContent = e.message; }
}

// ---------- 그리기 ----------
function render() {
  $("nav").innerHTML = [["home", "홈", null]].concat(CONFIG.order.map(id => { const c = counts(state.tasks[id].results); return [id, T(id).name, c.check + c.hold - Object.keys(state.tasks[id].decisions).length]; }))
    .map(([id, name, n]) => `<button data-nav="${id}" ${state.view === id ? 'aria-current="page"' : ""}>${esc(name)}${n != null ? `<span class="cnt">${Math.max(0, n)}</span>` : ""}</button>`).join("");
  $("viewHome").hidden = state.view !== "home";
  $("viewTask").hidden = state.view === "home";
  $("exportBtn").hidden = state.view === "home";
  if (state.view === "home") return renderHome();
  const t = T(state.view), s = cur(), c = counts(s.results);
  $("exportBtn").textContent = t.name + " 파일 내보내기";
  $("tabInboxL").textContent = t.listName;
  $("tabInboxN").textContent = t.rows.length;
  $("tabRulesN").textContent = " " + s.ruleLabel;
  $("tabInbox").setAttribute("aria-selected", s.sub === "inbox");
  $("tabRules").setAttribute("aria-selected", s.sub === "rules");
  $("viewInbox").hidden = s.sub !== "inbox";
  $("viewRules").hidden = s.sub !== "rules";
  $("notice").hidden = s.confirmed;
  $("noticeText").innerHTML = `<b>${esc(t.notice.from)} ${t.notice.date} 새 기준</b> — ${esc(t.notice.short)}. AI가 조건표 초안을 만들어 두었습니다. 지금 판정은 이전 기준(${esc(t.old.label)})입니다.`;
  $("noticeBtn").hidden = s.sub === "rules";
  const need = c.check + c.hold, done = Object.keys(s.decisions).length;
  $("summary").innerHTML =
    `<span><span class="k">정상</span> <span class="v">${c.ok}</span></span>` +
    `<span><span class="k">확인 필요</span> <span class="v">${c.check}</span></span>` +
    `<span><span class="k">보류</span> <span class="v">${c.hold}</span></span>` +
    (s.prev ? `<span><span class="k">판정이 바뀐 건</span> <span class="v">${s.changed.size}</span></span>` : "") +
    `<span><span class="k">${t.rows.length}${t.unit} 중 직접 확인할 건</span> <span class="v">${need}</span><span class="k">${t.unit}</span>${done ? ` <span class="k">· 처리</span> <span class="v">${done}</span>` : ""}</span>` +
    `<span class="basis">판정 기준: ${esc(s.ruleLabel)} 조건표</span>`;
  if (s.sub === "inbox") renderInbox(); else renderRules();
}

function renderHome() {
  let rows = 0, auto = 0, need = 0, drafts = 0, pend = 0;
  const lines = CONFIG.order.map(id => {
    const t = T(id), s = state.tasks[id], c = counts(s.results), dn = Object.keys(s.decisions).length;
    const nmsg = t.rows.filter(r => s.results[r.id].st !== "ok" && (s.msgs[r.id] || cachedMsg(id, r, s.results[r.id]))).length;
    rows += t.rows.length; auto += c.ok; need += Math.max(0, c.check + c.hold - dn); drafts += nmsg; if (!s.confirmed) pend++;
    const ai = `공문 「${esc(t.notice.title)}」 읽고 조건표 초안 작성 · ${t.rows.length}${t.unit} 판정 · 보완 요청 문구 ${nmsg}건 작성`;
    const todo = (s.confirmed ? "" : `<b>조건표 확정</b> · `) + `확인 필요 <b>${Math.max(0, c.check - countDec(s, "check"))}</b> · 보류 <b>${Math.max(0, c.hold - countDec(s, "hold"))}</b>`;
    return `<tr data-nav="${id}" tabindex="0"><td><div class="tname">${esc(t.name)}</div><div class="tsub">${s.confirmed ? `${esc(s.ruleLabel)} 확정` : `지금 ${esc(s.ruleLabel)} · 새 기준 확정 대기`}</div></td>
      <td class="ai">${ai}</td><td class="r num">${c.ok}</td><td class="todo">${todo}</td><td><button class="btn" data-nav="${id}">열기</button></td></tr>`;
  }).join("");
  $("viewHome").innerHTML = `<h2>오늘 AI가 먼저 처리한 일</h2>
    <p class="lead num">${CONFIG.today} ${CONFIG.aiRunAt} · 새 공문 3건을 읽고 ${rows}건을 조건별로 판정했습니다. 사람은 아래 결정만 하면 됩니다.</p>
    <div class="kpis">
      <div class="kpi"><div class="k">AI·규칙이 처리한 건</div><div class="v">${rows}<small>건</small></div></div>
      <div class="kpi"><div class="k">정상 통과(사람 손 안 감)</div><div class="v">${auto}<small>건</small></div></div>
      <div class="kpi"><div class="k">사람이 결정할 건</div><div class="v">${need}<small>건</small></div></div>
      <div class="kpi"><div class="k">조건표 확정 대기</div><div class="v">${pend}<small>건</small></div></div>
    </div>
    <h3>업무별</h3>
    <div class="box"><table class="work"><thead><tr><th>업무</th><th>AI가 한 일</th><th class="r">정상 통과</th><th>사람이 결정할 것</th><th></th></tr></thead><tbody>${lines}</tbody></table></div>
    <p class="foot">판정은 확정된 조건표의 규칙이 합니다. AI는 공문을 읽어 조건표 초안을 만들고, 걸린 건의 보완 요청 문구 초안을 씁니다. 데모 데이터는 모두 지어낸 것입니다.</p>`;
}
function countDec(s, st) { return Object.keys(s.decisions).filter(id => s.results[id] && s.results[id].st === st).length; }

function renderInbox() {
  const t = T(state.view), s = cur(), c = counts(s.results);
  const filters = [["all", "전체", t.rows.length], ["check", "확인 필요"], ["hold", "보류"], ["ok", "정상"]];
  if (s.prev) filters.push(["changed", "판정이 바뀐 건", s.changed.size]);
  $("filters").innerHTML = filters.map(([k, label, n]) =>
    `<button class="chip" data-filter="${k}" aria-pressed="${s.filter === k}">${label} <span class="num">${n ?? c[k]}</span></button>`).join("");
  $("thead").innerHTML = `<tr><th>판정</th>${t.cols.map(col => `<th class="${col[2] === "won" || col[2] === "pct" ? "r" : ""}">${esc(col[0])}</th>`).join("")}</tr>`;
  let list = t.rows.filter(r => s.filter === "all" || (s.filter === "changed" ? s.changed.has(r.id) : s.results[r.id].st === s.filter));
  list.sort((a, b) => (order[s.results[a.id].st] - order[s.results[b.id].st]) || ((s.changed.has(b.id) ? 1 : 0) - (s.changed.has(a.id) ? 1 : 0)) || a.id.localeCompare(b.id));
  $("emptyRows").hidden = list.length > 0;
  $("rows").innerHTML = list.map(r => {
    const res = s.results[r.id], ch = s.changed.has(r.id), dec = s.decisions[r.id];
    return `<tr tabindex="0" data-id="${r.id}" aria-selected="${s.selected === r.id}" class="${ch && s.flash ? "flash" : ""}">
      <td>${badge(res.st)}${ch ? '<span class="changed">바뀜</span>' : ""}${dec ? `<span class="changed">${esc(dec.decision)}</span>` : ""}</td>
      ${t.cols.map(col => `<td class="${col[2] === "won" || col[2] === "pct" ? "r" : col[2] === "mono" ? "mono" : ""}">${cell(r, col)}</td>`).join("")}</tr>`;
  }).join("");
  renderDetail();
}

function condValue(r, c) {
  const v = r[c.field];
  if (c.kind === "cap" || c.kind === "max") return fmtUnit(v, c.unit);
  if (c.kind === "docs" || c.kind === "docsBy") return v.join(", ");
  if (c.kind === "lead") return `${v || "—"} (출고 ${r[c.ref]})`;
  if (c.kind === "not") return v ? "해당" : "해당 없음";
  return v || "—";
}
function renderDetail() {
  const t = T(state.view), s = cur(), el = $("detail"), r = t.rows.find(x => x.id === s.selected);
  if (!r) { el.innerHTML = `<h2>상세</h2><p class="sub">행을 고르면 조건별 판정 근거가 보입니다.</p>`; return; }
  const res = s.results[r.id], byC = {}; res.out.forEach(o => { byC[o.c] = o; });
  const items = t.conds.map(c => { const o = byC[c.id];
    return `<li><span class="cname">${c.id} ${esc(c.name)}</span><div>${badge(o ? o.st : "ok")}<div class="why">${esc(o ? o.why : condValue(r, c))}</div></div></li>`; }).join("");
  const prevSt = s.prev && s.prev[r.id] ? s.prev[r.id].st : null, dec = s.decisions[r.id];
  let msg = "";
  if (res.st !== "ok") {
    const m = s.msgs[r.id], cached = cachedMsg(state.view, r, res);
    const text = m ? m.text : cached, src = m ? (m.src === "live" ? `AI 초안 · 방금 작성(${m.sec}초)` : "담당자 수정") : cached ? `AI 초안 · 오늘 ${CONFIG.aiRunAt} 작성` : "AI 초안 없음";
    msg = `<div class="msg"><div class="mhead"><span>SC 보완 요청 문구 · ${esc(src)}</span><button class="btn" id="redraftBtn">AI로 다시 쓰기</button></div>
      <textarea id="msgText" aria-label="SC 보완 요청 문구">${esc(text || "")}</textarea><div class="hint" id="msgStatus" role="status"></div></div>`;
  }
  el.innerHTML = `<h2 class="num">${t.titleFields.map(f => esc(r[f])).join(" · ")}</h2>
    <p class="sub">${t.subFields.map(f => esc(r[f])).join(" · ")}</p>
    <div class="state">${badge(res.st)}</div>
    ${prevSt && prevSt !== res.st ? `<p class="prev">이전 기준 판정: ${CONFIG.labels[prevSt]} → 지금: ${CONFIG.labels[res.st]}</p>` : ""}
    <ul class="conds">${items}</ul>
    ${res.st === "ok" ? `<p class="sub">모든 조건을 충족합니다. 내보내기 파일에 그대로 들어갑니다.</p>` : msg +
      `<div class="memo"><label for="memo">담당자 메모</label><textarea id="memo" placeholder="예: 본사 담당과 통화해 확인">${esc(dec ? dec.memo : "")}</textarea>
       <div class="actions"><button class="btn primary" data-decide="보완 요청">보완 요청</button><button class="btn" data-decide="예외 승인">예외 승인</button><button class="btn" data-decide="반려">반려</button></div>
       ${dec ? `<p class="decided">${esc(dec.decision)} 처리됨 · ${esc(CONFIG.user)}</p>` : ""}</div>`}`;
}

const showVal = v => Array.isArray(v) ? v.join(", ") : (v && typeof v === "object") ? Object.entries(v).map(([m, x]) => m + " " + (Array.isArray(x) ? x.join("·") : x)).join(", ") : String(v);
function renderRules() {
  const t = T(state.view), s = cur(), n = t.notice;
  const allText = n.lines.map(l => l[1]).join("\n");
  $("doc").innerHTML = `<h2>${esc(n.title)}</h2><p class="meta num">${esc(n.from)} · ${n.date} · 받은 공문</p>
    <ol>${n.lines.map(([c, txt]) => `<li class="on"><span class="tag">${c}</span><span class="ref">${esc(txt)}</span></li>`).join("")}</ol>`;
  const r = s.editing;
  const dis = s.confirmed && false ? "disabled" : "";
  const q = (keys) => {
    const k = keys[0], d = s.draft[k]; if (!d) return "";
    const bad = d.quote !== "기재 없음" && !allText.includes(d.quote);
    const edited = keys.filter(x => s.draft[x] && JSON.stringify(s.draft[x].value) !== JSON.stringify(r[x]));
    return `<div class="quote">공문: “${esc(d.quote)}”</div>` + (bad ? `<div class="warnq">인용 문장이 공문에 그대로 없음 — 공문과 직접 대조하세요</div>` : "") +
      edited.map(x => `<div class="edited">담당자 수정: AI 초안 ${esc(showVal(s.draft[x].value))} → ${esc(showVal(r[x]))} · ${esc(CONFIG.user)}</div>`).join("");
  };
  const input = (k, v, label, attrs = "") => `<input type="text" data-k="${k}" value="${esc(v)}" ${dis} aria-label="${esc(label)}" ${attrs}>`;
  $("ruleRows").innerHTML = t.conds.map(c => {
    let body = "";
    if (c.kind === "in" || c.kind === "docs") body = input(c.key, r[c.key].join(", "), c.name);
    else if (c.kind === "range") body = `<div class="pair">${input(c.from, r[c.from], c.name + " 시작", 'inputmode="numeric" placeholder="YYYY-MM-DD"')}<span>~</span>${input(c.to, r[c.to], c.name + " 끝", 'inputmode="numeric" placeholder="YYYY-MM-DD"')}</div>`;
    else if (c.kind === "before") body = input(c.key, r[c.key], c.name, 'inputmode="numeric" placeholder="YYYY-MM-DD"');
    else if (c.kind === "cap") body = `<div class="limits">${Object.entries(r[c.key]).map(([m, v]) => `<label>${esc(m)} (${c.unit})<input type="number" step="${c.unit === "%" ? 0.5 : 100000}" min="0" data-k="${c.key}" data-m="${esc(m)}" value="${v}" ${dis}></label>`).join("")}</div>`;
    else if (c.kind === "max") body = `<label class="hint">${esc(c.label)} 허용액(${c.unit})</label><input type="number" min="0" data-k="${c.key}" value="${r[c.key]}" ${dis} aria-label="${esc(c.label)} 허용액">`;
    else if (c.kind === "lead") body = `<label class="hint">출고일 며칠 전까지</label><input type="number" min="0" data-k="${c.key}" value="${r[c.key]}" ${dis} aria-label="탁송 요청 기한(일)">`;
    else if (c.kind === "docsBy") body = Object.entries(r[c.key]).map(([ty, v]) => `<label class="hint">${esc(ty)}</label>${input(c.key, v.join(", "), ty + " 필수 서류", `data-m="${esc(ty)}"`)}`).join("");
    else body = `<label class="check"><input type="checkbox" data-k="${c.key}" ${r[c.key] ? "checked" : ""} ${dis}> ${esc(c.check || c.name)}</label>`;
    const keys = c.kind === "range" ? [c.from, c.to] : [c.key];
    return `<div class="rrow"><div class="cname">${c.id}<small>${esc(c.name)}</small></div><div>${body}${q(keys)}</div></div>`;
  }).join("");
  $("formTitle").textContent = s.confirmed ? `조건표 ${n.date.slice(5)} (확정)` : `조건표 초안 — ${t.notice.from} ${n.date.slice(5)}`;
  $("aiTag").hidden = false;
  $("aiTag").textContent = (s.draftSource === "live" ? `AI 초안 · 방금 읽음(${s.draftSec}초)` : `AI 초안 · 오늘 ${CONFIG.aiRunAt} 읽음`) + (s.confirmed ? " → 담당자 확정" : "");
  $("confirmBtn").textContent = s.confirmed ? "다시 판정" : "조건표 확정";
  $("readBtn").hidden = s.confirmed;
  if (!$("ruleStatus").dataset.keep) $("ruleStatus").textContent = s.confirmed ? `값을 고친 뒤 [다시 판정]을 누르면 ${t.rows.length}${t.unit}이 새 기준으로 판정됩니다.` : "AI가 만든 초안입니다. 공문과 비교해 고친 뒤 확정해야 판정에 쓰입니다.";
}

// ---------- 동작 ----------
function go(view) { state.view = view; $("ruleStatus").classList.remove("err"); render(); window.scrollTo(0, 0); }
function applyRule(id, rule, label) {
  const t = T(id), s = state.tasks[id], before = s.results;
  s.rule = structuredClone(rule); s.ruleLabel = label; s.prev = before; s.results = judgeAll(t, s.rule);
  s.changed = new Set(Object.keys(s.results).filter(x => before[x].st !== s.results[x].st));
  s.flash = true; setTimeout(() => { s.flash = false; if (state.view === id && s.sub === "inbox") renderInbox(); }, 900);
}
function confirmRule() {
  const id = state.view, s = cur(), d = T(id).notice.date.slice(5);
  const label = s.confirmed ? `${d} 기준 (수정)` : `${d} 기준`;
  const first = !s.confirmed;
  applyRule(id, s.editing, label); s.confirmed = true; if (first) { s.sub = "inbox"; s.filter = "changed"; }
  toast(`다시 판정했어요 · 바뀐 건 ${s.changed.size}건`); render();
}
function readInputs() {
  const s = cur(), r = s.editing; if (!r) return;
  document.querySelectorAll("#ruleRows [data-k]").forEach(inp => {
    const k = inp.dataset.k, m = inp.dataset.m, cond = T(state.view).conds.find(c => c.key === k || c.from === k || c.to === k);
    const kind = cond ? cond.kind : "";
    if (kind === "in" || kind === "docs") r[k] = inp.value.split(",").map(x => x.trim()).filter(Boolean);
    else if (kind === "docsBy") r[k][m] = inp.value.split(",").map(x => x.trim()).filter(Boolean);
    else if (kind === "cap") r[k][m] = Number(inp.value) || 0;
    else if (kind === "max" || kind === "lead") r[k] = Number(inp.value) || 0;
    else if (inp.type === "checkbox") r[k] = inp.checked;
    else r[k] = inp.value;
  });
}
function decide(decision) {
  const s = cur(), id = s.selected; if (!id) return;
  const memo = ($("memo") && $("memo").value.trim()) || "", text = ($("msgText") && $("msgText").value) || "";
  s.decisions[id] = { decision, memo, msg: decision === "보완 요청" ? text : "" };
  toast(`${id} ${decision} 처리했어요`); render();
}
function exportCsv() {
  const id = state.view, t = T(id), s = cur();
  const head = ["판정"].concat(t.cols.map(c => c[0]), ["근거", "담당자 결정", "보완 요청 문구", "메모", "조건표"]);
  const q = v => { const x = String(v ?? ""); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
  const plain = (r, col) => { const f = col[1]; if (f.includes("|")) return f.split("|").map(x => r[x]).join(" · "); const v = r[f]; return Array.isArray(v) ? v.join("·") : v; };
  const lines = [head.join(",")].concat(t.rows.map(r => {
    const res = s.results[r.id], dec = s.decisions[r.id] || {};
    return [CONFIG.labels[res.st]].concat(t.cols.map(c => plain(r, c)), [res.out.map(o => o.c + " " + o.why).join(" / "), dec.decision || "", dec.msg || "", dec.memo || "", s.ruleLabel]).map(q).join(",");
  }));
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${t.exportName}_${CONFIG.today}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  toast(`${t.name} 파일을 내려받았어요 · ${t.rows.length}${t.unit}`);
}
function toast(msg) { const t = $("toast"); t.textContent = msg; t.style.display = "block"; clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = "none"; }, 2200); }

// ---------- 장면(리허설 장치): ?scene=N, 숫자 키 1~6, 0 초기화 ----------
function showScene(n) {
  n = Math.max(1, Math.min(6, n)); epoch++;
  state = freshState(); delete $("ruleStatus").dataset.keep; $("ruleStatus").classList.remove("err");
  const S = state.tasks.subsidy;
  if (n >= 2) { state.view = "subsidy"; S.sub = "rules"; }
  if (n >= 3) { applyRule("subsidy", S.editing, "12-17 기준"); S.confirmed = true; S.sub = "inbox"; S.selected = "P-2612003"; }
  if (n >= 4) { S.editing = structuredClone(S.rule); S.editing.deliveryBy = "2026-12-26"; applyRule("subsidy", S.editing, "12-17 기준 (수정)"); S.sub = "rules"; }
  if (n >= 5) { S.sub = "inbox"; S.filter = "hold"; S.selected = "P-2612034"; S.decisions["P-2612034"] = { decision: "예외 승인", memo: "DMS 차량 정보에서 X3 20d 확인, 한도 100만 원 이내", msg: "" }; }
  if (n >= 6) { const D = state.tasks.delivery; state.view = "delivery"; applyRule("delivery", D.editing, "12-17 기준"); D.confirmed = true; D.sub = "inbox"; D.filter = "changed"; D.selected = "D-122306"; }
  CONFIG.order.forEach(id => { state.tasks[id].flash = false; });
  state.scene = n; render();
}
function resetDemo() { showScene(1); toast("데모를 처음 상태로 되돌렸어요"); }

$("appName").textContent = CONFIG.appName; $("appDesc").textContent = CONFIG.appDesc;
$("today").textContent = CONFIG.today; $("userName").textContent = CONFIG.user; document.title = CONFIG.appName;
$("tabInbox").addEventListener("click", () => { cur().sub = "inbox"; render(); });
$("tabRules").addEventListener("click", () => { cur().sub = "rules"; render(); });
$("noticeBtn").addEventListener("click", () => { cur().sub = "rules"; render(); });
$("readBtn").addEventListener("click", readNotice);
$("confirmBtn").addEventListener("click", () => { readInputs(); confirmRule(); });
$("exportBtn").addEventListener("click", exportCsv);
$("reset").addEventListener("click", resetDemo);
document.addEventListener("click", e => {
  const nv = e.target.closest("[data-nav]"); if (nv) { go(nv.dataset.nav); return; }
  const f = e.target.closest("[data-filter]"); if (f) { cur().filter = f.dataset.filter; renderInbox(); return; }
  const tr = e.target.closest("tbody tr[data-id]"); if (tr) { cur().selected = tr.dataset.id; renderInbox(); return; }
  const d = e.target.closest("[data-decide]"); if (d) { decide(d.dataset.decide); return; }
  if (e.target.id === "redraftBtn") redraftMsg();
});
document.addEventListener("input", e => {
  if (e.target.closest("#ruleRows")) readInputs();
  if (e.target.id === "msgText") { const s = cur(); s.msgs[s.selected] = { text: e.target.value, src: "edit" }; }
});
document.addEventListener("keydown", e => {
  if (e.target.closest("input, textarea, select, [contenteditable]") || e.ctrlKey || e.metaKey || e.altKey) return;
  const row = e.target.closest && e.target.closest("tr[data-id], tr[data-nav]");
  if (row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); row.click(); return; }
  if (e.key === "0") resetDemo();
  else if (/^[1-6]$/.test(e.key)) showScene(Number(e.key));
});
const qs = new URLSearchParams(location.search);
showScene(Number(qs.get("scene")) || 1);
checkAI();

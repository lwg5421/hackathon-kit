// 저장본 만들기 도우미: node 제작/cases.js rules | node 제작/cases.js drafts <cache.json>
const { TASKS } = require("../app/data.js"); const E = require("../app/engine.js");
const FIELD_KIND = t => { const f = []; t.conds.forEach(c => { if (c.kind === "range") { f.push({ key: c.from, kind: "range", name: c.name + " 시작" }, { key: c.to, kind: "range", name: c.name + " 끝" }); } else f.push({ key: c.key, kind: c.kind, name: c.name }); }); return f; };
const mode = process.argv[2];
if (mode === "rules") {
  const out = {};
  for (const [k, t] of Object.entries(TASKS)) out[k] = { name: t.name, title: t.notice.title, date: t.notice.date, lines: t.notice.lines.map(l => l[1]), fields: FIELD_KIND(t), current: t.rule };
  console.log(JSON.stringify(out));
} else {
  const cache = JSON.parse(require("fs").readFileSync(process.argv[3], "utf8"));
  const val = d => { const o = {}; for (const k in d) o[k] = d[k].value; return o; };
  const states = [];
  for (const [k, t] of Object.entries(TASKS)) {
    const v2 = val(cache.rules[k].draft);
    states.push([k, t.rule], [k, v2]);
    if (k === "subsidy") states.push([k, { ...v2, deliveryBy: "2026-12-26" }]);
  }
  const seen = {}, cases = [];
  for (const [k, rule] of states) {
    const t = TASKS[k], res = E.judgeAll(t, rule);
    for (const r of t.rows) {
      const x = res[r.id]; if (x.st === "ok") continue;
      const key = k + "|" + r.id + "|" + E.reasonsKey(x.out); if (seen[key]) continue; seen[key] = 1;
      cases.push({ key, task: t.name, manager: "한서윤 대리", id: r.id, branch: r.branch, sc: r.sc, model: r.model, status: x.st === "hold" ? "보류" : "확인 필요", reasons: x.out.map(o => o.why) });
    }
  }
  console.log(JSON.stringify(cases));
}

// 판정 엔진(규칙). 세 업무가 같은 엔진을 쓴다. AI는 판정하지 않는다.
// 브라우저와 node(시험·저장본 만들기)에서 같이 쓴다.
const won = n => Number(n).toLocaleString("ko-KR") + "원";
const fmtUnit = (v, unit) => unit === "원" ? won(v) : unit === "%" ? v + "%" : String(v);
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000); // b - a (일)
const withNote = (r, s) => s + (r.note ? ` (${r.note})` : "");

function judgeCond(r, c, rule, all) {
  const v = r[c.field];
  switch (c.kind) {
    case "in": {
      const list = rule[c.key] || [];
      if (list.includes(v)) return null;
      const fam = c.familyHold && list.some(m => m.split(" ")[0] === v);
      return fam ? { st: "hold", why: `차종 '${v}' — 세부 모델이 없어 조건표와 맞출 수 없음` } : { st: "check", why: `차종 '${v}'은 대상 차종이 아님` };
    }
    case "range": {
      if (!v) return c.emptyHold ? { st: "hold", why: withNote(r, `${c.label} 없음`) } : { st: "check", why: `${c.label} 없음` };
      const f = rule[c.from], t = rule[c.to];
      return f <= v && v <= t ? null : { st: "check", why: `${c.label} ${v} — 기간 ${f}~${t} 밖` };
    }
    case "before": {
      if (!v) return { st: "hold", why: withNote(r, `${c.label} 비어 있음`) };
      return v > rule[c.key] ? { st: "check", why: `${c.label} ${v} > 기한 ${rule[c.key]}` } : null;
    }
    case "cap": {
      const lim = (rule[c.key] || {})[r[c.by]];
      return lim != null && v > lim ? { st: "check", why: `${c.label} ${fmtUnit(v, c.unit)} > 한도 ${fmtUnit(lim, c.unit)}` } : null;
    }
    case "max":
      return v > rule[c.key] ? { st: "check", why: `${c.label} ${fmtUnit(v, c.unit)}` } : null;
    case "docs": {
      const miss = (rule[c.key] || []).filter(d => !v.includes(d));
      return miss.length ? { st: "check", why: "누락: " + miss.join(", ") } : null;
    }
    case "docsBy": {
      const need = (rule[c.key] || {})[r[c.by]] || [];
      const miss = need.filter(d => !v.includes(d));
      return miss.length ? { st: "check", why: `누락(${r[c.by]}): ` + miss.join(", ") } : null;
    }
    case "lead": {
      if (!v) return { st: "hold", why: withNote(r, `${c.label} 없음`) };
      const gap = dayDiff(v, r[c.ref]), need = rule[c.key];
      if (gap >= need) return null;
      return { st: "check", why: gap < 0 ? `${c.label} ${v} — 출고일 ${r[c.ref]}보다 늦음` : `${c.label} ${v} — 출고 ${gap}일 전(기준 ${need}일 전까지)` };
    }
    case "unique": {
      if (!rule[c.key]) return null;
      const dup = all.find(x => x[c.field] === v && x.id < r.id);
      return dup ? { st: "check", why: `${c.label} ${v} — 앞선 건 ${dup.id}` } : null;
    }
    case "not":
      return rule[c.key] && v ? { st: "check", why: withNote(r, c.why) } : null;
  }
  return null;
}
function judge(task, r, rule) {
  const out = [];
  task.conds.forEach(c => { const o = judgeCond(r, c, rule, task.rows); if (o) out.push({ c: c.id, ...o }); });
  const st = out.some(o => o.st === "check") ? "check" : (out.length ? "hold" : "ok");
  return { st, out };
}
function judgeAll(task, rule) { const m = {}; task.rows.forEach(r => { m[r.id] = judge(task, r, rule); }); return m; }
function counts(res) { const c = { ok: 0, check: 0, hold: 0 }; Object.values(res).forEach(x => c[x.st]++); return c; }
const reasonsKey = out => out.map(o => o.c + ":" + o.why).join("|");
// 조건표의 칸(키) 목록: AI 초안은 이 키마다 { value, quote } 를 낸다
function ruleKeys(task) { const ks = []; task.conds.forEach(c => { if (c.kind === "range") ks.push(c.from, c.to); else ks.push(c.key); }); return ks; }
if (typeof module !== "undefined") module.exports = { judge, judgeAll, counts, reasonsKey, ruleKeys, won, fmtUnit };

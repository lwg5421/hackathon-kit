# 가짜 지원금 신청 40건과 조건표(공문 v1, v2)를 만든다. 실제 사람·번호 없음. 다시 돌려도 같은 결과.
import json, random, pathlib
random.seed(20261217)
R = pathlib.Path(__file__).resolve().parent
branches = ["북부점", "남부점", "동부점", "서부점"]
scs = {"북부점": ["정다은", "최민석"], "남부점": ["오세진", "윤하린"], "동부점": ["강태오", "서지민"], "서부점": ["임도윤", "한유나"]}
fam = "김이박최정강조윤장임한오서신권황안송류홍"; giv = "수민지현준서윤우진하도연"
models = ["520i", "530e", "X3 20d", "iX1", "i4 eDrive40"]
lim1 = {"520i": 1500000, "530e": 2000000, "X3 20d": 1500000, "iX1": 2000000, "i4 eDrive40": 2000000}
FULL = ["계약서", "지원금 신청서", "신분증 사본"]
rows = []
for i in range(40):
    b = branches[i % 4]; m = models[i % 5]
    cday = 1 + (i * 7) % 16
    dday = min(22, cday + 4 + (i * 3) % 7)
    rows.append(dict(id=f"P-2612{i+1:03d}", branch=b, sc=scs[b][i % 2], customer=random.choice(fam) + "*" + random.choice(giv),
        model=m, contractNo=f"C26-{4101+i}", contractDate=f"2026-12-{cday:02d}", deliveryDate=f"2026-12-{dday:02d}",
        delivered=dday <= 17, amount=(1000000 if m == "X3 20d" else lim1[m]), docs=list(FULL), note=""))
# 의도한 예외(장면이 보여 줄 것)
def s(i, **k): rows[i].update(k)
s(2, amount=1500000)                                   # X3 150만: v1 정상 → v2 한도 초과
s(7, amount=1500000, deliveryDate="2026-12-28", delivered=False)  # X3: v2에서 한도·기한 둘 다
s(12, amount=1500000)                                  # X3 150만
s(17, amount=1000000)                                  # X3 100만: v2에서도 정상
s(4, deliveryDate="2026-12-25", delivered=False)       # 12-25: v2(12-24) 위반, 12-26 예외 허용 시 정상
s(9, deliveryDate="2026-12-26", delivered=False)       # 12-26
s(14, deliveryDate="2026-12-29", delivered=False)      # 12-29: 기한 위반 유지
s(21, deliveryDate="2026-12-27", delivered=False)
s(26, deliveryDate="2026-12-25", delivered=False)
s(31, deliveryDate="2026-12-30", delivered=False)
s(5, docs=["계약서", "지원금 신청서"])                  # 신분증 사본 누락 → 확인 필요
s(23, docs=["계약서", "신분증 사본"])                   # 신청서 누락
s(11, deliveryDate="", delivered=False, note="출고 일정 미확정")  # 보류: 값 없음
s(28, deliveryDate="", delivered=False, note="차량 배정 대기")
s(19, model="X5 40i", amount=2000000)                  # 대상 차종 아님 → 확인 필요
s(33, model="X3", amount=1000000, note="DMS 차종 표기 'X3' (세부 모델 없음)")  # 보류: 차종 애매
s(36, contractNo="C26-4113")                            # rows[12]와 같은 계약번호 → 중복
s(38, contractDate="2026-11-28")                        # 계약 기간 밖
s(15, amount=2200000)                                   # 520i? i%5=0 → 520i 220만: 한도 초과(v1부터)
json.dump(rows, open(R / "demo_data.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

V1 = dict(models=models, contractFrom="2026-12-01", contractTo="2026-12-31", deliveryBy="2026-12-31", limits=lim1, docs=FULL, oncePerContract=True)
V2 = dict(V1, deliveryBy="2026-12-24", limits=dict(lim1, **{"X3 20d": 1000000}))
json.dump({"v1": V1, "v2": V2}, open(R / "rules.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def judge(r, rule, allrows):
    out = []  # (조건, 결과, 근거)
    if r["model"] not in rule["models"]:
        known = any(r["model"] == m.split()[0] for m in rule["models"])
        out.append(("C1", "보류" if known else "확인 필요", f"차종 '{r['model']}'"))
    if not (rule["contractFrom"] <= r["contractDate"] <= rule["contractTo"]): out.append(("C2", "확인 필요", f"계약일 {r['contractDate']}"))
    if not r["deliveryDate"]: out.append(("C3", "보류", "출고 예정일 비어 있음"))
    elif r["deliveryDate"] > rule["deliveryBy"]: out.append(("C3", "확인 필요", f"출고 예정일 {r['deliveryDate']} > 기한 {rule['deliveryBy']}"))
    lim = rule["limits"].get(r["model"])
    if lim is not None and r["amount"] > lim: out.append(("C4", "확인 필요", f"신청액 {r['amount']:,}원 > 한도 {lim:,}원"))
    miss = [d for d in rule["docs"] if d not in r["docs"]]
    if miss: out.append(("C5", "확인 필요", "누락: " + ", ".join(miss)))
    dup = [x["id"] for x in allrows if x["contractNo"] == r["contractNo"] and x["id"] < r["id"]]
    if rule["oncePerContract"] and dup: out.append(("C6", "확인 필요", f"계약번호 {r['contractNo']} 앞선 신청 {dup[0]}"))
    st = "확인 필요" if any(o[1] == "확인 필요" for o in out) else ("보류" if out else "정상")
    return st, out
def count(rule):
    res = {r["id"]: judge(r, rule, rows)[0] for r in rows}
    c = {k: list(res.values()).count(k) for k in ["정상", "확인 필요", "보류"]}
    return res, c
r1, c1 = count(V1); r2, c2 = count(V2); r3, c3 = count(dict(V2, deliveryBy="2026-12-26"))
print("v1", c1); print("v2", c2, "바뀐 건", sum(r1[k] != r2[k] for k in r1)); print("v2+12-26", c3, "바뀐 건(v2 대비)", sum(r2[k] != r3[k] for k in r2))
for r in rows:
    st, out = judge(r, V2, rows)
    if out: print(r["id"], r["model"], st, out)

# ---------------- 업무 2: 출고 서류 점검(24건), 업무 3: SC 인센티브 정산(30건) ----------------
random.seed(1218)
def person(): return random.choice(fam) + "*" + random.choice(giv)
BASE = ["계약서", "잔금 입금 확인", "등록 위임장"]
EXTRA = {"개인": [], "법인": ["사업자등록증"], "리스": ["리스 승인서"]}
dl = []
for i in range(24):
    b = branches[i % 4]; t = ["개인", "개인", "법인", "개인", "리스", "개인"][i % 6]
    dday = 18 + i % 7
    docs = BASE + EXTRA[t] + (["보험 가입 증명"] if i % 3 != 1 else [])
    dl.append(dict(id=f"D-12{18 + i % 7:02d}{i+1:02d}", branch=b, sc=scs[b][(i // 4) % 2], customer=person(), model=models[(i * 2) % 5], type=t,
        deliveryDate=f"2026-12-{dday:02d}", consignReq=f"2026-12-{dday - 6:02d}", unpaid=0, vin=f"WBA{51000 + i * 37:05d}", docs=docs, note=""))
def d(i, **k): dl[i].update(k)
d(3, unpaid=1200000)                                  # 잔금 미수
d(10, unpaid=300000)
d(5, consignReq="2026-12-20")                         # 출고 12-23, 3일 전 OK(v1) → 5일 전 위반(v2)
d(12, consignReq="2026-12-19")                        # 출고 12-22, 3일 전 OK → v2 위반
d(8, consignReq="2026-12-22")                         # 출고 12-20보다 늦음: v1부터 위반
d(15, consignReq="", note="탁송 업체 미정")             # 보류
d(19, vin=dl[2]["vin"])                               # 차대번호 중복 배정
d(21, docs=[x for x in dl[21]["docs"] if x != "등록 위임장"])  # 위임장 누락
d(14, docs=[x for x in dl[14]["docs"] if x != "사업자등록증"])  # 법인 서류 누락

inc = []
for i in range(30):
    b = branches[i % 4]; m = models[(i * 3) % 5]
    rate1 = {"520i": 400000, "530e": 500000, "X3 20d": 400000, "iX1": 400000, "i4 eDrive40": 500000}[m]
    cap1 = {"520i": 8, "530e": 7, "X3 20d": 7, "iX1": 6, "i4 eDrive40": 5}[m]
    inc.append(dict(id=f"S-26{i+1:03d}", branch=b, sc=scs[b][(i // 4) % 2], model=m, contractNo=f"C26-{4201+i}",
        deliveredDate=f"2026-12-{1 + (i * 5) % 16:02d}", discountPct=round(cap1 - 1 - (i % 3) * 0.5, 1), cancelled=False, claim=rate1, note=""))
def k(i, **kw): inc[i].update(kw)
k(14, discountPct=6.5)                                # X3 20d 6.5%: v1 OK(7) → v2 위반(5)
k(19, discountPct=6.0)                                # X3 20d
k(24, discountPct=5.5)                                # X3 20d
k(4, cancelled=True, note="12-14 고객 해약")           # 해약
k(11, deliveredDate="", note="출고 대기")              # 미출고 → 보류
k(23, deliveredDate="", note="출고 대기")
k(9, discountPct=9.0)                                 # 할인율 초과(v1부터)
k(20, claim=600000)                                   # 단가 초과
k(26, contractNo=inc[13]["contractNo"])               # 중복 신청
k(28, deliveredDate="2026-11-29")                     # 기간 밖
json.dump({"subsidy": rows, "delivery": dl, "incentive": inc}, open(R / "all_data.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("delivery", len(dl), "incentive", len(inc), [r["model"] for r in inc[:6]])

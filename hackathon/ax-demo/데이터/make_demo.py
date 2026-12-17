# 데모용 보유 고객 40명(전부 지어낸 데이터)을 만들고, 앱과 같은 규칙으로 판정 건수를 검증한다.
# 사용: python 데이터/make_demo.py  → 데이터/demo_data.json, 판정 건수 출력
import json, random, datetime as dt, pathlib

random.seed(20261218)
TODAY = dt.date(2026, 12, 18)  # 발표일 = 판정 기준일
OUT = pathlib.Path(__file__).resolve().parent / "demo_data.json"

SURN = list("김이박최정강조윤장임한오서신권황안송류홍")
GIVN = list("민서지현수진영준우윤하은도경태성혜주연")
MODELS = ["320i", "520i", "530e", "X1 sDrive20i", "X3 xDrive20i", "X5 xDrive40i", "i4 eDrive40", "iX3", "740i", "X4 xDrive20i"]
SC = ["박지훈", "최유나", "정민석"]

def name():
    return random.choice(SURN) + "*" + random.choice(GIVN)

def d(days):  # 오늘 기준 days일 뒤(음수면 전)
    return (TODAY + dt.timedelta(days=days)).isoformat()

rows = []
def add(kind, age_y, warranty_in, finance_in, service, consent="Y", consult_ago=None, sc=None, model=None, who=None):
    age_days = int(age_y * 365.25)
    rows.append({
        "id": f"C-{1001 + len(rows)}",
        "name": who or name(),
        "model": model or random.choice(MODELS),
        "delivered": d(-age_days),
        "warrantyEnd": d(warranty_in),
        "financeEnd": d(finance_in) if finance_in is not None else "",
        "service12m": service,
        "lastVisit": d(-random.randint(20, 300)),
        "consent": consent,
        "lastConsult": d(-consult_ago) if consult_ago is not None else "",
        "sc": sc or random.choice(SC),
        "_kind": kind,
    })

# 연락 추천 9명(기본 규칙에서 2개 이상, 동의 있음, 최근 상담 없음). 첫 줄이 주인공 고객
add("추천", 5.1, 41, 98, 1_820_000, sc="박지훈", model="520i", who="이*수")
add("추천", 4.6, 63, None, 1_640_000)
add("추천", 6.2, -500, 74, 2_110_000)
add("추천", 4.2, 85, 112, 480_000)
add("추천", 5.5, -300, 36, 1_530_000)
add("추천", 3.4, 27, 66, 920_000)          # 차령은 미달, 보증+금융 2개
add("추천", 7.0, -900, None, 2_740_000)
add("추천", 4.9, 12, None, 1_050_000)
add("추천", 2.8, 55, 101, 1_710_000)       # 보증+금융+정비비 3개
# 확인 필요 11명(정확히 1개). 앞 4명은 차령 3~4년 + 다른 신호 1개 → 차령 기준을 3년으로 낮추면 추천으로 바뀜
add("확인", 3.3, 70, None, 640_000)
add("확인", 3.6, 300, 95, 310_000)
add("확인", 3.8, 400, None, 1_580_000)
add("확인", 3.1, 400, 40, 720_000)
add("확인", 4.4, -200, None, 890_000)
add("확인", 6.0, -700, None, 1_120_000)
add("확인", 2.1, 600, 30, 400_000)
add("확인", 1.5, 900, None, 2_300_000)
add("확인", 2.6, 88, None, 260_000)
add("확인", 5.2, -400, None, 760_000)
add("확인", 1.9, 750, 115, 380_000)
# 보류 4명(신호는 있지만 사람이 판단할 사정)
add("보류", 5.8, -600, 50, 1_900_000, consent="N")
add("보류", 4.3, 30, None, 1_200_000, consult_ago=9)
add("보류", 6.6, -800, None, 1_750_000, consent="N")
add("보류", 3.2, 20, 80, 990_000, consult_ago=21)
# 대상 아님 16명(신호 없음). 앞 3명은 차령 3~4년만 있음
for a in (3.2, 3.5, 3.9):
    add("아님", a, 300, None, random.randint(20, 90) * 10_000)
for _ in range(13):
    add("아님", round(random.uniform(0.4, 2.9), 1), random.randint(200, 1500),
        random.choice([None, None, random.randint(200, 900)]), random.randint(10, 120) * 10_000)

random.shuffle(rows[1:])  # 주인공 고객은 맨 위에 두고 나머지는 섞는다
rows = [rows[0]] + sorted(rows[1:], key=lambda r: random.random())
for i, r in enumerate(rows):
    r["id"] = f"C-{1001 + i}"

# 앱과 같은 규칙
def judge(r, age=4, warranty=90, finance=120, service=1_500_000):
    def days(s): return (dt.date.fromisoformat(s) - TODAY).days
    sig = 0
    if (TODAY - dt.date.fromisoformat(r["delivered"])).days / 365.25 >= age: sig += 1
    if 0 <= days(r["warrantyEnd"]) <= warranty: sig += 1
    if r["financeEnd"] and 0 <= days(r["financeEnd"]) <= finance: sig += 1
    if r["service12m"] >= service: sig += 1
    if sig == 0: return "아님"
    if r["consent"] == "N" or (r["lastConsult"] and -days(r["lastConsult"]) <= 30): return "보류"
    return "추천" if sig >= 2 else "확인"

from collections import Counter
c4 = Counter(judge(r) for r in rows)
c3 = Counter(judge(r, age=3) for r in rows)
bad = [r["id"] for r in rows if judge(r) != r["_kind"]]
print("기본 규칙:", dict(c4), "| 차령 3년:", dict(c3), "| 의도와 다른 행:", bad)
for r in rows: r.pop("_kind")
OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
print("저장:", OUT, len(rows), "명")

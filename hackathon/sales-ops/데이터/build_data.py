# 업무 3개의 설정(공문, 조건, 현재 조건표, 표 칸)과 가짜 데이터를 app/data.js 로 쓴다. 다시 돌려도 같은 결과.
# 숫자와 문구는 발표/원본.md 와 같다. 데이터는 make_demo.py 가 만든 all_data.json(전부 지어낸 것).
import json, pathlib
R = pathlib.Path(__file__).resolve().parent
data = json.load(open(R / "all_data.json", encoding="utf-8"))
M = ["520i", "530e", "X3 20d", "iX1", "i4 eDrive40"]

TASKS = {
  "subsidy": {
    "name": "지원금 정산", "unit": "건", "noun": "신청", "listName": "신청함", "exportName": "지원금_정산",
    "titleFields": ["id", "customer", "model"], "subFields": ["branch", "sc", "contractNo"],
    "cols": [["신청번호", "id", "mono"], ["지점 · SC", "branch|sc", ""], ["고객", "customer", ""], ["차종", "model", ""],
             ["출고 예정일", "deliveryDate", "mono"], ["신청액", "amount", "won"], ["서류", "docs", "count3"]],
    "old": {"date": "2026-12-01", "label": "12-01 기준"},
    "notice": {"from": "본사 영업지원팀", "date": "2026-12-17", "title": "12월 판매 지원 프로모션 조건 변경 안내",
      "short": "출고 기한, X3 20d 한도",
      "lines": [
        ["C1", "대상 차종: 520i, 530e, X3 20d, iX1, i4 eDrive40 (변경 없음)"],
        ["C2", "계약 기간: 2026년 12월 1일부터 12월 31일까지 계약분 (변경 없음)"],
        ["C3", "출고 기한: 2026년 12월 24일까지 출고 완료분에 한하여 지원 (기존 12월 31일에서 변경)"],
        ["C4", "지원 한도: X3 20d는 대당 100만 원으로 조정. 그 외 차종은 기존 한도 유지(520i 150만 원, 530e·iX1·i4 eDrive40 200만 원)"],
        ["C5", "제출 서류: 계약서, 지원금 신청서, 신분증 사본 (변경 없음)"],
        ["C6", "동일 계약에 대한 중복 신청은 인정하지 않음"]]},
    "conds": [
      {"id": "C1", "name": "대상 차종", "kind": "in", "field": "model", "key": "models", "familyHold": True},
      {"id": "C2", "name": "계약 기간", "kind": "range", "field": "contractDate", "from": "contractFrom", "to": "contractTo", "label": "계약일"},
      {"id": "C3", "name": "출고 기한", "kind": "before", "field": "deliveryDate", "key": "deliveryBy", "label": "출고 예정일", "emptyHold": True},
      {"id": "C4", "name": "차종별 한도", "kind": "cap", "field": "amount", "by": "model", "key": "limits", "unit": "원", "label": "신청액"},
      {"id": "C5", "name": "필수 서류", "kind": "docs", "field": "docs", "key": "docs"},
      {"id": "C6", "name": "중복 신청", "kind": "unique", "field": "contractNo", "key": "oncePerContract", "label": "계약번호", "check": "같은 계약번호는 한 번만 인정"}],
    "rule": {"models": M, "contractFrom": "2026-12-01", "contractTo": "2026-12-31", "deliveryBy": "2026-12-31",
             "limits": {"520i": 1500000, "530e": 2000000, "X3 20d": 1500000, "iX1": 2000000, "i4 eDrive40": 2000000},
             "docs": ["계약서", "지원금 신청서", "신분증 사본"], "oncePerContract": True},
  },
  "delivery": {
    "name": "출고 서류 점검", "unit": "건", "noun": "출고", "listName": "출고 예정", "exportName": "출고_서류_점검",
    "titleFields": ["id", "customer", "model"], "subFields": ["branch", "sc", "type"],
    "cols": [["출고번호", "id", "mono"], ["지점 · SC", "branch|sc", ""], ["고객", "customer", ""], ["유형", "type", ""], ["차종", "model", ""],
             ["출고일", "deliveryDate", "mono"], ["탁송 요청", "consignReq", "mono"], ["잔금 미수", "unpaid", "won"]],
    "old": {"date": "2026-11-03", "label": "11-03 기준"},
    "notice": {"from": "본사 고객인도팀", "date": "2026-12-17", "title": "차량 인도 절차 변경 안내",
      "short": "보험 가입 증명 신설, 탁송 요청 5일 전",
      "lines": [
        ["D1", "필수 서류: 계약서, 잔금 입금 확인, 등록 위임장, 보험 가입 증명 (보험 가입 증명 신설)"],
        ["D1", "법인 고객은 사업자등록증, 리스 고객은 리스 승인서를 추가로 제출"],
        ["D2", "잔금이 모두 입금된 차량만 출고 (변경 없음)"],
        ["D3", "탁송 요청은 출고일 5일 전까지 접수 (기존 3일 전에서 변경)"],
        ["D4", "동일 차대번호를 두 건 이상 출고 일정에 배정하지 않음"]]},
    "conds": [
      {"id": "D1", "name": "필수 서류", "kind": "docsBy", "field": "docs", "by": "type", "key": "docsByType"},
      {"id": "D2", "name": "잔금 입금", "kind": "max", "field": "unpaid", "key": "maxUnpaid", "unit": "원", "label": "잔금 미수"},
      {"id": "D3", "name": "탁송 요청", "kind": "lead", "field": "consignReq", "ref": "deliveryDate", "key": "leadDays", "label": "탁송 요청일", "emptyHold": True},
      {"id": "D4", "name": "차대번호", "kind": "unique", "field": "vin", "key": "uniqueVin", "label": "차대번호", "check": "같은 차대번호는 한 건만 배정"}],
    "rule": {"docsByType": {"개인": ["계약서", "잔금 입금 확인", "등록 위임장"], "법인": ["계약서", "잔금 입금 확인", "등록 위임장", "사업자등록증"],
                            "리스": ["계약서", "잔금 입금 확인", "등록 위임장", "리스 승인서"]},
             "maxUnpaid": 0, "leadDays": 3, "uniqueVin": True},
  },
  "incentive": {
    "name": "SC 인센티브 정산", "unit": "건", "noun": "판매", "listName": "판매 건", "exportName": "SC_인센티브_정산",
    "titleFields": ["id", "sc", "model"], "subFields": ["branch", "contractNo"],
    "cols": [["판매번호", "id", "mono"], ["지점 · SC", "branch|sc", ""], ["차종", "model", ""], ["출고일", "deliveredDate", "mono"],
             ["할인율", "discountPct", "pct"], ["신청 인센티브", "claim", "won"]],
    "old": {"date": "2026-12-01", "label": "12-01 기준"},
    "notice": {"from": "영업본부", "date": "2026-12-17", "title": "12월 SC 판매 인센티브 기준 조정",
      "short": "X3 20d 할인율 한도 5%",
      "lines": [
        ["K1", "지급 대상: 2026년 12월 1일부터 12월 31일까지 출고 완료분 (변경 없음)"],
        ["K2", "해약·취소된 계약은 지급 대상에서 제외"],
        ["K3", "할인율 한도: X3 20d는 5%로 조정. 그 외 차종은 기존 한도 유지(520i 8%, 530e 7%, iX1 6%, i4 eDrive40 5%)"],
        ["K4", "대당 인센티브: 520i·X3 20d·iX1 40만 원, 530e·i4 eDrive40 50만 원 (변경 없음)"],
        ["K5", "동일 계약의 중복 신청은 지급하지 않음"]]},
    "conds": [
      {"id": "K1", "name": "출고 기간", "kind": "range", "field": "deliveredDate", "from": "periodFrom", "to": "periodTo", "label": "출고일", "emptyHold": True},
      {"id": "K2", "name": "해약 제외", "kind": "not", "field": "cancelled", "key": "excludeCancelled", "why": "해약·취소 계약", "check": "해약·취소 계약 제외"},
      {"id": "K3", "name": "할인율 한도", "kind": "cap", "field": "discountPct", "by": "model", "key": "discountCap", "unit": "%", "label": "할인율"},
      {"id": "K4", "name": "대당 단가", "kind": "cap", "field": "claim", "by": "model", "key": "rates", "unit": "원", "label": "신청액"},
      {"id": "K5", "name": "중복 신청", "kind": "unique", "field": "contractNo", "key": "oncePerContract", "label": "계약번호", "check": "같은 계약번호는 한 번만 지급"}],
    "rule": {"periodFrom": "2026-12-01", "periodTo": "2026-12-31", "excludeCancelled": True,
             "discountCap": {"520i": 8, "530e": 7, "X3 20d": 7, "iX1": 6, "i4 eDrive40": 5},
             "rates": {"520i": 400000, "530e": 500000, "X3 20d": 400000, "iX1": 400000, "i4 eDrive40": 500000}, "oncePerContract": True},
  },
}
for k, t in TASKS.items():
    t["rows"] = data[k]
out = ("// 자동 생성(데이터/build_data.py). 업무 설정과 데모 데이터. 사람·번호는 전부 지어낸 것\n"
       "const TASKS = " + json.dumps(TASKS, ensure_ascii=False, separators=(",", ":")) + ";\n"
       "if (typeof module !== \"undefined\") module.exports = { TASKS };\n")
(R.parent / "app" / "data.js").write_text(out, encoding="utf-8")
print("data.js", len(out), "bytes")

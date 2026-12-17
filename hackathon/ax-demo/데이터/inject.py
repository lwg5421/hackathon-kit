# demo_data.json을 app/index.html의 DEMO_DATA 자리에 넣는다(다시 돌려도 같은 결과)
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((R / "데이터/demo_data.json").read_text(encoding="utf-8"))
p = R / "app/index.html"; s = p.read_text(encoding="utf-8")
s2 = re.sub(r"const DEMO_DATA = /\*DEMO_DATA\*/.*?;\n", lambda m: "const DEMO_DATA = /*DEMO_DATA*/" + json.dumps(data, ensure_ascii=False) + ";\n", s, count=1, flags=re.S)
assert s2 != s or "/*DEMO_DATA*/[{" in s
p.write_text(s2, encoding="utf-8"); print("넣음:", len(data), "명")

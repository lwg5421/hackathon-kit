# 사용(리눅스·LibreOffice): python3 발표/pdf_export.py <기획서.pptx 절대경로> <기획서.pdf 절대경로>
# 윈도우에서는 키트의 export_png.ps1(PowerPoint)을 쓰면 된다
# PPTX → PDF. LibreOffice가 한글과 영문 사이에 넣는 간격(문자 간격 자동)을 끄고 내보낸다
import sys, time, subprocess, uno
from com.sun.star.beans import PropertyValue
src, dst = sys.argv[1], sys.argv[2]
proc = subprocess.Popen(["soffice", "--headless", "--invisible", "--norestore", '--accept=socket,host=localhost,port=2002;urp;'])
ctx = None
for _ in range(60):
    try:
        local = uno.getComponentContext()
        ctx = local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", local).resolve("uno:socket,host=localhost,port=2002;urp;StarOffice.ComponentContext"); break
    except Exception: time.sleep(0.5)
desktop = ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", ctx)
def P(n, v): p = PropertyValue(); p.Name = n; p.Value = v; return p
doc = desktop.loadComponentFromURL(uno.systemPathToFileUrl(src), "_blank", 0, (P("Hidden", True),))
def fix_text(t):
    for target in (t, ):
        try: target.setPropertyValue("ParaIsCharacterDistance", False)
        except Exception as e: errs.add("obj " + repr(e)[:80])
    try:
        cur = t.createTextCursor(); cur.gotoStart(False); cur.gotoEnd(True); cur.setPropertyValue("ParaIsCharacterDistance", False)
    except Exception as e: errs.add("cur " + repr(e)[:80])
    en = t.createEnumeration()
    while en.hasMoreElements():
        para = en.nextElement()
        try: para.ParaIsCharacterDistance = False
        except Exception as e: errs.add(repr(e)[:120])
n = 0
errs = set()
for i in range(doc.DrawPages.Count):
    pg = doc.DrawPages.getByIndex(i)
    for j in range(pg.Count):
        sh = pg.getByIndex(j)
        if "TableShape" in sh.ShapeType:
            m = sh.Model
            for r in range(m.Rows.Count):
                for c in range(m.Columns.Count):
                    fix_text(m.getCellByPosition(c, r)); n += 1
        elif hasattr(sh, "Text") and sh.supportsService("com.sun.star.drawing.Text"):
            fix_text(sh.Text); n += 1
doc.storeToURL(uno.systemPathToFileUrl(dst), (P("FilterName", "impress_pdf_Export"),))
doc.close(True)
try: desktop.terminate()
except Exception: pass
proc.wait(timeout=30); print("PDF:", dst, "텍스트 상자", n, errs)

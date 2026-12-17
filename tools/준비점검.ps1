# 해커톤 준비 점검: 설치된 도구가 모두 있는지 한 번에 확인한다 (아무것도 바꾸지 않음)
# 실행: powershell -ExecutionPolicy Bypass -File C:\dev\hackathon-kit\tools\준비점검.ps1
$ErrorActionPreference = "Continue"
$ok = 0; $bad = 0
function Test-Item2($name, [scriptblock]$test, $fix) {
  $r = $false
  try { $r = & $test } catch { $r = $false }
  if ($r) { Write-Output ("[OK]   " + $name); $script:ok++ }
  else { Write-Output ("[없음] " + $name + "  -> " + $fix); $script:bad++ }
}
$env:PYTHONUTF8 = "1"
Test-Item2 "Python 3" { (python --version) -match "Python 3" } "python 설치 필요"
foreach ($m in "pptx","edge_tts","imageio_ffmpeg","playwright","PIL","openpyxl","matplotlib","pandas") {
  Test-Item2 ("python 패키지 " + $m) ([scriptblock]::Create("python -c `"import $m`" 2>`$null; `$LASTEXITCODE -eq 0")) ("python -m pip install --user " + $m)
}
Test-Item2 "ffmpeg (imageio-ffmpeg 내장)" { $p = python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"; Test-Path $p } "python -m pip install --user imageio-ffmpeg"
Test-Item2 "Node" { (node -v) -match "^v" } "Node 설치 필요"
Test-Item2 "덱 도구 pptxgenjs (C:\dev\deck-tools)" { Test-Path "C:\dev\deck-tools\node_modules\pptxgenjs" } "cd C:\dev\deck-tools; npm install pptxgenjs dom-to-pptx"
Test-Item2 "덱 도구 dom-to-pptx" { Test-Path "C:\dev\deck-tools\node_modules\dom-to-pptx" } "같은 폴더에서 npm install dom-to-pptx"
Test-Item2 "AI 티 검사기 impeccable" { Test-Path "C:\dev\deck-tools\node_modules\.bin\impeccable.cmd" } "cd C:\dev\deck-tools; npm install impeccable; npx impeccable telemetry off"
Test-Item2 "PNG 내보내기 스크립트" { Test-Path "C:\dev\deck-tools\export_png.ps1" } "키트 tools\export_png.ps1 을 C:\dev\deck-tools 로 복사"
Test-Item2 "PowerPoint (COM)" { $a = New-Object -ComObject PowerPoint.Application; [Runtime.InteropServices.Marshal]::ReleaseComObject($a) | Out-Null; $true } "PowerPoint 설치 필요"
Test-Item2 "Edge" { Test-Path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" } "Edge 경로 확인"
Add-Type -AssemblyName System.Drawing
Test-Item2 "글꼴 Pretendard" { ((New-Object System.Drawing.Text.InstalledFontCollection).Families.Name -contains "Pretendard") } "키트 README의 글꼴 설치 참고"
Test-Item2 "키트 웹 글꼴 (assets\fonts)" { Test-Path "$PSScriptRoot\..\assets\fonts\Pretendard-Regular.woff2" } "git pull"
Test-Item2 "키트 Chart.js (assets\lib)" { Test-Path "$PSScriptRoot\..\assets\lib\chart.umd.min.js" } "git pull"
Test-Item2 "인터넷 (위키미디어 API)" { (Invoke-WebRequest "https://commons.wikimedia.org/w/api.php?action=query&format=json&meta=siteinfo" -UseBasicParsing -TimeoutSec 10).StatusCode -eq 200 } "네트워크 확인"
Test-Item2 "인터넷 (OpenAlex 논문 검색)" { (Invoke-WebRequest "https://api.openalex.org/works?search=test&per-page=1" -UseBasicParsing -TimeoutSec 10).StatusCode -eq 200 } "네트워크 확인"
$claude = Get-ChildItem "$env:USERPROFILE\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime | Select-Object -Last 1
Test-Item2 "Claude Code 실행 파일" { $null -ne $claude } "VS Code Claude Code 확장 설치"
Write-Output ""
Write-Output ("결과: 통과 {0}개, 없음 {1}개" -f $ok, $bad)
Write-Output "사람이 확인할 것: claude.ai 설정 > 커넥터 > Canva 로그인, 노트북 충전기, 절전 끄기"

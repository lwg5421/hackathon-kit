param([Parameter(Mandatory)][string]$Pptx, [string]$OutDir = "", [int]$Width = 1920, [int]$Height = 1080, [switch]$Pdf)
# Renders each slide of a .pptx to PNG with installed PowerPoint (no LibreOffice needed).
$ErrorActionPreference = "Stop"
$Pptx = (Resolve-Path $Pptx).Path
if (-not $OutDir) { $OutDir = Join-Path (Split-Path $Pptx) ([IO.Path]::GetFileNameWithoutExtension($Pptx) + "_png") }
New-Item -ItemType Directory -Force $OutDir | Out-Null
$sw = [Diagnostics.Stopwatch]::StartNew()
$app = New-Object -ComObject PowerPoint.Application
try {
  # Open(FileName, ReadOnly, Untitled, WithWindow)
  $p = $app.Presentations.Open($Pptx, -1, 0, 0)
  $n = $p.Slides.Count
  for ($i = 1; $i -le $n; $i++) {
    $f = Join-Path $OutDir ("slide-{0:D2}.png" -f $i)
    $p.Slides.Item($i).Export($f, "PNG", $Width, $Height)
    Write-Output $f
  }
  if ($Pdf) { $pdfPath = [IO.Path]::ChangeExtension($Pptx, ".pdf"); $p.SaveAs($pdfPath, 32); Write-Output $pdfPath }
  $p.Close()
} finally {
  if ($app.Presentations.Count -eq 0) { $app.Quit() }
  [Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
Write-Output ("{0} slides in {1:N1}s" -f $n, $sw.Elapsed.TotalSeconds)

# خادم كنوز الخاص للتجربة — يعمل دون إنترنت على الكمبيوتر، ويفتح رابطًا مؤقتًا محميًا للهاتف عند الطلب.
param([int]$Port = 8080, [switch]$Phone)
$ErrorActionPreference = 'Stop'
$Root = Join-Path $PSScriptRoot 'app'
$Code = (Get-Random -Minimum 100000 -Maximum 999999).ToString()
$Mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.webp'='image/webp'; '.png'='image/png'; '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.mp3'='audio/mpeg'; '.ogg'='audio/ogg'; '.opus'='audio/ogg'; '.woff2'='font/woff2'; '.woff'='font/woff'; '.ttf'='font/ttf'; '.txt'='text/plain; charset=utf-8' }
$L = New-Object System.Net.HttpListener
$L.Prefixes.Add("http://localhost:$Port/")
try { $L.Start() } catch { Write-Host "تعذّر تشغيل الخادم على المنفذ $Port (ربما يعمل مسبقًا). أغلق النوافذ الأخرى وأعد المحاولة."; Read-Host 'اضغط Enter للإغلاق'; exit 1 }
$tunnel = $null
if ($Phone) {
  $cf = Join-Path $PSScriptRoot 'cloudflared.exe'
  if (-not (Test-Path $cf)) { $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue; if ($cmd) { $cf = $cmd.Source } else { $cf = $null } }
  if (-not $cf) {
    Write-Host 'برنامج cloudflared غير موجود. ثبّته مجانًا بهذا الأمر في نافذة PowerShell ثم أعد التشغيل:' -ForegroundColor Yellow
    Write-Host '  winget install --id Cloudflare.cloudflared' -ForegroundColor Cyan
    Write-Host 'أو نزّل cloudflared-windows-amd64.exe من https://github.com/cloudflare/cloudflared/releases/latest وضعه في هذا المجلد باسم cloudflared.exe'
  } else {
    $log = Join-Path $env:TEMP 'konoz-tunnel.log'; Remove-Item $log -ErrorAction SilentlyContinue
    $tunnel = Start-Process -FilePath $cf -ArgumentList @('tunnel','--no-autoupdate','--url',"http://localhost:$Port",'--http-host-header',"localhost:$Port") -RedirectStandardError $log -WindowStyle Hidden -PassThru
    $url = $null; for ($i = 0; $i -lt 60 -and -not $url; $i++) { Start-Sleep 1; if (Test-Path $log) { $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1; if ($m) { $url = $m.Matches[0].Value } } }
    if ($url) {
      Write-Host ''; Write-Host '==============================================' -ForegroundColor Green
      Write-Host ' افتح هذا الرابط على الهاتف (Safari أو Chrome):' -ForegroundColor Green
      Write-Host "   $url" -ForegroundColor Cyan
      Write-Host " رمز الدخول:  $Code" -ForegroundColor Yellow
      Write-Host ' بعد فتح التطبيق: أضفه إلى الشاشة الرئيسية، وافتحه مرة، ثم أغلق هذه النافذة.' -ForegroundColor Green
      Write-Host '==============================================' -ForegroundColor Green
    } else { Write-Host 'لم يُنشأ الرابط المؤقت (تحقق من الإنترنت). التطبيق ما زال يعمل على هذا الكمبيوتر.' -ForegroundColor Yellow }
  }
}
Write-Host "كنوز يعمل: http://localhost:$Port/  — أغلق هذه النافذة لإيقافه."
Start-Process "http://localhost:$Port/"
$gate = @"
<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>كنوز</title>
<body style="font-family:system-ui;text-align:center;padding:40px;background:#fff8ec"><h2>كنوز — نسخة التجربة الخاصة</h2><form method="get"><p>أدخل رمز الدخول الظاهر على الكمبيوتر</p>
<input name="k" inputmode="numeric" autocomplete="off" style="font-size:28px;width:180px;text-align:center"><br><br><button style="font-size:22px;padding:8px 24px">دخول</button></form></body></html>
"@
$fails = 0
try {
  while ($L.IsListening) {
    $ctx = $L.GetContext(); $q = $ctx.Request; $r = $ctx.Response
    try {
      $remote = [bool]$q.Headers['Cf-Ray']
      if ($remote) {
        $ok = ($q.Cookies['kz'] -and $q.Cookies['kz'].Value -eq $Code)
        if (-not $ok -and $q.QueryString['k'] -eq $Code) { $r.Headers.Add('Set-Cookie', "kz=$Code; Path=/; Max-Age=86400; Secure; HttpOnly; SameSite=Lax"); $r.Redirect($q.Url.AbsolutePath); $r.Close(); continue }
        if (-not $ok) {
          if ($q.QueryString['k']) { $fails++; Start-Sleep -Seconds ([Math]::Min(30, $fails)) }
          if ($fails -ge 20) { Write-Host 'محاولات دخول خاطئة كثيرة: أُغلق الرابط المؤقت.' -ForegroundColor Red; if ($tunnel) { Stop-Process -Id $tunnel.Id -Force -ErrorAction SilentlyContinue; $tunnel = $null } }
          $b = [Text.Encoding]::UTF8.GetBytes($gate); $r.StatusCode = 401; $r.ContentType = 'text/html; charset=utf-8'; $r.OutputStream.Write($b, 0, $b.Length); $r.Close(); continue
        }
      }
      $p = [Uri]::UnescapeDataString($q.Url.AbsolutePath).TrimStart('/'); if ($p -eq '') { $p = 'index.html' }
      $f = [IO.Path]::GetFullPath((Join-Path $Root $p))
      if (-not $f.StartsWith([IO.Path]::GetFullPath($Root)) -or -not (Test-Path $f -PathType Leaf)) { $r.StatusCode = 404; $r.Close(); continue }
      $ext = [IO.Path]::GetExtension($f).ToLower(); $r.ContentType = $(if ($Mime[$ext]) { $Mime[$ext] } else { 'application/octet-stream' })
      $r.Headers.Add('Accept-Ranges', 'bytes'); if ($ext -eq '.html' -or $p -eq 'sw.js') { $r.Headers.Add('Cache-Control', 'no-cache') }
      $fs = [IO.File]::OpenRead($f); $len = $fs.Length; $start = 0; $end = $len - 1
      $rg = $q.Headers['Range']
      if ($rg -and $rg -match 'bytes=(\d*)-(\d*)') {
        if ($matches[1] -ne '') { $start = [int64]$matches[1] }; if ($matches[2] -ne '') { $end = [Math]::Min([int64]$matches[2], $len - 1) }
        if ($matches[1] -eq '' -and $matches[2] -ne '') { $start = [Math]::Max(0, $len - [int64]$matches[2]); $end = $len - 1 }
        $r.StatusCode = 206; $r.Headers.Add('Content-Range', "bytes $start-$end/$len")
      }
      $n = $end - $start + 1; $r.ContentLength64 = $n; $fs.Seek($start, [IO.SeekOrigin]::Begin) | Out-Null
      $buf = New-Object byte[] 65536
      while ($n -gt 0) { $k = $fs.Read($buf, 0, [int][Math]::Min([int64]$buf.Length, [int64]$n)); if ($k -le 0) { break }; $r.OutputStream.Write($buf, 0, $k); $n -= $k }
      $fs.Close(); $r.Close()
    } catch { try { $r.Abort() } catch {} }
  }
} finally { if ($tunnel) { Stop-Process -Id $tunnel.Id -Force -ErrorAction SilentlyContinue }; $L.Stop() }

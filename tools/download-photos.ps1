# 포토부스 사진 전부 내려받기 (Cloudinary → 이 컴퓨터)
#
# Cloudinary의 photobooth 폴더에 올라간 사진·영상을 팀별 폴더 그대로 내려받아요.
# (학생들이 만든 프레임 photobooth/frames 는 빼요)
#
# 필요한 것: Cloudinary 대시보드(Settings → API Keys)의 API Key와 API Secret
#   - 실행하면 물어봐요. 어디에도 저장하지 않아요.
# 이미 받은 파일은 건너뛰어서, 중간에 멈춰도 다시 실행하면 이어서 받아요.
#
# 실행: PowerShell에서
#   powershell -ExecutionPolicy Bypass -File tools\download-photos.ps1
param(
  [string]$Cloud = '',  # 비워 두면 viewer\app\config.js에서 읽어요 (설정하기.bat)
  [string]$Prefix = 'photobooth/',
  [string]$Dest = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) '포토부스_사진백업')
)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = 'SilentlyContinue'

Write-Host ''
Write-Host '포토부스 사진 내려받기' -ForegroundColor Cyan
if (-not $Cloud) {
  $conf = Join-Path $PSScriptRoot '..\viewer\app\config.js'
  if (Test-Path $conf) { $m = [regex]::Match((Get-Content $conf -Raw -Encoding UTF8), '\{.*\}'); if ($m.Success) { $Cloud = ($m.Value | ConvertFrom-Json).cloud } }
}
if (-not $Cloud) { Write-Host '클라우드 이름이 없어요. 먼저 설정하기.bat에서 넣어 주세요.' -ForegroundColor Red; exit 1 }
Write-Host ("클라우드: $Cloud   폴더: $Prefix")
Write-Host ("저장할 곳: $Dest")
Write-Host ''
$key = (Read-Host 'API Key').Trim()
$sec = Read-Host 'API Secret (입력해도 화면에 안 보여요)' -AsSecureString
$secret = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
if (-not $key -or -not $secret) { Write-Host 'API Key와 Secret을 둘 다 넣어 주세요.' -ForegroundColor Red; exit 1 }
$auth = 'Basic ' + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes($key + ':' + $secret.Trim()))
$secret = $null

# 1) 목록 가져오기 (사진, 영상)
$all = New-Object System.Collections.ArrayList
foreach ($type in @('image', 'video')) {
  $cursor = $null
  do {
    $url = "https://api.cloudinary.com/v1_1/$Cloud/resources/$type/upload?prefix=$([Uri]::EscapeDataString($Prefix))&max_results=500"
    if ($cursor) { $url += '&next_cursor=' + [Uri]::EscapeDataString($cursor) }
    try {
      $r = Invoke-RestMethod -Uri $url -Headers @{ Authorization = $auth } -Method Get
    } catch {
      $code = $null; try { $code = [int]$_.Exception.Response.StatusCode } catch {}
      if ($code -eq 401) { Write-Host 'API Key나 Secret이 맞지 않아요. 대시보드에서 다시 복사해 주세요.' -ForegroundColor Red }
      elseif ($code -eq 404) { Write-Host "클라우드 이름($Cloud)을 찾을 수 없어요." -ForegroundColor Red }
      elseif ($code -eq 420) { Write-Host '목록을 너무 많이 불러서 잠시 막혔어요. 한 시간 뒤에 다시 실행해 주세요.' -ForegroundColor Red }
      else { Write-Host ('목록을 못 불러왔어요: ' + $_.Exception.Message) -ForegroundColor Red }
      exit 1
    }
    foreach ($it in @($r.resources)) {
      if ($it.public_id -like ($Prefix + 'frames/*')) { continue }
      if ($it.public_id -like ($Prefix + 'in/*')) { continue }  # 손님이 휴대폰에서 보낸 사진 (손님 것이라 안 받아요)
      [void]$all.Add($it)
    }
    $cursor = $r.next_cursor
    Write-Host ("  목록 불러오는 중… $($all.Count)개")
  } while ($cursor)
}
if ($all.Count -eq 0) { Write-Host '받을 파일이 없어요.' -ForegroundColor Yellow; exit 0 }
$teams = @($all | ForEach-Object { ($_.public_id.Substring($Prefix.Length) -split '/')[0] } | Sort-Object -Unique)
Write-Host ''
Write-Host ("팀 $($teams.Count)개, 파일 $($all.Count)개를 받아요.") -ForegroundColor Cyan

# 2) 내려받기: 저장할곳\팀폴더\final.jpg, shot1.jpg, video.mp4 …
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$wc = New-Object Net.WebClient
$ok = 0; $skip = 0; $fail = New-Object System.Collections.ArrayList; $n = 0
foreach ($it in $all) {
  $n++
  $rel = $it.public_id.Substring($Prefix.Length)
  $ext = if ($it.format) { '.' + $it.format } else { '' }
  $file = Join-Path $Dest (($rel -replace '/', '\') + $ext)
  $folder = Split-Path $file -Parent
  if (-not (Test-Path $folder)) { New-Item -ItemType Directory -Force -Path $folder | Out-Null }
  if ((Test-Path $file) -and ((Get-Item $file).Length -gt 0) -and (-not $it.bytes -or (Get-Item $file).Length -eq [int64]$it.bytes)) { $skip++; continue }
  try {
    $wc.DownloadFile($it.secure_url, $file + '.part')
    Move-Item -Force ($file + '.part') $file
    $ok++
  } catch {
    if (Test-Path ($file + '.part')) { Remove-Item -Force ($file + '.part') }
    [void]$fail.Add($rel + $ext)
  }
  if ($n % 20 -eq 0 -or $n -eq $all.Count) { Write-Host ("  $n / $($all.Count)") }
}
$wc.Dispose()

Write-Host ''
Write-Host ("다 했어요. 새로 받음 $ok개, 이미 있어서 건너뜀 $skip개, 실패 $($fail.Count)개") -ForegroundColor Green
if ($fail.Count -gt 0) {
  Write-Host '실패한 파일 (다시 실행하면 이것만 다시 받아요):' -ForegroundColor Yellow
  $fail | Select-Object -First 20 | ForEach-Object { Write-Host ('  ' + $_) }
}
Write-Host ("저장한 곳: $Dest")
Start-Process explorer.exe $Dest

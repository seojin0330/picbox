# picbox 설정하기: 내 값을 창 하나에서 넣으면 필요한 파일에 한 번에 들어가요.
# 넣은 값은 이 컴퓨터의 viewer\app\config.js에 저장돼서, 다음에 열면 그대로 보여요.
#
# 실행: 설정하기.bat (또는 PowerShell에서 powershell -STA -ExecutionPolicy Bypass -File tools\setup.ps1)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$root   = Split-Path $PSScriptRoot -Parent
$conf   = Join-Path $root 'viewer\app\config.js'
$bats   = @((Join-Path $root 'start_photobooth.bat'), (Join-Path $root 'viewer\app\start_photobooth.bat'))
$gs     = Join-Path $root 'apps-script\Code.gs'
$utf8   = New-Object System.Text.UTF8Encoding($false)

# 지금 값 읽기
$cur = [ordered]@{ cloud = ''; preset = ''; site = ''; adminPin = '0000'; mailUrl = ''; mailToken = '' }
if (Test-Path $conf) {
  $m = [regex]::Match([IO.File]::ReadAllText($conf, $utf8), '\{.*\}')
  if ($m.Success) { $j = $m.Value | ConvertFrom-Json; foreach ($k in @($cur.Keys)) { if ($null -ne $j.$k) { $cur[$k] = [string]$j.$k } } }
}

function New-Secret { -join ((1..24) | ForEach-Object { 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Get-Random -Maximum 56)] }) }

# 창 만들기
$font = New-Object System.Drawing.Font('Malgun Gothic', 10)
$form = New-Object System.Windows.Forms.Form
$form.Text = 'picbox 설정하기'; $form.Font = $font; $form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'; $form.MaximizeBox = $false; $form.ClientSize = New-Object System.Drawing.Size(560, 520)

$y = 16
function Add-Head($text) {
  $l = New-Object System.Windows.Forms.Label; $l.Text = $text; $l.Location = New-Object System.Drawing.Point(20, $script:y)
  $l.AutoSize = $true; $l.Font = New-Object System.Drawing.Font('Malgun Gothic', 10, [System.Drawing.FontStyle]::Bold)
  $form.Controls.Add($l); $script:y += 28
}
function Add-Field($label, $hint, $value, $width = 330) {
  $l = New-Object System.Windows.Forms.Label; $l.Text = $label; $l.Location = New-Object System.Drawing.Point(20, ($script:y + 4)); $l.Size = New-Object System.Drawing.Size(180, 24)
  $t = New-Object System.Windows.Forms.TextBox; $t.Text = $value; $t.Location = New-Object System.Drawing.Point(205, $script:y); $t.Width = $width
  $form.Controls.Add($l); $form.Controls.Add($t); $script:y += 30
  if ($hint) { $h = New-Object System.Windows.Forms.Label; $h.Text = $hint; $h.ForeColor = [System.Drawing.Color]::Gray; $h.Location = New-Object System.Drawing.Point(205, ($script:y - 4)); $h.AutoSize = $true; $form.Controls.Add($h); $script:y += 22 }
  $script:y += 4
  return $t
}

Add-Head 'Cloudinary (사진을 올려 두는 곳)'
$tCloud  = Add-Field '클라우드 이름' 'Cloudinary 대시보드 맨 위에 있어요' $cur.cloud
$tPreset = Add-Field '업로드 프리셋' 'Signing mode가 Unsigned인 프리셋 이름' $cur.preset
Add-Head '웹사이트'
$tSite   = Add-Field '사이트 주소' '예: https://내사이트.vercel.app' $cur.site
$tPin    = Add-Field '관리 페이지 비밀번호' '프레임 관리(/admin) 들어갈 때 써요' $cur.adminPin 120
Add-Head '이메일로 받기 (안 쓰면 비워 두세요)'
$tMail   = Add-Field 'Apps Script 주소' '…/exec 로 끝나는 웹 앱 주소' $cur.mailUrl
$tToken  = Add-Field '이메일 비밀키' '' $cur.mailToken 220
$gen = New-Object System.Windows.Forms.Button; $gen.Text = '새로 만들기'; $gen.Location = New-Object System.Drawing.Point(432, ($y - 35)); $gen.Size = New-Object System.Drawing.Size(103, 28)
$gen.Add_Click({ $tToken.Text = New-Secret }); $form.Controls.Add($gen)

$note = New-Object System.Windows.Forms.Label
$note.Text = "저장하면 이 컴퓨터의 picbox 폴더 안 파일에 한 번에 들어가요.`n그다음 웹에 다시 올려야(배포) 손님용 페이지와 태블릿에 적용돼요."
$note.Location = New-Object System.Drawing.Point(20, ($y + 6)); $note.AutoSize = $true; $note.ForeColor = [System.Drawing.Color]::DimGray
$form.Controls.Add($note)

$ok = New-Object System.Windows.Forms.Button; $ok.Text = '저장'; $ok.Size = New-Object System.Drawing.Size(110, 34); $ok.Location = New-Object System.Drawing.Point(305, 470)
$cancel = New-Object System.Windows.Forms.Button; $cancel.Text = '닫기'; $cancel.Size = New-Object System.Drawing.Size(110, 34); $cancel.Location = New-Object System.Drawing.Point(425, 470)
$cancel.DialogResult = 'Cancel'; $form.CancelButton = $cancel; $form.AcceptButton = $ok
$form.Controls.Add($ok); $form.Controls.Add($cancel)

function Show-Err($msg) { [void][System.Windows.Forms.MessageBox]::Show($form, $msg, 'picbox 설정하기', 'OK', 'Warning') }

$ok.Add_Click({
  $v = [ordered]@{
    cloud = $tCloud.Text.Trim(); preset = $tPreset.Text.Trim(); site = $tSite.Text.Trim().TrimEnd('/')
    adminPin = $tPin.Text.Trim(); mailUrl = $tMail.Text.Trim(); mailToken = $tToken.Text.Trim()
  }
  # 배치 파일과 코드 안에 들어가는 값이라 쓸 수 있는 글자를 좁혀요
  if ($v.cloud -and $v.cloud -notmatch '^[A-Za-z0-9_-]+$') { Show-Err '클라우드 이름은 영어, 숫자, -, _ 만 쓸 수 있어요.'; return }
  if ($v.preset -and $v.preset -notmatch '^[A-Za-z0-9_-]+$') { Show-Err '업로드 프리셋 이름은 영어, 숫자, -, _ 만 쓸 수 있어요.'; return }
  if ($v.site -and $v.site -notmatch '^https?://[A-Za-z0-9._~:/-]+$') { Show-Err "사이트 주소를 확인해 주세요.`n예: https://내사이트.vercel.app"; return }
  if (-not $v.adminPin) { $v.adminPin = '0000' }
  if ($v.adminPin -notmatch '^[A-Za-z0-9]{1,30}$') { Show-Err '관리 페이지 비밀번호는 영어와 숫자만 쓸 수 있어요.'; return }
  if ($v.mailUrl -and $v.mailUrl -notmatch '^https://script\.google\.com/\S+/exec$') { Show-Err "Apps Script 주소는 https://script.google.com/ 으로 시작하고 /exec 로 끝나야 해요."; return }
  if ($v.mailToken -and $v.mailToken -notmatch '^[A-Za-z0-9_-]+$') { Show-Err '이메일 비밀키는 영어, 숫자, -, _ 만 쓸 수 있어요. "새로 만들기"를 눌러 보세요.'; return }
  if ($v.mailUrl -and -not $v.mailToken) { $v.mailToken = New-Secret; $tToken.Text = $v.mailToken }

  $done = @()
  try {
    # 1) config.js: 포토부스, 손님용 페이지, 프레임 만들기, 프레임 관리가 읽는 파일
    $json = ($v | ConvertTo-Json -Compress)
    $text = "// picbox 설정: 설정하기.bat을 실행하면 이 파일을 채워 줘요. 직접 고쳐도 돼요.`r`n// 포토부스, 손님용 페이지, 프레임 만들기, 프레임 관리가 모두 이 값을 읽어요.`r`nwindow.PICBOX = $json;`r`n"
    [IO.File]::WriteAllText($conf, $text, $utf8); $done += 'viewer\app\config.js'

    # 2) 태블릿에서 켜는 파일의 SITE
    if ($v.site) {
      foreach ($b in $bats) { if (Test-Path $b) {
        $s = [IO.File]::ReadAllText($b, [Text.Encoding]::ASCII)
        $s = [regex]::Replace($s, '(?m)^set "SITE=[^"\r\n]*"', ('set "SITE=' + $v.site + '/app"'))
        [IO.File]::WriteAllText($b, $s, [Text.Encoding]::ASCII); $done += $b.Substring($root.Length + 1)
      } }
    }

    # 3) 이메일 Apps Script 코드의 SECRET, VIEWER
    if ((Test-Path $gs) -and ($v.mailToken -or $v.site)) {
      $s = [IO.File]::ReadAllText($gs, $utf8)
      if ($v.mailToken) { $s = [regex]::Replace($s, "(?m)^const SECRET = '[^']*';", "const SECRET = '$($v.mailToken)';") }
      if ($v.site) { $s = [regex]::Replace($s, "(?m)^const VIEWER = '[^']*';", "const VIEWER = '$($v.site)/';") }
      [IO.File]::WriteAllText($gs, $s, $utf8); $done += 'apps-script\Code.gs'
    }
  } catch { Show-Err ("저장하다가 문제가 생겼어요.`n" + $_.Exception.Message); return }

  $msg = "저장했어요.`n`n" + (($done | ForEach-Object { "  • $_" }) -join "`n") + "`n`n이제 할 일:`n  • 웹에 다시 올리기(배포)"
  if ($v.site) { $msg += "`n  • 태블릿에 start_photobooth.bat 새로 넣기" }
  if ($v.mailUrl) { $msg += "`n  • apps-script\Code.gs를 Apps Script에 다시 붙여넣고 새 버전으로 배포" }
  [void][System.Windows.Forms.MessageBox]::Show($form, $msg, 'picbox 설정하기', 'OK', 'Information')
  $form.Close()
})

if ($env:PICBOX_SETUP_TEST) {
  # 자동 테스트용: 값을 넣고 저장 버튼을 누른 뒤 창을 닫아요
  $t = $env:PICBOX_SETUP_TEST | ConvertFrom-Json
  $form.Add_Shown({
    $tCloud.Text = $t.cloud; $tPreset.Text = $t.preset; $tSite.Text = $t.site; $tPin.Text = $t.adminPin; $tMail.Text = $t.mailUrl; $tToken.Text = $t.mailToken
    $timer = New-Object System.Windows.Forms.Timer; $timer.Interval = 300
    $timer.Add_Tick({ $timer.Stop(); [System.Windows.Forms.SendKeys]::SendWait('{ENTER}') }); $timer.Start()
    if ($env:PICBOX_SETUP_SHOT) { $form.Refresh(); $bmp = New-Object System.Drawing.Bitmap($form.Width, $form.Height); $form.DrawToBitmap($bmp, (New-Object System.Drawing.Rectangle(0, 0, $form.Width, $form.Height))); $bmp.Save($env:PICBOX_SETUP_SHOT) }
    $close = New-Object System.Windows.Forms.Timer; $close.Interval = 5000; $close.Add_Tick({ $close.Stop(); $form.Close() }); $close.Start()
    $ok.PerformClick()
  })
}
[void]$form.ShowDialog()

# Photobooth: pick the printer for kiosk printing, and set the kiosk Chrome profile's download folder to Documents\<photobooth images>
# and turn off the "where to save" question, so photos save without any permission dialog.
# Runs from start_photobooth.bat before Chrome starts. ASCII only (Korean text is base64 / char codes).
#
# Printer: kiosk printing (--kiosk-printing) has no print dialog, so Chrome prints to the printer it remembers
# for this profile. A small window lists the printers and we write the choice into Chrome's remembered print settings.
# -Watch: a hidden helper that runs while the booth is open. When the booth's settings button "printer change"
# saves a file named pb-printer-change*.txt into the photo folder, it shows the same window, then restarts the booth.
param([string]$ProfileDir = (Join-Path $env:LOCALAPPDATA 'PhotoboothProfile'), [switch]$Watch)
$ErrorActionPreference = 'Stop'

# Korean text is stored as base64 UTF-8 so this file stays ASCII
function U([string]$s) { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($s)) }

# Documents\(photobooth images)
$name = -join [char[]](0xD3EC,0xD1A0,0xBD80,0xC2A4,0xC774,0xBBF8,0xC9C0)
$dir = Join-Path ([Environment]::GetFolderPath('MyDocuments')) $name
$prefDir = Join-Path $ProfileDir 'Default'
$pref = Join-Path $prefDir 'Preferences'

function Ensure-Obj($o, [string]$key) {
  if (-not ($o.PSObject.Properties.Name -contains $key)) { $o | Add-Member -NotePropertyName $key -NotePropertyValue (New-Object PSObject) }
  return $o.$key
}
function Set-Prop($o, [string]$key, $val) {
  if ($o.PSObject.Properties.Name -contains $key) { $o.$key = $val } else { $o | Add-Member -NotePropertyName $key -NotePropertyValue $val }
}
function Read-Prefs {
  New-Item -ItemType Directory -Force -Path $prefDir | Out-Null
  if (Test-Path $pref) { return ([IO.File]::ReadAllText($pref) | ConvertFrom-Json) }
  return (New-Object PSObject)
}
function Write-Prefs($j) {
  $out = $j | ConvertTo-Json -Depth 100 -Compress
  # UTF-8 without BOM (Chrome does not like a BOM)
  [IO.File]::WriteAllText($pref, $out, (New-Object System.Text.UTF8Encoding($false)))
}

# $auto: seconds before it starts by itself (0 = wait). $canCancel: show a cancel button (returns $null).
function Show-PrinterPicker([string[]]$names, [string]$pick, [int]$auto, [bool]$canCancel) {
  if ($env:PB_TEST_PICK) { return $env:PB_TEST_PICK }  # for testing without the window
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $f = New-Object Windows.Forms.Form
  $f.Text = U '7ZSE66aw7YSwIOqzoOultOq4sA=='
  $f.StartPosition = 'CenterScreen'; $f.TopMost = $true; $f.ShowInTaskbar = $true
  $f.FormBorderStyle = 'FixedDialog'; $f.MaximizeBox = $false; $f.MinimizeBox = $false; $f.ControlBox = $false
  $f.ClientSize = New-Object Drawing.Size(600, 440)
  $f.Font = New-Object Drawing.Font('Malgun Gothic', 12)
  $lab = New-Object Windows.Forms.Label
  $lab.Text = U '7Y+s7Yag67aA7IqkIOyCrOynhOydhCDsnbjsh4TtlaAg7ZSE66aw7YSw66W8IOqzqOudvCDso7zshLjsmpQu'
  $lab.SetBounds(20, 16, 560, 34)
  $lb = New-Object Windows.Forms.ListBox
  $lb.Font = New-Object Drawing.Font('Malgun Gothic', 16)
  $lb.IntegralHeight = $false
  $lb.SetBounds(20, 56, 560, 260)
  foreach ($n in $names) { [void]$lb.Items.Add($n) }
  $lb.SelectedItem = $pick
  $cd = New-Object Windows.Forms.Label
  $cd.ForeColor = [Drawing.Color]::DimGray
  $ok = New-Object Windows.Forms.Button
  $ok.Text = U '7J20IO2UhOumsO2EsOuhnCDsi5zsnpE='
  $ok.Font = New-Object Drawing.Font('Malgun Gothic', 15, [Drawing.FontStyle]::Bold)
  $ok.SetBounds(360, 332, 220, 88)
  $ok.DialogResult = [Windows.Forms.DialogResult]::OK
  $f.AcceptButton = $ok
  $f.Controls.AddRange(@($lab, $lb, $cd, $ok))
  if ($canCancel) {
    $no = New-Object Windows.Forms.Button
    $no.Text = U '7Leo7IaM'
    $no.SetBounds(220, 332, 130, 88)
    $no.DialogResult = [Windows.Forms.DialogResult]::Cancel
    $f.CancelButton = $no
    $f.Controls.Add($no)
    $cd.SetBounds(20, 336, 190, 80)
  } else {
    $cd.SetBounds(20, 344, 330, 60)
  }
  $t = New-Object Windows.Forms.Timer
  $t.Interval = 1000
  if ($auto -gt 0) {
    $fmt = U 'ezB97LSIIOuSpOyXkCDsnpDrj5nsnLzroZwg7Iuc7J6R7ZW07JqULgrri6Trpbgg7ZSE66aw7YSw66W8IOuIhOultOuptCDrqYjstrDsmpQu'
    $script:pbLeft = $auto
    $cd.Text = $fmt -f $script:pbLeft
    $t.Add_Tick({
      $script:pbLeft--
      if ($script:pbLeft -le 0) { $t.Stop(); $f.DialogResult = [Windows.Forms.DialogResult]::OK; $f.Close() }
      else { $cd.Text = $fmt -f $script:pbLeft }
    })
    $stop = { $t.Stop(); $cd.Text = '' }
    $lb.Add_MouseDown($stop)
    $lb.Add_KeyDown($stop)
  } else {
    $cd.Text = U '6rOg66W066m0IO2PrO2GoOu2gOyKpOqwgCDri6Tsi5wg7Lyc7KC47JqULg=='
  }
  $lb.Add_DoubleClick({ $f.DialogResult = [Windows.Forms.DialogResult]::OK; $f.Close() })
  $f.Add_Shown({ $f.Activate(); $f.BringToFront(); if ($auto -gt 0) { $t.Start() } })
  $r = $f.ShowDialog()
  $t.Stop(); $t.Dispose()
  $res = $null
  if ($r -eq [Windows.Forms.DialogResult]::OK) { $res = if ($lb.SelectedItem) { [string]$lb.SelectedItem } else { $pick } }
  $f.Dispose()
  return $res
}

# Shows the window and writes the choice into $j. Returns the chosen printer name, or $null.
function Choose-Printer($j, [int]$auto, [bool]$canCancel) {
  $printers = @(Get-CimInstance Win32_Printer | Sort-Object -Property @{e={ -not ($_.Name -match 'SELPHY') }}, @{e={ -not $_.Default }}, Name)
  if ($printers.Count -eq 0) { return $null }
  $sticky = Ensure-Obj (Ensure-Obj $j 'printing') 'print_preview_sticky_settings'
  $state = $null
  if (($sticky.PSObject.Properties.Name -contains 'appState') -and $sticky.appState) { try { $state = $sticky.appState | ConvertFrom-Json } catch { $state = $null } }
  if (-not $state) { $state = New-Object PSObject -Property @{ version = 2 } }
  $names = @($printers | ForEach-Object { [string]$_.Name })
  $last = $null
  if (($state.PSObject.Properties.Name -contains 'recentDestinations') -and @($state.recentDestinations).Count -gt 0) { $last = [string](@($state.recentDestinations)[0].id) }
  # Preselected: last choice > a printer named SELPHY > Windows default
  $pick = $null
  if ($last -and ($names -contains $last)) { $pick = $last }
  if (-not $pick) { $pick = $names | Where-Object { $_ -match 'SELPHY' } | Select-Object -First 1 }
  if (-not $pick) { $pick = ($printers | Where-Object { $_.Default } | Select-Object -First 1).Name }
  if (-not $pick) { $pick = $names[0] }
  $chosen = Show-PrinterPicker $names $pick $auto $canCancel
  if (-not $chosen) { return $null }
  $dest = New-Object PSObject -Property ([ordered]@{ id = $chosen; origin = 'local'; account = ''; capabilities = ''; displayName = $chosen; extensionId = ''; extensionName = '' })
  Set-Prop $state 'recentDestinations' @($dest)
  if (-not ($state.PSObject.Properties.Name -contains 'version')) { Set-Prop $state 'version' 2 }
  Set-Prop $sticky 'appState' ($state | ConvertTo-Json -Depth 20 -Compress)
  return $chosen
}

# Writes a printer name into $j without showing the window
function Choose-PrinterSilently($j, [string]$chosen) {
  $sticky = Ensure-Obj (Ensure-Obj $j 'printing') 'print_preview_sticky_settings'
  $state = $null
  if (($sticky.PSObject.Properties.Name -contains 'appState') -and $sticky.appState) { try { $state = $sticky.appState | ConvertFrom-Json } catch { $state = $null } }
  if (-not $state) { $state = New-Object PSObject -Property @{ version = 2 } }
  $dest = New-Object PSObject -Property ([ordered]@{ id = $chosen; origin = 'local'; account = ''; capabilities = ''; displayName = $chosen; extensionId = ''; extensionName = '' })
  Set-Prop $state 'recentDestinations' @($dest)
  Set-Prop $sticky 'appState' ($state | ConvertTo-Json -Depth 20 -Compress)
  return $chosen
}

# ---------- hidden helper: "printer change" from the booth settings ----------
function Get-BoothProcs {
  $needle = '--user-data-dir=' + $ProfileDir
  @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' or Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($needle) })
}
if ($Watch) {
  $created = $false
  $mutex = New-Object Threading.Mutex($true, 'Local\PhotoboothPrinterWatch', [ref]$created)
  if (-not $created) { exit 0 }
  try {
    $seen = $false; $waited = 0
    while ($true) {
      Start-Sleep -Milliseconds 1500
      $procs = Get-BoothProcs
      $main = $procs | Where-Object { $_.CommandLine -notmatch '--type=' } | Select-Object -First 1
      if (-not $main) {
        if ($seen) { break }
        $waited += 1.5; if ($waited -gt 120) { break }
        continue
      }
      $seen = $true
      $flags = @(Get-ChildItem -Path $dir -Filter 'pb-printer-change*.txt' -ErrorAction SilentlyContinue)
      if ($flags.Count -eq 0) { continue }
      $flags | Remove-Item -Force -ErrorAction SilentlyContinue
      $cmd = [string]$main.CommandLine
      $exe = [string]$main.ExecutablePath
      # arguments = command line without the program path
      if ($cmd.StartsWith('"')) { $args2 = $cmd.Substring($cmd.IndexOf('"', 1) + 1).Trim() } else { $sp = $cmd.IndexOf(' '); $args2 = if ($sp -gt 0) { $cmd.Substring($sp + 1) } else { '' } }
      $j = Read-Prefs
      $probe = Choose-Printer $j 0 $true
      if (-not $probe) { continue }
      # Close the booth, save the choice (Chrome rewrites Preferences when it closes), start it again
      Get-BoothProcs | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} }
      for ($i = 0; $i -lt 40 -and (Get-BoothProcs).Count -gt 0; $i++) { Start-Sleep -Milliseconds 250 }
      Start-Sleep -Milliseconds 500
      $j = Read-Prefs
      [void](Choose-PrinterSilently $j $probe)
      $p = Ensure-Obj $j 'profile'
      Set-Prop $p 'exit_type' 'Normal'
      Set-Prop $p 'exited_cleanly' $true
      Write-Prefs $j
      Start-Process -FilePath $exe -ArgumentList $args2
      $seen = $false; $waited = 0
    }
  } finally { $mutex.ReleaseMutex(); $mutex.Dispose() }
  exit 0
}

# ---------- normal start (before Chrome opens) ----------
try {
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  $j = Read-Prefs
  $d = Ensure-Obj $j 'download'
  Set-Prop $d 'default_directory' $dir
  Set-Prop $d 'prompt_for_download' $false
  Set-Prop $d 'directory_upgrade' $true
  # Also remember for "Save as" dialogs
  Set-Prop (Ensure-Obj $j 'savefile') 'default_directory' $dir

  # Allow several downloads in a row from the photobooth page (photo + video) without the "download multiple files" question
  $ts = [string]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() * 1000 + 11644473600000000)
  $ad = Ensure-Obj (Ensure-Obj (Ensure-Obj (Ensure-Obj $j 'profile') 'content_settings') 'exceptions') 'automatic_downloads'
  Set-Prop $ad 'file:///*,*' (New-Object PSObject -Property @{ last_modified = $ts; setting = 1 })

  # Old "printer change" requests left over from last time
  Get-ChildItem -Path $dir -Filter 'pb-printer-change*' -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

  try {
    $chosen = Choose-Printer $j 10 $false
    if ($chosen) { Write-Output ("printer: " + $chosen) }
  } catch {
    Write-Output ("printer: skipped (" + $_.Exception.Message + ")")
  }

  Write-Prefs $j
  Write-Output "download folder: ok"
} catch {
  Write-Output ("download folder: skipped (" + $_.Exception.Message + ")")
}

# Start the hidden helper for the booth's "printer change" button (it ends when the booth closes)
try {
  Start-Process -FilePath 'powershell.exe' -WindowStyle Hidden -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', ('"' + $PSCommandPath + '"'), '-ProfileDir', ('"' + $ProfileDir + '"'), '-Watch')
} catch {}

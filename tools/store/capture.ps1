<#
  Xuất bộ ảnh gian hàng ra tools/store/out/.

      powershell -ExecutionPolicy Bypass -File .\capture.ps1
      powershell -ExecutionPolicy Bypass -File .\capture.ps1 -Lang en

  Cách làm: mở shots.html bằng Chrome ở chế độ không giao diện, mỗi lần một
  tấm (?only=<id>), cỡ cửa sổ đặt đúng bằng cỡ ảnh cần. Ảnh ra không phải cắt
  tay, không lệch pixel nào, và chụp lại cả bộ sau khi sửa một chữ mất 15 giây.

  Chụp ở gấp đôi kích thước rồi thu về: chữ mảnh và viền 1px trông sắc hơn hẳn
  so với chụp thẳng ở cỡ thật.
#>

param(
  [ValidateSet('vi', 'en')]
  [string]$Lang = 'vi'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$page = Join-Path $here 'shots.html'
$out  = Join-Path $here (Join-Path 'out' $Lang)

# Chrome ở đâu: thử các chỗ quen thuộc, rồi mới tới PATH.
$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $chrome) { $chrome = (Get-Command chrome.exe -ErrorAction SilentlyContinue).Source }
if (-not $chrome) { throw "Khong tim thay chrome.exe. Sua duong dan trong capture.ps1." }

New-Item -ItemType Directory -Force -Path $out | Out-Null

# Hồ sơ tạm riêng. Dùng chung hồ sơ với Chrome đang mở thì lệnh chụp thoát
# ngay lập tức mà không báo gì và không sinh ra file nào.
$profile = Join-Path $env:TEMP ("lock-chrome-shots-" + [guid]::NewGuid().ToString('N'))

# id, rộng, cao. id phải trùng id của tấm trong shots.html.
$assets = @(
  @{ id = 'shot-1';  w = 1280; h = 800 },
  @{ id = 'shot-2';  w = 1280; h = 800 },
  @{ id = 'shot-3';  w = 1280; h = 800 },
  @{ id = 'shot-4';  w = 1280; h = 800 },
  @{ id = 'shot-5';  w = 1280; h = 800 },
  @{ id = 'tile';    w = 440;  h = 280 },
  @{ id = 'marquee'; w = 1400; h = 560 },
  @{ id = 'ico-128'; w = 128;  h = 128 },
  @{ id = 'ico-48';  w = 48;   h = 48  },
  @{ id = 'ico-32';  w = 32;   h = 32  },
  @{ id = 'ico-16';  w = 16;   h = 16  }
)

function Resize-Png {
  param([string]$Path, [int]$W, [int]$H)

  $src = [System.Drawing.Image]::FromFile($Path)
  try {
    if ($src.Width -eq $W -and $src.Height -eq $H) { return }
    $bmp = New-Object System.Drawing.Bitmap $W, $H
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode   = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $W, $H))
    $g.Dispose()
  } finally {
    $src.Dispose()
  }

  # Ghi ra file tạm rồi mới thay: ghi đè thẳng lên file System.Drawing vừa mở
  # là lỗi "file đang được dùng bởi tiến trình khác".
  $tmp = "$Path.tmp.png"
  $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Move-Item -Force $tmp $Path
}

Write-Host "Chrome : $chrome"
Write-Host "Ra     : $out`n"

foreach ($a in $assets) {
  $file = Join-Path $out ($a.id + '.png')
  $url  = "file:///" + ($page -replace '\\', '/') + "?lang=$Lang&only=" + $a.id

  $args = @(
    '--headless=new'
    '--disable-gpu'
    '--hide-scrollbars'
    # shots.html nạp font của theme từ ../../src/theme/; Chrome chặn font giữa
    # hai file file:// nếu thiếu cờ này, và ảnh ra bằng font dự phòng.
    '--allow-file-access-from-files'
    '--force-device-scale-factor=2'
    "--user-data-dir=$profile"
    '--default-background-color=00000000'
    '--virtual-time-budget=2500'
    "--window-size=$($a.w),$($a.h)"
    "--screenshot=$file"
    $url
  )

  # Chrome bao "N bytes written" ra luong loi chu khong phai luong ra. Voi
  # ErrorActionPreference = Stop thi dong thong bao THANH CONG do lam dung ca
  # script, nen ha muc canh bao dung quanh mot lenh nay.
  $old = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  & $chrome @args 2>&1 | Out-Null
  $ErrorActionPreference = $old

  if (-not (Test-Path $file)) {
    Write-Host ("  HONG  {0}" -f $a.id) -ForegroundColor Red
    continue
  }

  Resize-Png -Path $file -W $a.w -H $a.h
  Write-Host ("  ok    {0,-9} {1}x{2}" -f $a.id, $a.w, $a.h) -ForegroundColor Green
}

Remove-Item -Recurse -Force $profile -ErrorAction SilentlyContinue

Write-Host "`nXong. Nam anh shot-*.png nop vao muc Screenshots, tile.png vao"
Write-Host "Small promo tile, marquee.png vao Marquee promo tile."
Write-Host "Bon file ico-*.png la bo bieu tuong moi: chep de len icons/ neu dung."

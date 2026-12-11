<#
  Dựng icons/icon16..128.png từ biểu trưng SVG của theme Quiet Signal.

      powershell -ExecutionPolicy Bypass -File .\tools\build-icons.ps1
      powershell -ExecutionPolicy Bypass -File .\tools\build-icons.ps1 -Svg ".\lock-chrome.svg"

  Cách làm: Chrome không giao diện vẽ SVG ở gấp 4 kích thước, nền trong suốt,
  rồi System.Drawing thu về đúng cỡ. Thu nhỏ từ ảnh lớn cho viền mảnh mịn hơn
  hẳn so với vẽ thẳng ở 16px.

  Mặc định đọc biểu trưng từ thư mục theme dùng chung (bản gốc). Sửa biểu
  trưng ở đó trước, rồi chạy lại script này. Cỡ 16 và 32 dùng bản nét dày
  (<tên>-sm.svg nằm cạnh file chính) nếu có, vì nét mảnh mất hẳn ở cỡ đó.
  Bản -sm phải khớp symbol mk-sm trong tools/store/shots.html.
#>

param(
  [string]$Svg = (Join-Path (Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))) 'quiet-signal\marks\lock-chrome.svg')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $Svg)) { throw "Khong thay file bieu trung: $Svg" }
$SvgSm = $Svg -replace '\.svg$', '-sm.svg'
if (-not (Test-Path $SvgSm)) { $SvgSm = $Svg }

$root  = Split-Path -Parent $PSScriptRoot
$icons = Join-Path $root 'icons'

$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $chrome) { throw "Khong tim thay chrome.exe." }

# Hồ sơ tạm riêng: dùng chung hồ sơ với Chrome đang mở thì lệnh chụp thoát ngay.
$tmp = Join-Path $env:TEMP ("qs-icons-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

$scale = 4

try {
  foreach ($size in 16, 32, 48, 128) {
    $big  = $size * $scale
    $file = if ($size -le 32) { $SvgSm } else { $Svg }
    $svgUri = ([System.Uri](Resolve-Path $file).Path).AbsoluteUri
    $page = Join-Path $tmp "icon-$size.html"
    $shot = Join-Path $tmp "icon-$size-big.png"
    Set-Content -Path $page -Encoding UTF8 -Value "<html><body style='margin:0;background:transparent'><img src='$svgUri' width='$big' height='$big' style='display:block'></body></html>"

    # Chrome ghi log rác ra stderr; PowerShell 5 với ErrorAction Stop coi đó là
    # lỗi và dừng script. Hạ tạm về Continue, kiểm kết quả bằng file ảnh bên dưới.
    $ErrorActionPreference = 'Continue'
    & $chrome --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files `
      --user-data-dir="$tmp\profile" --default-background-color=00000000 `
      --window-size="$big,$big" --screenshot="$shot" ([System.Uri]$page).AbsoluteUri 2>&1 | Out-Null
    $ErrorActionPreference = 'Stop'

    if (-not (Test-Path $shot)) { throw "Chrome khong chup duoc icon $size." }

    $src = [System.Drawing.Image]::FromFile($shot)
    $dst = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode  = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode    = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.DrawImage($src, 0, 0, $size, $size)
    $g.Dispose(); $src.Dispose()

    $out = Join-Path $icons "icon$size.png"
    $dst.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
    $dst.Dispose()
    Write-Host "  icon$size.png"
  }
}
finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}

Write-Host "Xong. Tai lai extension o chrome://extensions de thay icon moi."

# Draws the PNG icons in site\icons, the same design as icon.svg and the desktop app's icon: a blue
# square with a white percent sign (two dots and a slash).
#   icon-192.png, icon-512.png   rounded corners, for browsers and Android
#   icon-maskable-512.png        full square, sign at 75% so it stays inside the safe circle
#                                (Android crops the icon to its own shape)
#   apple-touch-icon.png         full square, 180 px (iOS rounds the corners itself)
# Rerun after changing the design:  powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
# ASCII-only on purpose: PowerShell 5.1 reads a BOM-less .ps1 as the ANSI codepage.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

function Write-Icon([string]$name, [int]$s, [double]$radius, [double]$scale) {
    $bmp = New-Object System.Drawing.Bitmap $s, $s, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    # Background: a rounded square (radius as a share of the side; 0 for a full square).
    $w = [single]$s
    $rect = New-Object System.Drawing.RectangleF 0, 0, $w, $w
    $top = [System.Drawing.Color]::FromArgb(255, 0x4a, 0x9d, 0xf2)
    $bottom = [System.Drawing.Color]::FromArgb(255, 0x17, 0x57, 0xac)
    $fill = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, $top, $bottom, ([single]60)
    if ($radius -gt 0) {
        $d = 2 * $w * $radius
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $path.AddArc(0, 0, $d, $d, 180, 90)
        $path.AddArc($w - $d, 0, $d, $d, 270, 90)
        $path.AddArc($w - $d, $w - $d, $d, $d, 0, 90)
        $path.AddArc(0, $w - $d, $d, $d, 90, 90)
        $path.CloseFigure()
        $g.FillPath($fill, $path)
    } else {
        $g.FillRectangle($fill, $rect)
    }

    # Percent sign, scaled about the center: slash from upper right to lower left, a dot on each side.
    $at = { param($f) [single]($w * (0.5 + ($f - 0.5) * $scale)) }
    $white = [System.Drawing.Color]::White
    $pen = New-Object System.Drawing.Pen $white, ([single]($w * 0.095 * $scale))
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawLine($pen, (& $at 0.68), (& $at 0.27), (& $at 0.32), (& $at 0.73))
    $dot = New-Object System.Drawing.SolidBrush $white
    $dr = [single]($w * 0.105 * $scale)
    $g.FillEllipse($dot, (& $at 0.34) - $dr, (& $at 0.34) - $dr, 2 * $dr, 2 * $dr)
    $g.FillEllipse($dot, (& $at 0.66) - $dr, (& $at 0.66) - $dr, 2 * $dr, 2 * $dr)

    $g.Dispose()
    $file = Join-Path $root "site\icons\$name"
    $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Wrote $file"
}

Write-Icon 'icon-192.png' 192 0.23 1.0
Write-Icon 'icon-512.png' 512 0.23 1.0
Write-Icon 'icon-maskable-512.png' 512 0 0.75
Write-Icon 'apple-touch-icon.png' 180 0 0.9

# NOMARA Resilient Local Development Server
$ports = @(5500, 5501, 5502, 8080, 8000)
$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$listener = $null
$activePrefix = $null
$activePort = $null

foreach ($p in $ports) {
    $prefix = "http://127.0.0.1:$p/"
    $testListener = New-Object System.Net.HttpListener
    $testListener.Prefixes.Add($prefix)
    try {
        $testListener.Start()
        $listener = $testListener
        $activePrefix = $prefix
        $activePort = $p
        break
    } catch {
        $testListener.Close()
    }
}

if (-not $listener) {
    Write-Error "Could not bind to any of the candidate ports: $($ports -join ', ')"
    exit 1
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " NOMARA LUXURY STOREFRONT LOCAL SERVER RUNNING" -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " Storefront:       $activePrefix" -ForegroundColor Green
Write-Host " Admin Portal:     ${activePrefix}admin.html" -ForegroundColor Green
Write-Host " Admin Login:      ${activePrefix}admin-login.html" -ForegroundColor Green
Write-Host " Claude Prototype: ${activePrefix}NOMARA%20%E2%80%93%20Adorn%20Your%20Essence%20(1).html" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Press Ctrl+C in this console to stop the server.`n"

# Optionally launch browser if run directly by user
if ($env:NOMARA_NO_BROWSER -ne "1") {
    try {
        Start-Process $activePrefix
    } catch {}
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".ico"  = "image/x-icon"
    ".txt"  = "text/plain; charset=utf-8"
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $relPath = $request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($relPath)) {
            $relPath = "index.html"
        }

        # URL decode path
        $decodedPath = [System.Uri]::UnescapeDataString($relPath)
        $filePath = Join-Path $baseDir $decodedPath

        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.AddHeader("Access-Control-Allow-Origin", "*")
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $decodedPath")
            $response.ContentLength64 = $errBytes.Length
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} finally {
    $listener.Close()
}

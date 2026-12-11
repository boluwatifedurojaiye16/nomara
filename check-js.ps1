$content = Get-Content -Path 'admin.html' -Raw
$scriptTags = [regex]::Matches($content, '(?s)<script(?:\s[^>]*)?>(.*?)</script>')
Write-Output "Found $($scriptTags.Count) script tags."
$i = 0
foreach ($match in $scriptTags) {
    $i++
    $src = $match.Groups[1].Value.Trim()
    Write-Output "Script tag $i length: $($src.Length)"
    if ($src.Length -gt 100) {
        # Save to temp file for analysis
        Set-Content -Path "admin-script-$i.js" -Value $src
        Write-Output "Saved to admin-script-$i.js"
    }
}

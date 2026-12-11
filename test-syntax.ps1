$code = Get-Content -Path 'admin-script-3.js' -Raw

$curlyOpen = ($code.ToCharArray() | Where-Object { $_ -eq '{' }).Count
$curlyClose = ($code.ToCharArray() | Where-Object { $_ -eq '}' }).Count
$roundOpen = ($code.ToCharArray() | Where-Object { $_ -eq '(' }).Count
$roundClose = ($code.ToCharArray() | Where-Object { $_ -eq ')' }).Count
$squareOpen = ($code.ToCharArray() | Where-Object { $_ -eq '[' }).Count
$squareClose = ($code.ToCharArray() | Where-Object { $_ -eq ']' }).Count

Write-Output "Curly braces: { = $curlyOpen, } = $curlyClose (diff: $($curlyOpen - $curlyClose))"
Write-Output "Parentheses: ( = $roundOpen, ) = $roundClose (diff: $($roundOpen - $roundClose))"
Write-Output "Square brackets: [ = $squareOpen, ] = $squareClose (diff: $($squareOpen - $squareClose))"

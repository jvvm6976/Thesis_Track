$ErrorActionPreference = 'Stop'
$target = Join-Path $PSScriptRoot '.env'
if (Test-Path -LiteralPath $target) { Write-Output '.env already exists'; exit 0 }
function New-ThesisSecret([int]$size) {
    $data = New-Object byte[] $size
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($data) } finally { $rng.Dispose() }
    return [BitConverter]::ToString($data).Replace('-', '').ToLowerInvariant()
}
$config = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '.env.example'))
foreach ($key in 'POSTGRES_PASSWORD', 'MINIO_SECRET_KEY', 'JWT_SECRET') {
    $config = $config.Replace("$key=", "$key=$(New-ThesisSecret 32)")
}
$config = $config.Replace("DEMO_PASSWORD=", "DEMO_PASSWORD=Thesis-$(New-ThesisSecret 5)")
[IO.File]::WriteAllText($target, $config)
Write-Output 'Created .env'

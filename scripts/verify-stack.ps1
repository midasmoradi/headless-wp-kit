param(
    [string]$WordPressPort = "8080",
    [string]$BridgePort = "8081",
    [string]$NextPort = "3000"
)

$ErrorActionPreference = "Stop"

function Test-Endpoint {
    param([string]$Name, [string]$Url)
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 15
        Write-Host "[OK] $Name ($($response.StatusCode)) $Url" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "[FAIL] $Name $Url — $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

Write-Host "Headless WP Kit — stack verification" -ForegroundColor Cyan

$results = @(
    (Test-Endpoint "Bridge health" "http://localhost:$BridgePort/health"),
    (Test-Endpoint "Bridge OpenAPI" "http://localhost:$BridgePort/openapi.json"),
    (Test-Endpoint "WP GraphQL" "http://localhost:$WordPressPort/graphql"),
    (Test-Endpoint "Next.js home" "http://localhost:$NextPort")
)

if ($results -contains $false) {
    Write-Host "`nSome checks failed. Run: docker compose up --build" -ForegroundColor Yellow
    exit 1
}

Write-Host "`nAll checks passed." -ForegroundColor Green
exit 0

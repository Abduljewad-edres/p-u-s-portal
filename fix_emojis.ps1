$files = @(
    "e-commerce-cart/src/pages/AdminDashboard.jsx",
    "e-commerce-cart/src/pages/StudentDashboard.jsx",
    "e-commerce-cart/src/pages/TeacherDashboard.jsx"
)

foreach ($f in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($f)
    $content = [System.Text.Encoding]::UTF8.GetString($bytes)

    # Replace mojibake sequences with correct emojis
    $content = $content -replace [regex]::Escape("ðŸ"Š"), "📊"
    $content = $content -replace [regex]::Escape("ðŸ›️"), "🏛️"
    $content = $content -replace [regex]::Escape("ðŸ"š"), "📚"
    $content = $content -replace [regex]::Escape("ðŸš¨"), "🚨"
    $content = $content -replace [regex]::Escape("âš™️"), "⚙️"
    $content = $content -replace [regex]::Escape("ðŸ"…"), "📅"
    $content = $content -replace [regex]::Escape("ðŸ"Œ"), "📌"
    $content = $content -replace [regex]::Escape("â†'"), "→"
    $content = $content -replace [regex]::Escape("âœ…"), "✅"
    $content = $content -replace [regex]::Escape("ðŸ"‹"), "📋"
    $content = $content -replace [regex]::Escape("ðŸ"ˆ"), "📈"

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($f, $content, $utf8NoBom)
    Write-Host "Fixed: $f"
}

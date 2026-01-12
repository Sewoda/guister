# Script pour supprimer définitivement les badges de stock
$file = "index-bvdcmnvg.js"

Write-Host "=== Suppression des badges de stock ===" -ForegroundColor Cyan

# Créer une sauvegarde si elle n'existe pas
if (-not (Test-Path "$file.original")) {
    Copy-Item $file "$file.original"
    Write-Host "[OK] Sauvegarde créée: $file.original" -ForegroundColor Green
}

# Lire le contenu
$content = Get-Content $file -Raw -Encoding UTF8

Write-Host "[INFO] Taille du fichier: $($content.Length) caractères" -ForegroundColor Yellow

# Compter les occurrences avant modification
$beforeCount = ([regex]::Matches($content, 'En stock')).Count
Write-Host "[INFO] Occurrences de 'En stock' trouvées: $beforeCount" -ForegroundColor Yellow

# Remplacements pour supprimer l'affichage du stock
# Pattern 1: Remplacer le texte d'affichage "En stock" par une chaîne vide
$content = $content -replace '"in-stock":"in stock"', '"in-stock":""'
$content = $content -replace '"en stock"', '""'
$content = $content -replace "'en stock'", "''"
$content = $content -replace '"En stock"', '""'
$content = $content -replace "'En stock'", "''"

# Pattern 2: Supprimer les templates qui affichent le stock (ex: `${stockQuantity} En stock`)
$content = $content -replace '\$\{[^}]*stockQuantity[^}]*\}\s*En stock', ''
$content = $content -replace '\$\{[^}]*stockQuantity[^}]*\}\s*en stock', ''

# Pattern 3: Supprimer les concaténations de stock
$content = $content -replace 'stockQuantity\+"\s*En stock"', '""'
$content = $content -replace 'stockQuantity\+"\s*en stock"', '""'

# Sauvegarder
$content | Set-Content $file -NoNewline -Encoding UTF8

# Vérifier les changements
$afterContent = Get-Content $file -Raw -Encoding UTF8
$afterCount = ([regex]::Matches($afterContent, 'En stock')).Count

Write-Host "`n=== Résultats ===" -ForegroundColor Cyan
Write-Host "[OK] Occurrences 'En stock' AVANT: $beforeCount" -ForegroundColor Yellow
Write-Host "[OK] Occurrences 'En stock' APRES: $afterCount" -ForegroundColor Green
Write-Host "[OK] Modifications appliquées avec succès!" -ForegroundColor Green
Write-Host "`n[INFO] Rechargez la page dans votre navigateur (Ctrl+R)" -ForegroundColor Cyan

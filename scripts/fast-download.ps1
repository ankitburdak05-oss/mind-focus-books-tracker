$brain = "C:\Users\ram\.gemini\antigravity\brain\aa69dcbb-8cf1-4ff1-bef7-c97eec82f71f"
$desktop = "C:\Users\ram\Desktop"

$exeUrl = "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/vv0.0.98/MindFocusBooks-Portable-v0.0.98.exe"
$apkUrl = "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/vv0.0.98/MindFocusBooks-Native.apk"

Write-Host "Downloading EXE via curl..."
curl.exe -L -o "$brain\MindFocusBooks-Portable-v0.0.98.exe" "$exeUrl"

Write-Host "Downloading APK via curl..."
curl.exe -L -o "$brain\MindFocusBooks-v0.0.98.apk" "$apkUrl"

Write-Host "Copying to Desktop..."
Copy-Item -Path "$brain\MindFocusBooks-Portable-v0.0.98.exe" -Destination "$desktop\Mind Focus Books.exe" -Force
Unblock-File -Path "$desktop\Mind Focus Books.exe"

Write-Host "Cleaning Desktop duplicate apps..."
Get-ChildItem -Path $desktop -Filter "*Mind*Focus*.exe" | Where-Object { $_.Name -ne "Mind Focus Books.exe" } | ForEach-Object {
    Write-Host "Removing extra desktop file: $($_.FullName)"
    Remove-Item $_.FullName -Force
}

Write-Host "FINAL DESKTOP STATE:"
Get-ChildItem -Path $desktop -Filter "*Mind*Focus*" | Select-Object Name, Length
Write-Host "ALL DONE SUCCESSFULLY!"

$brain = "C:\Users\ram\.gemini\antigravity\brain\aa69dcbb-8cf1-4ff1-bef7-c97eec82f71f"
$desktop = "C:\Users\ram\Desktop"

$exeUrl = "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/vv0.0.98/MindFocusBooks-Portable-v0.0.98.exe"
$apkUrl = "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/vv0.0.98/MindFocusBooks-Native.apk"

Write-Host "Downloading Portable EXE to brain..."
Invoke-WebRequest -Uri $exeUrl -OutFile "$brain\MindFocusBooks-Portable-v0.0.98.exe"

Write-Host "Downloading APK to brain..."
Invoke-WebRequest -Uri $apkUrl -OutFile "$brain\MindFocusBooks-v0.0.98.apk"

Write-Host "Updating Desktop Mind Focus Books.exe..."
Copy-Item -Path "$brain\MindFocusBooks-Portable-v0.0.98.exe" -Destination "$desktop\Mind Focus Books.exe" -Force
Unblock-File -Path "$desktop\Mind Focus Books.exe"

Write-Host "Cleaning Desktop of any duplicate/old mind focus apps..."
Get-ChildItem -Path $desktop -Filter "*Mind*Focus*.exe" | Where-Object { $_.Name -ne "Mind Focus Books.exe" } | ForEach-Object {
    Write-Host "Removing extra desktop file: $($_.FullName)"
    Remove-Item $_.FullName -Force
}

Write-Host "Desktop items check:"
Get-ChildItem -Path $desktop -Filter "*Mind*Focus*" | Select-Object Name, Length

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// 1. package.json
const pkgPath = path.join(root, 'package.json');
let pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = '0.1.00';
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('package.json updated to 0.1.00');

// 2. android/app/build.gradle
const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode 8600');
  gradle = gradle.replace(/versionName\s+["'][^"']+["']/, 'versionName "0.1.00"');
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log('android/app/build.gradle updated to versionCode 8600, versionName 0.1.00');
}

// 3. app.js
const appPath = path.join(root, 'app.js');
let appCode = fs.readFileSync(appPath, 'utf8');
appCode = appCode.replace(/const\s+CURRENT_APP_VERSION\s*=\s*['"]v?0\.0\.99['"]/, "const CURRENT_APP_VERSION = 'v0.1.00'");
appCode = appCode.replace(/let\s+CURRENT_APP_VERSION\s*=\s*['"]v?0\.0\.99['"]/, "let CURRENT_APP_VERSION = 'v0.1.00'");
appCode = appCode.replace(/CURRENT_APP_VERSION\s*=\s*['"]v?0\.0\.99['"]/g, "CURRENT_APP_VERSION = 'v0.1.00'");

// Fix activeRel in checkForAppUpdates so it supports Windows URLs properly
const oldActiveRel = `            version: 'v' + data.latest_version,

            name: 'Mind Focus Books v' + data.latest_version,

            apkDownloadUrl: data.download_url`;

const newActiveRel = `            version: data.latest_version.startsWith('v') ? data.latest_version : ('v' + data.latest_version),

            name: 'Mind Focus Books ' + data.latest_version,

            apkDownloadUrl: data.update_url_android || data.download_url,

            windowsPortableDownloadUrl: data.update_url_windows,

            windowsSetupDownloadUrl: data.update_url_windows`;

if (appCode.includes(oldActiveRel)) {
  appCode = appCode.replace(oldActiveRel, newActiveRel);
  console.log('activeRel in checkForAppUpdates enhanced for Windows .exe and Android .apk');
}

// Fix triggerInAppUpdate to guarantee Laptop gets .exe and Phone gets .apk
const oldTrigger = `  if (isWindows) {
    downloadUrl = (rel?.windowsSetupDownloadUrl) || (rel?.windowsPortableDownloadUrl) ||
      \`https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/\${targetVer}/MindFocusBooks-Setup-\${targetVer}.exe\`;
    fileName = \`MindFocusBooks-Setup-\${targetVer}.exe\`;
  } else {
    downloadUrl = (rel?.apkDownloadUrl) || (cfg?.download_url) ||
      \`https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/\${targetVer}/MindFocusBooks-Native.apk\`;
    fileName = 'MindFocusBooks-Native.apk';
  }`;

const newTrigger = `  if (isWindows) {
    downloadUrl = (rel?.windowsPortableDownloadUrl) || (rel?.windowsSetupDownloadUrl) || (cfg?.update_url_windows) ||
      \`https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/\${targetVer}/MindFocusBooks-Portable-\${targetVer}.exe\`;
    fileName = \`MindFocusBooks-Portable-\${targetVer}.exe\`;
  } else {
    downloadUrl = (rel?.apkDownloadUrl) || (cfg?.update_url_android) || (cfg?.download_url) ||
      \`https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/\${targetVer}/MindFocusBooks-Native.apk\`;
    fileName = 'MindFocusBooks-Native.apk';
  }`;

if (appCode.includes(oldTrigger)) {
  appCode = appCode.replace(oldTrigger, newTrigger);
  console.log('triggerInAppUpdate enhanced for Windows Portable .exe');
}

fs.writeFileSync(appPath, appCode, 'utf8');
console.log('app.js updated successfully');

// 4. index.html
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
html = html.replace(/Version 0\.0\.99/g, 'Version 0.1.00');
html = html.replace(/v0\.0\.99/g, 'v0.1.00');
fs.writeFileSync(htmlPath, html, 'utf8');
console.log('index.html version bumped to v0.1.00');

// 5. sw.js
const swPath = path.join(root, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/books-tracker-v\d+/g, 'books-tracker-v100');
  fs.writeFileSync(swPath, sw, 'utf8');
  console.log('sw.js updated to books-tracker-v100');
}

// 6. remote-config.json & remote-config.js
const rcJsonPath = path.join(root, 'remote-config.json');
const rcJsPath = path.join(root, 'remote-config.js');
const rcData = {
  "latest_version": "0.1.00",
  "min_supported_version": "v0.0.80",
  "critical_update": false,
  "changelog_hindi": "v0.1.00: Phone screen overflow fixed & Gmail Auto-Backup live! Laptop par Windows .exe aur Phone par Android .apk separate downloads.",
  "update_url_windows": "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/v0.1.00/MindFocusBooks-Portable-v0.1.00.exe",
  "update_url_android": "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/v0.1.00/MindFocusBooks-Native.apk",
  "timestamp": new Date().toISOString()
};
fs.writeFileSync(rcJsonPath, JSON.stringify(rcData, null, 2) + '\n', 'utf8');
fs.writeFileSync(rcJsPath, `// Remote Config Fallback for GitHub Pages & Local WebView
window.MIND_FOCUS_REMOTE_CONFIG = ${JSON.stringify(rcData, null, 2)};
`, 'utf8');
console.log('remote-config.json & remote-config.js updated');

// 7. broadcast-notice.json & broadcast-notice.js
const bnJsonPath = path.join(root, 'broadcast-notice.json');
const bnJsPath = path.join(root, 'broadcast-notice.js');
const bnData = {
  "id": "v0.1.00-release",
  "title": "🚀 Mind Focus Books v0.1.00 Live!",
  "message": "Phone screen layout fixed (zero overflow) & Gmail Auto-Backup live! Laptop par Windows .exe aur Phone par Android .apk separate downloads.",
  "type": "feature",
  "version": "v0.1.00",
  "date": new Date().toISOString().split('T')[0]
};
fs.writeFileSync(bnJsonPath, JSON.stringify(bnData, null, 2) + '\n', 'utf8');
fs.writeFileSync(bnJsPath, `// Broadcast Notice Fallback
window.MIND_FOCUS_BROADCAST_NOTICE = ${JSON.stringify(bnData, null, 2)};
`, 'utf8');
console.log('broadcast-notice.json & broadcast-notice.js updated');

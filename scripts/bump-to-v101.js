const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// 1. package.json
const pkgPath = path.join(root, 'package.json');
let pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = '0.1.01';
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('package.json updated to 0.1.01');

// 2. android/app/build.gradle
const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+[^\r\n]+/, 'versionCode System.getenv("GITHUB_RUN_NUMBER") ? (Integer.parseInt(System.getenv("GITHUB_RUN_NUMBER")) + 8590) : 9064');
  gradle = gradle.replace(/versionName\s+["'][^"']+["']/, 'versionName "0.1.01"');
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log('android/app/build.gradle updated to 0.1.01');
}

// 3. app.js
const appPath = path.join(root, 'app.js');
let appCode = fs.readFileSync(appPath, 'utf8');
appCode = appCode.replace(/CURRENT_APP_VERSION\s*=\s*['"]v?0\.1\.00['"]/g, "CURRENT_APP_VERSION = 'v0.1.01'");
fs.writeFileSync(appPath, appCode, 'utf8');
console.log('app.js updated to v0.1.01');

// 4. index.html
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
html = html.replace(/Version 0\.1\.00/g, 'Version 0.1.01');
html = html.replace(/v0\.1\.00/g, 'v0.1.01');
fs.writeFileSync(htmlPath, html, 'utf8');
console.log('index.html updated to v0.1.01');

// 5. sw.js
const swPath = path.join(root, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/books-tracker-v\d+/g, 'books-tracker-v101');
  fs.writeFileSync(swPath, sw, 'utf8');
  console.log('sw.js updated to books-tracker-v101');
}

// 6. remote-config.json & remote-config.js
const rcJsonPath = path.join(root, 'remote-config.json');
const rcJsPath = path.join(root, 'remote-config.js');
const rcData = {
  "latest_version": "0.1.01",
  "min_supported_version": "v0.0.80",
  "critical_update": false,
  "changelog_hindi": "v0.1.01: App open aur Progress click par aane wala extra click/tak sound band kar diya gaya hai!",
  "update_url_windows": "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/v0.1.01/MindFocusBooks-Portable-v0.1.01.exe",
  "update_url_android": "https://github.com/ankitburdak05-oss/mind-focus-books-tracker/releases/download/v0.1.01/MindFocusBooks-Native.apk",
  "timestamp": new Date().toISOString()
};
fs.writeFileSync(rcJsonPath, JSON.stringify(rcData, null, 2) + '\n', 'utf8');
fs.writeFileSync(rcJsPath, `// Remote Config Fallback for GitHub Pages & Local WebView
window.MIND_FOCUS_REMOTE_CONFIG = ${JSON.stringify(rcData, null, 2)};
`, 'utf8');
console.log('remote-config updated');

// 7. broadcast-notice.json & broadcast-notice.js
const bnJsonPath = path.join(root, 'broadcast-notice.json');
const bnJsPath = path.join(root, 'broadcast-notice.js');
const bnData = {
  "id": "v0.1.01-silent-ui",
  "title": "🔇 Silent & Smooth UI Update (v0.1.01)",
  "message": "App open hone par aur Progress tab par click karne par aane wala unnecessary 'tak' click sound ab band kar diya gaya hai!",
  "type": "feature",
  "version": "v0.1.01",
  "date": new Date().toISOString().split('T')[0]
};
fs.writeFileSync(bnJsonPath, JSON.stringify(bnData, null, 2) + '\n', 'utf8');
fs.writeFileSync(bnJsPath, `// Broadcast Notice Fallback
window.MIND_FOCUS_BROADCAST_NOTICE = ${JSON.stringify(bnData, null, 2)};
`, 'utf8');
console.log('broadcast-notice updated');

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const androidAssets = path.join(root, 'android', 'app', 'src', 'main', 'assets');

if (!fs.existsSync(androidAssets)) {
  fs.mkdirSync(androidAssets, { recursive: true });
}

const filesToCopy = [
  'index.html',
  'style.css',
  'explore.css',
  'explore.js',
  'gmail-backup.css',
  'gmail-backup.js',
  'daily-goal.css',
  'daily-goal.js',
  'focus-guard.css',
  'focus-guard.js',
  'smart-hub.css',
  'smart-hub.js',
  'wisdom-reels.css',
  'wisdom-reels.js',
  'reels-studio.css',
  'reels-studio.js',
  'neural-2080.css',
  'neural-2080-core.js',
  'mind-galaxy-3d.js',
  'neural-2080-lab.js',
  'neural-3000-a.js',
  'neural-3000-b.js',
  'wrapped-xp-shelf.css',
  'wrapped-xp-shelf.js',
  'app.js',
  'book-pages-data.js',
  'books-data.js',
  'dictionary-data.js',
  'broadcast-notice.js',
  'broadcast-notice.json',
  'remote-config.js',
  'remote-config.json',
  'sw.js',
  'manifest.json',
  'Mind-Focus-Books-App-Offline.html'
];

filesToCopy.forEach(f => {
  const src = path.join(root, f);
  const dest = path.join(androidAssets, f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${f} to Android assets`);
  }
});

console.log('Android assets synced successfully.');

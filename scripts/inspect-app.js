const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const matches = [...content.matchAll(/id="(view[a-zA-Z0-9]+)"/g)].map(m => m[1]);
console.log('App views:', [...new Set(matches)]);

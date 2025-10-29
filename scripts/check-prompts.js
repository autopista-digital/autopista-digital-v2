
const fs = require('fs');
const glob = require('glob');

const files = glob.sync('src/**/*.{ts,tsx,js,jsx}');
const missing = [];

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  if (/ai\.definePrompt\s*\(/.test(text)) {
    const hasModel = /config\s*:\s*\{[^}]*model\s*:/.test(text);
    const usesHelper = /defineGooglePrompt\s*\(/.test(text);
    if (!hasModel && !usesHelper) missing.push(file);
  }
}

console.log(JSON.stringify({checked: files.length, missing}, null, 2));
process.exit(missing.length ? 1 : 0);

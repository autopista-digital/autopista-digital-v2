// scripts/find_generate_no_model.js
const fs = require('fs');
const glob = require('glob');
const path = require('path');

const files = glob.sync('src/**/*.{ts,tsx,js,jsx}');
const results = [];

function containsModelWithinCall(src, startIndex) {
  // heuristic: search within next 500 chars for "model:"
  return src.slice(startIndex, startIndex + 800).includes('model:');
}

files.forEach(file => {
  const src = fs.readFileSync(file, 'utf8');
  let idx = 0;
  while ((idx = src.indexOf('ai.generate(', idx)) !== -1) {
    if (!containsModelWithinCall(src, idx)) {
      results.push({ file, linePreview: src.slice(Math.max(0, idx-80), idx+120).replace(/\n/g,' ') });
    }
    idx += 10;
  }
  // also check plain generate({ ... }) or generate (imported differently)
  idx = 0;
  while ((idx = src.indexOf('generate({', idx)) !== -1) {
    if (!containsModelWithinCall(src, idx)) {
      results.push({ file, linePreview: src.slice(Math.max(0, idx-80), idx+120).replace(/\n/g,' ') });
    }
    idx += 10;
  }
});

console.log(JSON.stringify({ checked: files.length, issues: results }, null, 2));

// scripts/fix_generate_add_model.js
const fs = require('fs');
const glob = require('glob');
const path = require('path');

const files = glob.sync('src/**/*.{ts,tsx,js,jsx}');
const backups = [];
const edits = [];

files.forEach(file => {
  let src = fs.readFileSync(file,'utf8');
  let modified = src;
  // Add model to ai.generate({...}) calls that lack model (simple heuristic)
  modified = modified.replace(/ai\.generate\(\s*\{([\s\S]*?)\}\s*\)/g, (match, inner) => {
    if (/model\s*:/.test(inner)) return match;
    const patched = `ai.generate({ model: 'googleai/gemini-1.5-flash', ${inner.trim()} })`;
    edits.push({ file, before: match.slice(0,200), after: patched.slice(0,200) });
    return patched;
  });
  // also catch generate({ ... }) global calls if they likely refer to ai.generate
  modified = modified.replace(/(^|\W)generate\(\s*\{([\s\S]*?)\}\s*\)/g, (match, p1, inner) => {
    if (/model\s*:/.test(inner)) return match;
    const patched = `${p1}generate({ model: 'googleai/gemini-1.5-flash', ${inner.trim()} })`;
    edits.push({ file, before: match.slice(0,200), after: patched.slice(0,200) });
    return patched;
  });

  if (modified !== src) {
    // backup
    const bak = file + '.bak';
    fs.copyFileSync(file, bak);
    backups.push(bak);
    fs.writeFileSync(file, modified, 'utf8');
  }
});

console.log(JSON.stringify({ edited: edits.length, sampleEdits: edits.slice(0,30), backups: backups.length }, null, 2));

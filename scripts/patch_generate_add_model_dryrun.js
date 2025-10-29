// scripts/patch_generate_add_model_dryrun.js
const fs = require('fs');
const glob = require('glob');
const files = glob.sync('src/**/*.{ts,tsx,js,jsx}');
const changes = [];
files.forEach(file => {
  const src = fs.readFileSync(file, 'utf8');
  let newSrc = src;
  // heuristic replace - only for dry-run we will not write files
  newSrc = newSrc.replace(/ai\.generate\(\s*\{([^}]*?)\}\s*\)/gs, (match, inner) => {
    if (/model\s*:/.test(inner)) return match;
    const patched = `ai.generate({ model: 'googleai/gemini-1.5-flash', ${inner.trim()} })`;
    changes.push({ file, before: match.slice(0,200), after: patched.slice(0,200) });
    return match; // keep unchanged in dry-run
  });
});
console.log(JSON.stringify({ changesCount: changes.length, changes: changes.slice(0,20) }, null, 2));

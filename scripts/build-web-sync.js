// Generate, do not hand-edit the website protocol/session/cloud copies.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const target = process.argv[2];
if (!target) throw new Error('Usage: node scripts/build-web-sync.js <website/tracker-sync.js>');
const root = path.resolve(__dirname, '..');
const names = ['trackerProtocol', 'trackerSession', 'trackerCloud', 'trackerPreservation'];
const factories = names.map(name => {
  const source = fs.readFileSync(path.join(root, 'src/services', `${name}.ts`), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText;
  return `${JSON.stringify('./' + name)}: function(module, exports, require) {\n${output}\n}`;
});
const result = `// GENERATED from Barakah-mobile/src/services/{trackerProtocol,trackerSession,trackerCloud}.ts\n// Rebuild with Barakah-mobile/scripts/build-web-sync.js. No credentials embedded.\n(function(root) {\n'use strict';\nconst factories = {${factories.join(',\n')}};\nconst cache = {};\nfunction load(name) { if (!cache[name]) { const module = {exports:{}}; cache[name]=module; if (!factories[name]) throw new Error('Unknown sync module'); factories[name](module,module.exports,load); } return cache[name].exports; }\nconst api = Object.assign({}, load('./trackerProtocol'), load('./trackerSession'), load('./trackerCloud'), load('./trackerPreservation'));\nif (typeof module !== 'undefined' && module.exports) module.exports=api; else root.BarakahSync=api;\n})(globalThis);\n`;
if (process.argv.includes('--check')) {
  if (fs.readFileSync(path.resolve(target), 'utf8') !== result) throw new Error('Generated website sync is stale. Rebuild it before release.');
  console.log('Website sync matches canonical TypeScript.');
} else {
  fs.writeFileSync(path.resolve(target), result);
  console.log('Generated website sync modules from canonical TypeScript.');
}

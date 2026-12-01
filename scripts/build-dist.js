// Copies only the files the deployed app needs into dist/, for Cloudflare Pages
// (build command: `npm run build`, output directory: `dist`).
//
// The app itself still has no build step — this only filters what gets
// published, so repo-only material (.agents/, docs/, tests/, supabase/,
// CONTEXT.md, ...) is never served from the public site.
//
// The file list is sw.js's CACHE_FILES (everything the app shell needs offline)
// plus a few files that are served but not pre-cached. Keeping one list means a
// new script added to index.html + sw.js is deployed automatically.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'dist');

function readCacheFiles(){
  const source = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const match = source.match(/const CACHE_FILES = \[([\s\S]*?)\];/);
  if(!match) throw new Error('sw.js: CACHE_FILES 배열을 찾을 수 없습니다');
  return [...match[1].matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean);
}

const EXTRA_FILES = [
  'sw.js',
  '_headers',
  'templates/report-type-1.html',
  'templates/report-type-2.html'
];

function getDistFiles(){
  return [...new Set([...readCacheFiles(), ...EXTRA_FILES])];
}

function build(){
  const files = getDistFiles();
  const missing = files.filter(f => !fs.existsSync(path.join(root, f)));
  if(missing.length) throw new Error(`배포 파일이 없습니다: ${missing.join(', ')}`);

  fs.rmSync(outDir, { recursive: true, force: true });
  for(const file of files){
    const dest = path.join(outDir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(root, file), dest);
  }
  console.log(`dist/ 에 ${files.length}개 파일을 복사했습니다`);
}

if(require.main === module) build();

module.exports = { getDistFiles, readCacheFiles };

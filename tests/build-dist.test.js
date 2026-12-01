const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { getDistFiles } = require('../scripts/build-dist.js');

const root = path.join(__dirname, '..');
const files = getDistFiles();

// Every local script/stylesheet/manifest index.html loads must be deployed.
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(m => m[1])
  .filter(ref => !/^(https?:|data:|#|mailto:|javascript:)/.test(ref))
  .map(ref => ref.replace(/^\.\//, ''))
  .filter(ref => /\.(js|css|json|png|woff2)$/.test(ref));
for(const ref of refs){
  assert.ok(files.includes(ref), `index.html이 참조하는 ${ref}가 배포 목록(sw.js CACHE_FILES)에 없습니다`);
}

for(const required of ['index.html', 'sw.js', '_headers', 'manifest.json']){
  assert.ok(files.includes(required), `${required}는 배포되어야 합니다`);
}

for(const file of files){
  assert.ok(fs.existsSync(path.join(root, file)), `배포 파일 ${file}이 저장소에 없습니다`);
  assert.ok(!/^(\.agents|docs|tests|supabase|scripts)\//.test(file), `${file}는 공개 사이트에 배포되면 안 됩니다`);
}

console.log('build-dist tests passed');

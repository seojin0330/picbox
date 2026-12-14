// 포토부스(viewer/app/photobooth.html)의 기본 프레임·캐릭터 그리기 코드를
// 프레임 만들기 사이트가 같이 쓰도록 viewer/design/art.js 로 복사해요.
// 포토부스에서 기본 프레임이나 캐릭터를 바꾸면: node tools/sync-art.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'viewer/app/photobooth.html'),'utf8');
const a=src.indexOf('// ---------- 기본 프레임: 그림 파일 없이 코드로 그려요 ----------');
const b=src.indexOf('// 지금 레이아웃에 쓰는 기본 프레임 스타일');
const c=src.indexOf("const FCATS=");const d=src.indexOf('\n',src.indexOf('function catOf'));
if(a<0||b<0||c<0||d<0)throw new Error('포토부스 코드에서 구간을 찾지 못했어요');
const out='// 자동 생성 파일 — 직접 고치지 말고 포토부스를 고친 뒤 node tools/sync-art.js\n'+
  '// (makeLayout은 쓰는 쪽에서 만들어 둬야 해요)\n'+src.slice(a,b)+'\n'+src.slice(c,d+1);
fs.writeFileSync(path.join(root,'viewer/design/art.js'),out);
console.log('art.js',out.length,'bytes');

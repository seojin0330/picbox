// 설치 파일에 넣을 포토부스 복사본 만들기: viewer/app → desktop/bundled
// 처음 켤 때 인터넷이 없어도 이 복사본으로 켜져요. 인터넷이 있으면 사이트에서 최신 파일을 받아 와요.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', '..', 'viewer', 'app');
const out = path.join(__dirname, '..', 'bundled');
const FILES = ['photobooth.html', 'config.js', 'lib/qrcode.min.js', 'lib/jsQR.js', 'lib/mp4-muxer.min.js'];
// 지우지 않고 덮어써요 (이 컴퓨터에서 폴더 지우기가 node를 멈추게 해서)
for (const f of FILES) { const t = path.join(out, f); if (fs.existsSync(t)) fs.unlinkSync(t); }
for (const f of FILES) {
  const from = path.join(src, f);
  if (!fs.existsSync(from)) { console.log('없음 (건너뜀):', f); continue; }
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
  fs.copyFileSync(from, path.join(out, f));
  console.log('복사:', f);
}

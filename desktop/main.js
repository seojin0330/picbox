// 포토부스 윈도우 프로그램
// - 켤 때마다 사이트에서 최신 포토부스(photobooth.html, 라이브러리, config.js)를 받아 와서, 항상 이 컴퓨터에 받아 둔 복사본으로 켜요.
//   (늘 같은 곳에서 켜야 설정·통계·못 올린 사진 목록이 섞이지 않아요. 인터넷이 없으면 전에 받은 걸로 켜요)
// - 인쇄 창 없이 고른 프린터로 바로 인쇄, 프린터 고르기 창, 아무 폴더(USB 포함)에 바로 저장
// - 전체 화면(키오스크), 화면 꺼짐 막기. 끄기: Alt+F4 또는 설정의 "끝내기"
// - 컴퓨터를 켜면 자동으로 켜기 (설정에서 끄기), 프로그램 자동 업데이트 (켤 때 한 번 확인 → 뒤에서 바뀐 부분만 받기 → 다음에 켤 때 바뀜)
//
// 실행 옵션: --windowed (창 모드, 시험용)  --demo (그림 카메라, 업로드 안 함)
const { app, BrowserWindow, ipcMain, dialog, powerSaveBlocker, session, nativeImage, shell } = require('electron');
const fs = require('fs'), path = require('path');

const ARGS = process.argv.slice(1);
const WINDOWED = ARGS.includes('--windowed'), DEMO = ARGS.includes('--demo');
// 바로가기에 --open=이름 을 붙이면 켜자마자 그 화면을 열어 달라고 포토부스 페이지에 ?open=이름 으로 알려 줘요
const openArg = argv => ((argv || []).find(a => /^--open=/.test(a)) || '').slice(7).replace(/[^\w-]/g, '').slice(0, 20);
const OPEN = openArg(ARGS);
const FILES = [ // [파일, 제대로 받았는지 확인할 글자]
  ['photobooth.html', '</html>'], ['lib/qrcode.min.js', 'qrcode'], ['lib/jsQR.js', 'jsQR'],
  ['lib/mp4-muxer.min.js', 'Mp4Muxer'], ['config.js', 'PICBOX']
];
const DEFAULT_FOLDER_NAME = '포토부스이미지';

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// 시험할 때만: 설정·받은 파일을 다른 폴더에 둬서 진짜 설정을 건드리지 않게
if (process.env.PB_TEST_USERDATA) app.setPath('userData', process.env.PB_TEST_USERDATA);
// 이미 켜져 있으면 두 번째 것은 조용히 끝내요 (켜져 있던 창이 앞으로 나와요)
const FIRST = app.requestSingleInstanceLock();
if (!FIRST) app.quit();

let win = null;
// 자동 업데이트: 설치한 프로그램에서만 (시험 실행·데모에서는 안 함)
let autoUpdater = null, updateState = { status: 'idle', version: '' };
try { if (app.isPackaged && (!DEMO || process.env.PB_TEST_UPDATE)) ({ autoUpdater } = require('electron-updater')); } catch (e) { autoUpdater = null; }
function sendUpdate() { if (win && !win.isDestroyed()) win.webContents.send('pb:update', updateState); }
function checkUpdates() {
  if (!autoUpdater) { updateState = { status: 'off', version: '' }; return; }
  // 업데이트 기록: userData의 update-log.txt (문제가 생기면 이걸 보면 돼요)
  const logFile = path.join(userDir(), 'update-log.txt');
  const log = (...x) => { try { fs.appendFileSync(logFile, new Date().toISOString() + ' ' + x.join(' ') + '\n'); } catch (e) {} };
  autoUpdater.logger = { info: log, warn: log, error: log, debug: () => {} };
  if (process.env.PB_TEST_FEED) autoUpdater.setFeedURL({ provider: 'generic', url: process.env.PB_TEST_FEED }); // 시험용
  autoUpdater.autoDownload = true;          // 바뀐 부분만 받아요 (blockmap)
  autoUpdater.autoInstallOnAppQuit = true;  // 다음에 끌 때 조용히 바뀌어요. 촬영 중에 갑자기 다시 켜지지 않게
  autoUpdater.on('checking-for-update', () => { updateState = { status: 'checking', version: '' }; sendUpdate(); });
  autoUpdater.on('update-not-available', () => { updateState = { status: 'latest', version: '' }; sendUpdate(); });
  autoUpdater.on('update-available', i => { updateState = { status: 'downloading', version: i.version }; sendUpdate(); });
  autoUpdater.on('update-downloaded', i => { updateState = { status: 'ready', version: i.version }; sendUpdate(); });
  autoUpdater.on('error', e => { updateState = { status: 'error', version: '', error: String(e && e.message || e).slice(0, 200) }; sendUpdate(); });
  autoUpdater.checkForUpdates().catch(() => {});
}
const userDir = () => app.getPath('userData');
const appDir = () => path.join(userDir(), 'app');
const bundledDir = () => path.join(__dirname, 'bundled');
const ICON0 = path.join(__dirname, 'build', 'icon.png'); // 창 왼쪽 위·작업 표시줄 아이콘
// 사이트에 app/icon.png가 있으면 그 아이콘을 써요 (학교마다 자기 아이콘)
const siteIcon = () => path.join(appDir(), 'icon.png');
const ICON = () => fs.existsSync(siteIcon()) ? siteIcon() : ICON0;
// PNG 한 장을 담은 .ico (바로 가기 아이콘은 .ico만 돼요)
function pngToIco(png) {
  const h = Buffer.alloc(22);
  h.writeUInt16LE(0, 0); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4);
  h.writeUInt8(0, 6); h.writeUInt8(0, 7); h.writeUInt8(0, 8); h.writeUInt8(0, 9); // 0 = 256
  h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
  return Buffer.concat([h, png]);
}
// 받은 아이콘을 창·작업 표시줄·바탕화면/시작 메뉴 바로 가기에 써요
function applySiteIcon() {
  try {
    const img = nativeImage.createFromPath(ICON());
    if (img.isEmpty()) return;
    if (win && !win.isDestroyed()) win.setIcon(img);
    if (process.platform !== 'win32' || !app.isPackaged || ICON() === ICON0) return;
    const ico = path.join(appDir(), 'icon.ico');
    fs.writeFileSync(ico, pngToIco(img.resize({ width: 256, height: 256, quality: 'best' }).toPNG()));
    const name = app.getName() + '.lnk', exe = process.execPath.toLowerCase();
    const links = [path.join(app.getPath('desktop'), name),
      path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', name)];
    for (const l of links) {
      if (!fs.existsSync(l)) continue;
      try {
        const cur = shell.readShortcutLink(l);
        if (String(cur.target || '').toLowerCase() !== exe) continue; // 이 프로그램 바로 가기만
        if (cur.icon === ico) continue;
        shell.writeShortcutLink(l, 'update', { icon: ico, iconIndex: 0 });
      } catch (e) {}
    }
  } catch (e) {}
}
async function fetchIcon(site) {
  if (!site) return;
  try {
    const r = await fetch(site.replace(/\/+$/, '') + '/app/icon.png', { signal: AbortSignal.timeout(15000), cache: 'no-store' });
    const to = siteIcon();
    if (r.status === 404) { if (fs.existsSync(to)) fs.unlinkSync(to); return; } // 사이트에서 뺐으면 기본 아이콘으로
    if (!r.ok) return;
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 100 || b.readUInt32BE(0) !== 0x89504e47) return; // PNG가 아니면 안 써요
    fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + '.new', b); fs.renameSync(to + '.new', to);
  } catch (e) { /* 인터넷 없음: 전에 받은 걸 씀 */ }
}

// ---------- 이 컴퓨터에 남는 설정 (부스 주소, 더해 둔 링크, 프린터, 저장 폴더) ----------
const settingsFile = () => path.join(userDir(), 'desktop-settings.json');
function loadSettings() { try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch (e) { return {}; } }
function saveSettings(s) { fs.mkdirSync(userDir(), { recursive: true }); fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2)); }
let settings = {};

const defaultFolder = () => path.join(app.getPath('documents'), DEFAULT_FOLDER_NAME);
function currentFolder() {
  const f = settings.folder;
  if (f && fs.existsSync(f)) return { folder: f, fallback: false };
  const d = defaultFolder(); fs.mkdirSync(d, { recursive: true });
  return { folder: d, fallback: !!f }; // fallback: 고른 폴더(USB)가 없어서 기본 폴더로
}

// ---------- 최신 포토부스 받아 오기 ----------
function siteFromConfig(dir) {
  try { const m = fs.readFileSync(path.join(dir, 'config.js'), 'utf8').match(/\{.*\}/); return m ? (JSON.parse(m[0]).site || '') : ''; } catch (e) { return ''; }
}
function copyBundledIfEmpty(force) {
  if (!force && fs.existsSync(path.join(appDir(), 'photobooth.html'))) return;
  for (const [f] of FILES) {
    const from = path.join(bundledDir(), f);
    if (!fs.existsSync(from)) continue;
    fs.mkdirSync(path.dirname(path.join(appDir(), f)), { recursive: true });
    fs.copyFileSync(from, path.join(appDir(), f));
  }
}
async function fetchLatest(site) {
  if (!site) return 'no-site';
  fetchIcon(site).then(applySiteIcon);
  const base = site.replace(/\/+$/, '') + '/app/';
  let ok = 0;
  await Promise.all(FILES.map(async ([f, mark]) => {
    try {
      const r = await fetch(base + f, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
      if (!r.ok) return;
      const text = await r.text();
      if (!text.includes(mark)) return; // 덜 받았거나 엉뚱한 페이지면 전에 받은 걸 그대로 씀
      const to = path.join(appDir(), f);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to + '.new', text); fs.renameSync(to + '.new', to); ok++;
    } catch (e) { /* 인터넷 없음: 전에 받은 걸 씀 */ }
  }));
  return ok ? 'updated' : 'offline';
}

// 받아 둔 포토부스를 켜요. running = 지금 켜져 있는 것 (새 버전이 왔는지 견줘 봐요)
let running = '';
const readPage = () => ['photobooth.html', 'config.js'].map(f => { try { return fs.readFileSync(path.join(appDir(), f), 'utf8'); } catch (e) { return ''; } }).join('\n');
function openPage(open) {
  running = readPage();
  const q = [DEMO ? 'demo' : '', open ? 'open=' + open : ''].filter(Boolean).join('&');
  return win.loadFile(path.join(appDir(), 'photobooth.html'), q ? { search: q } : {});
}

// ---------- 작은 창 (부스 주소 고르기, 프린터 고르기) ----------
function smallWindow(file, query, w = 460, h = 420) {
  return new Promise(resolve => {
    const sw = new BrowserWindow({
      icon: ICON(), width: w, height: h, useContentSize: true, resizable: false, minimizable: false, maximizable: false, alwaysOnTop: true,
      autoHideMenuBar: true, title: '포토부스', backgroundColor: '#18181c',
      parent: win && win.isVisible() ? win : undefined, modal: !!(win && win.isVisible()),
      webPreferences: { preload: path.join(__dirname, 'windows', 'small-preload.js'), contextIsolation: true, nodeIntegration: false }
    });
    let result = null;
    const onDone = (e, v) => { if (e.sender === sw.webContents) { result = v; sw.close(); } };
    ipcMain.on('small:done', onDone);
    sw.on('closed', () => { ipcMain.removeListener('small:done', onDone); resolve(result); });
    sw.loadFile(path.join(__dirname, 'windows', file), { query });
  });
}
// 부스 주소는 기본(빈칸), 예전 부스, 더해 둔 링크 중에서 골라요. 창에서 더한 링크는 고른 부스를 못 받아도 남겨 둬요
const LEGACY = 'https://raw.githubusercontent.com/seojin0330/picbox/legacy/viewer'; // 픽박스 1.x. 이 가지는 지우면 안 돼요
const cleanSite = v => { const t = typeof v === 'string' ? v.trim().replace(/\/+$/, '') : ''; return /^https?:\/\/[A-Za-z0-9._~:\/-]+$/.test(t) ? t : ''; };
function cleanLinks(list, now) {
  const out = [], put = (name, url) => {
    if (!url || url === LEGACY || out.some(l => l.url === url)) return;
    let n = 1; while (out.some(l => l.name === '링크 ' + n)) n++;
    out.push({ name: String(name || '').trim().slice(0, 20) || '링크 ' + n, url });
  };
  for (const l of Array.isArray(list) ? list : []) if (l) put(l.name, cleanSite(l.url));
  put('', cleanSite(now)); // 목록이 생기기 전에 쓰던 주소
  return out;
}
async function askSite(now, change) {
  const v = await smallWindow('site.html', { now: now || '', links: JSON.stringify(cleanLinks(settings.links, now)), legacy: LEGACY, change: change ? '1' : '' }, 520, change ? 490 : 380);
  if (!v || typeof v.site !== 'string') return null;
  const site = cleanSite(v.site); settings.links = cleanLinks(v.links, site); if (change) saveSettings(settings); // 처음에는 고른 주소와 함께 저장해요
  return site;
}
// 인쇄할 프린터는 2대까지 (2대면 포토부스가 비어 있는 쪽으로 번갈아 보내요)
const printersOf = () => Array.isArray(settings.printers) ? settings.printers : (settings.printer ? [settings.printer] : []);
async function choosePrinter(auto) {
  const list = (await win.webContents.getPrintersAsync()).map(p => p.name);
  const v = await smallWindow('printer.html', { list: JSON.stringify(list), current: JSON.stringify(printersOf()), auto: auto ? '1' : '' }, 460, 470);
  if (Array.isArray(v)) {
    const pick = v.filter(n => typeof n === 'string' && list.includes(n)).filter((n, i, a) => a.indexOf(n) === i).slice(0, 2);
    if (pick.length) { settings.printers = pick; delete settings.printer; saveSettings(settings); }
  }
  return printersOf();
}

// ---------- 포토부스가 쓰는 기능 (preload.js의 pbNative) ----------
const SAFE_NAME = /^[^\\/:*?"<>|\x00-\x1f]{1,180}$/;
ipcMain.handle('pb:save', async (e, name, buf) => {
  if (typeof name !== 'string' || !SAFE_NAME.test(name) || name.includes('..')) return { ok: false, msg: '파일 이름이 올바르지 않아요' };
  const { folder, fallback } = currentFolder();
  try {
    fs.writeFileSync(path.join(folder, name), Buffer.from(buf));
    return fallback
      ? { ok: true, msg: '고른 폴더(USB)를 찾지 못해서 문서\\' + DEFAULT_FOLDER_NAME + '에 저장했어요. USB 연결을 확인해 주세요' }
      : { ok: true, msg: '저장 완료: ' + path.basename(folder) + '/' + name };
  } catch (err) {
    // 고른 폴더에 못 쓰면 기본 폴더에라도 저장해서 사진을 잃지 않게
    try { const d = defaultFolder(); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name), Buffer.from(buf)); return { ok: true, msg: path.basename(folder) + '에 저장하지 못해서 기본 폴더에 저장했어요' }; }
    catch (err2) { return { ok: false, msg: '저장하지 못했어요: ' + err2.message }; }
  }
});
ipcMain.handle('pb:folderInfo', () => {
  const { folder, fallback } = currentFolder();
  return { folder, isDefault: !settings.folder, missing: fallback, chosen: settings.folder || '' };
});
ipcMain.handle('pb:pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: '사진을 저장할 폴더 (USB도 돼요)', properties: ['openDirectory', 'createDirectory'], defaultPath: currentFolder().folder });
  if (r.canceled || !r.filePaths[0]) return null;
  settings.folder = r.filePaths[0]; saveSettings(settings); return settings.folder;
});
ipcMain.handle('pb:resetFolder', () => { delete settings.folder; saveSettings(settings); return currentFolder().folder; });
ipcMain.handle('pb:printers', () => printersOf());
// 프로그램 정보·자동 실행·업데이트
ipcMain.handle('pb:appInfo', () => ({ site: settings.site || '', version: app.getVersion(), update: updateState, autoStart: app.isPackaged ? app.getLoginItemSettings().openAtLogin : !!settings.autoStart }));
ipcMain.handle('pb:setAutoStart', (e, on) => { settings.autoStart = !!on; saveSettings(settings); if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!on }); return !!on; });
// 부스 주소 바꾸기: 고른 주소에서 포토부스를 받아 오면 다시 불러와요. 기본이면 프로그램에 들어 있는 포토부스로
ipcMain.handle('pb:changeSite', async () => {
  const v = await askSite(settings.site || '', true);
  if (v === null) return { ok: false, cancel: true };
  if (v === (settings.site || '')) return { ok: true, same: true };
  if (v) {
    const r = await fetchLatest(v);
    if (r !== 'updated') return { ok: false, error: '그 주소에서 포토부스를 받지 못했어요. 주소와 인터넷을 확인해 주세요' };
  } else copyBundledIfEmpty(true);
  settings.site = v; saveSettings(settings);
  setTimeout(() => { if (win) openPage(); }, 300);
  return { ok: true, site: v };
});
// 새 버전 저절로 받기: 사이트에서 최신 포토부스를 다시 받아 와서 다시 불러와요
ipcMain.handle('pb:reloadLatest', async () => {
  if (!settings.site) return { ok: false, error: 'no-site' };
  const r = await fetchLatest(settings.site);
  if (r !== 'updated') return { ok: false, error: r };
  setTimeout(() => { if (win) openPage(); }, 200);
  return { ok: true };
});
// 새 버전이 있는지 보기: 포토부스는 받아만 두고(fresh = 지금 켜진 것과 달라요), 프로그램도 다시 확인해요
ipcMain.handle('pb:checkLatest', async () => {
  if (autoUpdater && ['latest', 'error'].includes(updateState.status)) autoUpdater.checkForUpdates().catch(() => {});
  const r = await fetchLatest(settings.site);
  if (r === 'offline') return { ok: false, error: '인터넷과 부스 주소를 확인하세요' };
  return { ok: true, fresh: r === 'updated' && readPage() !== running };
});
ipcMain.handle('pb:reload', () => { setTimeout(() => { if (win) openPage(); }, 300); });
ipcMain.handle('pb:installUpdate', () => { if (autoUpdater && updateState.status === 'ready') { setImmediate(() => autoUpdater.quitAndInstall(true, true)); return true; } return false; });
ipcMain.handle('pb:printerName', () => printersOf().join(', ')); // 예전 포토부스 페이지용
ipcMain.handle('pb:pickPrinter', () => choosePrinter(false));
ipcMain.handle('pb:print', async (e, page, slot) => {
  if (!printersOf().length) await choosePrinter(false);
  const ps = printersOf(), device = ps[Number.isInteger(slot) && ps[slot] ? slot : 0];
  const landscape = /^\s*6in\s+4in\s*$/.test(page || '');
  return new Promise(resolve => {
    win.webContents.print({
      silent: true, printBackground: true, deviceName: device || undefined,
      margins: { marginType: 'none' }, pageSize: { width: 101600, height: 152400 }, landscape
    }, (ok, reason) => resolve(ok ? { ok: true } : { ok: false, error: reason || '알 수 없는 이유' }));
  });
});

// ---------- 메인 창 ----------
async function start() {
  settings = loadSettings();
  copyBundledIfEmpty(settings.site === ''); // 사이트를 안 쓰면 늘 프로그램에 들어 있는 것으로. 안 그러면 프로그램을 새로 깔아도 예전 포토부스가 남아요
  // 컴퓨터를 켜면 자동으로 켜기: 포토부스 설정 → 운영에서 켜요 (처음엔 꺼져 있어요)
  if (app.isPackaged && settings.autoStart !== undefined) app.setLoginItemSettings({ openAtLogin: !!settings.autoStart });
  win = new BrowserWindow({
    icon: ICON(), width: 1280, height: 800, show: false, backgroundColor: '#111114', autoHideMenuBar: true, title: '포토부스',
    kiosk: !WINDOWED, fullscreen: !WINDOWED,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  // 카메라는 묻지 않고 허용
  const ses = win.webContents.session;
  ses.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'fullscreen', 'clipboard-sanitized-write'].includes(perm)));
  ses.setPermissionCheckHandler((wc, perm) => ['media', 'fullscreen', 'clipboard-sanitized-write'].includes(perm));
  // 포토부스 안의 다운로드(통계 CSV, 프레임 틀 등)는 묻지 않고 저장 폴더로
  ses.on('will-download', (e, item) => {
    const name = path.basename(item.getFilename()) || 'download';
    item.setSavePath(path.join(currentFolder().folder, name));
  });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });

  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
    '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#111114;color:#ccc;font:20px Malgun Gothic,sans-serif">최신 포토부스를 받는 중이에요…</body>')).catch(() => {}); // 안내 화면일 뿐이라 못 띄워도 계속
  win.show();

  // 사이트 주소: 처음 한 번만 물어봐요 (config.js에 있으면 미리 채워 둠)
  if (settings.site === undefined) {
    const s = await askSite(siteFromConfig(appDir()) || siteFromConfig(bundledDir()));
    settings.site = s || ''; saveSettings(settings);
  }
  await fetchLatest(settings.site);
  if (!fs.existsSync(path.join(appDir(), 'photobooth.html'))) {
    dialog.showErrorBox('포토부스', '포토부스를 받지 못했어요. 인터넷에 연결한 뒤 다시 켜 주세요.');
    app.quit(); return;
  }
  // 프린터를 아직 안 골랐거나 그 프린터가 없어졌으면 고르기 창 (10초 뒤 자동으로 넘어가요)
  const names = (await win.webContents.getPrintersAsync()).map(p => p.name);
  const ps = printersOf();
  if (!ps.length || ps.some(n => !names.includes(n))) await choosePrinter(true);

  await openPage(OPEN);
  win.webContents.setVisualZoomLevelLimits(1, 1).catch(() => {}); // 두 손가락 확대 막기
  setTimeout(checkUpdates, 20000); // 포토부스가 다 켜지고 나서 한 번만 확인
}

let blocker = null;
app.whenReady().then(() => {
  if (!FIRST) return;
  blocker = powerSaveBlocker.start('prevent-display-sleep');
  start().catch(err => { dialog.showErrorBox('포토부스', '켜다가 문제가 생겼어요.\n' + (err && err.message || err)); app.quit(); });
});
app.on('second-instance', (e, argv) => {
  if (!win) return;
  if (win.isMinimized()) win.restore(); win.focus();
  const o = openArg(argv); // 켜져 있을 때 바로가기를 또 누르면 그 화면으로
  if (o) win.webContents.executeJavaScript('window.pbOpenParam&&window.pbOpenParam(' + JSON.stringify(o) + ')').catch(() => {});
});
app.on('window-all-closed', () => { if (blocker !== null && powerSaveBlocker.isStarted(blocker)) powerSaveBlocker.stop(blocker); app.quit(); });

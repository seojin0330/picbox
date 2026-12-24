// 포토부스 페이지에서 쓸 수 있는 프로그램 기능. 페이지는 window.pbNative가 있으면 이걸 쓰고, 없으면(브라우저) 예전 방식대로 해요.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pbNative', {
  save: (name, buf) => ipcRenderer.invoke('pb:save', name, buf),       // 저장 폴더에 바로 저장 → {ok,msg}
  folderInfo: () => ipcRenderer.invoke('pb:folderInfo'),               // {folder,isDefault,missing,chosen}
  pickFolder: () => ipcRenderer.invoke('pb:pickFolder'),               // 폴더 고르기 창 → 경로 또는 null
  resetFolder: () => ipcRenderer.invoke('pb:resetFolder'),
  printerName: () => ipcRenderer.invoke('pb:printerName'),
  printers: () => ipcRenderer.invoke('pb:printers'),                   // 고른 프린터 이름들 (1~2대)
  pickPrinter: () => ipcRenderer.invoke('pb:pickPrinter'),             // 프린터 고르기 창 → 고른 이름들
  print: (page, slot) => ipcRenderer.invoke('pb:print', page, slot),   // 인쇄 창 없이 slot번째 프린터로 인쇄 → {ok,error}
  appInfo: () => ipcRenderer.invoke('pb:appInfo'),                     // {version, update:{status,version}, autoStart}
  setAutoStart: on => ipcRenderer.invoke('pb:setAutoStart', on),       // 컴퓨터를 켜면 자동으로 켜기
  changeSite: () => ipcRenderer.invoke('pb:changeSite'),             // 사이트 주소 바꾸기 창 → {ok, site} (바뀌면 다시 불러와요)
  reloadLatest: () => ipcRenderer.invoke('pb:reloadLatest'),         // 사이트에서 최신 포토부스를 다시 받아 와서 다시 불러오기 → {ok}
  checkLatest: () => ipcRenderer.invoke('pb:checkLatest'),           // 새 포토부스가 있는지 보고 받아 두기 → {ok, fresh}
  reload: () => ipcRenderer.invoke('pb:reload'),                     // 받아 둔 포토부스로 다시 불러오기
  installUpdate: () => ipcRenderer.invoke('pb:installUpdate'),         // 받아 둔 새 버전으로 지금 다시 켜기
  onUpdate: cb => ipcRenderer.on('pb:update', (e, s) => cb(s))         // 업데이트 상태가 바뀔 때
});

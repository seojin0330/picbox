// 작은 창(사이트 주소, 프린터 고르기)에서 고른 값을 프로그램에 돌려줘요
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('small', { done: v => ipcRenderer.send('small:done', v) });

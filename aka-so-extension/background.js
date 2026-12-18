import { shortenUrl } from './api.js';
import { secureStorage, applyPopupMode } from './storage.js';

async function restoreMode() {
  await secureStorage();
  const { showPopup } = await chrome.storage.local.get('showPopup');
  await applyPopupMode(showPopup);
}

chrome.runtime.onInstalled.addListener(restoreMode);
chrome.runtime.onStartup.addListener(restoreMode);

async function copyUrl(url) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(url);
    return;
  }
  // Older Chrome workers need an offscreen document to access the clipboard.
  const path = 'clipboard.html';
  const pages = await self.clients.matchAll({ includeUncontrolled: true });
  if (!pages.some(page => page.url === chrome.runtime.getURL(path))) {
    await chrome.offscreen.createDocument({
      url: path, reasons: ['CLIPBOARD'], justification: '단축 URL 창을 열지 않고 링크를 클립보드에 복사합니다.'
    });
  }
  try {
    const copied = await chrome.runtime.sendMessage({ type: 'copy-short-url', url });
    if (!copied) throw new Error('복사 실패');
  } finally {
    await chrome.offscreen.closeDocument().catch(() => {});
  }
}

let busy = false;
chrome.action.onClicked.addListener(async tab => {
  if (busy) return;
  busy = true;
  try {
    const { apiToken, httpStatusCode, showPopup } =
      await chrome.storage.local.get(['apiToken', 'httpStatusCode', 'showPopup']);
    if (showPopup !== false) return;
    await chrome.action.setBadgeText({ text: '' });
    await chrome.action.setTitle({ title: chrome.runtime.getManifest().action.default_title });
    const url = await shortenUrl(tab.url, apiToken, { httpStatusCode });
    try { await copyUrl(url); }
    catch { throw new Error('단축 URL을 만들었지만 복사하지 못했습니다.'); }
  } catch (error) {
    await chrome.action.setTitle({ title: error.message || 'URL을 줄이지 못했습니다.' });
    await chrome.action.setBadgeText({ text: '!' });
  } finally {
    busy = false;
  }
});

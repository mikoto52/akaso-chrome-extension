export async function secureStorage() {
  await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
}

export async function applyPopupMode(showPopup) {
  await chrome.action.setPopup({ popup: showPopup === false ? '' : 'popup.html' });
  await chrome.action.setBadgeText({ text: '' });
  await chrome.action.setTitle({ title: chrome.runtime.getManifest().action.default_title });
}

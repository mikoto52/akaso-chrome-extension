chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || message.type !== 'copy-short-url') return;
  const field = document.getElementById('url');
  field.value = message.url;
  field.select();
  respond(document.execCommand('copy'));
});

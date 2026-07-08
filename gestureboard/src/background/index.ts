chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: 'toggle' }).catch(err => {
      console.log('Error sending message to content script (might not be injected yet):', err);
    });
  }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log("GestureBoard extension installed.");
});

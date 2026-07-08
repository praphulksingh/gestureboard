chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['src/content/index.tsx'],
    }).catch(err => console.error("Script injection failed: ", err));
  }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log("GestureBoard extension installed.");
});

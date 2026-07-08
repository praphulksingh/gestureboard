// This script runs on all pages and creates an iframe that hosts the actual React application
const IFRAME_ID = 'gestureboard-iframe';

function toggleIframe() {
  let iframe = document.getElementById(IFRAME_ID) as HTMLIFrameElement;

  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = IFRAME_ID;
    iframe.src = chrome.runtime.getURL('board.html');
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '100vw';
    iframe.style.height = '100vh';
    iframe.style.zIndex = '2147483647'; // Max z-index
    iframe.style.border = 'none';
    iframe.style.pointerEvents = 'none'; // Initially let clicks pass through
    // Allow camera access inside the iframe
    iframe.setAttribute('allow', 'camera');

    document.body.appendChild(iframe);
  } else {
    iframe.style.display = iframe.style.display === 'none' ? 'block' : 'none';
  }
}

// Listen for messages from the background script to toggle the iframe
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggle') {
    toggleIframe();
    sendResponse({ status: 'toggled' });
  } else if (request.action === 'setPointerEvents') {
    const iframe = document.getElementById(IFRAME_ID);
    if (iframe) {
      iframe.style.pointerEvents = request.value;
    }
  }
});

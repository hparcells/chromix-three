export type Status = 'connecting' | 'connected' | 'disconnected' | 'otherProfile';

let status: Status = 'connecting';

export function setStatus(next: Status): void {
  status = next;
  chrome.action.setBadgeBackgroundColor({ color: '#d93025' });
  chrome.action.setBadgeText({ text: next === 'connected' ? '' : '!' });
}

chrome.runtime.onMessage.addListener((_message, _sender, sendResponse) => {
  sendResponse(status);
});

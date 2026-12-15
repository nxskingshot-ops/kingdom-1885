
/* The frozen iframe's srcdoc is unchanged. Add presentation ONLY to its banner and controls. */
(() => {
  'use strict';
  const frame = document.getElementById('map-frame');
  if (!frame) return;
  const asset = name => new URL('./royal-v2/' + name, document.baseURI).href;
  function applyChrome() {
    const doc = frame.contentDocument;
    const banner = doc?.querySelector('.ph-header img');
    if (!banner || !doc.head || doc.getElementById('phx-royal-v2-map-style')) return;
    const link = doc.createElement('link');
    link.id = 'phx-royal-v2-map-style';
    link.rel = 'stylesheet';
    link.href = asset('map-chrome.css');
    doc.head.append(link);
    banner.src = asset('banner.webp');
  }
  frame.addEventListener('load', applyChrome);
  applyChrome();
})();

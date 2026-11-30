/* 日日好圖｜App 功能：離線快取、安裝到手機桌面的引導 */
(function () {
  const { h, toast } = BH.UI;
  const ua = navigator.userAgent || '';
  const inApp0 = !!window.AndroidBridge; /* 已經是 Android App，不需要安裝說明與離線快取 */
  const inFrame = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = BH.UI.isIOS;
  const isAndroid = /Android/i.test(ua);
  /* LINE、Facebook、Instagram 等 App 內建的瀏覽器不能安裝到桌面 */
  const inApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(ua);
  const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|GSA\//i.test(ua);
  let deferred = null;

  /* 1. 離線快取 */
  const canSW = 'serviceWorker' in navigator && !inFrame && !inApp0 &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  if (canSW) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* 不能用離線功能也不影響製作 */ });
    });
  }

  /* 2. 安裝提示（Android Chrome、電腦版 Chrome／Edge） */
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; render(); });
  window.addEventListener('appinstalled', () => { deferred = null; toast('🎉 已經放到桌面了！之後點「日日好圖」圖示就能打開。'); render(); });

  async function copyLink() {
    const link = location.href.split('#')[0];
    try { await navigator.clipboard.writeText(link); toast('✅ 網址已複製，請貼到 Safari 或 Chrome 打開。'); }
    catch (e) { toast('請長按上方網址列，選「拷貝」。', true); }
  }

  function steps(list) {
    return h('ol', { class: 'install-steps' }, list.map(([ic, txt]) => h('li', null, h('span', { class: 'is-ic', 'aria-hidden': 'true' }, ic), h('span', null, txt))));
  }

  function render() {
    const box = document.getElementById('installBox');
    if (!box) return;
    box.innerHTML = '';
    if (standalone || inFrame || inApp0) { box.hidden = true; return; }
    box.hidden = false;
    const title = h('h2', null, '📲 把「日日好圖」放到手機桌面');
    const lead = h('p', null, '放到桌面後，像 App 一樣點圖示就能打開，沒有網路也能用現成底圖做圖。');
    const parts = [title, lead];
    if (inApp) {
      parts.push(h('p', { class: 'warn' }, '你現在是在 LINE 或其他 App 裡面開啟的，這裡沒辦法放到桌面。'),
        steps([
          ['1', isIOS ? '按右下角或右上角的「⋯」或分享圖示' : '按右上角的「⋮」或「⋯」'],
          ['2', isIOS ? '選「用 Safari 開啟」' : '選「用瀏覽器開啟」或「用 Chrome 開啟」'],
          ['3', '打開後，回到這裡照著說明做']
        ]),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: copyLink }, '📋 複製網址'));
    } else if (deferred) {
      parts.push(h('button', { type: 'button', class: 'btn btn-block', onclick: async () => {
        const e = deferred; deferred = null;
        e.prompt();
        try { const r = await e.userChoice; if (r.outcome !== 'accepted') toast('沒關係，之後想放到桌面再按一次就好。'); } catch (x) {}
        render();
      } }, '📲 放到手機桌面'));
    } else if (isIOS && iosNotSafari) {
      parts.push(h('p', { class: 'warn' }, 'iPhone 要用「Safari」才能放到桌面。'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: copyLink }, '📋 複製網址，貼到 Safari 打開'));
    } else if (isIOS) {
      parts.push(steps([
        ['⬆️', '按螢幕下方（或上方）的「分享」按鈕：一個方框加向上箭頭'],
        ['➕', '往下滑，選「加入主畫面」'],
        ['✅', '按右上角的「新增」，桌面就會出現「日日好圖」']
      ]));
    } else if (isAndroid) {
      parts.push(steps([
        ['⋮', '按瀏覽器右上角的「⋮」'],
        ['➕', '選「加到主畫面」或「安裝應用程式」'],
        ['✅', '按「安裝」或「新增」，桌面就會出現「日日好圖」']
      ]));
    } else {
      parts.push(h('p', { class: 'hint' }, '電腦版 Chrome 或 Edge：按網址列右邊的「安裝」圖示，就能像程式一樣打開。手機請用 Safari（iPhone）或 Chrome（Android）打開這個網址。'));
    }
    box.append(...parts);
  }

  document.addEventListener('DOMContentLoaded', render);
  if (document.readyState !== 'loading') render();
  BH.PWA = { render, standalone, inFrame };
})();

// 작업 상세를 팝업으로 — 노트폴리오 · 비핸스처럼 목록 위에 상세 페이지가 떠서 그 안에서 스크롤 (학생 지시)
// 대상: work-01~03.html, gallery-*.html 로 가는 링크
// 팝업 안(상세 페이지)에서는: 메뉴 · 푸터를 숨기고, 다른 작업으로 가는 링크는 팝업 안에서, 나머지 링크는 바깥 페이지에서 엶
(() => {
  const DETAIL = /^(work-\d+|gallery-[\w-]+)\.html$/;
  const isDetail = (a) => a && DETAIL.test((a.getAttribute('href') || '').split(/[?#]/)[0]);

  // ── 팝업 안에 들어간 상세 페이지 ──
  if (window.top !== window.self) {
    document.documentElement.classList.add('embedded');
    const send = (msg) => window.parent.postMessage(msg, '*');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented) return;
      const href = a.getAttribute('href');
      if (href.startsWith('mailto:') || href.startsWith('#')) return;
      if (isDetail(a)) { send({ viewer: 'page', href }); return; } // 팝업 안에서 다음 작업으로
      e.preventDefault();
      send({ viewer: 'go', href }); // 목록 · 소개 등은 바깥에서
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') send({ viewer: 'close' }); });
    return;
  }

  // ── 바깥 페이지: 팝업 만들기 ──
  const box = document.createElement('div');
  box.className = 'viewer';
  box.hidden = true;
  box.innerHTML = '<div class="viewer-panel" role="dialog" aria-modal="true" aria-label="작업 상세"><iframe title="작업 상세"></iframe></div><button type="button" class="viewer-close" aria-label="닫기">✕</button>';
  document.body.appendChild(box);
  const frame = box.querySelector('iframe');
  let lastFocus = null;

  const open = (href, push = true) => {
    lastFocus = document.activeElement;
    frame.src = href;
    box.hidden = false;
    document.documentElement.classList.add('viewer-open');
    requestAnimationFrame(() => box.classList.add('on'));
    if (push) history.pushState({ viewer: href }, '', '#view=' + href);
    box.querySelector('.viewer-close').focus();
  };
  const close = (pop = false) => {
    if (box.hidden) return;
    box.classList.remove('on');
    document.documentElement.classList.remove('viewer-open');
    setTimeout(() => { box.hidden = true; frame.src = 'about:blank'; }, 300);
    if (!pop && location.hash.startsWith('#view=')) history.back();
    if (lastFocus) lastFocus.focus();
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!isDetail(a) || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (document.documentElement.dataset.thumbEdit) return; // 썸네일 편집 중엔 열지 않음
    e.preventDefault();
    open(a.getAttribute('href'));
  });
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  box.querySelector('.viewer-close').addEventListener('click', () => close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || !e.data || !e.data.viewer) return;
    const { viewer, href } = e.data;
    if (viewer === 'close') close();
    if (viewer === 'page') history.replaceState({ viewer: href }, '', '#view=' + href);
    if (viewer === 'go') { close(true); location.href = href; }
  });
  window.addEventListener('popstate', () => {
    const m = /^#view=(.+)$/.exec(location.hash);
    if (m) open(decodeURIComponent(m[1]), false); else close(true);
  });
  // 주소에 #view=작업 이 있으면 바로 팝업으로 (링크 공유용)
  const m = /^#view=(.+)$/.exec(location.hash);
  if (m && DETAIL.test(decodeURIComponent(m[1]))) open(decodeURIComponent(m[1]), false);
})();

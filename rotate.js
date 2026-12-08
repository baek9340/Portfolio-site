// 히어로 · 갤러리 카테고리 썸네일 — 모두 같은 간격(3초)으로 동시에 다음 장으로 바뀜
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const boxes = [...document.querySelectorAll('[data-rotate]')]
    .map((box) => ({ imgs: box.querySelectorAll('img'), i: 0 }))
    .filter((b) => b.imgs.length > 1);
  if (!boxes.length) return;
  setInterval(() => {
    if (document.documentElement.dataset.thumbEdit) return; // 썸네일 편집 중에는 멈춤
    boxes.forEach((b) => {
      b.imgs[b.i].classList.remove('on');
      b.i = (b.i + 1) % b.imgs.length;
      b.imgs[b.i].classList.add('on');
    });
  }, 3000);
})();

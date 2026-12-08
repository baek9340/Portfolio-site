// 첫 화면 인트로 (학생 지시)
// 1) 검은 화면 가운데에 첫 문장 두 줄이 가운데 정렬로 타다닥 쳐짐
// 2) 다 쳐지면 두 줄이 각각 그대로 미끄러져 왼쪽 정렬 제자리로 (글자를 바꿔 끼우지 않아 끊김 없음)
// 3) 뒤 이미지 → 이름 · 하는 일 → 버튼 순서로 서서히 나타남
// 처음 들어올 때와 새로고침할 때 재생 · 같은 창에서 다른 페이지를 보다 메인으로 돌아올 때와 '움직임 줄이기' 설정에서는 바로 완성 화면
(() => {
  const hero = document.querySelector('.hero');
  const h1 = hero && hero.querySelector('h1');
  const lines = h1 ? [...h1.querySelectorAll('.line')] : [];
  if (!lines.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('heroIntro') === '1'; } catch {}
  const nav = (performance.getEntriesByType('navigation')[0] || {}).type;
  if (reduce || (seen && nav !== 'reload')) return;

  const texts = lines.map((l) => l.textContent);
  h1.setAttribute('aria-label', texts.join(' '));
  hero.classList.add('intro');
  const typed = lines.map((l) => { l.textContent = ''; l.setAttribute('aria-hidden', 'true'); const t = document.createTextNode(''); l.appendChild(t); return t; });
  const caret = document.createElement('span');
  caret.className = 'caret';

  // 각 줄을 화면 가운데로 (줄마다 따로 가운데 정렬)
  const center = () => {
    const hr = hero.getBoundingClientRect();
    const r = h1.getBoundingClientRect();
    const dy = (hr.top + hr.height / 2) - (r.top + r.height / 2);
    lines.forEach((l) => {
      const dx = (hr.left + hr.width / 2) - (r.left + l.offsetWidth / 2);
      l.style.transform = `translate(${dx}px, ${dy}px)`;
    });
  };

  let li = 0, ci = 0;
  const step = () => {
    if (ci === 0) lines[li].appendChild(caret);
    typed[li].data = texts[li].slice(0, ++ci);
    center();
    if (ci < texts[li].length) {
      const ch = texts[li][ci - 1];
      setTimeout(step, ch === ' ' ? 90 : 45 + Math.random() * 55);
    } else if (li < lines.length - 1) {
      li += 1; ci = 0;
      setTimeout(step, 380); // 줄 바꿈 전 잠깐 쉼
    } else {
      setTimeout(spread, 600);
    }
  };

  const spread = () => {
    caret.classList.add('off');
    hero.classList.add('intro-open');
    void h1.offsetWidth; // 전환 시작점 고정
    hero.classList.remove('intro');
    lines.forEach((l) => { l.style.transform = 'translate(0px, 0px)'; });
    setTimeout(() => {
      caret.remove();
      lines.forEach((l) => { l.style.transform = ''; l.removeAttribute('aria-hidden'); });
      h1.removeAttribute('aria-label');
      hero.classList.remove('intro-open');
    }, 3000);
    try { sessionStorage.setItem('heroIntro', '1'); } catch {}
  };

  center();
  window.addEventListener('resize', () => { if (hero.classList.contains('intro')) center(); });
  setTimeout(step, 500);
})();

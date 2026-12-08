// 썸네일 위치(초점) — 잘릴 때 어디를 보여 줄지 이미지마다 정합니다.
// 값은 "가로% 세로%" : 0% = 왼쪽/위, 50% = 가운데, 100% = 오른쪽/아래.
// ▶ 관리자 수정 방법 (내 컴퓨터에서만 — 배포본에는 편집 기능이 들어가지 않음)
//   1) 주소 끝에 ?edit 를 붙여 연다 (예: index.html?edit , category-goods.html?edit)
//   2) 썸네일을 마우스로 끌어 보이는 부분을 옮긴다 → 화면 아래에 새 값이 뜨고 복사된다
//   3) 아래 FOCUS 목록에서 그 이미지 줄의 값을 바꿔 저장한다
const FOCUS = {
  'assets/w01_thumb.jpg': '74% 50%',   // 하루온 — 오른쪽 앱 화면
  'assets/w02_thumb.jpg': '76% 55%',   // GLOW — 오른쪽 GLOW DESK 제품
  'assets/w03_thumb.jpg': '66% 50%',   // 국중박 — 오른쪽 화장품 세트
  'assets/g/milk.jpg': '50% 60%',      // 서울우유 — 우유팩 3개
  'assets/g/ogam-poster.jpg': '50% 35%',
  'assets/g/myzine.jpg': '50% 50%',
  'assets/g/hooray.jpg': '50% 45%',
  'assets/g/public-ad.jpg': '50% 40%',
  'assets/g/tape.jpg': '45% 50%',
};
const THUMB_SEL = '.rotator img, .g-thumb img, .hero-visual img, .card .thumb img';

function applyFocus(extra) {
  document.querySelectorAll(THUMB_SEL).forEach((img) => {
    const src = img.getAttribute('src');
    const v = (extra && extra[src]) || FOCUS[src];
    if (!v) return;
    if (img.closest('.hero-visual')) img.style.setProperty('--focus', v);
    else img.style.objectPosition = v;
  });
}
applyFocus();

// 편집 모드는 thumb-edit.js가 있을 때만 (배포본에는 이 파일을 넣지 않음)
if (/[?&]edit\b/.test(location.search)) {
  const s = document.createElement('script');
  s.src = 'thumb-edit.js';
  document.body.appendChild(s);
}

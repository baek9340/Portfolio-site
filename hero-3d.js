// 첫 화면 오른쪽 — 빔프로젝터처럼 아래 기기에서 위로 작업물이 선(라인)으로 떠오르는 입체 장면 (학생 지시)
// · 구도: 정면 · 빔프로젝터는 고정, 끌면(드래그) 위에 떠 있는 작업물만 x · y · z 축 360도로 돌아감 (클릭한 점을 기준으로 도는 트랙볼)
// · 양옆 화살표 · 키보드 ← → · 폰에서 옆으로 밀기 → 게임 캐릭터 고르듯 작업이 바뀜
// · 색은 tokens.css 변수(--color-hero-ink · --color-hero-sub)를 읽어 씀
(() => {
  // ▼ 작업 목록 — 여기만 고치면 됩니다 (shape: glow · museumBox · haruon · heartLock · browser · phone · cosmetic · carton · booklet · posters)
  // 학생 지시: 5 · 6번(서울우유 · 편집)과 4번 Logbook(완성도가 낮아서)은 일단 뺌 — 모양(carton · posters · heartLock)은 남겨 두어 다시 넣을 수 있음
  // 학생 지시: 세 번째는 하루온(HARUON_12홈_3D_Blueprint_Prompt.txt), 네 번째는 로그북 앨범(로그북 앨범 디자인.txt) · 치수선은 넣지 않음
  // 학생 지시: 두 번째는 국중박 콜라보 (히어로 라인 프롭프트/국중박 콜라보/3D_도면_프롬프트.md · 문양 선화 front_line · top_line)
  // 학생 지시: 첫 번째 제품은 GLOW (히어로 라인 프롭프트/GLOW_3D_블루프린트_프롬프트.txt의 치수 · 구조 기준)
  const WORKS = [
    { title: 'GLOW', kind: '무드등 DESK + 조약돌 타이머 MINI 세트', href: 'work-02.html', shape: 'glow' },
    { title: '국중박 × 웨이크메이크', kind: '아이섀도 팔레트 단상자 (가상 콜라보 제안)', href: 'work-03.html', shape: 'museumBox' },
    { title: '하루온 HARU:ON', kind: '앱 홈 화면 UI', href: 'work-01.html', shape: 'haruon', spinOnly: true }, // 학생 지시: 하루온은 세로축 고정, 옆으로만 돌림
  ];
  // ▲ 여기까지

  const box = document.querySelector('.hero-3d');
  if (!box) return;
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const stage = box.querySelector('.stage');
  const nameEl = box.querySelector('.stage-name strong');
  const kindEl = box.querySelector('.stage-name .kind');
  const countEl = box.querySelector('.stage-name .count');
  const linkEl = box.querySelector('.stage-name a');
  const hint = box.querySelector('.stage-hint');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(document.documentElement);
  const INK = css.getPropertyValue('--color-hero-ink').trim();
  const SUB = css.getPropertyValue('--color-hero-sub').trim();
  const LABEL_FONT = `${css.getPropertyValue('--weight-body').trim()} ${css.getPropertyValue('--size-small').trim()} ${css.getPropertyValue('--font-body').trim()}`;

  // ── 선 도형 만들기 (좌표: x 오른쪽 · y 위 · z 앞) ──
  const L = (pts, o = {}) => ({ pts, a: o.a ?? 1, w: o.w ?? 1.2, dash: o.dash, col: o.col });
  const ring = (cx, cy, cz, r, plane = 'xz', n = 40, from = 0, to = Math.PI * 2) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = from + (to - from) * (i / n), c = Math.cos(t) * r, s = Math.sin(t) * r;
      p.push(plane === 'xz' ? [cx + c, cy, cz + s] : plane === 'xy' ? [cx + c, cy + s, cz] : [cx, cy + s, cz + c]);
    }
    return p;
  };
  const rectXY = (cx, cy, z, w, h) => [[cx - w / 2, cy - h / 2, z], [cx + w / 2, cy - h / 2, z], [cx + w / 2, cy + h / 2, z], [cx - w / 2, cy + h / 2, z], [cx - w / 2, cy - h / 2, z]];
  const rectXZ = (cx, y, cz, w, d) => [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2], [cx - w / 2, y, cz - d / 2]];
  const roundXY = (cx, cy, z, w, h, r, n = 6) => {
    const p = [], q = Math.PI / 2;
    [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, q], [-w / 2 + r, -h / 2 + r, 2 * q], [w / 2 - r, -h / 2 + r, 3 * q]].forEach(([x, y, a0]) => {
      for (let i = 0; i <= n; i++) { const t = a0 + q * (i / n); p.push([cx + x + Math.cos(t) * r, cy + y + Math.sin(t) * r, z]); }
    });
    p.push(p[0]);
    return p;
  };
  const boxL = (cx, cy, cz, w, h, d, o) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    return [
      L([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y0, z0]], o),
      L([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [x0, y1, z0]], o),
      L([[x0, y0, z0], [x0, y1, z0]], o), L([[x1, y0, z0], [x1, y1, z0]], o),
      L([[x1, y0, z1], [x1, y1, z1]], o), L([[x0, y0, z1], [x0, y1, z1]], o),
    ];
  };
  const cyl = (cx, y0, cz, r, h, o, v = 4) => {
    const out = [L(ring(cx, y0, cz, r), o), L(ring(cx, y0 + h, cz, r), o)];
    for (let i = 0; i < v; i++) { const t = (i / v) * Math.PI * 2 + Math.PI / 4; out.push(L([[cx + Math.cos(t) * r, y0, cz + Math.sin(t) * r], [cx + Math.cos(t) * r, y0 + h, cz + Math.sin(t) * r]], { ...o, a: (o?.a ?? 1) * 0.5 })); }
    return out;
  };
  const textLines = (x, y, z, w, n, gap, o) => Array.from({ length: n }, (_, i) => L([[x, y - i * gap, z], [x + w * (i === n - 1 ? 0.6 : 1), y - i * gap, z]], { a: 0.55, ...o }));
  // 평면(xy)에 그린 것을 앞뒤로 두께 주기
  const slab = (outline, d, o) => {
    const f = outline.map(([x, y, z]) => [x, y, z + d / 2]), b = outline.map(([x, y, z]) => [x, y, z - d / 2]);
    const out = [L(f, o), L(b, { ...o, a: (o?.a ?? 1) * 0.6 })];
    const step = Math.max(1, Math.floor(outline.length / 4));
    for (let i = 0; i < outline.length - 1; i += step) out.push(L([f[i], b[i]], { ...o, a: (o?.a ?? 1) * 0.6 }));
    return out;
  };

  // ── 작업물 모양 (높이 약 2.2 안쪽, 가운데가 원점) ──
  // 상자 면에 붙이는 문양 선화 (투명 바탕에 흰 선)
  const IMGS = {};
  const pic = (name, src) => { const im = new Image(); im.onload = () => wake(); im.src = src; IMGS[name] = im; };
  pic('gjbFront', 'assets/hero/gjb_front_line.png');
  pic('gjbTop', 'assets/hero/gjb_top_line.png');
  const Img = (name, tl, tr, bl, o = {}) => ({ pts: [tl, tr, bl], img: name, a: o.a ?? 1 }); // 왼쪽 위 · 오른쪽 위 · 왼쪽 아래 꼭짓점
  const T = (text, at, o = {}) => ({ pts: [at], text, a: o.a ?? 0.85, col: o.col }); // 치수 글자
  // 선 묶음 전체를 옮기고 키우는 도우미
  const moveAll = (o, sc, dx = 0, dy = 0, dz = 0) => o.map((l) => ({ ...l, pts: l.pts.map(([x, y, z]) => [x * sc + dx, y * sc + dy, z * sc + dz]) }));
  const roundRect = (cx, cy, z, w, h, r, o) => L(roundXY(cx, cy, z, w, h, Math.min(r, w / 2, h / 2), 4), o);
  const bar = (x0, x1, y, z, o) => L([[x0, y, z], [x1, y, z]], { a: 0.6, ...o });
  const SHAPES = {
    haruon() { // 하루온 HARU:ON 12 홈 화면 — 폰을 세우고, 성취 카드는 왼쪽 위로, 할 일 세 줄은 오른쪽으로 뽑아낸 분해도
      const o = [], W = 1.0, H = 2.1, D = 0.09, f = D / 2 + 0.003;
      o.push(...slab(roundXY(0, 0, 0, W, H, 0.1, 6), D, { w: 1.4 }));
      o.push(L(roundXY(0, 0, f, W - 0.06, H - 0.06, 0.08, 6), { a: 0.5 }));
      [[0.55, 0.16], [0.3, 0.1]].forEach(([y, h]) => o.push(L(roundXY(0, y, 0, D * 0.6, h, 0.02, 3).map(([u, v]) => [W / 2 + 0.008, v, u]), { a: 0.7 }))); // 옆 버튼
      // 화면 (덩어리 실루엣만, 글자 없음)
      o.push(bar(-0.42, 0.42, 0.97, f, { a: 0.3 }));
      o.push(roundRect(-0.36, 0.88, f, 0.08, 0.08, 0.02), L(ring(0.3, 0.88, f, 0.03, 'xy', 14), { a: 0.7 }), L(ring(0.4, 0.88, f, 0.03, 'xy', 14), { a: 0.7 }));
      o.push(bar(-0.42, -0.17, 0.78, f), bar(-0.42, 0.13, 0.71, f, { w: 2 }));
      const card = (cx, cy, z, ringGap = 0) => { // 성취 카드: 왼쪽 동심 도넛 링 3개 · 오른쪽 탭과 목록 3줄
        const c = [roundRect(cx, cy, z, 0.88, 0.42, 0.05)];
        [[0.15, 1.6], [0.11, 1.2], [0.07, 0.8]].forEach(([r, len], i) => c.push(L(ring(cx - 0.22, cy, z + ringGap * (i + 1), r, 'xy', 32, Math.PI / 2, Math.PI / 2 + len * Math.PI), { w: 2 })));
        c.push(roundRect(cx + 0.2, cy + 0.15, z, 0.3, 0.06, 0.03, { a: 0.7 }), bar(cx + 0.2, cx + 0.2, cy + 0.15, z));
        c[c.length - 1] = L([[cx + 0.2, cy + 0.12, z], [cx + 0.2, cy + 0.18, z]], { a: 0.5 });
        [0.07, -0.03, -0.13].forEach((dy) => { c.push(L(ring(cx + 0.06, cy + dy, z, 0.012, 'xy', 8), { a: 0.8 })); c.push(bar(cx + 0.09, cx + 0.22, cy + dy, z), bar(cx + 0.3, cx + 0.37, cy + dy, z)); });
        return c;
      };
      o.push(...card(0, 0.41, f));
      o.push(roundRect(0, 0.06, f, 0.88, 0.14, 0.04), L(ring(-0.35, 0.06, f, 0.04, 'xy', 16), { a: 0.8 }), bar(-0.27, 0, 0.09, f), bar(-0.27, -0.08, 0.03, f), roundRect(0.3, 0.06, f, 0.16, 0.06, 0.03, { a: 0.8 }));
      o.push(bar(-0.42, -0.15, -0.08, f, { w: 1.8 }));
      const rowsY = [-0.18, -0.32, -0.46];
      const row = (x0, y, z, check) => { // 할 일 한 줄: 시간 · 줄 상자(체크 상자 · 아이콘 · 글 막대)
        const r = [bar(x0, x0 + 0.1, y, z), roundRect(x0 + 0.44, y, z, 0.72, 0.11, 0.03), L(rectXY(x0 + 0.2, y, z, 0.05, 0.05), { a: 0.8 }), roundRect(x0 + 0.3, y, z, 0.05, 0.05, 0.012, { a: 0.6 }), bar(x0 + 0.36, x0 + 0.67, y, z)];
        return r;
      };
      rowsY.forEach((y) => o.push(...row(-0.42, y, f)));
      o.push(L(roundXY(0, -0.68, f, 0.88, 0.2, 0.04, 4), { a: 0.5, dash: [3, 3] }));
      o.push(bar(-0.47, 0.47, -0.86, f, { a: 0.3 }));
      [-0.38, -0.2, 0.2, 0.38].forEach((x) => o.push(roundRect(x, -0.93, f, 0.05, 0.05, 0.012, { a: 0.7 })));
      o.push(L(ring(0, -0.9, f + 0.03, 0.07, 'xy', 24), { w: 1.6 }), bar(-0.12, 0.12, -1.0, f, { a: 0.5 }));
      // 분해 1: 성취 카드가 왼쪽 위 앞으로 떠오름 (링은 층마다 떨어짐) + 제자리로 잇는 점선
      const cx = -0.62, cy = 0.78, cz = 0.5;
      const lifted = card(0, 0, 0, 0.07).map((l) => ({ ...l, pts: l.pts.map(([x, y, z]) => { const a = 0.3, c = Math.cos(a), sn = Math.sin(a); return [cx + x * c + z * sn, cy + y, cz - x * sn + z * c]; }) }));
      o.push(...lifted);
      [[-0.44, 0.21], [0.44, 0.21], [-0.44, -0.21], [0.44, -0.21]].forEach(([x, y]) => { const c = Math.cos(0.3), sn = Math.sin(0.3); o.push(L([[x, 0.41 + y, f], [cx + x * c, cy + y, cz - x * sn]], { a: 0.25, dash: [2, 4] })); });
      // 분해 2: 할 일 세 줄이 오른쪽으로 부채처럼 뽑혀 나옴 · 체크 상자는 더 앞으로 작은 상자 + 체크 표시
      rowsY.forEach((y, i) => {
        const x0 = 0.62, z = 0.18 + i * 0.12;
        o.push(...row(x0, y, z));
        o.push(L([[0.44, y, f], [x0 + 0.08, y, z]], { a: 0.25, dash: [2, 4] }));
        o.push(...boxL(x0 + 0.2, y, z + 0.14, 0.06, 0.06, 0.06, { w: 1.4 }));
        o.push(L([[x0 + 0.2, y, z], [x0 + 0.2, y, z + 0.11]], { a: 0.25, dash: [2, 3] }));
        if (i === 0) o.push(L([[x0 + 0.18, y, z + 0.171], [x0 + 0.195, y - 0.015, z + 0.171], [x0 + 0.225, y + 0.02, z + 0.171]], { w: 2 }));
      });
      return moveAll(o, 0.95, -0.08, 0, 0);
    },
    heartLock() { // Logbook 앨범 — 날개 달린 하트 자물쇠 + 하트 열쇠 (몸체 폭 = 1)
      const o = [];
      const heart = (t) => [Math.pow(Math.sin(t), 3) * 16 / 32, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 32 + 0.08];
      const heartPts = (sc, z, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = heart((i / n) * Math.PI * 2); return [x * sc, (y - 0.0) * sc, z]; });
      // 1) 몸체: 통통한 베개형 하트 (가장자리 굵게 + 앞뒤 등고선)
      o.push(L(heartPts(1, 0), { w: 1.8 }));
      [[0.94, 0.07], [0.82, 0.12], [0.64, 0.16], [0.4, 0.19]].forEach(([sc, z]) => { o.push(L(heartPts(sc, z), { a: 0.4 })); o.push(L(heartPts(sc, -z), { a: 0.3 })); });
      // 열쇠구멍 (원 + 아래로 좁아지는 사다리꼴, 이중선)
      const kx = -0.08, ky = -0.02, kz = 0.19;
      const hole = (k) => { const r = 0.06 * k, p = ring(kx, ky, kz, r, 'xy', 24, -Math.PI / 3, (4 * Math.PI) / 3); return [...p, [kx - 0.055 * k, ky - 0.2 * k, kz], [kx + 0.055 * k, ky - 0.2 * k, kz], p[0]]; };
      o.push(L(hole(1), { w: 1.6 }), L(hole(0.62), { a: 0.6 }));
      // 장식 홈 (작은 H 무늬 3개)
      [[0.14, -0.22], [0.25, -0.12], [0.2, -0.34]].forEach(([x, y]) => o.push(L([[x - 0.025, y - 0.03, 0.15], [x - 0.025, y + 0.03, 0.15]], { a: 0.55 }), L([[x + 0.025, y - 0.03, 0.15], [x + 0.025, y + 0.03, 0.15]], { a: 0.55 }), L([[x - 0.025, y, 0.15], [x + 0.025, y, 0.15]], { a: 0.55 })));
      o.push(L(ring(0.49, 0.1, 0, 0.04, 'yz', 16), { a: 0.8 }), L(ring(0.5, 0.1, 0, 0.02, 'yz', 12), { a: 0.6 })); // 옆 리벳
      // 2) 걸쇠: 높이 솟은 U자 고리 (튜브 + 단면 링), 몸체에 박힌 부분은 점선
      const sr = 0.035, ax = 0.275, legY = 0.3, topY = 1.12, path = [];
      for (let i = 0; i <= 10; i++) path.push([-ax, legY + (topY - ax - legY) * (i / 10), 0]);
      for (let i = 1; i <= 24; i++) { const t = Math.PI - (i / 24) * Math.PI; path.push([Math.cos(t) * ax, topY - ax + Math.sin(t) * ax, 0]); }
      for (let i = 1; i <= 10; i++) path.push([ax, topY - ax - (topY - ax - legY) * (i / 10), 0]);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([nx, nz], j) => o.push(L(path.map(([x, y, z], i) => { const prev = path[Math.max(0, i - 1)], next = path[Math.min(path.length - 1, i + 1)], tx = next[0] - prev[0], ty = next[1] - prev[1], tl = Math.hypot(tx, ty) || 1; const px = -ty / tl, py = tx / tl; return [x + px * sr * nx, y + py * sr * nx, z + sr * nz]; }), { a: j < 2 ? 1 : 0.4 })));
      for (let i = 0; i < path.length; i += 4) { const prev = path[Math.max(0, i - 1)], next = path[Math.min(path.length - 1, i + 1)], tx = next[0] - prev[0], ty = next[1] - prev[1], tl = Math.hypot(tx, ty) || 1, px = -ty / tl, py = tx / tl, [x, y] = path[i]; o.push(L(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return [x + px * sr * Math.cos(a), y + py * sr * Math.cos(a), sr * Math.sin(a)]; }), { a: 0.35 })); }
      [-ax, ax].forEach((x) => o.push(L([[x, legY, 0], [x, legY - 0.14, 0]], { a: 0.35, dash: [2, 3] })));
      // 3) 날개: 왼쪽 위로 펼친 깃털 3단 (덮깃 · 중간 · 큰 깃털)
      const feather = (rx, ry, ang, len, wid, a = 1) => {
        const d = [Math.cos(ang), Math.sin(ang)], p = [-d[1], d[0]], N = 14, side = (sg) => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * Math.PI, u = len * (1 - Math.cos(t)) / 2, v = sg * (wid / 2) * Math.sin(t) * Math.pow(u / len + 0.05, 0.35); return [rx + d[0] * u + p[0] * v, ry + d[1] * u + p[1] * v, -0.12 * Math.pow(u / len, 2)]; });
        const left = side(1), right = side(-1).reverse();
        o.push(L([...left, ...right.slice(1)], { a }));
        o.push(L([[rx, ry, 0], [rx + d[0] * len * 0.9, ry + d[1] * len * 0.9, -0.12 * 0.81]], { a: 0.4 }));
      };
      const deg = Math.PI / 180;
      [95, 110, 125, 140, 155].forEach((g) => feather(-0.3, 0.44, g * deg, 0.16, 0.08, 0.9));
      [120, 138, 156, 174].forEach((g) => feather(-0.36, 0.38, g * deg, 0.28, 0.1));
      [145, 162, 179, 196].forEach((g) => feather(-0.42, 0.3, g * deg, 0.45, 0.12));
      // 4) 열쇠: 왼쪽에서 비스듬히(12°) 열쇠구멍에 꽂힘 — 하트 손잡이 · 소용돌이 · 목 링 · 축 · H자 날
      const a12 = 12 * deg, d = [Math.cos(a12), 0, -Math.sin(a12)], n = [Math.sin(a12), 0, Math.cos(a12)], K = [kx, ky + 0.03, kz];
      const at = (s, y = 0, nn = 0) => [K[0] + d[0] * s + n[0] * nn, K[1] + y, K[2] + d[2] * s + n[2] * nn];
      const kr = 0.03;
      o.push(L([at(-0.55, kr), at(0, kr)]), L([at(-0.55, -kr), at(0, -kr)]));
      for (let s = -0.5; s < 0; s += 0.12) o.push(L(Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return at(s, Math.cos(a) * kr, Math.sin(a) * kr); }), { a: 0.35 }));
      o.push(L([at(0, kr), at(0.58, kr)], { a: 0.35, dash: [2, 3] }), L([at(0, -kr), at(0.58, -kr)], { a: 0.35, dash: [2, 3] })); // 몸체 안을 지나는 축
      [[0.6, 0, 0.03, 0.14], [0.7, 0, 0.03, 0.14], [0.65, -0.05, 0.13, 0.03]].forEach(([s0, yy, len, hh]) => { // 오른쪽으로 빠져나온 H자 날
        const c = [at(s0, yy - hh / 2, -0.015), at(s0 + len, yy - hh / 2, -0.015), at(s0 + len, yy + hh / 2, -0.015), at(s0, yy + hh / 2, -0.015)];
        const c2 = c.map(([x, y, z]) => [x + n[0] * 0.03, y, z + n[2] * 0.03]);
        o.push(L([...c, c[0]]), L([...c2, c2[0]], { a: 0.5 }));
        c.forEach((p, i) => o.push(L([p, c2[i]], { a: 0.4 })));
      });
      [-0.56, -0.6, -0.64].forEach((s) => o.push(L(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return at(s, Math.cos(a) * 0.05, Math.sin(a) * 0.05); }), { a: 0.85 })));
      const bowC = -0.88, bw = 0.4; // 손잡이: 끝이 축을 향한 속 빈 하트 + 마주 보는 소용돌이 둘
      const bow = (px, py, nn = 0) => at(bowC - py * bw, px * bw, nn);
      [-0.02, 0.02].forEach((nn, j) => o.push(L(Array.from({ length: 73 }, (_, i) => { const [x, y] = heart((i / 72) * Math.PI * 2); return bow(x, y - 0.08 + 0.05, nn); }), { a: j ? 0.5 : 1, w: 1.5 })));
      [-1, 1].forEach((sg) => o.push(L(Array.from({ length: 50 }, (_, i) => { const t = (i / 49) * Math.PI * 3, r = 0.14 * (1 - t / (Math.PI * 3.3)); return bow(sg * (0.13 + Math.cos(t) * r * 1), 0.12 + Math.sin(t) * r, 0); }), { a: 0.75 })));
      return moveAll(o, 1.15, 0.42, -0.45, 0);
    },
    museumBox() { // 국립중앙박물관 × 웨이크메이크 아이섀도 팔레트 단상자 — 가로 100 × 세로 128 × 두께 28mm (1mm = 0.015)
      const k = 0.015, W = 100 * k, H = 128 * k, D = 28 * k, x = W / 2, y = H / 2, z = D / 2, o = [];
      o.push(...boxL(0, 0, 0, W, H, D, { w: 1.3 }));
      // 접힘선 · 꽂는 날개: 뚜껑은 뒤쪽 모서리에서 접혀 앞면 안쪽으로 꽂힘
      const tuck = 0.2;
      o.push(L([[-x, y - tuck, z], [x, y - tuck, z]], { a: 0.4, dash: [3, 3] }));                 // 앞면 안쪽으로 들어간 날개 끝
      o.push(L([[-x + 0.04, y, -z + 0.03], [x - 0.04, y, -z + 0.03]], { a: 0.45, dash: [2, 3] })); // 뒤쪽 접힘선
      [-1, 1].forEach((sd) => o.push(L([[sd * x, y - 0.12, -z], [sd * x, y - 0.12, z]], { a: 0.35, dash: [2, 3] }))); // 옆 먼지 날개
      o.push(L([[-x, -y + 0.12, -z], [-x, -y + 0.12, z], [x, -y + 0.12, z], [x, -y + 0.12, -z]], { a: 0.25, dash: [2, 3] })); // 바닥 접힘
      // 문양: 앞면(태극 테두리 · 연꽃 모란 덩굴 · 로고), 윗면(연꽃)
      const e = 0.004;
      o.push(Img('gjbFront', [-x, y, z + e], [x, y, z + e], [-x, -y, z + e]));
      o.push(Img('gjbTop', [-x, y + e, -z], [x, y + e, -z], [-x, y + e, z]));
      return o;
    },
    glow() { // GLOW DESK(그릇형 무드등 Ø110 × H50 — 학생 수정: 높이 8cm → 5cm) 위에 GLOW MINI(조약돌 타이머 60 × 50 × 25)를 올린 세트 · 1mm = 0.02
      const o = [], R = 1.1, Rb = 0.55, H = 1.0, y0 = -0.75, N = 48;
      const rAt = (h) => Rb + (R - Rb) * Math.sqrt(1 - Math.pow(1 - h / H, 2)); // 아래로 갈수록 둥글게 좁아지는 몸체
      // 몸체: 가로 둘레선 + 세로 결 (아래쪽은 흐리게)
      [0, 0.08, 0.22, 0.42, 0.65, 0.85].forEach((h, i) => o.push(L(ring(0, y0 + h, 0, rAt(h), 'xz', N), { a: i === 0 ? 0.9 : 0.35 })));
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2, p = [];
        for (let k = 0; k <= 12; k++) { const h = (k / 12) * H, r = rAt(h); p.push([Math.sin(t) * r, y0 + h, Math.cos(t) * r]); }
        o.push(L(p, { a: 0.28 }));
      }
      // 윗면: 테두리 + 얇은 빛 링(회전 다이얼) + 살짝 오목한 아크릴 원판 + 물결 무늬
      const top = y0 + H;
      o.push(L(ring(0, top, 0, R, 'xz', 64), { w: 1.6 }));
      o.push(L(ring(0, top + 0.05, 0, R - 0.06, 'xz', 64), { w: 2.2 }), L(ring(0, top + 0.05, 0, R - 0.13, 'xz', 64), { a: 0.6 }));
      const dip = (r) => top - 0.1 * (1 - Math.pow(r / (R - 0.13), 2));
      [0.75, 0.45].forEach((r) => o.push(L(ring(0, dip(r), 0, r, 'xz', 48), { a: 0.35 })));
      [0.88, 0.6, 0.32].forEach((r0, j) => { const p = []; for (let k = 0; k <= 72; k++) { const t = (k / 72) * Math.PI * 2, r = r0 + Math.sin(t * 6 + j) * 0.035; p.push([Math.cos(t) * r, dip(r) + 0.005, Math.sin(t) * r]); } o.push(L(p, { a: 0.3, dash: [2, 3] })); });
      // 측면 아래: 음각 둥근 버튼 3개 + 작은 표시 점 4개 (정면 쪽)
      const onSide = (t, h, rr, n = 18) => { const r = rAt(h) + 0.01, P = [Math.sin(t) * r, y0 + h, Math.cos(t) * r], Tn = [Math.cos(t), 0, -Math.sin(t)]; return ring(0, 0, 0, rr, 'xy', n).map(([x, y]) => [P[0] + Tn[0] * x, P[1] + y, P[2] + Tn[2] * x]); };
      [-0.32, 0, 0.32].forEach((t) => { o.push(L(onSide(t, 0.27, 0.09), { a: 0.9 })); o.push(L(onSide(t, 0.27, 0.055, 12), { a: 0.4 })); });
      [-0.24, -0.08, 0.08, 0.24].forEach((t) => o.push(L(onSide(t, 0.45, 0.018, 6), { a: 0.8 })));
      // 바닥: 고무 링 받침 + 가운데 충전 단자 (뒤집어 돌리면 보임)
      o.push(L(ring(0, y0 - 0.001, 0, 0.42, 'xz', 40), { a: 0.6 }), L(ring(0, y0 - 0.001, 0, 0.34, 'xz', 40), { a: 0.6 }));
      o.push(L(ring(0, y0 - 0.001, 0, 0.08, 'xz', 16), { a: 0.8 }));
      // GLOW MINI: 납작한 조약돌 (모서리 전부 둥금) — 윗판 가운데에 올라가 무선 충전
      const mx = 0.6, mz = 0.5, mt = 0.5, mb = dip(0) - 0.02;
      const peb = (u) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 2.6)), 1 / 2.6); // 위아래가 둥근 납작 단면
      const pebRing = (u, a) => L(ring(0, 0, 0, 1, 'xz', 40).map(([x, , z]) => [x * mx * peb(u), mb + u * mt, z * mz * peb(u)]), { a });
      [0.05, 0.25, 0.5, 0.75, 0.95].forEach((u) => o.push(pebRing(u, u === 0.5 ? 1 : 0.5)));
      for (let i = 0; i < 8; i++) {
        const t = (i / 8) * Math.PI * 2, p = [];
        for (let k = 0; k <= 12; k++) { const u = k / 12, sc = peb(u); p.push([Math.cos(t) * mx * sc, mb + u * mt, Math.sin(t) * mz * sc]); }
        o.push(L(p, { a: 0.25 }));
      }
      [0.25, 0.45, 0.65].forEach((t) => { // 옆 가장자리 볼록 버튼 3개
        const P = [Math.cos(t) * mx, mb + mt / 2, Math.sin(t) * mz], Tn = [-Math.sin(t), 0, Math.cos(t)];
        o.push(L(ring(0, 0, 0, 0.045, 'xy', 12).map(([x, y]) => [P[0] * 1.02 + Tn[0] * x, P[1] + y, P[2] * 1.02 + Tn[2] * x]), { a: 0.9 }));
      });
      return o.map((l) => ({ ...l, pts: l.pts.map((p) => p.map((v) => v * 0.85)) })); // 장면 안에 알맞게 들어오게 줄임
    },
    browser() { // 웹사이트: 브라우저 창 + 화면 층을 앞으로 띄워 겹겹이
      const o = [], W = 2.6, H = 1.7;
      o.push(...slab(rectXY(0, 0, 0, W, H), 0.06));
      o.push(L([[-W / 2, H / 2 - 0.2, 0.03], [W / 2, H / 2 - 0.2, 0.03]]));
      [0, 1, 2].forEach((i) => o.push(L(ring(-W / 2 + 0.15 + i * 0.12, H / 2 - 0.1, 0.03, 0.035, 'xy', 12), { a: 0.7 })));
      o.push(L(rectXY(0.35, H / 2 - 0.1, 0.03, 1.3, 0.09), { a: 0.4 }));
      const z1 = 0.3; // 큰 이미지 층
      o.push(L(rectXY(-0.35, 0.25, z1, 1.6, 0.8), { a: 0.85 }));
      o.push(L([[-1.15, -0.15, z1], [-0.6, 0.35, z1], [-0.3, 0.05, z1], [0.05, 0.5, z1], [0.45, -0.15, z1]], { a: 0.5 }));
      o.push(...textLines(0.65, 0.55, z1, 0.5, 4, 0.14));
      const z2 = 0.6; // 카드 층
      [-0.85, 0, 0.85].forEach((x) => { o.push(L(rectXY(x, -0.5, z2, 0.7, 0.45), { a: 0.9 })); o.push(...textLines(x - 0.28, -0.82, z2, 0.45, 1, 0)); });
      o.push(L([[-W / 2, -H / 2, 0.03], [-1.2, -0.72, z2]], { a: 0.2, dash: [3, 4] }), L([[W / 2, -H / 2, 0.03], [1.2, -0.72, z2]], { a: 0.2, dash: [3, 4] }));
      return o;
    },
    phone() { // 앱: 폰 몸체 + 화면 카드가 앞으로 떠오름
      const o = [], W = 1.0, H = 2.0;
      o.push(...slab(roundXY(0, 0, 0, W, H, 0.16), 0.1));
      o.push(L(roundXY(0, 0, 0.05, W - 0.1, H - 0.1, 0.11), { a: 0.6 }));
      o.push(L(roundXY(0, H / 2 - 0.12, 0.05, 0.3, 0.07, 0.035, 3), { a: 0.7 }));
      o.push(L(ring(0, -0.25, 0.05, 0.3, 'xy', 30), { a: 0.7 }), L(ring(0, -0.25, 0.05, 0.18, 'xy', 24), { a: 0.4 }));
      o.push(...textLines(-0.35, 0.65, 0.05, 0.7, 2, 0.12));
      o.push(L(roundXY(0, -0.78, 0.05, 0.7, 0.16, 0.08, 4), { a: 0.7 }));
      const z = 0.45; // 띄운 카드들
      o.push(L(roundXY(0.75, 0.35, z, 0.75, 0.5, 0.06), { a: 0.85 }), ...textLines(0.48, 0.45, z, 0.5, 2, 0.12));
      o.push(L(roundXY(-0.78, -0.2, z * 0.7, 0.62, 0.62, 0.31, 6), { a: 0.75 }), L(ring(-0.78, -0.2, z * 0.7, 0.18, 'xy', 20), { a: 0.5 }));
      return o;
    },
    cosmetic() { // 굿즈: 립스틱 두 개 + 패키지 상자
      const o = [];
      const stick = (x, z, open) => {
        o.push(...cyl(x, -1, z, 0.2, 0.75));
        o.push(...cyl(x, -0.25, z, 0.17, 0.12, { a: 0.8 }));
        if (open) {
          o.push(...cyl(x, -0.13, z, 0.13, 0.35, { a: 0.9 }));
          const tip = ring(x, 0.22, z, 0.13).map(([px, py, pz]) => [px, py + (px - x) * 1.3 + 0.12, pz]);
          o.push(L(tip));
          [0, Math.PI].forEach((t) => o.push(L([[x + Math.cos(t) * 0.13, 0.22, z], [x + Math.cos(t) * 0.13, 0.22 + Math.cos(t) * 0.13 * 1.3 + 0.12, z]], { a: 0.6 })));
        } else o.push(...cyl(x, -0.13, z, 0.2, 0.6, { a: 0.9 }));
      };
      stick(-0.45, 0.25, true); stick(0.05, 0.55, false);
      o.push(...boxL(0.85, -0.4, -0.25, 0.75, 1.2, 0.5));
      o.push(L(ring(0.85, -0.25, 0, 0.18, 'xy', 24), { a: 0.6 }));
      o.push(...textLines(0.62, -0.62, 0, 0.45, 2, 0.1));
      return o;
    },
    carton() { // 패키지: 우유팩 (지붕 모양 윗면)
      const o = [], w = 0.9, h = 1.5, d = 0.9, y0 = -1, y1 = y0 + h, top = y1 + 0.42;
      o.push(...boxL(0, y0 + h / 2, 0, w, h, d));
      o.push(L([[-w / 2, y1, -d / 2], [0, top, -d / 2], [w / 2, y1, -d / 2]]));
      o.push(L([[-w / 2, y1, d / 2], [0, top, d / 2], [w / 2, y1, d / 2]]));
      o.push(L([[0, top, -d / 2], [0, top, d / 2]]), L([[0, top + 0.14, -d / 2], [0, top + 0.14, d / 2]]));
      o.push(L([[0, top, -d / 2], [0, top + 0.14, -d / 2]]), L([[0, top, d / 2], [0, top + 0.14, d / 2]]));
      // 앞면 라벨
      o.push(L(ring(0, y0 + 0.95, d / 2 + 0.001, 0.22, 'xy', 28), { a: 0.7 }));
      o.push(L([[-0.3, y0 + 0.5, d / 2], [-0.1, y0 + 0.6, d / 2], [0.1, y0 + 0.45, d / 2], [0.3, y0 + 0.55, d / 2]], { a: 0.5 }));
      o.push(...textLines(-0.3, y0 + 0.3, d / 2, 0.6, 2, 0.09));
      // 옆 컵
      o.push(L(ring(0.95, -1, 0.35, 0.2)), L(ring(0.95, -0.4, 0.35, 0.26)));
      o.push(L([[0.75, -1, 0.35], [0.69, -0.4, 0.35]], { a: 0.6 }), L([[1.15, -1, 0.35], [1.21, -0.4, 0.35]], { a: 0.6 }));
      o.push(L(ring(0.95, -0.55, 0.35, 0.245), { a: 0.4, dash: [2, 3] }));
      return o;
    },
    booklet() { // 브랜드 기획: 펼친 제안서 + 떠 있는 로고 원
      const o = [], pw = 1.1, ph = 1.45, ang = 0.32;
      const page = (s) => {
        const c = Math.cos(ang), sn = Math.sin(ang);
        const P = (u, v) => [s * u * c, v, u * sn];
        o.push(L([P(0, -ph / 2), P(pw, -ph / 2), P(pw, ph / 2), P(0, ph / 2)]));
        for (let i = 0; i < 5; i++) { const v = ph / 2 - 0.3 - i * 0.15; o.push(L([P(0.15, v), P(i === 4 ? 0.55 : 0.9, v)], { a: 0.5 })); }
        o.push(L([P(0.04, -ph / 2 - 0.03), P(pw - 0.03, -ph / 2 - 0.03)], { a: 0.4 }));
      };
      page(-1); page(1);
      o.push(L([[0, -ph / 2, 0], [0, ph / 2, 0]]));
      o.push(L(rectXY(-pw * 0.5, -0.35, pw * 0.5 * Math.tan(ang) * 0.9, 0.6, 0.45), { a: 0.5 }));
      o.push(L(ring(0, ph / 2 + 0.45, 0.2, 0.3, 'xy', 36), { a: 0.9 }));
      [0, 1, 2, 3, 4].forEach((i) => { const t = (i / 5) * Math.PI * 2; o.push(L(ring(Math.cos(t) * 0.11, ph / 2 + 0.45 + Math.sin(t) * 0.11, 0.2, 0.1, 'xy', 14), { a: 0.6 })); });
      return o;
    },
    posters() { // 편집 · 포스터: 겹쳐 선 포스터 석 장
      const o = [];
      [[-0.55, -0.35, -0.2], [0, 0, 0], [0.55, 0.35, 0.2]].forEach(([x, z, rot], i) => {
        const c = Math.cos(rot), s = Math.sin(rot);
        const T = ([px, py, pz]) => [x + px * c + pz * s, py, z - px * s + pz * c];
        const a = 0.55 + i * 0.22;
        o.push(L(rectXY(0, 0, 0, 1.0, 1.45).map(T), { a }));
        if (i === 2) {
          o.push(L(ring(0, 0.2, 0, 0.3, 'xy', 30).map(T), { a: 0.8 }));
          o.push(L([[-0.35, -0.3, 0], [0.35, -0.3, 0]].map(T), { a: 0.8, w: 2 }));
          o.push(...textLines(-0.35, -0.45, 0, 0.6, 2, 0.1).map((l) => ({ ...l, pts: l.pts.map(T) })));
        } else o.push(...textLines(-0.35, 0.5, 0, 0.7, 3, 0.12, { a: 0.35 }).map((l) => ({ ...l, pts: l.pts.map(T) })));
      });
      return o;
    },
  };
  const models = WORKS.map((w) => (SHAPES[w.shape] || SHAPES.browser)());

  // ── 빔프로젝터 기기 (바닥) ──
  const PS = 0.5;                         // 학생 지시: 빔프로젝터 크기 절반
  const LENS_Y = 0.62 * PS, FLOAT_Y = 2.2; // 학생 지시: 작업물을 조금 아래로 (2.55 → 2.2)
  const projector = (() => {
    const o = [];
    o.push(...boxL(0, 0.25, 0, 1.9, 0.5, 1.3));
    o.push(L(rectXZ(0, 0.5, 0, 1.75, 1.15), { a: 0.35 }));
    for (let i = 0; i < 6; i++) o.push(L([[0.95, 0.12, -0.45 + i * 0.18], [0.95, 0.38, -0.45 + i * 0.18]], { a: 0.45 })); // 옆 통풍구
    for (let i = 0; i < 6; i++) o.push(L([[-0.95, 0.12, -0.45 + i * 0.18], [-0.95, 0.38, -0.45 + i * 0.18]], { a: 0.45 }));
    o.push(...cyl(0, 0.5, 0, 0.34, 0.12, {}, 8));
    o.push(L(ring(0, 0.62, 0, 0.24), { a: 0.8 }), L(ring(0, 0.62, 0, 0.13), { a: 0.6 }));
    o.push(L(ring(0.65, 0.5, 0.4, 0.07, 'xz', 14), { a: 0.6 }), L(ring(0.65, 0.5, 0.2, 0.07, 'xz', 14), { a: 0.4 })); // 단추
    o.push(L([[-0.75, 0.25, 0.65], [-0.35, 0.25, 0.65]], { a: 0.5 })); // 앞 표시줄
    [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]].forEach(([x, z]) => o.push(L(ring(x, 0, z, 0.08, 'xz', 10), { a: 0.4 })));
    return moveAll(o, PS);
  })();
  // 바닥 격자 (원판)
  const floor = [L(ring(0, 0, 0, 1.1, "xz", 64), { a: 0.25, col: SUB }), L(ring(0, 0, 0, 0.8, "xz", 64), { a: 0.18, col: SUB, dash: [2, 5] })];

  // ── 카메라 ──
  const PITCH = 14 * Math.PI / 180;      // 학생 지시: 정면 구도 (빛줄기 · 받침이 납작한 선이 되지 않게 살짝만 내려다봄)
  const yaw = 0;                         // 카메라 · 빔프로젝터는 고정
  // 학생 지시: 위 작업물은 x · y · z 축 모두 360도 — 끌린 방향대로 굴러가는 회전(트랙볼)
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1];   // 작업물 방향 (3×3 회전 행렬)
  let Mprev = M;                         // 바꾸는 중 나가는 작업의 방향
  const turn = (ax, a) => {             // 축 ax(단위 벡터)으로 a만큼 더 돌림
    if (!a) return;
    const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
    const R = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
    const N = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) N[i * 3 + j] = R[i * 3] * M[j] + R[i * 3 + 1] * M[3 + j] + R[i * 3 + 2] * M[6 + j];
    M = N;
  };
  let dragging = false, lastX = 0, lastY = 0, moved = 0;
  const TARGET = [0, 1.7, 0], DIST = 9.5;
  let W = 0, H = 0, cx = 0, cy = 0, unit = 1, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = box.getBoundingClientRect(), s = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const plate = stage.querySelector(".stage-name").offsetHeight + 40, room = s.height - plate; // 이름표 자리를 빼고 남은 높이에 장면
    cx = s.left - r.left + s.width / 2; cy = s.top - r.top + room * 0.52;
    unit = Math.min(room / 4.4, s.width / 4.4) * DIST;
  };
  let basis;
  const setCam = () => {
    const C = [TARGET[0] + DIST * Math.cos(PITCH) * Math.sin(yaw), TARGET[1] + DIST * Math.sin(PITCH), TARGET[2] + DIST * Math.cos(PITCH) * Math.cos(yaw)];
    const f = [TARGET[0] - C[0], TARGET[1] - C[1], TARGET[2] - C[2]], fl = Math.hypot(...f); f.forEach((v, i) => (f[i] = v / fl));
    const r = [-f[2], 0, f[0]], rl = Math.hypot(...r); r.forEach((v, i) => (r[i] = v / rl));
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    basis = { C, f, r, u };
  };
  const proj = ([x, y, z]) => {
    const d = [x - basis.C[0], y - basis.C[1], z - basis.C[2]];
    const zc = d[0] * basis.f[0] + d[1] * basis.f[1] + d[2] * basis.f[2];
    const xc = d[0] * basis.r[0] + d[1] * basis.r[1] + d[2] * basis.r[2];
    const yc = d[0] * basis.u[0] + d[1] * basis.u[1] + d[2] * basis.u[2];
    return [cx + (xc / zc) * unit, cy - (yc / zc) * unit, zc];
  };
  const drawLines = (lines, tf, alpha = 1) => {
    for (const l of lines) {
      const P = l.pts.map((p) => proj(tf ? tf(p) : p));
      if (l.img) { // 문양 선화: 세 꼭짓점에 맞춰 그림을 펴서 붙임, 뒷면이 보일 때는 숨김
        const im = IMGS[l.img];
        if (!im || !im.complete || !im.naturalWidth) continue;
        const [a, b, c] = P, cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cr <= 0) continue;
        const w = im.naturalWidth, h = im.naturalHeight;
        ctx.save();
        ctx.globalAlpha = l.a * alpha;
        ctx.setTransform(dpr * (b[0] - a[0]) / w, dpr * (b[1] - a[1]) / w, dpr * (c[0] - a[0]) / h, dpr * (c[1] - a[1]) / h, dpr * a[0], dpr * a[1]);
        ctx.drawImage(im, 0, 0);
        ctx.restore();
        continue;
      }
      if (l.text) { // 치수 글자는 항상 화면을 보게
        ctx.globalAlpha = l.a * alpha; ctx.fillStyle = l.col || INK; ctx.font = LABEL_FONT;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l.text, P[0][0], P[0][1]);
        continue;
      }
      const depth = P.reduce((s, p) => s + p[2], 0) / P.length;
      const fade = Math.max(0.35, Math.min(1, 1.55 - (depth - DIST + 2.5) * 0.22)); // 멀수록 흐리게
      ctx.globalAlpha = l.a * fade * alpha;
      ctx.strokeStyle = l.col || INK;
      ctx.lineWidth = l.w;
      ctx.setLineDash(l.dash || []);
      ctx.beginPath();
      P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  };

  // ── 작업 바꾸기 (캐릭터 고르기처럼 옆으로 굴러 나가고 들어옴) ──
  let cur = 0, prev = -1, dir = 1, tStart = -1e9;
  const SWAP = 900;
  const ui = () => {
    const w = WORKS[cur];
    nameEl.textContent = w.title; kindEl.textContent = w.kind;
    countEl.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(WORKS.length).padStart(2, '0')}`;
    linkEl.href = w.href;
    stage.querySelector('.stage-name').classList.remove('swap'); void stage.offsetWidth; stage.querySelector('.stage-name').classList.add('swap');
  };
  const go = (d) => { back = null; fling = null; Mprev = M; M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; /* 새 작업은 똑바로 선 채로 들어옴 */ prev = cur; dir = d; cur = (cur + d + WORKS.length) % WORKS.length; tStart = performance.now(); ui(); wake(); };
  box.querySelector('.stage-arrow.prev').addEventListener('click', () => go(-1));
  box.querySelector('.stage-arrow.next').addEventListener('click', () => go(1));
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } });

  // ── 돌아가기: 지금 방향에서 처음 정면 방향으로 부드럽게 되돌림 (사원수 보간) ──
  const toQ = (m) => {
    const t = m[0] + m[4] + m[8]; let q;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [0.25 * s, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]; }
    else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [(m[7] - m[5]) / s, 0.25 * s, (m[1] + m[3]) / s, (m[2] + m[6]) / s]; }
    else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[2] - m[6]) / s, (m[1] + m[3]) / s, 0.25 * s, (m[5] + m[7]) / s]; }
    else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, 0.25 * s]; }
    if (q[0] < 0) q = q.map((v) => -v); // 짧은 쪽으로 돌아가게
    return q;
  };
  const fromQ = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  let back = null; // { q, start }
  const RESET = 700;
  const resetBtn = box.querySelector('.stage-reset');
  if (resetBtn) resetBtn.addEventListener('click', () => { fling = null; back = { q: toQ(M), start: performance.now() }; wake(); });

  // ── 끌어서 돌리기 — 학생 지시: 클릭한 지점을 기준으로 (트랙볼)
  // 작업물을 감싸는 보이지 않는 공을 잡는다고 보고, 누른 점이 손가락 · 마우스 아래에 붙은 채로 따라오게 돌림.
  // 공 안쪽을 끌면 그 방향으로 굴러가고(x · y축), 공 바깥 가장자리를 돌리듯 끌면 화면 앞뒤 축(z축)으로 돎.
  // 끌기 시작한 순간의 방향(M0)을 기준으로 매번 새로 계산하므로 오차가 쌓여 엉뚱하게 도는 일이 없음.
  let downX = 0, xLast = 0, objCenter = [0, 0], grabC = [0, 0], M0 = M, v0 = null, vLast = null, tLast = 0, spinRest = 0;
  const norm = (v) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ballAt = (e) => { // 화면 점 → 공 위의 점(세계 좌표)
    const r = canvas.getBoundingClientRect(), rad = 1.35 * unit / DIST;
    const x = (e.clientX - r.left - grabC[0]) / rad, y = -(e.clientY - r.top - grabC[1]) / rad, d2 = x * x + y * y;
    const z = d2 <= 0.5 ? Math.sqrt(1 - d2) : 0.5 / Math.sqrt(d2); // 공 바깥은 완만한 면으로 이어 튀지 않게
    const c = norm([x, y, z]);
    return norm([c[0] * basis.r[0] + c[1] * basis.u[0] - c[2] * basis.f[0], c[0] * basis.r[1] + c[1] * basis.u[1] - c[2] * basis.f[1], c[0] * basis.r[2] + c[1] * basis.u[2] - c[2] * basis.f[2]]);
  };
  const between = (a, b) => { const ax = cross(a, b), sn = Math.hypot(...ax); return { ax: sn > 1e-9 ? ax.map((v) => v / sn) : [0, 1, 0], a: Math.atan2(sn, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) }; };
  let fling = null; // 손을 뗀 뒤 잠깐 이어지는 회전 { ax, a }
  const onDown = (e) => {
    if (e.target.closest('button, a')) return;
    back = null; fling = null; dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    setCam(); grabC = objCenter.slice(); M0 = M; v0 = vLast = ballAt(e); tLast = performance.now(); downX = xLast = e.clientX;
    canvas.setPointerCapture(e.pointerId); box.classList.add('grabbing'); wake();
  };
  const onMove = (e) => {
    if (!dragging) return;
    moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY); lastX = e.clientX; lastY = e.clientY;
    const now = performance.now(), dtm = Math.max(1, now - tLast), rad = 1.35 * unit / DIST;
    if (WORKS[cur].spinOnly) { // 세로축 고정: 옆으로 끈 만큼 세로축(y)으로만 돎 — 위아래로 끌어도 기울지 않음
      M = M0; turn([0, 1, 0], (e.clientX - downX) / rad);
      const da = (e.clientX - xLast) / rad; xLast = e.clientX;
      fling = { ax: [0, da < 0 ? -1 : 1, 0], a: Math.min(0.04, Math.abs(da) * (16 / dtm)) };
    } else {
      const v1 = ballAt(e), all = between(v0, v1);
      M = M0; turn(all.ax, all.a);                       // 누른 점 → 지금 점 (시작 방향 기준)
      const step = between(vLast, v1);
      fling = { ax: step.ax, a: Math.min(0.04, step.a * (16 / dtm)) }; // 휙 놓아도 조금만 더 돎
      vLast = v1;
    }
    tLast = now;
    if (moved > 6 && hint) hint.classList.add('off');
  };
  const onUp = () => {
    if (!dragging) return; dragging = false; box.classList.remove('grabbing');
    if (performance.now() - tLast > 80) fling = null;   // 멈췄다가 떼면 그 자리에 멈춤
    spinRest = performance.now() + 4000;                 // 만진 뒤 4초 동안은 제자리 회전도 쉼
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  // ── 그리기 ──
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const objTf = (spin, lift, scale, side, R = M) => { // M으로 돌린 뒤, 바꾸는 중에는 y축으로 조금 더 굴림
    const c = Math.cos(spin), s = Math.sin(spin);
    const rx = basis.r[0] * side, rz = basis.r[2] * side;
    return ([px, py, pz]) => {
      const x = R[0] * px + R[1] * py + R[2] * pz, y = R[3] * px + R[4] * py + R[5] * pz, z = R[6] * px + R[7] * py + R[8] * pz;
      return [(x * c + z * s) * scale + rx, y * scale + FLOAT_Y + lift, (-x * s + z * c) * scale + rz];
    };
  };
  let running = false, last = 0, visible = true;
  const frame = (now) => {
    const dt = Math.min(50, now - (last || now)); last = now;
    setCam();
    if (back) { // 돌아가는 중: 처음 방향(정면)까지 미끄러지듯
      const t = Math.min(1, (now - back.start) / RESET), e = ease(t), q = back.q, th = Math.acos(Math.min(1, q[0]));
      if (th < 1e-4 || t >= 1) M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      else { const a = Math.sin((1 - e) * th) / Math.sin(th), b = Math.sin(e * th) / Math.sin(th); const r = [a * q[0] + b, a * q[1], a * q[2], a * q[3]], n = Math.hypot(...r); M = fromQ(r.map((v) => v / n)); }
      if (t >= 1) back = null;
    } else if (!dragging) {
      if (fling) { turn(fling.ax, fling.a); fling.a *= 0.85; if (fling.a < 0.0008) fling = null; } // 짧게 이어지다 멈춤
      if (!reduce && !fling && now > spinRest) turn([0, 1, 0], dt / 7000); // 가만히 두면 천천히 제자리 회전
    }
    { const p = proj([0, FLOAT_Y, 0]); objCenter = [p[0], p[1]]; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const t = (now - tStart) / SWAP, swapping = t < 1, k = swapping ? ease(Math.max(0, t)) : 1;
    const bob = reduce ? 0 : Math.sin(now / 900) * 0.08;
    const spin = 0;
    drawLines(floor);
    // 빛줄기: 렌즈에서 위로 퍼지는 원뿔 + 위로 흐르는 고리 (바꾸는 중에는 밝게 번쩍)
    const flash = swapping ? 1 + Math.sin(Math.PI * Math.max(0, t)) * 1.2 : 1;
    const topR = 1.3, topY = FLOAT_Y - 1.15, lensR = 0.24 * PS;
    const beam = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; beam.push(L([[Math.cos(a) * lensR, LENS_Y, Math.sin(a) * lensR], [Math.cos(a) * topR, topY, Math.sin(a) * topR]], { a: 0.22, col: SUB, dash: [2, 5] })); }
    beam.push(L(ring(0, topY, 0, topR, 'xz', 56), { a: 0.35, col: SUB }));
    if (!reduce) for (let i = 0; i < 3; i++) {
      const p = ((now / 2400) + i / 3) % 1, y = LENS_Y + (topY - LENS_Y) * p, r = lensR + (topR - lensR) * p;
      beam.push(L(ring(0, y, 0, r, 'xz', 40), { a: 0.45 * Math.sin(Math.PI * p), col: SUB }));
    }
    drawLines(beam, null, Math.min(1, 0.8 * flash));
    drawLines(projector);
    // 작업물
    const SIDE = 3.2;
    if (swapping && prev >= 0) {
      const ko = Math.min(1, k * 1.6);
      drawLines(models[prev], objTf(spin - dir * ko * 1.4, bob - ko * 0.6, 1 - ko * 0.45, -dir * ko * SIDE, Mprev), 1 - ko);
    }
    const ki = swapping ? Math.max(0, (k - 0.25) / 0.75) : 1;
    drawLines(models[cur], objTf(spin + dir * (1 - ki) * 1.4, bob - (1 - ki) * 0.6, 0.55 + 0.45 * ki, dir * (1 - ki) * SIDE), ki);
    ctx.globalAlpha = 1;
    const idle = reduce && !dragging && !swapping && !back && !fling;
    if (idle || (!visible && !dragging)) { running = false; return; } // 움직임 줄이기 · 화면 밖이면 쉬기
    requestAnimationFrame(frame);
  };
  const wake = () => { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(box);
  // 학생 지시: 안내 문구를 첫 문장 첫 줄("브랜드 스토리를…")과 같은 높이에 — 데스크탑에서만 (폰은 제목이 장면 위에 따로 있음)
  const h1 = document.querySelector('.hero h1');
  const alignHint = () => {
    if (!hint || !h1 || innerWidth < 861) { if (hint) hint.style.top = ''; return; }
    const line = parseFloat(getComputedStyle(h1).lineHeight) || h1.offsetHeight;
    const top = h1.getBoundingClientRect().top + line / 2 - stage.getBoundingClientRect().top - hint.offsetHeight / 2;
    hint.style.top = Math.round(top) + 'px';
  };
  window.addEventListener('resize', () => { resize(); alignHint(); wake(); });
  if (document.fonts) document.fonts.ready.then(alignHint);
  resize(); alignHint(); ui(); wake();
})();

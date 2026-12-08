// 작업 문의하기 — 버튼을 누르면 사이트 안에서 바로 문의 글을 써서 보내는 창이 뜹니다.
// 보내기는 Web3Forms(web3forms.com)가 작업용 메일로 바로 보내 줍니다(어느 주소에서 열어도 동작).
// 아래 FORM_KEY에 Web3Forms에서 받은 Access Key를 넣어야 합니다. 이 키는 사이트에 공개돼도 되는 값입니다(비밀번호 아님).
(() => {
  const MAIL = 'babababa36104@gmail.com';
  const FORM_KEY = '06938f91-0cf0-4c7b-bd33-64457a7d58ec'; // ← Web3Forms Access Key
  const dlg = document.createElement('dialog');
  dlg.className = 'contact-dialog';
  dlg.innerHTML = `
    <form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="contact">
      <p hidden><label>비워 두세요 <input name="bot-field"></label></p>
      <p class="label">CONTACT</p>
      <h2>작업 문의하기</h2>
      <label>이름 또는 브랜드명<input name="name" required autocomplete="name"></label>
      <label>답장 받을 이메일<input type="email" name="email" required autocomplete="email"></label>
      <label>맡기고 싶은 일
        <select name="type"><option>웹</option><option>앱</option><option>굿즈 · 패키지</option><option>세트로 전체</option><option value="기타">기타 (직접 입력)</option></select>
      </label>
      <label class="contact-other" hidden>맡기고 싶은 일 직접 입력<input name="type_other" placeholder="예: 팝업 스토어 포스터 · 캐릭터 스티커"></label>
      <label>내용<textarea name="message" rows="5" required placeholder="브랜드 소개, 일정, 필요한 결과물을 적어 주세요."></textarea></label>
      <p class="contact-status" aria-live="polite"></p>
      <div class="contact-actions">
        <button type="button" class="link contact-close">닫기</button>
        <button type="submit" class="btn">보내기</button>
      </div>
    </form>`;
  document.body.appendChild(dlg);
  const form = dlg.querySelector('form');
  const status = dlg.querySelector('.contact-status');
  // 기타를 고르면 직접 입력 칸이 나타남
  const typeSel = form.querySelector('select[name="type"]');
  const other = form.querySelector('.contact-other');
  const otherInput = other.querySelector('input');
  typeSel.addEventListener('change', () => {
    const on = typeSel.value === '기타';
    other.hidden = !on; otherInput.required = on;
    if (on) otherInput.focus(); else otherInput.value = '';
  });
  dlg.querySelector('.contact-close').onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  document.querySelectorAll('a.btn[href^="mailto:"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (typeof dlg.showModal !== 'function') return; // 오래된 브라우저는 메일 앱으로
      e.preventDefault();
      status.textContent = '';
      form.hidden = false;
      dlg.showModal();
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get('bot-field')) return; // 스팸 로봇이 채우는 칸
    // Web3Forms가 내용을 작업용 메일로 바로 보내 줌 — 메일 앱이 없어도 됨
    const kind = data.get('type') + (data.get('type_other') ? ' — ' + data.get('type_other') : '');
    const payload = {
      access_key: FORM_KEY,
      subject: '[작업 문의] ' + data.get('name') + ' · ' + kind,
      from_name: '포트폴리오 사이트 문의',
      replyto: data.get('email'),
      이름: data.get('name'),
      답장메일: data.get('email'),
      맡기고싶은일: kind,
      내용: data.get('message'),
    };
    status.textContent = '보내는 중…';
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || res.status);
      form.reset(); other.hidden = true; otherInput.required = false;
      status.textContent = '보냈습니다. 적어 주신 메일로 답장드릴게요.';
    } catch (err) {
      status.innerHTML = `보내지 못했습니다(${String(err.message || err).replace(/</g, '&lt;')}). <a href="mailto:${MAIL}">${MAIL}</a>로 직접 보내 주세요.`;
    }
  });
})();

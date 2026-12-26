'use strict';
(() => {
  const { exams, recall } = window.MATH_EXAMS;
  // 설명회 영상 주소와 새로 만든 강의 영상은 여기에서 바꾼다.
  const SEMINAR = { drive: '1s35OFUfGl9iR4BXoGA_Siz7F1Nq2P0Ve', length: '67분 32초' };
  // 새 강의가 없는 문항(시그니처)은 유튜브 영상을 문항 시작 시각부터 연다.
  const LESSONS = {}; Object.entries({"sig1":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"sig2":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last1":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last2":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last3":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last4":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30]}).forEach(([id, list]) => list.forEach(n => { LESSONS[`${id}-${n}`] = `lessons/${id}-${String(n).padStart(2, '0')}.mp4?v=${(id==='sig2'||(id==='sig1'&&n!==1))?'ltxintro1':5}`; }));
  const main = document.getElementById('main'), paper = document.getElementById('print');
  const by = id => exams.find(e => e.id === id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const solutionText = (e, i) => i.x || window.SIGNATURE_SOLUTIONS?.[e.id]?.[i.no] || "";
  const solutionPDF = e => `answers/${e.id}-solutions.pdf?v=1`;
  const pdfLink = (e, cls, label) => `<a class="${cls}" href="${solutionPDF(e)}" download="${esc(e.name)}_정답과풀이.pdf" aria-label="${esc(e.name)} 정답과 풀이 PDF 다운로드">${label}</a>`;
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const AREAS = ['수·규칙찾기', '식의 계산', '도형', '경우의 수'];
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('am-' + k)) || null; } catch { return null; } }, set(k, v) { try { localStorage.setItem('am-' + k, JSON.stringify(v)); } catch {} } };

  const loading = {};
  const loadBank = id => loading[id] ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `data/bank-${id}.js?v=4`; s.onload = () => ok(window.MATH_BANK[id]);
    s.onerror = () => { delete loading[id]; no(new Error('유사문제를 불러오지 못했습니다. 새로고침해 주세요.')); };
    document.head.append(s);
  });

  const title = (h, p, side = '', back = '#/') => `<div class="title"><div><a class="back" href="${back}">‹ ${back.startsWith('#/check') ? '진단지로' : '목록으로'}</a><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div><div class="row">${side}</div></div>`;


  // ── 첫 화면 ─────────────────────────────────────────
  const ICON = {
    talk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M10.5 7.8v4.4l3.6-2.2z"/>',
    paper: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    papers: '<path d="M15 3H9a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7z"/><path d="M15 3v4h4M4 8v11a2 2 0 0 0 2 2h9"/>',
    mark: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.4 2.7 2.7 5-5.6"/>',
    bank: '<path d="m12 3 9 4.6-9 4.6-9-4.6zM3 12.2l9 4.6 9-4.6M3 16.8l9 4.6 9-4.6"/>',
    sound: '<path d="M11 5 6.5 9H3v6h3.5L11 19zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6"/>',
    again: '<path d="M4 5v5h5M4.6 14a8 8 0 1 0 1.7-7.6L4 10"/>'
  };
  const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const graded = e => store.get('wrong-' + e.id)?.wrong;
  // 아바타 인사말. 영상은 hello/<이름>.mp4 이고, 글을 바꾸면 영상도 다시 만들어야 한다.
  const SAY = {
    g1: '안녕하세요. 독쌤입니다. 합격을 넘어, 성공하는 공부 습관을 만들겠습니다. 아래 설명회 영상을 먼저 봐 주세요.',
    g0: '전체 프로그램이 궁금하다면, 프로그램 소개 버튼을 눌러 주세요.',
    g2: '설명회는 잘 들으셨나요? 이제 모의고사를 풀어 볼까요?',
    g3: '풀던 모의고사가 있네요. 다 풀었으면 채점해 볼까요?',
    g4: '채점을 마쳤네요. 틀린 문제는 풀이 강의로 다시 살펴볼까요?',
    g5: '다시 만나서 반가워요. 다음 모의고사에 도전해 볼까요?',
    g6: '모의고사 여섯 회를 모두 마쳤네요. 이제 누적 진단을 확인해 보세요.',
    t1: '지금부터 프로그램을 소개할게요. 먼저 설명회에서 초등 선발 시험이 어떻게 나왔는지 살펴보세요.',
    t2: '다음은 모의고사입니다. 시그니처 두 회와 최종 네 회가 있어요. 실전 타이머를 켜고 진짜 시험처럼 풀어 보세요.',
    t3: '다 풀었으면 맞은 문제의 번호만 체크하세요. 채점하면 부족한 영역과 먼저 복습할 문제를 알려 드려요.',
    t4: '최종 모의고사는 지필드 재원생의 실제 성적과 비교해 볼 수 있어요.',
    t5: '틀린 문제는 풀이 강의로 확인하세요. 한 문제씩 차근차근 풀어 드려요.',
    t6: '마지막은 문제은행입니다. 모의고사 문항마다 비슷한 문제가 세 개씩 있어요. 약한 유형만 골라 문제지를 만들어 보세요.',
    t7: '그럼 이제 시작해 볼까요?'
  };
  const clip = k => `hello/${k}.mp4?v=5`, still = k => `hello/${k}.webp?v=5`;
  // 뒷배경 없는 인물. 영상은 위 절반이 색, 아래 절반이 투명도이고 여기서 한 장면씩 합친다.
  const person = (id, label) => `<div class="who"${id ? ` id="${id}"` : ''}><img alt="${label}" width="512" height="512"><canvas width="512" height="512" aria-hidden="true"></canvas><video playsinline preload="auto" tabindex="-1" aria-hidden="true"></video></div>`;
  function cutout(box) {
    const v = box.querySelector('video'), img = box.querySelector('img'), out = box.querySelector('canvas').getContext('2d'), N = 512, c = document.createElement('canvas');
    c.width = N; c.height = N * 2; const g = c.getContext('2d', { willReadFrequently: true });
    const paint = () => {
      if (v.readyState < 2 || v.videoHeight !== v.videoWidth * 2) return;
      g.drawImage(v, 0, 0, N, N * 2); const a = g.getImageData(0, 0, N, N), m = g.getImageData(0, N, N, N).data, d = a.data;
      for (let i = 0; i < d.length; i += 4) d[i + 3] = m[i];
      out.putImageData(a, 0, 0); out.clearRect(0, 0, N, 3); img.style.visibility = 'hidden';
    };
    const next = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : f => requestAnimationFrame(f);
    let on = false; const loop = () => { if (!box.isConnected) { on = false; return; } paint(); if (v.paused && !v.requestVideoFrameCallback) { on = false; return; } next(loop); };
    v.addEventListener('playing', () => { if (!on) { on = true; next(loop); } }); v.addEventListener('ended', paint);
    return { v, pose: k => { if (img.style.visibility !== 'hidden') img.src = still(k); } };
  }
  let said = '', endHello = () => {};
  // 지금까지 한 일에 따라 인사, 권할 단추, 반짝일 곳을 정한다.
  function hello() {
    const next = exams.find(e => !graded(e)), open = exams.find(e => store.get('open-' + e.id) && !graded(e)), last = by(store.get('last')), miss = last && graded(last) || [];
    if (open) return { k: ['g3'], at: open.id, go: [`${open.mark.join(' ')} 채점하기`, `#/check/${open.id}`] };
    if (last && miss.length && !store.get('lec-' + last.id)) { const n = [...miss].sort((a, b) => a - b); return { k: ['g4'], at: 'mark', go: [`${last.mark.join(' ')} 오답 강의 보기`, `#/lecture/${last.id}/${n[0]}/${n.join(',')}`] }; }
    if (!next) return { k: ['g6'], at: 'mark', go: ['누적 진단 보기', '#/check/last4'] };
    if (exams.some(graded)) return { k: ['g5'], at: next.id, go: [`${next.mark.join(' ')} 시작하기`, `#/exam/${next.id}`] };
    if (store.get('seminar')) return { k: ['g2'], at: 'sig1', go: ['시그니처 1회 시작하기', '#/exam/sig1'] };
    return { k: ['g1', 'g0'], at: 'talk', go: ['설명회 보기', '#/seminar'] };
  }
  const cover = e => { const w = graded(e); return `<a class="cover" href="#/exam/${e.id}" tabindex="-1" aria-hidden="true"><img src="covers/q-${e.id}.webp?v=3" width="540" height="570" alt="">${w ? `<span class="stamp"><b>${points(e, new Set(w))}</b>점</span>` : ''}</a>`; };
  const examCard = e => { const w = graded(e); return `<li class="exam" data-at="${e.id}">${cover(e)}<div class="info"><h3>${e.mark.join(' ')}</h3><p>${e.minutes}분 · 30문항${w ? ` · <b class="red">틀린 문항 ${w.length}개</b>` : store.get('open-' + e.id) ? ' · 채점 전' : ''}</p><div class="row"><a class="btn main" href="#/exam/${e.id}" aria-label="${e.name} ${w ? '다시 풀기' : '시작하기'}">${w ? '다시 풀기' : '시작하기'}</a><a class="btn soft" data-tour="check" href="#/check/${e.id}" aria-label="${e.name} 채점·진단">채점·진단</a></div><div class="links"><button data-print="${e.id}" aria-label="${e.name} 시험지 인쇄">인쇄</button><a href="#/answer/${e.id}" aria-label="${e.name} 답안">답안</a>${pdfLink(e, "", "풀이 PDF")}<a data-tour="lecture" href="#/lecture/${e.id}" aria-label="${e.name} 풀이 강의">풀이 강의</a><a href="#/similar/${e.id}" aria-label="${e.name} 유사문제">유사문제</a></div></div></li>`; };
  // 아카이브 성적 기준의 판정(일품·실력·심화·경시)을 색 단계로: 0 노력요함 … 5 경시 가능
  const tone = s => s === '경시 가능' ? 5 : ['노력', '일품', '실력', '심화', '경시'].indexOf(s.slice(0, 2));
  const levels = e => { const o = []; [...e.bands].reverse().forEach(([s, v]) => { const n = Math.min(4, tone(s)); if (n && !o.some(x => x[0] === n)) o.push([n, v]); }); return o; };
  function comparePanel() {
    const any = LAST.some(first), w = v => Math.min(100, v / 80 * 100);
    return `<div class="compare" data-tour="compare"><h3>지필드 재원생 성적과 비교</h3><p>채점하면 재원생 중 상위 몇 %인지, 일품·실력·심화·경시 가운데 어디까지 가능한지 나옵니다.</p><ul>${LAST.map(e => { const f = first(e), p = f && points(e, f); return `<li><b>${e.mark[1]}</b><div class="track" role="img" aria-label="${e.name} 재원생 평균 ${e.average}점${f ? `, 내 점수 ${p}점` : ''}">${levels(e).map(([n, v], k, o) => `<i class="zone z${n}" style="left:${w(v)}%;width:${w(o[k + 1]?.[1] ?? 80) - w(v)}%"></i>`).join('')}<i class="avg" style="left:${w(e.average)}%"></i>${f ? `<i class="me" style="left:${w(p)}%"></i>` : ''}</div><span>${f ? `<b>상위 ${rankOf(e, p)}%</b>` : `평균 ${e.average}`}</span>${f ? `<em>${place(e, p)}</em>` : ''}</li>`; }).join('')}</ul><div class="legend">${['일품', '실력', '심화', '경시'].map((x, k) => `<span><i class="zone z${k + 1}"></i>${x}</span>`).join('')}<span><i class="avg"></i>평균</span>${any ? '<span><i class="me"></i>내 점수</span>' : ''}</div><a class="btn" href="#/check/${(LAST.findLast(first) || LAST[0]).id}">1~4회 누적 진단</a></div>`;
  }
  // 지필드 황소 대비 과정(신청 안내가 있는 자리로 바로 간다)
  const APPLY = 'https://hs.gfieldacademy.net/promo/#price';
  // 전광판: 한 줄씩 넘어간다. 실적은 「누적 400명 이상」만 쓴다.
  const BOARD = ['지필드 영재교육 누적 합격 400명 이상', '황소 대비 모의고사의 원조, 지필드 영재교육', '시그니처 2회와 최종 4회, 모두 문항별 풀이 강의', '틀린 문제마다 비슷한 문제 3개', '최종 1~4회를 모아 보는 누적 진단', '지필드 재원생과 성적 비교'];
  const MANAGE = [['시험', '실제 시험 시간에 맞춰 풉니다. 지금 할 일을 원장님 목소리가 구간마다 알려 줍니다.'], ['진단', '틀린 번호만 누르면 약한 영역과 지필드 재원생 사이의 내 위치가 나옵니다.'], ['복습', '틀린 문제는 풀이 강의를 보고, 비슷한 문제로 다시 풀어 봅니다.'], ['누적', '최종 1~4회의 첫 응시 점수를 모아 실력이 흔들리지 않는지 확인합니다.']];
  const manage = () => `<section class="manage" data-sec="manage"><div><h2>단순히 문제만 <br>푸는 것이 아닙니다</h2><p>생각하는 황소에 입학하는 것만으로는 충분하지 않습니다. 들어간 뒤에도 흔들리지 않는 실력을 만드는 것, 그것이 지필드의 관리입니다.</p></div><p class="sum"><b>400<small>명 이상</small></b><span>지필드 영재교육 누적 합격<br>황소 경시 · 필즈 · 소마 프리미어 · 영재원 · 특목 경시</span></p><ol>${MANAGE.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol></section>`;
  const COURSE = [['활용 모의고사', '9회', '대비를 시작할 때'], ['중급 모의고사', '4회', '시험에 익숙해지는 단계'], ['파이널 모의고사', '4회', '실전 연습과 누적 진단'], ['시크릿 추가 모의고사', '8회', '재원생 과정이나 수업 2개 이상 등록한 학생만']];
  const more = () => `<section class="more" data-sec="more"><div><h2>모의고사를 더 풀고 싶다면</h2><p>지필드 영재교육 황소 대비 과정에서 필요한 모의고사만 골라 신청할 수 있습니다.</p><a class="btn lit" href="${APPLY}" target="_blank" rel="noopener">추가 모의고사 신청하기</a><small>지필드 과정 안내가 새 창으로 열립니다</small></div><ul>${COURSE.map(([a, n, b]) => `<li><b>${a}</b><i>${n}</i><span>${b}</span></li>`).join('')}</ul></section>`;
  // 진단지 샘플: 실제 진단지를 가상의 틀린 번호로 만든다. 학생 기록이 아니며 저장된 점수도 바꾸지 않는다.
  const SAMPLE = { last1: [3, 6, 9, 13, 14, 16, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], last2: [4, 8, 11, 13, 15, 17, 19, 20, 22, 23, 25, 26, 27, 28, 29, 30], last3: [1, 10, 12, 15, 18, 19, 20, 22, 24, 26, 27, 28, 29, 30] };
  function sampleReport() {
    const get = store.get, e = by('last3'); store.get = k => k.startsWith('wrong-') ? SAMPLE[k.slice(6)] ? { wrong: SAMPLE[k.slice(6)] } : null : get(k);
    try { return report(e, new Set(SAMPLE.last3), false); } finally { store.get = get; }
  }
  function sampleView() {
    main.innerHTML = title('진단지 샘플', '최종 1~3회를 본 학생을 가정한 예시입니다. 실제 학생의 성적이 아닙니다.', '<a class="btn main" href="#/check/last1">내 진단지 만들기</a>', '#/') + `<section class="panel" id="report">${sampleReport()}</section>`;
    main.querySelectorAll('.bands,.go').forEach(x => x.remove());
    const e = by('last3'), rec = priority(e, new Set(SAMPLE.last3)).items.map(i => i.no), boxes = [...document.querySelectorAll('[data-rec]')];
    loadBank(e.id).then(all => boxes.forEach((d, k) => { d.querySelector('.rec').innerHTML = all.filter(x => x.no === rec[k]).map((x, j) => card(x, j + 1, e)).join(''); })).catch(() => boxes.forEach(d => d.remove()));
  }
  const preview = () => `<section class="block preview" data-sec="preview"><h2>틀린 번호만 누르면 <br>진단지와 유사문제가 나옵니다</h2><div><figure><a href="#/sample"><img src="covers/report.webp?v=1" width="1120" height="1118" alt="최종 3회 진단지 샘플. 점수, 재원생 중 상위 비율, 예상 위치와 영역별 정답률이 나온다" loading="lazy"></a><figcaption>최종 3회 진단지 샘플 · 가상의 점수입니다<a class="btn" href="#/sample">샘플 전체 보기</a></figcaption></figure>
<div class="chain"><div class="orig"><h3>틀린 1번</h3><img src="covers/q-last3.webp?v=3" width="540" height="570" alt="최종 3회 1번, 겉면을 들어낸 쌓기나무의 개수를 구하는 문제" loading="lazy"></div><h3>같은 유형 유사문제 3개</h3><ul>${[1, 2, 3].map(n => `<li><img src="figs/last3-q01-v${n}.webp" alt="유사문제 ${n}번 그림" loading="lazy"></li>`).join('')}</ul><p>문제마다 정답과 풀이가 붙어 있고, 문제지로 인쇄할 수 있습니다.</p><a class="btn" href="#/similar/last3/1">유사문제 보기</a></div></div></section>`;
  let endBoard = () => {};
  function board() {
    endBoard(); const p = document.querySelector('#board p'), b = document.getElementById('hold');
    let i = 0, run = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const label = () => { b.textContent = run ? '멈춤' : '다음'; b.setAttribute('aria-label', run ? '넘어가는 글 멈추기' : '다음 글 보기'); };
    const next = () => { i = (i + 1) % BOARD.length; p.textContent = BOARD[i]; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); };
    const id = setInterval(() => { if (run && !document.hidden) next(); }, 4200);
    b.onclick = () => { if (run) run = false; else next(); label(); }; label();
    endBoard = () => { clearInterval(id); endBoard = () => {}; };
  }
  function home() {
    const h = hello(), n = s => exams.filter(e => e.id.startsWith(s) && graded(e)).length, all = n('sig') + n('last');
    const path = [['talk', 'talk', '설명회', store.get('seminar') ? '봤어요' : '아직 안 봤어요', '#/seminar', !!store.get('seminar')], ['sig', 'paper', '시그니처', `${n('sig')} / 2회`, 'sig', n('sig') === 2], ['last', 'papers', '최종', `${n('last')} / 4회`, 'last', n('last') === 4], ['mark', 'mark', '채점·진단', all ? `${all}회 채점` : '채점 전', `#/check/${(by(store.get('last')) || exams[0]).id}`, false], ['bank', 'bank', '문제은행', '540문제', '#/bank', false]];
    main.innerHTML = `<section class="hero"><div class="wrap"><div class="txt"><p class="kick">생각하는 황소 초등 선발대비 실전 모의고사</p><h1>합격을 넘어, <br>가서 견딜 수 있는 힘</h1><div class="say" id="say" aria-live="polite"><p>${SAY[h.k[0]]}</p></div><div class="row"><a class="btn lit" id="cta" href="${h.go[1]}">${h.go[0]}</a><button class="btn line" id="tour">프로그램 소개</button></div></div>
<div class="desk" aria-hidden="true"><img src="covers/hero.webp" width="912" height="1200" alt=""><svg viewBox="0 0 912 1200"><path transform="translate(-14 -4)" d="M96 38C60 22 20 40 16 74c-4 36 32 56 66 48 34-8 48-44 30-72-10-14-26-20-42-18"/><path transform="translate(-14 578)" d="M96 38C60 22 20 40 16 74c-4 36 32 56 66 48 34-8 48-44 30-72-10-14-26-20-42-18"/><path transform="translate(450 -4)" d="M96 38C60 22 20 40 16 74c-4 36 32 56 66 48 34-8 48-44 30-72-10-14-26-20-42-18"/><path d="M548 612c-26 38-56 74-92 106"/></svg></div>
<div class="stage">${person('who', '인사하는 선생님')}<img class="alt" src="assets/docssam-math.webp" alt="" hidden><button class="snd" id="snd"></button></div></div></section>
<nav class="path wrap" aria-label="학습 순서">${path.map(([k, i, t, s, to, ok]) => `<${to[0] === '#' ? `a href="${to}"` : `button data-jump="${to}"`} data-at="${k}"${ok ? ' class="ok"' : ''}><i>${icon(i)}</i><b>${t}</b><span>${s}</span></${to[0] === '#' ? 'a' : 'button'}>`).join('')}</nav>
<div class="board" id="board"><div class="wrap"><p>${BOARD[0]}</p><button type="button" id="hold">멈춤</button></div></div>
<div class="wrap">${manage()}${preview()}
<section class="block" data-sec="talk"><h2>설명회와 기출</h2><div class="talk"><a class="pic" href="#/seminar"><img src="assets/seminar.webp" width="1280" height="720" alt=""><span class="play">${icon('talk')}설명회 보기<small>${SEMINAR.length}</small></span></a><div class="recallbox"><div><h3>2026 기출문제</h3><p>설명회에서 다룬 복기 문제 22문항</p><a class="btn" href="#/recall">문제와 답 보기</a></div><a class="peek" href="#/recall" tabindex="-1" aria-hidden="true">${[1, 9, 12].map(x => `<img src="recall/${x}.webp" width="1098" height="668" alt="" loading="lazy">`).join('')}</a></div></div></section>
<section class="block" data-sec="sig"><h2>시그니처 실전 모의고사</h2><ul class="exams">${exams.filter(e => e.id.startsWith('sig')).map(examCard).join('')}</ul></section>
<section class="block" data-sec="last"><h2>최종 실전 모의고사</h2><div class="last"><ul class="exams">${LAST.map(examCard).join('')}</ul>${comparePanel()}</div></section>
<section class="block" data-sec="bank"><div class="bankbox"><div><h2>문제은행</h2><p>모의고사 문항마다 유사문제 3개씩, 모두 540문제입니다. 약한 유형만 골라 문제지로 인쇄하세요.</p><a class="btn main" href="#/bank">유형 골라 풀기</a></div><ul>${[['figs/original1-q07-v1.webp', 686, 578, '겹친 숫자의 합'], ['figs/original2-q13-v1.webp', 686, 456, '교실 학생 수'], ['figs/last3-q19-v1.webp', 800, 536, '크고 작은 사각형']].map(([s, a, b, t]) => `<li><img src="${s}" width="${a}" height="${b}" alt="" loading="lazy"><span>${t}</span></li>`).join('')}</ul></div></section>${more()}</div>`;
    board();
    const $ = id => document.getElementById(id), cam = cutout($('who')), face = cam.v, line = $('say').firstChild;
    const glow = at => { main.querySelectorAll('.glow').forEach(x => x.classList.remove('glow')); if (at === 'tour') $('tour').classList.add('glow'); else { const step = at.startsWith('sig') ? 'sig' : at.startsWith('last') ? 'last' : at; main.querySelector(`.path [data-at="${step}"]`)?.classList.add('glow'); $('cta').classList.add('glow'); } };
    const button = $('snd'), first = h.k[0];
    let i = 0, blocked = false, pending = false, active = false, alive = true, generation = 0;
    const label = () => { button.innerHTML = blocked ? `${icon('sound')}소리 켜기` : active ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" fill="currentColor"/></svg>인사 멈추기' : `${icon('again')}${said === first ? '다시 듣기' : '인사 듣기'}`; };
    const stopRetry = () => { document.removeEventListener('click', retry, true); document.removeEventListener('keydown', retry, true); };
    function retry(ev) {
      if (!alive || !blocked || !ev.isTrusted || document.hidden) return;
      if (ev.type === 'keydown' && !['Enter', ' '].includes(ev.key)) return;
      // A control that opens another screen (or the tour) owns that gesture.
      if (ev.target instanceof Element && ev.target.closest('a, #snd, #tour, [data-print]')) return;
      i = 0; show(true, true);
    }
    const allowRetry = () => { document.addEventListener('click', retry, true); document.addEventListener('keydown', retry, true); };
    endHello = () => { alive = false; generation++; stopRetry(); face.onended = null; face.onerror = null; face.pause(); endHello = () => {}; };
    const plain = () => { if (!alive) return; stopRetry(); $('who').hidden = true; button.hidden = true; main.querySelector('.alt').hidden = false; };
    const show = (play, audible = !blocked) => {
      const k = h.k[i]; line.textContent = SAY[k]; glow(k === 'g0' ? 'tour' : h.at); cam.pose(k);
      if (!play) return;
      const request = ++generation; pending = true; active = true; label();
      face.src = clip(k); face.muted = !audible;
      face.play().then(() => {
        if (!alive || request !== generation) return;
        pending = false;
        if (audible) { blocked = false; said = first; stopRetry(); label(); }
      }).catch(err => {
        if (!alive || request !== generation) return;
        pending = false;
        if (err.name === 'NotAllowedError' && audible) {
          // Browsers may require an initial user gesture for audible autoplay.
          // Preserve the original silent animation; the first eligible tap starts the greeting with sound.
          blocked = true; label(); allowRetry(); face.muted = true;
          face.play().catch(() => { if (alive && request === generation) { active = false; label(); } });
        } else { active = false; label(); }
      });
    };
    face.onended = () => { if (!alive || !active || pending) return; if (++i < h.k.length) show(true); else { i = 0; active = false; label(); } };
    face.onerror = () => { if (face.getAttribute('src')) plain(); };
    button.onclick = () => { if (active && !blocked) { generation++; pending = false; active = false; said = first; face.pause(); stopRetry(); label(); } else { i = 0; show(true, true); } };
    $('tour').onclick = () => { generation++; pending = false; active = false; stopRetry(); face.pause(); label(); tour(); };
    main.querySelectorAll('[data-jump]').forEach(b => { b.onclick = () => jump(b.dataset.jump); });
    label();
    // Sound on by default. Reduced-motion visitors can use the explicit play control.
    show(said !== first && !matchMedia('(prefers-reduced-motion: reduce)').matches);

  }
  const jump = s => main.querySelector(`[data-sec="${s}"]`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });

  // ── 프로그램 소개: 아바타가 화면 아래로 내려와 곳곳을 짚어 준다 ──
  const TOUR = [['t1', 'talk', '.talk .pic'], ['t2', 'sig', '[data-sec=sig] .exam'], ['t3', 'sig', '[data-sec=sig] [data-tour=check]'], ['t4', 'last', '.compare'], ['t5', 'sig', '[data-sec=sig] [data-tour=lecture]'], ['t6', 'bank', '.bankbox'], ['t7', '', '#cta']];
  let endTour = () => {};
  function tour() {
    endTour(); document.querySelector('#who video')?.pause();
    const box = document.createElement('aside'); box.className = 'guide'; box.setAttribute('aria-label', '프로그램 소개');
    box.innerHTML = `${person('', '')}<div><p aria-live="polite"></p><div class="row"><span class="dots"></span><button data-g="-1">이전</button><button data-g="1">다음</button><button data-g="0">닫기</button></div></div>`;
    document.body.append(box);
    const cam = cutout(box.querySelector('.who')), v = cam.v, text = box.querySelector('p'), off = () => document.querySelectorAll('.spot').forEach(x => x.classList.remove('spot'));
    let i = 0, wait;
    const step = n => {
      clearTimeout(wait); off(); if (n < 0) n = 0; if (n >= TOUR.length) return endTour(); i = n;
      const [k, sec, sel] = TOUR[i]; text.textContent = SAY[k]; box.querySelector('.dots').textContent = `${i + 1} / ${TOUR.length}`;
      main.querySelectorAll(sel).forEach(x => x.classList.add('spot')); const to = main.querySelector(sel); if (sec && to) to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: to.offsetHeight > innerHeight * .45 ? 'start' : 'center' }); else scrollTo({ top: 0, behavior: 'smooth' });
      box.querySelector('[data-g="-1"]').disabled = !i; box.querySelector('[data-g="1"]').textContent = i === TOUR.length - 1 ? '끝' : '다음';
      // 새 채점 방식과 구 음성이 서로 다르지 않도록 3단계는 새 녹음 전까지 정확한 자막만 보여 준다.
      const portrait = box.querySelector('.who img'), canvas = box.querySelector('.who canvas');
      if (k === 't3') { v.pause(); portrait.style.visibility = 'visible'; canvas.style.visibility = 'hidden'; cam.pose(k); wait = setTimeout(() => step(i + 1), 6000); return; }
      canvas.style.visibility = ''; cam.pose(k); v.src = clip(k); v.play().catch(() => {});
    };
    v.onended = () => { wait = setTimeout(() => step(i + 1), 700); };
    v.onerror = () => { box.querySelector('.who').hidden = true; clearTimeout(wait); wait = setTimeout(() => step(i + 1), 6000); };
    box.onclick = ev => { const b = ev.target.closest('[data-g]'); if (b) +b.dataset.g ? step(i + +b.dataset.g) : endTour(); };
    const esc = ev => { if (ev.key === 'Escape') endTour(); }; addEventListener('keydown', esc);
    endTour = () => { clearTimeout(wait); v.pause(); off(); box.remove(); removeEventListener('keydown', esc); endTour = () => {}; };
    step(0);
  }

  // ── 실전 타이머: 안내 시각·문구·녹음은 황소 아카이브 타이머와 같다 ──
  const PLAN = {
    80: { plan: [[0, 5, '훑어보기', '풀 수 있을 것 같은 문제 표시'], [5, 35, '1~12번', '모르는 문제는 표시하고 넘어가기'], [35, 65, '13~30번', '한 문제에 오래 머물지 않기'], [65, 80, '마무리', '빈 답과 옮겨 적은 답 확인']],
      cues: [[0, 'cue-0', '자, 시작하자. 5분 동안 시험지를 쭉 넘겨보면서 풀 수 있을 것 같은 문제를 체크해 보자.'], [300, 'cue-1', '다 체크했니? 그럼 12번까지 30분 동안 먼저 푸는 거야. 할 수 있지? 만약 모르는 문제가 있으면 우선 표시해 놓고 넘어가야 돼.'], [1200, 'cue-2', '절반 지났어. 지금쯤 6번은 넘어갔으면 좋겠다.'], [2100, 'cue-3', '35분 지났어. 아직 10번을 넘어가지 못한 친구는 얼른 13번 문제로 넘어가자. 한두 문제 남은 친구는 계속 더 풀어봐.'], [3300, 'cue-4', '55분이야. 남은 시간을 생각하면서 한 문제에 너무 오래 붙잡고 있지 말자.'], [3900, 't80-cue-5', '65분이 지났어. 이제 15분이 남았어. 할 수 있을 것 같은 문제를 골라서 풀어봐.'], [4500, 'cue-6', '5분 남았어. 답을 옮겨 적지 않은 게 있는지 확인하자.'], [4800, 't80-cue-7', '자, 80분이 다 됐어. 펜 내려놓자. 수고했어.']] },
    90: { plan: [[0, 5, '훑어보기', '풀 수 있을 것 같은 문제 표시'], [5, 35, '1~12번', '막히는 문제는 표시하고 넘어가기'], [35, 75, '13~30번', '풀이 순서를 지키며 집중하기'], [75, 90, '마무리', '답과 조건을 다시 확인하기']],
      cues: [[0, 'last-cue-0', '자, 시작하자. 5분 동안 시험지를 쭉 넘겨보면서 풀 수 있을 것 같은 문제를 체크해 보자.'], [300, 'last-cue-1', '다 체크했니? 그럼 12번까지 30분 동안 먼저 푸는 거야. 할 수 있지? 만약 모르는 문제가 있으면 우선 표시해 놓고 넘어가야 돼.'], [2100, 'last-cue-2', '35분 지났어. 아직 10번을 넘어가지 못한 친구는 얼른 13번 문제로 넘어가자. 한두 문제 남은 친구는 계속 더 풀어봐.'], [4500, 'last-cue-3', '75분이 지났어. 이제 15분이 남았어. 할 수 있을 것 같은 문제를 골라서 풀어봐.'], [5400, 'last-cue-4', '자, 90분이 다 됐어. 펜 내려놓자. 수고했어.']] }
  };
  let endTimer = () => {};
  const timerBox = e => `<section class="timer" id="timer" aria-label="실전 타이머"><div class="clockrow"><b id="tclock" role="timer"></b><div class="tnow"><b id="tphase"></b><span id="thint"></span></div><div class="row"><button class="btn lit" id="tgo"></button><button class="btn line" id="treset">처음으로</button><button class="btn line" id="tvoice" aria-pressed="true">음성 켜짐</button></div></div><ol class="tplan" style="grid-template-columns:${PLAN[e.minutes].plan.map(p => p[1] - p[0] + 'fr').join(' ')}">${PLAN[e.minutes].plan.map(p => `<li><i></i><span>${p[2]}<small>${p[0]}~${p[1]}분</small></span></li>`).join('')}</ol><p class="cue" id="tcue" aria-live="polite" hidden></p></section>`;
  function timer(e) {
    const $ = id => document.getElementById(id), key = 'timer-' + e.id, { plan, cues } = PLAN[e.minutes], end = e.minutes * 60, voice = new Audio();
    let s = store.get(key) || { base: 0, at: 0 }, lock, hide;
    const run = () => !!s.at, now = () => Math.min(end, s.base + (s.at ? (Date.now() - s.at) / 1000 : 0));
    let k = now() > 0 ? cues.filter(c => c[0] <= now()).length : 0; // 이미 지난 안내는 다시 말하지 않는다
    const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch {} };
    const save = () => store.set(key, s);
    const paint = () => {
      const t = now(), left = Math.ceil(end - t), i = Math.max(0, plan.findIndex(p => t < p[1] * 60)), p = t >= end ? null : plan[i];
      $('tclock').textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; $('timer').classList.toggle('late', left <= 300 && (run() || t > 0));
      $('tphase').textContent = !p ? '시험 끝' : t || run() ? p[2] : `${e.minutes}분 실전 타이머`; $('thint').textContent = !p ? '채점하고 진단을 확인하세요' : t || run() ? p[3] : '시작을 누르면 구간마다 음성으로 알려 줍니다';
      $('tgo').textContent = run() ? '잠시 멈춤' : t >= end ? '다시 시작' : t ? '이어서' : '시작';
      document.querySelectorAll('.tplan i').forEach((x, j) => { x.style.setProperty('--w', Math.max(0, Math.min(100, (t / 60 - plan[j][0]) / (plan[j][1] - plan[j][0]) * 100)) + '%'); });
    };
    const cue = c => { const box = $('tcue'); box.textContent = c[2]; box.hidden = false; clearTimeout(hide); hide = setTimeout(() => { box.hidden = true; }, 12000); if ($('tvoice').getAttribute('aria-pressed') === 'true') { voice.src = `voice/${c[1]}.mp3`; voice.play().catch(() => {}); } };
    const tick = () => { if (run()) { let c; while (k < cues.length && now() >= cues[k][0]) c = cues[k++]; if (c) cue(c); if (now() >= end) { s = { base: end, at: 0 }; save(); awake(false); } } paint(); };
    $('tgo').onclick = () => { if (run()) { s = { base: now(), at: 0 }; voice.pause(); awake(false); } else { if (now() >= end) { s = { base: 0, at: 0 }; k = 0; } s.at = Date.now(); awake(true); } save(); tick(); };
    $('treset').onclick = () => { if (now() > 0 && !confirm('타이머를 처음으로 되돌릴까요?')) return; s = { base: 0, at: 0 }; k = 0; save(); voice.pause(); $('tcue').hidden = true; awake(false); paint(); };
    $('tvoice').onclick = ev => { const on = ev.target.getAttribute('aria-pressed') !== 'true'; ev.target.setAttribute('aria-pressed', on); ev.target.textContent = on ? '음성 켜짐' : '음성 꺼짐'; if (!on) voice.pause(); };
    const id = setInterval(tick, 250); if (run()) awake(true); tick();
    endTimer = () => { clearInterval(id); clearTimeout(hide); voice.pause(); awake(false); endTimer = () => {}; };
  }

  function exam(e) {
    store.set('open-' + e.id, 1);
    main.innerHTML = title(e.name, `${e.minutes}분 · 30문항 · 100점`, `<button class="btn" data-print="${e.id}">시험지 인쇄</button><a class="btn main" href="#/check/${e.id}">답안 입력하러 가기</a>`) + timerBox(e) + `<div class="papers">${e.pages.map((p, i) => `<img src="${p}" width="1240" height="1754" alt="${e.name} ${i + 1}쪽" ${i > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>`;
    timer(e);
  }

  function answer(e) {
    const timed = e.items[0].t != null;
    main.innerHTML = title(`${e.name} 정답과 풀이`, '30문항 · 문항별 풀이', `${pdfLink(e, "btn main", "정답·풀이 PDF 다운로드")}<button class="btn" id="ap">답안 인쇄</button><a class="btn" href="#/lecture/${e.id}">풀이 강의 전체</a><a class="btn main" href="#/check/${e.id}">채점·진단</a>`) + `<ol class="panel ans">${e.items.map(i => `<li><b class="no">${i.no}</b><div><strong>${esc(i.a)}</strong><p>${esc(i.type)} · ${i.area} · ${i.pts}점</p>${solutionText(e, i) ? `<p class="x">${esc(solutionText(e, i))}</p>` : ''}</div>${timed ? `<a class="btn" href="#/lecture/${e.id}/${i.no}" aria-label="${i.no}번 풀이 영상">영상 ${clock(i.t)}</a>` : ''}</li>`).join('')}</ol>`;
    document.getElementById('ap').onclick = () => print(`<div class="cols">${e.items.map(i => `<div class="pq an"><b>${i.no}.</b><b>${esc(i.a)}</b><small>${esc(i.type)} · ${i.pts}점</small>${esc(solutionText(e, i))}</div>`).join('')}</div>`, `${e.name} 정답과 풀이`);
  }

  // 유튜브 재생 시각을 받아, 다음 문항이 시작되는 때(또는 영상 끝)에 멈추고 알린다. 직접 건너뛴 경우에는 멈추지 않는다.
  let unfollow = () => {};
  function follow(frame, end, done) {
    unfollow();
    const site = 'https://www.youtube-nocookie.com', say = o => frame.contentWindow?.postMessage(JSON.stringify({ id: 'am', channel: 'widget', ...o }), site);
    let last = null, heard = false;
    const hear = ev => {
      if (ev.source !== frame.contentWindow || ev.origin !== site) return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      heard = true; const i = m.info; if (!i || typeof i !== 'object') return;
      const t = i.currentTime, over = typeof t === 'number' && last !== null && last < end && t >= end && t - last < 4;
      if (typeof t === 'number') last = t;
      if (over || i.playerState === 0) { say({ event: 'command', func: 'pauseVideo', args: [] }); unfollow(); done(); }
    };
    const call = setInterval(() => { if (!frame.isConnected) return unfollow(); if (!heard) say({ event: 'listening' }); }, 400);
    unfollow = () => { clearInterval(call); removeEventListener('message', hear); };
    addEventListener('message', hear);
  }

  // list = 진단지에서 고른 오답 번호. 있으면 다음 강의도 그 순서로 잇는다.
  function lecture(e, no, list = []) {
    store.set('lec-' + e.id, 1);
    const timed = e.items[0].t != null;
    const plan = n => timed && list.length > 0 && list.includes(n) ? list : [], tail = n => list.includes(n) ? '/' + list.join(',') : '';
    main.innerHTML = title(`${e.name} 풀이 강의`, list.length ? `진단지에서 고른 오답 ${list.length}문항을 이어서 봅니다.` : '', `<a class="btn" href="#/exam/${e.id}">시험지 보기</a><a class="btn" href="#/answer/${e.id}">답안</a><a class="btn soft" href="#/check/${e.id}">채점·진단</a>`, list.length ? `#/check/${e.id}/report` : '#/') + `<div class="watch"><div><div class="player" id="player"></div><div class="now" id="now"></div></div><div class="toc" id="toc">${e.items.map(i => `<button data-no="${i.no}"${list.includes(i.no) ? ' class="mine"' : ''}><b>${i.no}</b><span>${esc(i.type)}</span><span>${timed ? clock(i.t) : ''}</span></button>`).join('')}</div></div>`;
    // 풀이가 끝나면 다음 문제 해설과 유사문제로 잇는다. 시각이 없는 회차는 영상 전체가 끝났을 때만 나온다.
    const finish = n => {
      const box = document.getElementById('player'), mine = plan(n), next = timed && (mine.length ? e.items[mine[mine.indexOf(n) + 1] - 1] : e.items[n]);
      if (!box || box.querySelector('.after')) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      box.querySelector('video')?.webkitExitFullscreen?.();
      box.insertAdjacentHTML('beforeend', `<div class="after" role="group" aria-label="이어서 보기"><p>${timed ? `${n}번 풀이가 끝났습니다` : '풀이 영상이 끝났습니다'}</p><div class="row">${next ? `<button class="btn main" data-go="next">${mine.length ? '다음 오답 해설 보기' : '다음 문제 해설 보기'}<small>${next.no}번 ${esc(next.type)}</small></button>` : `<a class="btn main" href="#/check/${e.id}${list.length ? '/report' : ''}">${list.length ? '진단지로 돌아가기' : '채점·진단 하기'}<small>${e.mark.join(' ')}</small></a>`}<a class="btn" href="${timed || list.length ? `#/similar/${e.id}/${n}${tail(n)}` : '#/bank'}">유사문제 풀어보기<small>${timed ? `${n}번과 같은 유형 3문제` : '유형을 골라 연습'}</small></a></div><button class="again" data-go="again">다시 보기</button></div>`);
      const card = box.querySelector('.after');
      card.onclick = ev => { const go = ev.target.closest('[data-go]')?.dataset.go; if (go) show(go === 'next' ? next.no : n, true, go === 'again' && !box.querySelector('video')); };
      card.querySelector('.btn').focus({ preventScroll: true });
    };
    const show = (n, auto, old) => {
      const i = e.items[n - 1], file = !old && LESSONS[e.id + '-' + n];
      document.getElementById('player').innerHTML = file ? `<video src="${file}" controls playsinline ${auto ? 'autoplay' : ''}></video>` : `<iframe src="https://www.youtube-nocookie.com/embed/${e.video}?rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&start=${i.t || 0}${auto ? '&autoplay=1' : ''}" title="${e.name} 풀이 강의" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
      const video = document.querySelector('#player video'), frame = document.querySelector('#player iframe');
      if (video) video.onended = () => finish(n);
      else follow(frame, timed && e.items[n] ? e.items[n].t : Infinity, () => finish(n));
      document.getElementById('now').innerHTML = `<h2>${n}번 ${esc(i.type)}</h2><p>${timed ? '' : '이 회차는 문항별 시작 시각이 없어 처음부터 재생됩니다.'}</p><details class="key"><summary>${n}번 정답 보기</summary><b>${esc(i.a)}</b>${i.x ? `<p>${esc(i.x)}</p>` : ''}</details><div class="row" style="margin-top:10px"><a class="btn" href="#/similar/${e.id}/${n}${tail(n)}">유사문제 3개 풀기</a>${LESSONS[e.id + '-' + n] ? `<button class="btn" id="swap">${old ? '새 강의 보기' : '기존 강의 보기'}</button>` : ''}</div>`;
      document.getElementById('swap')?.addEventListener('click', () => show(n, true, !old));
      document.querySelectorAll('#toc button').forEach(b => +b.dataset.no === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    };
    document.getElementById('toc').onclick = ev => { const b = ev.target.closest('button'); if (b) show(+b.dataset.no, true); };
    show(no || 1, false);
  }

  // 최종 1~4회는 한 묶음이다. 누적은 회차별 첫 응시만 쓰고, 현재 회차까지만 더한다.
  const r1 = n => Math.round(n * 10) / 10, sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const LAST = exams.filter(e => e.cum), roundNo = e => LAST.indexOf(e) + 1;
  const first = e => { const w = store.get('wrong-' + e.id)?.wrong; return w && new Set(w); };
  const points = (e, wrong) => r1(sum(e.items.filter(i => !wrong.has(i.no)), i => i.pts));
  const rankOf = (e, p) => (e.rank.find(x => p >= x[0]) || e.rank.at(-1))[1];
  const word = s => s.replace(/,/g, ' · ').replace(/(안정권|가능)/g, ' $1').replace(/ {2,}/g, ' ');
  const place = (e, p) => word(e.bands.find(b => p >= b[1])[0]);
  const rate = (rows, area) => { const all = rows.flatMap(([e, w]) => e.items.filter(i => i.area === area).map(i => [i, w])); return r1(sum(all, ([i, w]) => w.has(i.no) ? 0 : i.pts) / sum(all, ([i]) => i.pts) * 100); };
  function total(e) {
    const rows = LAST.slice(0, roundNo(e)).map(x => [x, first(x)]).filter(x => x[1]);
    const list = rows.map(([x, w]) => { const p = points(x, w); return { e: x, wrong: w, p, rank: rankOf(x, p) }; });
    if (list.length < 2) return { rows, list };
    const rank = r1(sum(list, x => x.rank) / list.length), types = {};
    rows.forEach(([x, w]) => x.items.filter(i => w.has(i.no)).forEach(i => (types[i.type] ||= []).push([x, i])));
    return { rows, list, rank, p: r1(sum(list, x => x.p) / list.length), band: word(e.cum.find(b => rank <= b[0])[1]), again: Object.entries(types).filter(([, v]) => new Set(v.map(x => x[0])).size > 1).sort((a, b) => b[1].length - a[1].length) };
  }
  const dl = rows => `<dl class="score">${rows.map(([t, v, u]) => `<div><dt>${t}</dt><dd>${v}${u ? `<small>${u}</small>` : ''}</dd></div>`).join('')}</dl>`;
  // 이번 주 우선 문항(최대 3개). 고르는 기준은 황소 아카이브 진단지와 같다.
  const PAIRS = [[5, 4], [10, 20], [13, 22], [18, 19], [19, 9], [25, 23], [26, 26], [27, 28], [29, 24], [30, 30]];
  function priority(e, wrong) {
    const list = e.items.filter(i => wrong.has(i.no)), byRate = (a, b) => b.rate - a.rate || a.no - b.no;
    if (!e.cum) {
      const before = e.id === 'sig2' && store.get('wrong-sig1')?.wrong || [], one = by('sig1').items;
      const twice = i => PAIRS.some(([a, b]) => b === i.no && before.includes(a) && one[a - 1].tier <= 2);
      const ok = list.filter(i => i.tier), base = ok.filter(i => i.tier <= 2);
      return { items: (base.length ? base : ok).sort((a, b) => twice(b) - twice(a) || a.tier - b.tier || a.pts - b.pts || a.no - b.no).slice(0, 3), why: '틀린 2·3점대 기본 문항부터 골랐습니다.' };
    }
    if (e.id === 'last1') return { items: [...list].sort(byRate).slice(0, 3), why: '틀린 문항 중 다른 학생이 많이 맞힌 문항부터 골랐습니다.' };
    const strong = AREAS.filter(a => { const all = e.items.filter(i => i.area === a); return all.length > 1 && rate([[e, wrong]], a) >= 70; });
    const miss = list.filter(i => strong.includes(i.area) && i.rate >= 70).sort(byRate), rest = list.filter(i => !miss.includes(i));
    const items = (e.id === 'last4' || !miss.length ? [...miss, ...rest] : miss).slice(0, 3);
    return { items, why: miss.length ? '잘하는 영역에서 놓친 문항부터 골랐습니다.' : '오답 중 앞 번호부터 골랐습니다.' };
  }
  const meta = i => `${i.area} · ${i.pts}점${i.rate > 0 ? ` · 재원생 정답률 ${i.rate}%` : ''}`;
  const care = i => i.c ? `<p class="care"><b>조심할 점</b> ${esc(i.c)}</p>` : '';
  function week(e, wrong) {
    const { items, why } = priority(e, wrong), p = points(e, wrong), goal = r1(p + sum(items, i => i.pts)), nos = items.map(i => i.no).join(',');
    if (!wrong.size) return '';
    if (!items.length) return '<h2>이번 주 학습</h2><p>이번 회차에는 우선 복습 문항이 없습니다. 아래 오답을 차례로 복습하세요.</p>';
    return `<h2>이번 주 우선 ${items.length}문항</h2><p class="dim">${why} 이 문항을 모두 맞히면 ${p}점에서 ${goal}점이 됩니다.</p><ol class="week">${items.map(i => `<li><div class="top"><span class="no">${i.no}</span><div><h3>${esc(i.type)}</h3><p class="dim">${meta(i)}</p>${care(i)}</div><a class="btn main" href="#/lecture/${e.id}/${i.no}/${nos}">풀이 강의</a></div><details data-rec="${i.no}"><summary>추천 유사문제 3개</summary><div class="rec"></div></details></li>`).join('')}</ol>`;
  }
  const BANDS = [['', '전체'], ['2.7', '2점대'], ['3.4', '3점대'], ['4.2', '4점대']];
  function wrongList(e, wrong) {
    const list = e.items.filter(i => wrong.has(i.no)), top = new Set(priority(e, wrong).items.map(i => i.no)), nos = list.map(i => i.no).join(',');
    return list.length ? `<h2>오답 연습</h2><div class="row bands" role="group" aria-label="배점대">${BANDS.map(([v, t]) => { const n = list.filter(i => !v || String(i.pts) === v).length; return `<button class="btn" data-band="${v}" aria-pressed="${!v}" ${n ? '' : 'disabled'}>${t} ${n}</button>`; }).join('')}</div><ol class="wrong">${list.map(i => `<li data-pts="${i.pts}" data-no="${i.no}"><span class="no">${i.no}</span><div><h3>${esc(i.type)}${top.has(i.no) ? '<span class="new">이번 주</span>' : ''}</h3><p>${meta(i)} · 정답 ${esc(i.a)}</p>${i.x ? `<p class="x">${esc(i.x)}</p>` : ''}${top.has(i.no) ? '' : care(i)}</div><div class="row"><a class="btn" href="#/lecture/${e.id}/${i.no}/${nos}">풀이 강의</a><a class="btn" href="#/similar/${e.id}/${i.no}/${nos}">유사문제</a></div></li>`).join('')}</ol><div class="row go"><span id="bandn"></span><a class="btn" id="bygroup">문제별로 풀기</a><a class="btn main" id="bymix">섞어서 풀기</a></div>` : '<p>틀린 문항이 없습니다.</p>';
  }
  // 재원생 실제 성적과 비교. 참여 인원과 등수는 보이지 않고 비율만 쓴다(황소 아카이브 성적 기준과 같은 규칙).
  function versus(e, p, wrong) {
    const over = x => e.rank.findLast(r => r[0] >= x)?.[1] || 0, top = Math.max(e.rank[0][0], p), n = Math.floor(top / 5) + 1;
    const bins = Array.from({ length: n }, (_, i) => (i ? over(i * 5) : 100) - over(i * 5 + 5)), max = Math.max(...bins), gap = r1(p - e.average), at = v => v / (n * 5) * 100;
    const avg = a => { const all = e.items.filter(i => !a || i.area === a); return r1(sum(all, i => i.rate * i.pts) / sum(all, i => i.pts)); };
    return `<h2>지필드 재원생과 비교</h2><p class="lead"><b class="tag">${place(e, p)}</b> 재원생 중 <b>상위 ${rankOf(e, p)}%</b>, 평균 ${e.average}점보다 <b>${Math.abs(gap)}점 ${gap < 0 ? '낮습니다' : '높습니다'}</b></p><div class="vs"><div class="hist" role="img" aria-label="재원생 점수 분포. 재원생 평균 ${e.average}점, 내 점수 ${p}점"><div class="bars">${bins.map((v, i) => `<i class="z${tone(e.bands.find(b => i * 5 + 2.5 >= b[1])[0])}" style="height:${Math.max(v / max * 100, 1)}%"></i>`).join('')}<span class="pin" style="left:${at(e.average)}%"><b>평균 ${e.average}</b></span><span class="pin me${at(p) > 78 ? ' end' : ''}" style="left:${at(p)}%"><b>내 점수 ${p}</b></span></div><div class="axis">${Array.from({ length: Math.floor(n / 2) + 1 }, (_, i) => `<span style="left:${at(i * 10)}%">${i * 10}</span>`).join('')}</div></div>
<ol class="ladder" aria-label="예상 위치 기준">${e.bands.map((b, k) => { const me = b === e.bands.find(x => p >= x[1]); return `<li${me ? ' class="me-row" aria-current="true"' : ''}><i class="z${tone(b[0])}"></i><b>${word(b[0])}</b><span>${b[1] ? `${b[1]}점 이상` : `${e.bands[k - 1][1]}점 미만`}</span><span>${b[1] ? `상위 ${rankOf(e, b[1])}%` : ''}</span></li>`; }).join('')}</ol></div>
<table class="tb area"><thead><tr><th>영역</th><th>내 득점률</th><th>재원생 평균</th><th>차이</th></tr></thead><tbody>${AREAS.map(a => { const v = rate([[e, wrong]], a), c = avg(a), d = r1(v - c); return `<tr><th>${a}</th><td><span class="rate"><i style="--w:${v}%"></i><b>${v}%</b></span></td><td><span class="rate c"><i style="--w:${c}%"></i><b>${c}%</b></span></td><td>${d > 0 ? '+' : ''}${d}%p</td></tr>`; }).join('')}</tbody></table>`;
  }
  function report(e, wrong, retry) {
    const p = points(e, wrong), ok = 30 - wrong.size;
    if (!e.cum) return (retry ? '<h2>다시 풀기 결과</h2><p class="dim">첫 응시 기록은 유지합니다.</p>' : '') + dl([['점수', p, '점'], ['맞은 문항', ok, ' / 30']]) + week(e, wrong) + `<h2>영역별 결과</h2><ul class="areas">${AREAS.map(a => { const all = e.items.filter(i => i.area === a), got = all.filter(i => !wrong.has(i.no)).length; return `<li><b>${a}</b><i style="--w:${Math.round(got / all.length * 100)}%"></i><span>${got} / ${all.length}</span></li>`; }).join('')}</ul>` + wrongList(e, wrong);
    const n = roundNo(e), t = total(e), span = `최종 1~${n}회 누적`, missing = LAST.slice(0, n - 1).filter(x => !first(x));
    const now = `<section><h2>${e.mark.join(' ')}${retry ? ' 다시 풀기' : ''}</h2>${dl([['점수', p, '점'], ['재원생 중 상위', rankOf(e, p), '%'], ['맞은 문항', ok, ' / 30'], ['예상 위치', place(e, p)]])}</section>`;
    const all = t.rank == null ? `<section class="cum"><h2>${n === 1 ? '최종 모의고사 누적' : span}</h2><p>${n === 1 ? '최종 2회를 채점하면 1회와 합친 누적 진단이 나옵니다.' : '앞 회차를 채점하면 누적 진단이 나옵니다.'}</p></section>` : `<section class="cum"><h2>${span}</h2>${dl([['평균 점수', t.p, '점'], ['재원생 중 상위(평균)', t.rank, '%'], ['반영 회차', t.list.map(x => roundNo(x.e)).join('·'), '회'], ['누적 판정', t.band]])}</section>`;
    const cur = [[e, wrong]], two = t.rank != null, bar = (v, c) => `<span class="rate ${c}"><i style="--w:${v}%"></i><b>${v}%</b></span>`;
    return `<div class="both">${now}${all}</div>${missing.length && n > 1 ? `<p class="dim">${missing.map(x => roundNo(x)).join('·')}회는 채점 기록이 없어 누적에서 빠져 있습니다.</p>` : ''}${retry ? '<p class="dim">다시 풀기 결과는 왼쪽에만 나오고, 누적은 첫 응시 기록을 유지합니다.</p>' : ''}
${versus(e, p, wrong)}
${week(e, wrong)}
${two ? `<h2>회차별 변화</h2><table class="tb"><thead><tr><th>회차</th><th>점수</th><th>재원생 중 상위</th><th>틀린 문항</th></tr></thead><tbody>${t.list.map(x => `<tr${x.e === e ? ' class="on"' : ''}><th>${x.e.mark.join(' ')}</th><td>${x.p}점</td><td>${x.rank}%</td><td>${x.wrong.size}개</td></tr>`).join('')}</tbody></table>` : ''}
${two ? `<h2>영역별 득점률</h2><table class="tb area"><thead><tr><th>영역</th><th>${retry ? '다시 풀기' : '이번 회차'}</th>${two ? `<th>1~${n}회 누적</th><th>차이</th>` : ''}</tr></thead><tbody>${AREAS.map(a => { const v = rate(cur, a), c = two && rate(t.rows, a), d = r1(v - c); return `<tr><th>${a}</th><td>${bar(v, '')}</td>${two ? `<td>${bar(c, 'c')}</td><td>${d > 0 ? '+' : ''}${d}%p</td>` : ''}</tr>`; }).join('')}</tbody></table>` : ''}
${two ? `<h2>여러 회차에서 틀린 유형</h2>${t.again.length ? `<ul class="again">${t.again.map(([k, v]) => `<li><h3>${esc(k)}</h3><div class="row">${v.map(([x, i]) => `<a class="btn" href="#/lecture/${x.id}/${i.no}">${roundNo(x)}회 ${i.no}번 강의</a><a class="btn" href="#/similar/${x.id}/${i.no}">유사문제</a>`).join('')}</div><p>${v.map(([x, i]) => `${roundNo(x)}회 ${i.no}번`).join(' · ')}</p></li>`).join('')}</ul>` : '<p class="dim">같은 유형을 두 회차 이상 틀린 기록은 없습니다.</p>'}` : ''}
${wrongList(e, wrong)}`;
  }

  // 누적 오답 중 다시 풀기에서 맞힌 문항은 뺀다.
  const remain = e => LAST.slice(0, roundNo(e)).flatMap(x => { const w = first(x), again = store.get('retry-' + x.id)?.wrong; return w ? [...w].filter(n => !again || again.includes(n)).map(n => `${x.id}-${n}`) : []; });
  const steps = e => `<nav class="steps" aria-label="최종 모의고사 회차">${LAST.map(x => { const w = first(x); return `<a href="#/check/${x.id}" ${x === e ? 'aria-current="page"' : ''}><b>${x.mark.join(' ')}</b><span>${w ? points(x, w) + '점' : '채점 전'}</span></a>`; }).join('')}</nav>`;

  const again = {};  // 다시 풀기 진단을 보다가 강의로 갔으면 그 진단으로 돌아온다
  function check(e, retry = false, jump = false) {
    const key = (retry ? 'retry-' : 'wrong-') + e.id, saved = store.get(key), done = !!first(e), locked = done && !retry, wrong = new Set(saved?.wrong || e.items.map(i => i.no));
    const status = n => wrong.has(n) ? '체크 안 됨, 오답으로 처리' : '맞은 문제, 체크됨';
    main.innerHTML = title(`${e.name} 채점·진단`, '정답과 비교해 맞은 문제만 체크하세요. 체크하지 않은 문제는 오답으로 처리됩니다.', `<a class="btn" href="#/exam/${e.id}">시험지 보기</a><button class="btn" id="answers" aria-expanded="false">정답 보기</button>`) + (e.cum ? steps(e) : '') + `<div class="panel" id="key" hidden><ol class="row" style="gap:6px 22px">${e.items.map(i => `<li><b>${i.no}.</b> ${esc(i.a)}</li>`).join('')}</ol></div><div class="panel">${done ? `<div class="row turn"><button class="btn" id="t1" aria-pressed="${!retry}">첫 응시</button><button class="btn" id="t2" aria-pressed="${retry}">다시 풀기</button><span>${e.cum ? '누적에는 첫 응시만 들어갑니다.' : '첫 응시 기록은 별도로 유지합니다.'}</span></div>` : ''}<div class="check" id="nums">${e.items.map(i => `<button aria-pressed="${!wrong.has(i.no)}" data-no="${i.no}" aria-label="${i.no}번 ${status(i.no)}" ${locked ? 'disabled' : ''}><span>${i.no}</span><span class="mark" aria-hidden="true">${wrong.has(i.no) ? '×' : '✓'}</span></button>`).join('')}</div><div class="row" style="margin-top:18px;justify-content:space-between"><span id="count" role="status"></span>${locked ? '<span class="dim">첫 응시 기록이 저장되었습니다.</span>' : '<div class="row"><button class="btn" id="reset">전체 체크 해제</button><button class="btn main" id="go">채점·분석 보기</button></div>'}</div></div><section class="panel" id="report" hidden aria-live="polite"></section>`;
    const $ = id => document.getElementById(id), count = () => { $('count').textContent = `맞은 문제 ${e.items.length - wrong.size}개 · 오답 ${wrong.size}개 · 예상 점수 ${points(e, wrong)}점`; };
    const sync = b => { const n = +b.dataset.no; b.setAttribute('aria-pressed', !wrong.has(n)); b.setAttribute('aria-label', `${n}번 ${status(n)}`); b.querySelector('.mark').textContent = wrong.has(n) ? '×' : '✓'; };
    const draw = () => {
      const left = e.cum ? remain(e) : [], several = new Set(left.map(k => k.split('-')[0])).size > 1, next = e.cum && LAST[roundNo(e)];
      const rec = priority(e, wrong).items.map(i => i.no); again[e.id] = retry;
      $('report').hidden = false;
      $('report').innerHTML = report(e, wrong, retry) + `<div class="row" style="margin-top:20px"><button class="btn" id="pr">진단지 인쇄</button>${rec.length ? '<button class="btn" id="pr2">진단지와 추천 유사문제 인쇄</button>' : ''}${several ? `<button class="btn main" id="all">1~${roundNo(e)}회 누적 오답 ${left.length}유형 문제지 만들기</button>` : ''}${next ? `<a class="btn soft" href="#/${first(next) ? 'check' : 'exam'}/${next.id}">${next.mark.join(' ')} ${first(next) ? '진단 보기' : '시작하기'}</a>` : ''}</div>`;
      $('pr').onclick = () => print(`<section class="panel">${report(e, wrong, retry)}</section>`, `${e.name} 진단지`);
      const own = () => loadBank(e.id).then(all => rec.map(n => all.filter(x => x.no === n).map(x => [x, e])));
      $('pr2')?.addEventListener('click', () => own().then(g => { const [qs, as] = sheets(g.flat()); return print(`<section class="panel">${report(e, wrong, retry)}</section><div class="brk"></div><h2 style="margin-bottom:4mm">이번 주 추천 유사문제</h2>${qs}${as}`, `${e.name} 진단지`); }).catch(x => alert(x.message)));
      const boxes = [...document.querySelectorAll('[data-rec]')];
      if (boxes.length) own().then(g => boxes.forEach((d, k) => { d.querySelector('.rec').innerHTML = g[k].map(([x], j) => card(x, j + 1, e)).join(''); })).catch(x => boxes.forEach(d => { d.querySelector('.rec').textContent = x.message; }));
      const band = v => { const li = [...document.querySelectorAll('.wrong li')], on = li.filter(x => !v || x.dataset.pts === v), n = on.map(x => x.dataset.no).join(','); li.forEach(x => { x.hidden = !on.includes(x); }); document.querySelectorAll('[data-band]').forEach(b => b.setAttribute('aria-pressed', b.dataset.band === v)); $('bandn').textContent = `${on.length}유형 · 유사문제 ${on.length * 3}문제`; $('bygroup').href = `#/similar/${e.id}/${n}/set`; $('bymix').href = `#/similar/${e.id}/${n}/mix`; };
      if (wrong.size) { band(''); document.querySelector('.bands').onclick = ev => { const b = ev.target.closest('button'); if (b) band(b.dataset.band); }; }
      $('all')?.addEventListener('click', () => { pick.sel = new Set(left); pick.ids = new Set(left.map(k => k.split('-')[0])); pick.area = ''; pick.per = 1; location.hash = '#/bank'; });
    };
    $('answers').onclick = ev => { $('key').hidden = !$('key').hidden; ev.target.textContent = $('key').hidden ? '정답 보기' : '정답 숨기기'; ev.target.setAttribute('aria-expanded', !$('key').hidden); };
    $('nums').onclick = ev => { const b = ev.target.closest('button'); if (!b || locked) return; const n = +b.dataset.no; wrong.has(n) ? wrong.delete(n) : wrong.add(n); sync(b); count(); $('report').hidden = true; };
    if (!locked) {
      $('reset').onclick = () => { e.items.forEach(i => wrong.add(i.no)); document.querySelectorAll('#nums button').forEach(sync); count(); $('report').hidden = true; };
      $('go').onclick = () => { if (wrong.size === e.items.length && !confirm('맞은 문제를 체크하지 않았습니다. 0점으로 채점할까요?')) return; store.set(key, { wrong: [...wrong] }); store.set('last', e.id); check(e, retry); $('report').scrollIntoView({ block: 'start' }); };
    }
    if (done) { $('t1').onclick = () => check(e); $('t2').onclick = () => check(e, true); }
    count(); if (saved) draw();
    if (jump && saved) $('report').scrollIntoView({ block: 'start' });
  }

  const img = (a, alt) => a ? `<img src="${a[0]}" width="${a[3] || Math.min(a[1], 420)}" height="${Math.round((a[3] || Math.min(a[1], 420)) * a[2] / a[1])}" alt="${alt}">` : '';
  const data = q => q.d ? `<div class="data">${q.dl ? esc(q.dl) + ': ' : ''}${q.d.map(esc).join('<br>')}</div>` : '';
  const card = (q, n, e) => `<article class="q"><div class="tag"><b>${n}</b>${e.name} ${q.no}번 유형 · ${esc(e.items[q.no - 1].type)}</div><p>${esc(q.q)}</p>${data(q)}${img(q.img, '문제 그림')}<details><summary>정답과 풀이</summary><b>${esc(q.a)}</b><ol>${q.s.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${img(q.simg, '풀이 그림')}${e.items[0].t != null ? `<a class="btn" href="#/lecture/${e.id}/${q.no}">같은 유형 ${q.no}번 풀이 강의</a>` : ''}</details></article>`;
  function sheets(list) {
    const qs = `<div class="cols">${list.map(([q], i) => `<div class="pq sp"><b>${i + 1}.</b>${esc(q.q)}${data(q)}${img(q.img, '')}</div>`).join('')}</div>`;
    const as = `<div class="brk"></div><h2 style="margin-bottom:4mm">정답과 풀이</h2><div class="cols">${list.map(([q, e], i) => `<div class="pq"><b>${i + 1}.</b><b>${esc(q.a)}</b><small>${e.name} ${q.no}번 유형</small>${q.s.map(esc).join(' ')}${img(q.simg, '')}</div>`).join('')}</div>`;
    return [qs, as];
  }
  function sheet(list, name, back, head) {
    main.innerHTML = title(head, `${list.length}문제`, `<button class="btn" id="p1">문제 인쇄</button><button class="btn" id="p2">문제와 풀이 인쇄</button>`, back) + `<div class="sheet">${list.map(([q, e], i) => card(q, i + 1, e)).join('')}</div>`;
    const [qs, as] = sheets(list);
    document.getElementById('p1').onclick = () => print(qs, name); document.getElementById('p2').onclick = () => print(qs + as, name);
  }
  async function similar(e, nos, list = [], mix = false) {
    main.innerHTML = title(`${e.name} 유사문제`, '불러오는 중입니다.');
    const all = await loadBank(e.id); if (!location.hash.startsWith('#/similar/' + e.id)) return;
    const qs = all.filter(q => !nos.length || nos.includes(q.no)).map(q => [q, e]), from = list.length || nos.length > 1;
    if (mix) qs.sort(([a], [b]) => a.v - b.v || a.no * 7 % 31 - b.no * 7 % 31);
    sheet(qs, `${e.name} 유사문제`, from ? `#/check/${e.id}/report` : '#/', `${e.name} ${nos.length === 1 ? nos[0] + '번 ' : ''}유사문제`);
    // 한 문항의 유사문제를 풀었으면 그 문항 강의와 다음 문제 해설로 이어 준다.
    const n = nos.length === 1 && nos[0], mine = list.includes(n) ? list : [], tail = mine.length ? '/' + mine.join(',') : '', next = n && e.items[0].t != null && (mine.length ? e.items[mine[mine.indexOf(n) + 1] - 1] : e.items[n]);
    if (n) main.insertAdjacentHTML('beforeend', `<div class="row onward"><a class="btn" href="#/lecture/${e.id}/${n}${tail}">${n}번 풀이 강의</a>${next ? `<a class="btn main" href="#/lecture/${e.id}/${next.no}${tail}">${mine.length ? '다음 오답 해설 보기' : '다음 문제 해설 보기'}</a>` : `<a class="btn main" href="#/check/${e.id}${mine.length ? '/report' : ''}">${mine.length ? '진단지로 돌아가기' : '채점·진단 하기'}</a>`}</div>`);
  }

  const pick = { ids: new Set(['sig1']), area: '', sel: new Set(), per: 1 };
  function bank() {
    main.innerHTML = `<div class="title"><div><h1>유사문제 은행</h1><p>모의고사를 고르고 연습할 유형을 선택하세요.</p></div></div><div class="pick"><div class="side"><div><h3>모의고사</h3><div class="row" id="bi">${exams.map(e => `<button class="btn" data-id="${e.id}" aria-pressed="${pick.ids.has(e.id)}">${e.mark.join(' ')}</button>`).join('')}</div></div><div><h3>영역</h3><div class="row" id="ba">${['', ...AREAS].map(a => `<button class="btn" data-a="${a}" aria-pressed="${pick.area === a}">${a || '전체'}</button>`).join('')}</div></div><div><h3>유형마다 문제 수</h3><div class="row" id="bp">${[1, 2, 3].map(n => `<button class="btn" data-n="${n}" aria-pressed="${pick.per === n}">${n}문제</button>`).join('')}</div></div></div><div><div class="types" id="bt"></div><div class="bar"><span id="bc"></span><div class="row"><button class="btn" id="ball">모두 선택</button><button class="btn main" id="bgo">문제지 만들기</button></div></div></div></div>`;
    const $ = id => document.getElementById(id), rows = () => exams.filter(e => pick.ids.has(e.id)).flatMap(e => e.items.filter(i => !pick.area || i.area === pick.area).map(i => [e, i]));
    const count = () => { const n = pick.sel.size; $('bc').textContent = `${n}유형 · ${n * pick.per}문제`; $('bgo').disabled = !n; };
    const draw = () => { $('bt').innerHTML = rows().map(([e, i]) => `<label><input type="checkbox" value="${e.id}-${i.no}" ${pick.sel.has(`${e.id}-${i.no}`) ? 'checked' : ''}><span>${esc(i.type)}</span><span>${e.mark.join(' ')} ${i.no}번 · ${i.pts}점</span></label>`).join('') || '<p style="padding:24px">모의고사를 하나 이상 고르세요.</p>'; count(); };
    const press = (box, b) => box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('bi').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const id = b.dataset.id; if (pick.ids.has(id)) { pick.ids.delete(id); for (const k of [...pick.sel]) if (k.startsWith(id + '-')) pick.sel.delete(k); } else pick.ids.add(id); b.setAttribute('aria-pressed', pick.ids.has(id)); draw(); };
    $('ba').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; pick.area = b.dataset.a; press($('ba'), b); draw(); };
    $('bp').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; pick.per = +b.dataset.n; press($('bp'), b); count(); };
    $('bt').onchange = ev => { ev.target.checked ? pick.sel.add(ev.target.value) : pick.sel.delete(ev.target.value); count(); };
    $('ball').onclick = () => { const r = rows().map(([e, i]) => `${e.id}-${i.no}`), every = r.every(k => pick.sel.has(k)); r.forEach(k => every ? pick.sel.delete(k) : pick.sel.add(k)); draw(); };
    $('bgo').onclick = () => { location.hash = '#/bank/sheet'; };
    draw();
  }
  async function bankSheet() {
    if (!pick.sel.size) { location.replace('#/bank'); return; }
    main.innerHTML = title('유사문제 문제지', '불러오는 중입니다.', '', '#/bank');
    const out = [];
    for (const e of exams) { const nos = e.items.filter(i => pick.sel.has(`${e.id}-${i.no}`)).map(i => i.no); if (nos.length) (await loadBank(e.id)).filter(q => nos.includes(q.no) && q.v <= pick.per).forEach(q => out.push([q, e])); }
    if (location.hash === '#/bank/sheet') sheet(out, '유사문제 문제지', '#/bank', '유사문제 문제지');
  }

  function seminar() {
    store.set('seminar', 1);
    main.innerHTML = title('2026 생각하는 황소 초등 선발 분석 설명회', SEMINAR.length, '<a class="btn main" href="#/recall">기출문제 보기</a>') + `<div class="player"><iframe src="https://drive.google.com/file/d/${SEMINAR.drive}/preview" title="2026 초등 선발 분석 설명회" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
  }
  function recallView() {
    main.innerHTML = title('2026 기출문제', '지필드가 설명회에서 다룬 복기 문제 22문항', '<button class="btn" id="rp">문제 인쇄</button><button class="btn" id="ra">답과 풀이 인쇄</button>') + `<div class="recall">${recall.map(r => `<article class="q"><img src="recall/${r.no}.webp" width="1098" height="668" alt="기출문제 ${r.no}번" ${r.no > 4 ? 'loading="lazy"' : ''}><details><summary>${r.no}번 정답과 풀이</summary><b>${esc(r.a)}</b><p>${esc(r.x)}</p>${r.mp4 ? `<video src="${r.mp4}" controls playsinline preload="none" style="margin-top:12px"></video>` : ''}</details></article>`).join('')}</div>`;
    document.getElementById('rp').onclick = () => print(recall.map(r => `<div class="pq"><img src="recall/${r.no}.webp" style="max-width:100%;max-height:112mm" alt=""></div>`).join(''), '2026 기출문제');
    document.getElementById('ra').onclick = () => print(`<div class="cols">${recall.map(r => `<div class="pq"><b>${r.no}.</b><b>${esc(r.a)}</b><small></small>${esc(r.x)}</div>`).join('')}</div>`, '2026 기출문제 답과 풀이');
  }

  async function print(body, name, plain) {
    paper.innerHTML = (plain ? '' : `<div class="ph"><h1>${esc(name)}</h1><div class="logos"><img src="assets/anssaem.png" alt=""><img class="gf" src="assets/gfield.png" alt=""></div></div>`) + body;
    await Promise.all([...paper.querySelectorAll('img')].map(i => { i.loading = 'eager'; return i.decode().catch(() => { throw new Error('인쇄할 그림을 불러오지 못했습니다. 다시 눌러 주세요.'); }); }));
    const old = document.title; document.title = name; window.print(); document.title = old;
  }
  main.addEventListener('click', ev => { const b = ev.target.closest('[data-print]'); if (b) { const e = by(b.dataset.print); print(e.pages.map(p => `<img class="page" src="${p}" alt="">`).join(''), e.name, true).catch(x => alert(x.message)); } });

  function route() {
    const [, a = '', id, rest, more] = location.hash.split('/'), e = by(id), nums = s => (s || '').split(',').map(Number).filter(n => n >= 1 && n <= 30), nos = nums(rest), list = nums(more);
    const go = { '': home, seminar, sample: sampleView, recall: recallView, bank: () => id === 'sheet' ? bankSheet() : bank() };
    if (e) Object.assign(go, { exam: () => exam(e), answer: () => answer(e), lecture: () => lecture(e, nos[0], list), check: () => check(e, rest === 'report' && !!again[e.id], rest === 'report'), similar: () => similar(e, nos, list, more === 'mix') });
    endHello(); endTour(); endTimer(); endBoard(); main.className = !e && !go[a] || !a ? 'home' : 'wrap';
    const cur = { seminar: 0, recall: 0, bank: 2 }[a] ?? 1;
    document.querySelectorAll('#nav a').forEach((x, i) => i === cur ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    Promise.resolve().then(go[a] || home).catch(x => { main.innerHTML = `<div class="empty" style="margin-top:28px"><h2>열지 못했습니다</h2><p>${esc(x.message)}</p><a class="btn" href="#/">첫 화면으로</a></div>`; });
    if (rest !== 'report') scrollTo(0, 0);
  }
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
  route();
})();

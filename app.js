'use strict';
(() => {
  const { exams, recall } = window.MATH_EXAMS;
  // 설명회 영상 주소와 새로 만든 강의 영상은 여기에서 바꾼다.
  const SEMINAR = { drive: '1s35OFUfGl9iR4BXoGA_Siz7F1Nq2P0Ve', length: '67분 32초' };
  const LESSONS = {}; Object.entries({"last1":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last2":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last3":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"last4":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30]}).forEach(([id, list]) => list.forEach(n => { LESSONS[`${id}-${n}`] = `lessons/${id}-${String(n).padStart(2, '0')}.mp4?v=4`; }));
  const main = document.getElementById('main'), paper = document.getElementById('print');
  const by = id => exams.find(e => e.id === id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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

  const book = e => `<div class="book ${e.id.startsWith('last') ? 'last' : ''}" aria-hidden="true">${e.mark[0]}<b>${e.mark[1]}</b></div>`;
  const title = (h, p, side = '', back = '#/') => `<div class="title"><div><a class="back" href="${back}">‹ ${back.startsWith('#/check') ? '진단지로' : '목록으로'}</a><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div><div class="row">${side}</div></div>`;
  const examRow = e => `<li class="exam">${book(e)}<div class="name"><h3>${e.name}</h3><p>30문항 · 100점${e.cum && first(e) ? ` · 내 점수 ${points(e, first(e))}점` : ''}</p></div><div class="row"><button class="btn" data-print="${e.id}" aria-label="${e.name} 시험지 인쇄">인쇄</button><a class="btn" href="#/answer/${e.id}">답안</a><a class="btn" href="#/lecture/${e.id}">풀이 강의</a><a class="btn" href="#/similar/${e.id}">유사문제</a><a class="btn soft" href="#/check/${e.id}">채점·진단</a><a class="btn main" href="#/exam/${e.id}">시작하기</a></div></li>`;

  function home() {
    main.innerHTML = `<section class="hero"><div class="txt"><small>생각하는 황소 초등과정 입학시험 대비</small><h1>초등 선발대비<br>실전 모의고사</h1><div class="row"><a class="btn main" href="#/exam/sig1">시그니처 1회 시작하기</a><a class="btn" href="#/recall">기출문제 보기</a></div><p class="made">제작 지필드 영재교육</p></div><div class="who"><img src="assets/docssam.webp" width="683" height="1024" alt=""></div></section>
<div class="home"><div><div class="sec"><h2>시그니처 실전 모의고사</h2></div><ul>${exams.filter(e => e.id.startsWith('sig')).map(examRow).join('')}</ul>
<div class="sec"><h2>최종 실전 모의고사</h2><a href="#/check/${(LAST.findLast(first) || LAST[0]).id}">1~4회 누적 진단</a></div><ul>${exams.filter(e => e.id.startsWith('last')).map(examRow).join('')}</ul></div>
<aside><div class="sec"><h2>설명회와 기출</h2></div>
<div class="card"><a href="#/seminar"><img src="assets/seminar.webp" width="1280" height="720" alt="2026 생각하는 황소 초등 선발 분석 설명회"></a><div class="in"><h3>2026 초등 선발 분석 설명회</h3><p>${SEMINAR.length}</p><a class="btn" href="#/seminar">설명회 보기</a></div></div>
<div class="card"><div class="in"><h3>2026 기출문제</h3><p>설명회에서 다룬 복기 문제 22문항</p><a class="btn" href="#/recall">문제와 답 보기</a></div></div>
<div class="card"><div class="in"><h3>유사문제 은행</h3><p>모의고사 문항마다 3문제씩, 모두 540문제</p><a class="btn" href="#/bank">유형 골라 풀기</a></div></div></aside></div>`;
  }

  function exam(e) {
    main.innerHTML = title(e.name, '30문항 · 100점', `<button class="btn" data-print="${e.id}">시험지 인쇄</button><a class="btn main" href="#/check/${e.id}">다 풀고 채점하기</a>`) + `<div class="papers">${e.pages.map((p, i) => `<img src="${p}" alt="${e.name} ${i + 1}쪽" ${i > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>`;
  }

  function answer(e) {
    const timed = e.items[0].t != null;
    main.innerHTML = title(`${e.name} 답안`, '', `<button class="btn" id="ap">답안 인쇄</button><a class="btn" href="#/lecture/${e.id}">풀이 강의 전체</a><a class="btn main" href="#/check/${e.id}">채점·진단</a>`) + `<ol class="panel ans">${e.items.map(i => `<li><b class="no">${i.no}</b><div><strong>${esc(i.a)}</strong><p>${esc(i.type)} · ${i.area} · ${i.pts}점</p>${i.x ? `<p class="x">${esc(i.x)}</p>` : ''}</div>${timed ? `<a class="btn" href="#/lecture/${e.id}/${i.no}" aria-label="${i.no}번 풀이 영상">영상 ${clock(i.t)}</a>` : ''}</li>`).join('')}</ol>`;
    document.getElementById('ap').onclick = () => print(`<div class="cols">${e.items.map(i => `<div class="pq an"><b>${i.no}.</b><b>${esc(i.a)}</b><small>${esc(i.type)} · ${i.pts}점</small>${esc(i.x || '')}</div>`).join('')}</div>`, `${e.name} 답안`);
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
    const timed = e.items[0].t != null;
    const plan = n => timed && list.length > 1 && list.includes(n) ? list : [], tail = n => list.includes(n) ? '/' + list.join(',') : '';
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
  const word = s => s.replace(/,/g, ', ');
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
  const meta = i => `${i.area} · ${i.pts}점${i.rate > 0 ? ` · 정답률 ${i.rate}%` : ''}`;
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
  function report(e, wrong, retry) {
    const p = points(e, wrong), ok = 30 - wrong.size;
    if (!e.cum) return dl([['점수', p, '점'], ['맞은 문항', ok, ' / 30']]) + week(e, wrong) + `<h2>영역별 결과</h2><ul class="areas">${AREAS.map(a => { const all = e.items.filter(i => i.area === a), got = all.filter(i => !wrong.has(i.no)).length; return `<li><b>${a}</b><i style="--w:${Math.round(got / all.length * 100)}%"></i><span>${got} / ${all.length}</span></li>`; }).join('')}</ul>` + wrongList(e, wrong);
    const n = roundNo(e), t = total(e), span = `최종 1~${n}회 누적`, missing = LAST.slice(0, n - 1).filter(x => !first(x));
    const now = `<section><h2>${e.mark.join(' ')}${retry ? ' 다시 풀기' : ''}</h2>${dl([['점수', p, '점'], ['석차 백분율', rankOf(e, p), '%'], ['맞은 문항', ok, ' / 30'], ['예상 위치', place(e, p)]])}</section>`;
    const all = t.rank == null ? `<section class="cum"><h2>${n === 1 ? '최종 모의고사 누적' : span}</h2><p>${n === 1 ? '최종 2회를 채점하면 1회와 합친 누적 진단이 나옵니다.' : '앞 회차를 채점하면 누적 진단이 나옵니다.'}</p></section>` : `<section class="cum"><h2>${span}</h2>${dl([['평균 점수', t.p, '점'], ['석차 백분율 평균', t.rank, '%'], ['반영 회차', t.list.map(x => roundNo(x.e)).join('·'), '회'], ['누적 판정', t.band]])}</section>`;
    const cur = [[e, wrong]], two = t.rank != null, bar = (v, c) => `<span class="rate ${c}"><i style="--w:${v}%"></i><b>${v}%</b></span>`;
    return `<div class="both">${now}${all}</div>${missing.length && n > 1 ? `<p class="dim">${missing.map(x => roundNo(x)).join('·')}회는 채점 기록이 없어 누적에서 빠져 있습니다.</p>` : ''}${retry ? '<p class="dim">다시 풀기 결과는 왼쪽에만 나오고, 누적은 첫 응시 기록을 유지합니다.</p>' : ''}
${week(e, wrong)}
${two ? `<h2>회차별 변화</h2><table class="tb"><thead><tr><th>회차</th><th>점수</th><th>석차 백분율</th><th>틀린 문항</th></tr></thead><tbody>${t.list.map(x => `<tr${x.e === e ? ' class="on"' : ''}><th>${x.e.mark.join(' ')}</th><td>${x.p}점</td><td>${x.rank}%</td><td>${x.wrong.size}개</td></tr>`).join('')}</tbody></table>` : ''}
<h2>영역별 득점률</h2><table class="tb area"><thead><tr><th>영역</th><th>${retry ? '다시 풀기' : '이번 회차'}</th>${two ? `<th>1~${n}회 누적</th><th>차이</th>` : ''}</tr></thead><tbody>${AREAS.map(a => { const v = rate(cur, a), c = two && rate(t.rows, a), d = r1(v - c); return `<tr><th>${a}</th><td>${bar(v, '')}</td>${two ? `<td>${bar(c, 'c')}</td><td>${d > 0 ? '+' : ''}${d}%p</td>` : ''}</tr>`; }).join('')}</tbody></table>
${two ? `<h2>여러 회차에서 틀린 유형</h2>${t.again.length ? `<ul class="again">${t.again.map(([k, v]) => `<li><h3>${esc(k)}</h3><div class="row">${v.map(([x, i]) => `<a class="btn" href="#/lecture/${x.id}/${i.no}">${roundNo(x)}회 ${i.no}번 강의</a><a class="btn" href="#/similar/${x.id}/${i.no}">유사문제</a>`).join('')}</div><p>${v.map(([x, i]) => `${roundNo(x)}회 ${i.no}번`).join(' · ')}</p></li>`).join('')}</ul>` : '<p class="dim">같은 유형을 두 회차 이상 틀린 기록은 없습니다.</p>'}` : ''}
${wrongList(e, wrong)}`;
  }

  // 누적 오답 중 다시 풀기에서 맞힌 문항은 뺀다.
  const remain = e => LAST.slice(0, roundNo(e)).flatMap(x => { const w = first(x), again = store.get('retry-' + x.id)?.wrong; return w ? [...w].filter(n => !again || again.includes(n)).map(n => `${x.id}-${n}`) : []; });
  const steps = e => `<nav class="steps" aria-label="최종 모의고사 회차">${LAST.map(x => { const w = first(x); return `<a href="#/check/${x.id}" ${x === e ? 'aria-current="page"' : ''}><b>${x.mark.join(' ')}</b><span>${w ? points(x, w) + '점' : '채점 전'}</span></a>`; }).join('')}</nav>`;

  const again = {};  // 다시 풀기 진단을 보다가 강의로 갔으면 그 진단으로 돌아온다
  function check(e, retry = false, jump = false) {
    const key = (retry ? 'retry-' : 'wrong-') + e.id, saved = store.get(key), done = !!(e.cum && first(e)), wrong = new Set(saved?.wrong || []);
    main.innerHTML = title(`${e.name} 채점·진단`, '틀린 문항 번호를 모두 누른 뒤 진단 보기를 누르세요.', `<button class="btn" id="answers" aria-expanded="false">정답 보기</button>`) + (e.cum ? steps(e) : '') + `<div class="panel" id="key" hidden><ol class="row" style="gap:6px 22px">${e.items.map(i => `<li><b>${i.no}.</b> ${esc(i.a)}</li>`).join('')}</ol></div><div class="panel">${done ? `<div class="row turn"><button class="btn" id="t1" aria-pressed="${!retry}">첫 응시</button><button class="btn" id="t2" aria-pressed="${retry}">다시 풀기</button><span>누적에는 첫 응시만 들어갑니다.</span></div>` : ''}<div class="check" id="nums">${e.items.map(i => `<button aria-pressed="${wrong.has(i.no)}" data-no="${i.no}" aria-label="${i.no}번 틀림">${i.no}</button>`).join('')}</div><div class="row" style="margin-top:18px;justify-content:space-between"><span id="count"></span><div class="row"><button class="btn" id="reset">지우기</button><button class="btn main" id="go">진단 보기</button></div></div></div><section class="panel" id="report" hidden aria-live="polite"></section>`;
    const $ = id => document.getElementById(id), count = () => { $('count').textContent = `틀린 문항 ${wrong.size}개`; };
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
    $('nums').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const n = +b.dataset.no; wrong.has(n) ? wrong.delete(n) : wrong.add(n); b.setAttribute('aria-pressed', wrong.has(n)); count(); $('report').hidden = true; };
    $('reset').onclick = () => { wrong.clear(); document.querySelectorAll('#nums button').forEach(b => b.setAttribute('aria-pressed', 'false')); count(); $('report').hidden = true; };
    $('go').onclick = () => { store.set(key, { wrong: [...wrong] }); if (e.cum) check(e, retry); else draw(); $('report').scrollIntoView({ block: 'start' }); };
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
    const go = { '': home, seminar, recall: recallView, bank: () => id === 'sheet' ? bankSheet() : bank() };
    if (e) Object.assign(go, { exam: () => exam(e), answer: () => answer(e), lecture: () => lecture(e, nos[0], list), check: () => check(e, rest === 'report' && !!again[e.id], rest === 'report'), similar: () => similar(e, nos, list, more === 'mix') });
    const cur = a === 'bank' ? 1 : 0;
    document.querySelectorAll('#nav a').forEach((x, i) => i === cur ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    Promise.resolve().then(go[a] || home).catch(x => { main.innerHTML = `<div class="empty" style="margin-top:26px"><h2>열지 못했습니다</h2><p>${esc(x.message)}</p><a class="btn" href="#/">첫 화면으로</a></div>`; });
    if (rest !== 'report') scrollTo(0, 0);
  }
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
  route();
})();

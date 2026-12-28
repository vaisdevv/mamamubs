const $ = (s) => document.querySelector(s);
const menu = $('#menu'),
  pages = $('#pages');
let answers = [],
  locked = false,
  posterFile = null,
  advancing;
const motionOff = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function expand(open) {
  pages.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => expand(pages.hidden);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !pages.hidden) {
    expand(false);
    menu.focus();
  }
});
document.addEventListener('focusin', (e) => {
  if (!pages.hidden && !e.target.closest('header')) expand(false);
});
document.addEventListener('click', (e) => {
  if (e.target.closest('a') || !e.target.closest('header')) expand(false);
});
function question() {
  const i = answers.length;
  $('#step').textContent = 'Question ' + (i + 1) + ' of ' + prompts.length;
  $('#prompt').textContent = prompts[i];
  $('#back').textContent = i === 0 ? '← Home' : '← Back';
  $('.picked')?.classList.remove('picked');
  locked = false;
}
function switchScreen(route) {
  document.querySelectorAll('main > *').forEach((el) => (el.hidden = el.id !== route));
}
function show() {
  clearTimeout(advancing);
  const which = location.hash || (location.pathname === '/quiz' ? '#quiz' : '#opening');
  if (which === '#quiz') {
    if (answers.length === prompts.length) answers = [];
    switchScreen('quiz');
    question();
    scrollTo(0, 0);
    $('#prompt').focus({ preventScroll: true });
  } else if (which === '#result' && answers.length === prompts.length) {
    switchScreen('result');
    scrollTo(0, 0);
    $('#result-title').focus({ preventScroll: true });
  } else {
    switchScreen('story');
    if (which === '#lunch') {
      $('#lunch').scrollIntoView();
      $('#issue').focus({ preventScroll: true });
    } else scrollTo(0, 0);
  }
}
window.addEventListener('hashchange', show);
window.addEventListener('pageshow', show);
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', () => {
    if (location.hash === a.hash) show();
  }),
);
$('#pull').onclick = () => {
  const open = $('#pull').getAttribute('aria-expanded') !== 'true';
  $('#pull').setAttribute('aria-expanded', String(open));
  $('#slip').setAttribute('aria-hidden', String(!open));
  $('#pull').textContent = open ? 'Fold it back ↑' : 'Pull the receipt ↓';
};
$('#back').onclick = () => {
  if (locked) return;
  if (!answers.length) location.hash = 'opening';
  else {
    answers.pop();
    question();
    $('#prompt').focus({ preventScroll: true });
  }
};
const fontReady = document.fonts.load('100px Anton');
fontReady.then(() => {
  paintHeadline();
  const dotsLayer = document.createElement('canvas');
  dotsLayer.setAttribute('aria-hidden', 'true');
  $('#lunch').prepend(dotsLayer);
  const ctx = canvasFor(dotsLayer, 800);
  ctx.save();
  turn(ctx, 180, 395, wall ? -11 : 7);
  dots(ctx, -60, 240, 152, 436, wall ? fire : ink, 6);
  dots(ctx, 234, 195, 185, 442, wall ? fire : ink, 6, true);
  ctx.restore();
  if (wall) {
    asterisk(ctx, 302, 631, 92, fire, 7);
    asterisk(ctx, 57, 166, 57, fire, 9);
  }
});
function finish() {
  const scores = [0, 1, 2, 3].map(
    (n) => answers.reduce((sum, v, j) => sum + (categories[j] === n ? v : 0), 0) / (n === 3 ? 1 : 3),
  );
  const picks = [0, 1, 2, 3].filter((n) => scores[n] > 0 && scores[n] === Math.max(...scores));
  const canvas = $('#poster');
  const personal = strongest(answers);
  canvas.setAttribute(
    'aria-label',
    'My MUBS: ' +
      (picks.length ? picks.map((n) => personal[n]).join(', ') : 'Still deciding') +
      '. What comes first for you?',
  );
  $('#status').textContent = '';
  posterFile = null;
  $('#share').disabled = true;
  $('#download').disabled = true;
  fontReady.then(() => {
    paintPoster(canvas, picks, personal);
    canvas.toBlob((blob) => {
      if (!blob) {
        $('#status').textContent = 'Could not save the poster. Please try again.';
        return;
      }
      posterFile = new File([blob], 'my-mubs.png', { type: 'image/png' });
      $('#share').disabled = false;
      $('#download').disabled = false;
    });
  });
  location.hash = 'result';
}
function answer(b) {
  if (locked || $('#quiz').hidden) return;
  locked = true;
  b.classList.add('picked');
  advancing = setTimeout(
    () => {
      answers.push(Number(b.value));
      if (answers.length === prompts.length) finish();
      else {
        question();
        $('#prompt').focus({ preventScroll: true });
      }
    },
    motionOff() ? 90 : 280,
  );
}
document.querySelectorAll('.answers button').forEach((btn) => (btn.onclick = () => answer(btn)));
$('#another').onclick = () => {
  answers = [];
  location.hash = 'quiz';
};
$('#download').onclick = () => {
  if (!posterFile) return;
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(posterFile);
  anchor.download = posterFile.name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
  $('#status').textContent = 'Poster ready. Choose the saved image when you add a WhatsApp Status.';
};
$('#share').onclick = async () => {
  if (!posterFile) return;
  const payload = { files: [posterFile] };
  if (publicQuizLink) {
    payload.url = publicQuizLink;
    payload.text = 'What comes first for you?';
  }
  if (!navigator.canShare?.(payload) || !navigator.share) {
    $('#status').textContent =
      'File sharing is unavailable here. Save the poster and select it in WhatsApp Status.';
    return;
  }
  try {
    await navigator.share(payload);
  } catch (e) {
    $('#status').textContent =
      e.name === 'AbortError'
        ? 'Sharing cancelled.'
        : 'Please save the poster and share it from your gallery.';
  }
};
show();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// First, mend the little heart; then reveal the postcard.
const entryScreen = document.querySelector('#entry-screen');
const pageWrap = document.querySelector('#page-wrap');
const entryStatus = document.querySelector('#entry-status');
const entryTimers = [];
let introFinished = false;

function finishIntro(fromSkip = false) {
  if (introFinished) return;
  introFinished = true;
  entryTimers.forEach((timer) => window.clearTimeout(timer));
  document.body.classList.add('intro-finished');
  pageWrap.inert = false;
  pageWrap.classList.add('is-visible');
  entryScreen.classList.add('is-leaving');
  if (fromSkip) document.querySelector('#page-title').focus({ preventScroll: true });
  window.setTimeout(() => entryScreen.remove(), reducedMotion ? 30 : 850);
}

document.querySelector('#skip-entry').addEventListener('click', () => finishIntro(true));
if (reducedMotion) {
  finishIntro();
} else {
  entryTimers.push(window.setTimeout(() => { entryStatus.textContent = 'Бинты уже держат…'; }, 1450));
  entryTimers.push(window.setTimeout(() => { entryStatus.textContent = 'Письмо почти готово ♡'; }, 2200));
  entryTimers.push(window.setTimeout(() => finishIntro(), 3000));
}

// Lift the letter out of its envelope on request.
const envelopeScene = document.querySelector('#envelope-scene');
const envelopeButton = document.querySelector('#envelope-button');
const envelopeInstruction = document.querySelector('#envelope-instruction');
const letterPaper = document.querySelector('#letter-paper');
let envelopeOpening = false;

envelopeButton.addEventListener('click', () => {
  if (envelopeOpening) return;
  envelopeOpening = true;
  envelopeButton.setAttribute('aria-expanded', 'true');
  envelopeScene.classList.add('is-opening');
  const revealDelay = reducedMotion ? 30 : 680;
  window.setTimeout(() => {
    letterPaper.hidden = false;
    requestAnimationFrame(() => letterPaper.classList.add('is-revealing'));
    envelopeScene.classList.add('is-open');
    envelopeInstruction.textContent = 'Вот оно — твоё письмо ♡';
    window.setTimeout(() => {
      envelopeButton.hidden = true;
      letterPaper.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, reducedMotion ? 60 : 480);
  }, revealDelay);
});

// Flip each little photo card over to reveal the uncropped picture.
const photoCards = Array.from(document.querySelectorAll('.photo-flip'));
function setPhotoFlipped(card, flipped) {
  const front = card.querySelector('.photo-open');
  const back = card.querySelector('.photo-back');
  card.classList.toggle('is-flipped', flipped);
  front.setAttribute('aria-pressed', String(flipped));
  front.setAttribute('aria-hidden', String(flipped));
  front.tabIndex = flipped ? -1 : 0;
  back.setAttribute('aria-hidden', String(!flipped));
  back.tabIndex = flipped ? 0 : -1;
  (flipped ? back : front).focus({ preventScroll: true });
}

photoCards.forEach((card) => {
  card.querySelector('.photo-open').addEventListener('click', () => setPhotoFlipped(card, true));
  card.querySelector('.photo-back').addEventListener('click', () => setPhotoFlipped(card, false));
});

// A playful response: it hops a few times, then stays put.
const replyResult = document.querySelector('#reply-result');
const forgiveButton = document.querySelector('#forgive-button');
const poutButton = document.querySelector('#pout-button');
const poutTitle = poutButton.querySelector('.answer-title');
const poutHome = { parent: poutButton.parentElement, next: poutButton.nextElementSibling };
const partyLayer = document.querySelector('#party-layer');
let poutMoves = 0;
let poutSettled = false;
let settleTimer;
let celebrationTimer;

function showCelebration() {
  replyResult.textContent = 'Спасибо, что простила меня. Я очень это ценю. ♡';
  document.body.classList.add('is-celebrating');
  forgiveButton.classList.add('is-celebrated');
  window.clearTimeout(celebrationTimer);
  celebrationTimer = window.setTimeout(() => {
    document.body.classList.remove('is-celebrating');
    forgiveButton.classList.remove('is-celebrated');
  }, 2800);

  const bounds = forgiveButton.getBoundingClientRect();
  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;
  const decorations = ['♥', '♡', '✿', '✧', '❀'];
  const colors = ['#d57f85', '#e6ae86', '#96a683', '#dca8b1', '#c4a4c7'];

  for (let i = 0; i < 56; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'party-particle';
    particle.textContent = decorations[Math.floor(Math.random() * decorations.length)];
    particle.style.left = `${centerX}px`;
    particle.style.top = `${centerY}px`;
    particle.style.color = colors[Math.floor(Math.random() * colors.length)];
    particle.style.setProperty('--size', `${14 + Math.random() * 19}px`);
    particle.style.setProperty('--drift', `${Math.random() * 520 - 260}px`);
    particle.style.setProperty('--rise', `${-140 - Math.random() * 480}px`);
    particle.style.setProperty('--spin', `${Math.random() * 150 - 75}deg`);
    particle.style.setProperty('--duration', `${2 + Math.random() * 1.4}s`);
    particle.style.setProperty('--delay', `${Math.random() * .28}s`);
    partyLayer.append(particle);
    window.setTimeout(() => particle.remove(), 3900);
  }
}

forgiveButton.addEventListener('click', showCelebration);

const runningPhrases = [
  'Ну не обижайся 🥺',
  'Я ещё немножко дуюсь 🙈',
  'Поймай меня, пожалуйста ♡',
  'Я тут, просто вредничаю 😽',
  'Ладно, уже почти перестала дуться…',
  'Ой, всё, я тут. Но ещё чуть-чуть дуюсь ♡'
];
let lastPoutDodgeAt = 0;

function settlePout() {
  window.clearTimeout(settleTimer);
  lastPoutDodgeAt = 0;
  poutSettled = true;
  if (poutButton.parentElement !== poutHome.parent) {
    poutButton.style.transition = 'none';
    poutHome.parent.insertBefore(poutButton, poutHome.next);
  }
  poutButton.classList.remove('is-running');
  poutButton.classList.add('is-settled');
  poutButton.style.removeProperty('left');
  poutButton.style.removeProperty('top');
  poutButton.style.removeProperty('transform');
  void poutButton.offsetWidth;
  poutButton.style.removeProperty('transition');
  poutTitle.textContent = 'Я ещё дуюсь';
  replyResult.textContent = 'Ну всё, я остановилась. Этот ответ тоже важен ♡';
}

function dodgePoutButton(event) {
  if (poutSettled || event.pointerType === 'touch') return;
  if (poutMoves >= runningPhrases.length) {
    settlePout();
    return;
  }

  const now = performance.now();
  if (now - lastPoutDodgeAt < 360) return;
  lastPoutDodgeAt = now;

  if (!poutButton.classList.contains('is-running')) {
    const startingPoint = poutButton.getBoundingClientRect();
    poutButton.classList.add('is-running');
    poutButton.style.transition = 'none';
    document.body.append(poutButton);
    poutButton.style.left = `${startingPoint.left}px`;
    poutButton.style.top = `${startingPoint.top}px`;
    void poutButton.offsetWidth;
    poutButton.style.removeProperty('transition');
  }

  const bounds = poutButton.getBoundingClientRect();
  const margin = 14;
  const maxX = Math.max(margin, window.innerWidth - bounds.width - margin);
  const maxY = Math.max(margin, window.innerHeight - bounds.height - margin);
  let nextX = margin;
  let nextY = margin;
  let bestDistance = -1;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidateX = margin + Math.random() * (maxX - margin);
    const candidateY = margin + Math.random() * (maxY - margin);
    const distance = Math.hypot(candidateX + bounds.width / 2 - event.clientX, candidateY + bounds.height / 2 - event.clientY);
    if (distance > bestDistance) {
      bestDistance = distance;
      nextX = candidateX;
      nextY = candidateY;
    }
    if (distance > 190) break;
  }
  const tilt = Math.random() * 24 - 12;

  poutTitle.textContent = runningPhrases[poutMoves];
  poutMoves += 1;

  requestAnimationFrame(() => {
    if (!poutSettled) {
      poutButton.style.left = `${nextX}px`;
      poutButton.style.top = `${nextY}px`;
      poutButton.style.transform = `rotate(${tilt}deg)`;
    }
  });

  window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(settlePout, 3200);
}

poutButton.addEventListener('pointerenter', dodgePoutButton);
window.addEventListener('pointermove', (event) => {
  if (!poutButton.classList.contains('is-running') || poutSettled || event.pointerType === 'touch') return;
  const bounds = poutButton.getBoundingClientRect();
  const distance = Math.hypot(bounds.left + bounds.width / 2 - event.clientX, bounds.top + bounds.height / 2 - event.clientY);
  if (distance < 150) dodgePoutButton(event);
}, { passive: true });
poutButton.addEventListener('click', () => {
  settlePout();
  replyResult.textContent = 'Понимаю. Не буду торопить тебя — спасибо, что сказала честно. ♡';
});
window.addEventListener('resize', () => {
  if (poutButton.classList.contains('is-running')) settlePout();
});

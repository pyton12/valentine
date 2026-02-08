/* ===== Steps Data (1-2 sentences each) ===== */
const steps = [
  { text: 'Привіт, зайка 💕', short: true },
  { text: 'Це твій пупс.\nІ я хочу тобі дещо сказати...', short: true },
  { text: 'Ти дала мені сенс життя.', short: true },
  { text: 'Ти — ніжне сонечко,\nяке світить в похмурий день.', short: false },
  { text: 'Ти — турботлива зайка,\nяка завжди зчитуєш навіть\nнайменшу зміну настрою в мені.', short: false },
  { text: 'Ти — моя принцеса,\nяка надихає на нові досягнення.', short: false },
  { text: 'Я кохаю тебе, моя солодка,\nчарівна, неймовірна, красива,\nтурботлива, тепла, ніжна,\nкосмічно-прекрасна, грайлива,\nсексуальна, пахуча квіточка.', short: false },
  { text: 'Поруч з тобою\nя здатен на все.', short: true },
  { text: 'І тільки з тобою.', short: true },
  { text: 'Я хочу робити тебе щасливою\nкожен день. Кожну хвилину.\nКожну секунду.', short: false },
  { text: 'Я тебе обожнюю\nі хочу цей день провести разом.', short: true },
  { text: 'Ти згодна бути\nмоєю валентинкою? 💋', short: true, isFinal: true },
];

/* ===== DOM References ===== */
const stage = document.getElementById('stage');
const typewriterEl = document.getElementById('typewriter-text');
const cursorEl = document.getElementById('cursor');
const buttonsEl = document.getElementById('buttons');
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const retryMsg = document.getElementById('retry-msg');
const finalScreen = document.getElementById('final-screen');
const heartsBurst = document.getElementById('hearts-burst');
const musicToggle = document.getElementById('music-toggle');
const tapHint = document.getElementById('tap-hint');

/* ===== State ===== */
let currentStep = 0;
let isTyping = false;
let typingTimeout = null;
let musicStarted = false;
let noClickCount = 0;
const bgMusic = document.getElementById('bg-music');

/* ===== Typewriter Engine ===== */
function typeText(text, callback) {
  isTyping = true;
  typewriterEl.textContent = '';
  cursorEl.classList.add('visible');
  tapHint.classList.remove('visible');

  let i = 0;
  const chars = [...text];

  function typeChar() {
    if (i < chars.length) {
      if (chars[i] === '\n') {
        typewriterEl.appendChild(document.createElement('br'));
      } else {
        typewriterEl.appendChild(document.createTextNode(chars[i]));
      }
      i++;
      const delay = chars[i - 1] === '\n' ? 300 : (55 + Math.random() * 35);
      typingTimeout = setTimeout(typeChar, delay);
    } else {
      isTyping = false;
      cursorEl.classList.remove('visible');
      // Show tap hint after a beat (not on final step)
      if (!steps[currentStep]?.isFinal) {
        setTimeout(() => tapHint.classList.add('visible'), 600);
      }
      if (callback) callback();
    }
  }

  typeChar();
}

/* ===== Skip Typewriter ===== */
function skipTypewriter(text, callback) {
  if (typingTimeout) clearTimeout(typingTimeout);
  isTyping = false;
  cursorEl.classList.remove('visible');

  typewriterEl.innerHTML = '';
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    typewriterEl.appendChild(document.createTextNode(line));
    if (idx < lines.length - 1) {
      typewriterEl.appendChild(document.createElement('br'));
    }
  });

  if (!steps[currentStep]?.isFinal) {
    setTimeout(() => tapHint.classList.add('visible'), 300);
  }
  if (callback) callback();
}

/* ===== Show Step ===== */
function showStep(index) {
  const step = steps[index];
  if (!step) return;

  typewriterEl.classList.toggle('short-text', step.short);
  typewriterEl.classList.add('fade-out');
  tapHint.classList.remove('visible');

  setTimeout(() => {
    typewriterEl.classList.remove('fade-out');
    buttonsEl.style.display = 'none';
    retryMsg.style.display = 'none';

    typeText(step.text, () => {
      if (step.isFinal) showFinalButtons();
    });
  }, 400);
}

/* ===== Show Final Buttons ===== */
function showFinalButtons() {
  buttonsEl.style.display = 'flex';
  buttonsEl.style.opacity = '0';
  setTimeout(() => {
    buttonsEl.style.transition = 'opacity 0.5s ease';
    buttonsEl.style.opacity = '1';
  }, 50);
  stage.style.cursor = 'default';
}

/* ===== Navigate ===== */
function nextStep() {
  if (currentStep >= steps.length - 1) return;
  currentStep++;
  showStep(currentStep);
}

/* ===== Stage Click ===== */
stage.addEventListener('click', (e) => {
  if (e.target.closest('#buttons')) return;

  startMusic();

  if (steps[currentStep]?.isFinal) return;

  if (isTyping) {
    skipTypewriter(steps[currentStep].text, () => {
      if (steps[currentStep].isFinal) showFinalButtons();
    });
  } else {
    nextStep();
  }
});

/* ===== "Yes" Button ===== */
btnYes.addEventListener('click', (e) => {
  e.stopPropagation();
  showFinalScreen();
});

/* ===== "No" Button ===== */
btnNo.addEventListener('click', (e) => {
  e.stopPropagation();
  noClickCount++;

  const scale = Math.max(0.4, 1 - noClickCount * 0.15);
  btnNo.style.transform = `scale(${scale})`;

  retryMsg.style.display = 'block';
  retryMsg.style.animation = 'none';
  retryMsg.offsetHeight;
  retryMsg.style.animation = 'fadeInUp 0.5s ease forwards';
});

/* ===== "No" Button - Escape on Desktop ===== */
btnNo.addEventListener('mouseenter', () => {
  if (noClickCount < 1) return;
  if (window.innerWidth < 768) return;

  const maxX = window.innerWidth - 150;
  const maxY = window.innerHeight - 80;
  btnNo.style.position = 'fixed';
  btnNo.style.left = Math.random() * maxX + 'px';
  btnNo.style.top = Math.random() * maxY + 'px';
  btnNo.style.zIndex = '60';
});

/* ===== Final Screen ===== */
function showFinalScreen() {
  stage.style.display = 'none';
  finalScreen.style.display = 'flex';
  createHeartsBurst();
}

/* ===== Hearts Burst ===== */
function createHeartsBurst() {
  const hearts = ['❤️', '💕', '💖', '💗', '💝', '♥'];
  const count = 50;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const distance = 120 + Math.random() * 350;
    const bx = Math.cos(angle) * distance;
    const by = Math.sin(angle) * distance;
    const br = (Math.random() - 0.5) * 720;

    heart.style.left = '50%';
    heart.style.top = '50%';
    heart.style.setProperty('--bx', bx + 'px');
    heart.style.setProperty('--by', by + 'px');
    heart.style.setProperty('--br', br + 'deg');
    heart.style.animationDelay = Math.random() * 0.4 + 's';
    heart.style.fontSize = (14 + Math.random() * 22) + 'px';

    heartsBurst.appendChild(heart);
  }
}

/* ===== Music (mp3) ===== */
function startMusic() {
  if (musicStarted) return;
  musicStarted = true;

  bgMusic.volume = 0;
  bgMusic.play().then(() => {
    let vol = 0;
    const fadeIn = setInterval(() => {
      vol += 0.01;
      if (vol >= 0.3) {
        vol = 0.3;
        clearInterval(fadeIn);
      }
      bgMusic.volume = vol;
    }, 80);
    musicToggle.classList.add('active');
  }).catch(() => {
    musicStarted = false;
  });
}

musicToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  if (bgMusic.paused) {
    bgMusic.play();
    musicToggle.classList.remove('muted');
  } else {
    bgMusic.pause();
    musicToggle.classList.add('muted');
  }
});

/* ===== Background Hearts ===== */
function createBackgroundHearts() {
  const container = document.getElementById('bg-hearts');
  const count = 25;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'bg-heart';
    heart.textContent = '♥';

    if (Math.random() > 0.6) heart.classList.add('glow');

    const left = Math.random() * 100;
    const size = 12 + Math.random() * 28;
    const duration = 15 + Math.random() * 20;
    const delay = Math.random() * duration;
    const drift = (Math.random() - 0.5) * 80;
    const rotation = (Math.random() - 0.5) * 60;
    const scale = 0.6 + Math.random() * 0.8;
    const opacity = 0.15 + Math.random() * 0.25;

    heart.style.left = left + '%';
    heart.style.fontSize = size + 'px';
    heart.style.animationDuration = duration + 's';
    heart.style.animationDelay = '-' + delay + 's';
    heart.style.setProperty('--heart-drift', drift + 'px');
    heart.style.setProperty('--heart-rot', rotation + 'deg');
    heart.style.setProperty('--heart-scale', scale);
    heart.style.setProperty('--heart-opacity', opacity);

    container.appendChild(heart);
  }
}

/* ===== Sparkle Particles ===== */
function createParticles() {
  const container = document.getElementById('particles');
  const count = 20;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    if (Math.random() > 0.7) p.classList.add('large');

    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 16;
    const delay = Math.random() * duration;
    const drift = (Math.random() - 0.5) * 60;
    const opacity = 0.3 + Math.random() * 0.4;

    p.style.left = left + '%';
    p.style.animationDuration = duration + 's';
    p.style.animationDelay = '-' + delay + 's';
    p.style.setProperty('--spark-drift', drift + 'px');
    p.style.setProperty('--spark-opacity', opacity);

    container.appendChild(p);
  }
}

/* ===== Init ===== */
createBackgroundHearts();
createParticles();
showStep(0);

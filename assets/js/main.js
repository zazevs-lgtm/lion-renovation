/* =========================================================
   Lion Renovation — скрипты лендинга
   ========================================================= */
'use strict';

/* ===================== НАСТРОЙКИ — ЗАПОЛНИТЬ ===================== */
const CONFIG = {
  // Язык по умолчанию: 'ru' или 'uk'.
  // Если бизнес работает в Украине, по закону о языке сайт должен по умолчанию открываться на украинском — поставьте 'uk'.
  defaultLang: 'ru',

  // Адрес, куда отправлять заявки (POST, JSON): свой бэкенд, Telegram-бот, Formspree и т. п.
  // ПОКА ПУСТО — ДЕМО-РЕЖИМ: форма показывает «Спасибо», но заявка НИКУДА не уходит!
  formEndpoint: '',

  // Цена работ за 1 м² для калькулятора (просто число, например 2500). null — калькулятор показывает заглушку.
  pricePerM2: { cosmetic: null, capital: null, premium: null },

  // Коэффициенты по типу объекта (1 = без наценки). Например, дом 1.1 — на 10 % дороже квартиры.
  objectFactor: { apartment: 1, house: 1, commercial: 1 },

  // Валюта в калькуляторе, например '₴' или 'грн'
  currency: '[валюта]',
};

/* ===================== ТЕКСТЫ ДЛЯ СКРИПТА (RU / UA) ===================== */
const STR = {
  ru: {
    locale: 'ru-RU',
    sliderValue: (p) => `Показано ${p}% фото «до ремонта»`,
    worksShown: (n) => `Показано проектов: ${n}`,
    calcNoPrice: '[цена за м²]',
    calcNote: 'Предварительный расчёт. Точная смета — после бесплатного замера.',
    calcNoteNoPrice: '[Укажите цены за м² в настройках main.js — калькулятор начнёт считать сам]',
    calcComment: (repair, object, area, sum) =>
      `Расчёт на калькуляторе: ${repair}, ${object}, ${area} м²${sum ? `, ориентировочно ${sum}` : ''}.`,
    planComment: (plan) => `Интересует пакет «${plan}».`,
    repair: { cosmetic: 'косметический ремонт', capital: 'капитальный ремонт', premium: 'премиум-ремонт' },
    object: { apartment: 'квартира', house: 'дом', commercial: 'офис / коммерция' },
    sendError: 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.',
  },
  uk: {
    locale: 'uk-UA',
    sliderValue: (p) => `Показано ${p}% фото «до ремонту»`,
    worksShown: (n) => `Показано проєктів: ${n}`,
    calcNoPrice: '[ціна за м²]',
    calcNote: 'Попередній розрахунок. Точний кошторис — після безкоштовного заміру.',
    calcNoteNoPrice: '[Вкажіть ціни за м² у налаштуваннях main.js — калькулятор почне рахувати сам]',
    calcComment: (repair, object, area, sum) =>
      `Розрахунок на калькуляторі: ${repair}, ${object}, ${area} м²${sum ? `, орієнтовно ${sum}` : ''}.`,
    planComment: (plan) => `Цікавить пакет «${plan}».`,
    repair: { cosmetic: 'косметичний ремонт', capital: 'капітальний ремонт', premium: 'преміум-ремонт' },
    object: { apartment: 'квартира', house: 'будинок', commercial: 'офіс / комерція' },
    sendError: 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте нам.',
  },
};

const root = document.documentElement;
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;
let currentLang = 'ru';
const S = () => STR[currentLang];
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ===================== Год в подвале ===================== */
$('#year').textContent = new Date().getFullYear();

/* ===================== Шапка и кнопка «наверх» ===================== */
const header = $('#header');
new IntersectionObserver(([entry]) => {
  header.classList.toggle('is-solid', !entry.isIntersecting);
}).observe($('.sentinel--header'));

new IntersectionObserver(([entry]) => {
  root.classList.toggle('is-scrolled', !entry.isIntersecting);
}).observe($('.sentinel--top'));

/* Фокус на секцию после перехода из мобильного меню */
function goTo(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  history.pushState(null, '', hash);
  target.scrollIntoView({ behavior: motionOK ? 'smooth' : 'auto' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

/* ===================== Мобильное меню (drawer) ===================== */
const drawer = $('#drawer');
const openBtn = $('#drawer-open');
const scroller = $('.drawer__scroller', drawer);
const sheet = $('.drawer__sheet', drawer);

function openDrawer() {
  drawer.showModal();
  scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'auto' });
}
function closeDrawer() {
  scroller.scrollTo({ left: 0, behavior: 'auto' });
}

const visibleThreshold = 1 / window.innerWidth;
new IntersectionObserver((entries) => {
  const entry = entries.at(-1);
  if (entry.intersectionRatio < visibleThreshold && drawer.open) {
    drawer.close();
    openBtn.setAttribute('aria-expanded', 'false');
  }
  // 0.95, а не 1: ширина панели бывает дробной, и ровно 1 может не наступить
  if (entry.intersectionRatio >= 0.95) openBtn.setAttribute('aria-expanded', 'true');
}, { root: drawer, threshold: [visibleThreshold, 0.95] }).observe(sheet);

openBtn.addEventListener('click', openDrawer);
$('#drawer-close').addEventListener('click', closeDrawer);
drawer.addEventListener('click', (e) => {
  if (!sheet.contains(e.target)) closeDrawer();
});
drawer.addEventListener('cancel', (e) => {
  if (e.cancelable) {
    e.preventDefault();
    closeDrawer();
  }
});
sheet.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  e.preventDefault();
  drawer.close();
  scroller.scrollTo({ left: 0, behavior: 'instant' });
  openBtn.setAttribute('aria-expanded', 'false');
  goTo(link.getAttribute('href'));
});

// Фон под меню там, где нет scroll-driven animations
if (!CSS.supports('animation-timeline: scroll()')) {
  scroller.addEventListener('scroll', () => {
    const max = scroller.scrollWidth - scroller.clientWidth || 1;
    drawer.style.setProperty('--drawer-backdrop', scroller.scrollLeft / max);
  });
}

/* ===================== Анимации появления (запасной вариант) ===================== */
if (motionOK && !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
  root.classList.add('reveal-fallback');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  $$('.reveal').forEach((el) => io.observe(el));
}

/* ===================== Слайдер «до / после» ===================== */
const baFrame = $('.ba__frame');
const baRange = $('.ba__range');
function updateBA() {
  baFrame.style.setProperty('--p', baRange.value / 100);
  baRange.setAttribute('aria-valuetext', S().sliderValue(+baRange.value));
}
baRange.addEventListener('input', updateBA);

/* ===================== Фильтр портфолио ===================== */
const filterBtns = $$('.filter__btn');
const works = $$('.work');
const worksStatus = $('#works-status');
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    const apply = () => {
      let shown = 0;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      works.forEach((w) => {
        const show = filter === 'all' || w.dataset.category === filter;
        w.hidden = !show;
        if (show) shown++;
      });
      worksStatus.textContent = S().worksShown(shown);
    };
    if (document.startViewTransition && motionOK) document.startViewTransition(apply);
    else apply();
  });
});

/* ===================== Калькулятор ===================== */
const calc = $('#calculator');
const areaNum = $('#calc-area');
const areaRange = $('#calc-area-range');
const calcSum = $('#calc-sum');
const calcNote = $('#calc-note');

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const money = (n) => `${new Intl.NumberFormat(S().locale).format(n)} ${CONFIG.currency}`.trim();

function syncRangeFill() {
  const min = +areaRange.min;
  const max = +areaRange.max;
  areaRange.style.setProperty('--progress', `${((clamp(+areaRange.value, min, max) - min) / (max - min)) * 100}%`);
}

function calcState() {
  const data = new FormData(calc);
  return {
    object: data.get('object'),
    repair: data.get('repair'),
    area: Math.max(0, Math.round(+areaNum.value || 0)),
  };
}

let lastSum = '';
function updateCalc() {
  const { object, repair, area } = calcState();
  const price = CONFIG.pricePerM2[repair];
  if (price && area) {
    lastSum = money(Math.round(area * price * (CONFIG.objectFactor[object] || 1)));
    calcSum.textContent = `≈ ${lastSum}`;
    calcNote.textContent = S().calcNote;
    calcNote.classList.remove('ph');
  } else {
    lastSum = '';
    const ph = document.createElement('span');
    ph.className = 'ph';
    ph.textContent = S().calcNoPrice;
    calcSum.replaceChildren(`${area} м² × `, ph);
    calcNote.textContent = S().calcNoteNoPrice;
    calcNote.classList.add('ph');
  }
}

areaRange.addEventListener('input', () => {
  areaNum.value = areaRange.value;
  syncRangeFill();
  updateCalc();
});
areaNum.addEventListener('input', () => {
  const v = +areaNum.value;
  if (v) {
    areaRange.value = clamp(v, +areaRange.min, +areaRange.max);
    syncRangeFill();
  }
  updateCalc();
});
calc.addEventListener('change', updateCalc);
calc.addEventListener('submit', (e) => e.preventDefault());

/* ===================== Форма заявки ===================== */
const form = $('#request-form');
const formSuccess = $('#form-success');
const formError = $('#form-error');
const submitBtn = $('#f-submit');

function showForm() {
  formSuccess.hidden = true;
  form.hidden = false;
}

// «Получить точную смету» из калькулятора — переносим данные в форму
$('#calc-submit').addEventListener('click', () => {
  const { object, repair, area } = calcState();
  const s = S();
  showForm();
  form.elements.object.value = object;
  form.elements.area.value = area || '';
  form.elements.comment.value = s.calcComment(s.repair[repair], s.object[object], area, lastSum);
  goTo('#request');
  form.elements.name.focus({ preventScroll: true });
});

// Кнопки пакетов — подставляем пакет в комментарий
$$('.plan a[href="#request"]').forEach((link) => {
  link.addEventListener('click', () => {
    showForm();
    const plan = $('.plan__name', link.closest('.plan')).textContent.trim();
    form.elements.comment.value = S().planComment(plan);
  });
});

/* Доступные ошибки: aria-invalid синхронизируется с :user-invalid */
const linkError = (el, shown) => {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
};

const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.className = 'visually-hidden';
document.body.append(announcer);
let announceTimer;
let announcedField;

const spokenText = (node) => {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
  return copy.textContent.replace(/\s+/g, ' ').trim();
};
const announceError = (el) => {
  const error = document.getElementById(el.dataset.error);
  if (!error) return;
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  clearTimeout(announceTimer);
  announcer.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(error); }, 500);
};

const flagged = new WeakSet();
const announced = new WeakSet();
const syncAria = (el, announce = false) => {
  if (!el.matches?.('input, select, textarea')) return;
  const invalid = el.matches(':user-invalid');
  if (invalid) {
    if (announce && !announced.has(el)) {
      announceError(el);
      announced.add(el);
    }
    el.setAttribute('aria-invalid', 'true');
    linkError(el, true);
    flagged.add(el);
  } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
    el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
    flagged.delete(el);
    announced.delete(el);
    if (announcedField === el) {
      clearTimeout(announceTimer);
      announcer.textContent = '';
    }
  }
};

$$('input, select, textarea', form).forEach((el) => syncAria(el));
form.addEventListener('blur', (e) => syncAria(e.target, true), true);
form.addEventListener('input', (e) => {
  if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
});
form.addEventListener('change', (e) => syncAria(e.target, true), true);
form.addEventListener('invalid', (e) => {
  announced.add(e.target);
  syncAria(e.target);
}, true);
form.addEventListener('reset', () => {
  setTimeout(() => [...form.elements].forEach((el) => syncAria(el)));
}, true);

form.addEventListener('submit', async (e) => {
  e.preventDefault(); // сюда попадаем, только если браузер уже проверил обязательные поля
  formError.hidden = true;
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  data.lang = currentLang;
  data.page = location.href;

  submitBtn.disabled = true;
  submitBtn.setAttribute('aria-busy', 'true');
  try {
    if (CONFIG.formEndpoint) {
      const res = await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } else {
      console.info('[Lion Renovation] Демо-режим: заявка не отправлена — укажите CONFIG.formEndpoint в main.js', data);
      await new Promise((r) => setTimeout(r, 500));
    }
    form.reset();
    form.hidden = true;
    formSuccess.hidden = false;
    formSuccess.focus();
  } catch (err) {
    formError.textContent = S().sendError;
    formError.hidden = false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.removeAttribute('aria-busy');
  }
});

$('#form-again').addEventListener('click', () => {
  showForm();
  form.elements.name.focus();
});

/* ===================== Переключатель языка RU / UA ===================== */
/* Русский текст — в HTML, украинский — в атрибутах data-uk (текст) и data-uk-* (aria-label, alt, placeholder, content). */
const I18N_ATTRS = ['aria-label', 'alt', 'placeholder', 'content'];
const i18nEls = $$(['[data-uk]', ...I18N_ATTRS.map((a) => `[data-uk-${a}]`)].join(','));
const originals = new Map();

function setLang(lang, save = false) {
  if (!STR[lang]) lang = 'ru';
  currentLang = lang;
  root.lang = lang;
  for (const el of i18nEls) {
    let orig = originals.get(el);
    if (!orig) {
      orig = { text: el.hasAttribute('data-uk') ? el.textContent : null, attrs: {} };
      for (const a of I18N_ATTRS) if (el.hasAttribute(`data-uk-${a}`)) orig.attrs[a] = el.getAttribute(a);
      originals.set(el, orig);
    }
    if (orig.text !== null) el.textContent = lang === 'uk' ? el.dataset.uk : orig.text;
    for (const a in orig.attrs) el.setAttribute(a, lang === 'uk' ? el.getAttribute(`data-uk-${a}`) : orig.attrs[a]);
  }
  $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  updateCalc();
  updateBA();
  if (save) {
    try { localStorage.setItem('lion-lang', lang); } catch { /* приватный режим */ }
  }
}

$$('.lang__btn').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.lang, true)));

/* ===================== Старт ===================== */
let initialLang = CONFIG.defaultLang;
try { initialLang = localStorage.getItem('lion-lang') || initialLang; } catch { /* нет доступа */ }
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'ru' || urlLang === 'uk' || urlLang === 'ua') initialLang = urlLang === 'ua' ? 'uk' : urlLang;

syncRangeFill();
setLang(initialLang);

'use strict';

/* ================= 1. ФОРМА ЗАПИСИ И ВАЛИДАЦИЯ (ДНИ 9–10) ================= */
const form = document.querySelector('#signup-form');
const fio = document.querySelector('#fio');
const phone = document.querySelector('#phone');
const email = document.querySelector('#email');
const course = document.querySelector('#course');
const consent = document.querySelector('#consent');
const statusEl = document.querySelector('#form-status');

const RE_FIO = /^[А-Яа-яЁё\s]+$/;
const RE_PHONE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setError(input, message) {
  if (!input) return;
  const field = input.closest('.field');
  const errorEl = field ? field.querySelector('.field__error') : null;
  if (field) field.classList.toggle('field--error', Boolean(message));
  if (errorEl) errorEl.textContent = message || '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function formatPhone() {
  if (!phone) return;
  let digits = phone.value.replace(/\D/g, '');
  if (!digits) {
    phone.value = '';
    return;
  }
  if (digits[0] === '8' || digits[0] === '7') {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  let out = '+7';
  if (digits.length > 0) out += '(' + digits.slice(0, 3);
  if (digits.length >= 3) out += ')';
  if (digits.length > 3) out += '-' + digits.slice(3, 6);
  if (digits.length > 6) out += '-' + digits.slice(6, 8);
  if (digits.length > 8) out += '-' + digits.slice(8, 10);
  phone.value = out;
}

function validateFio() {
  if (!fio) return true;
  const value = fio.value.trim();
  if (!value) {
    setError(fio, 'Поле ФИО обязательно для заполнения');
    return false;
  }
  if (!RE_FIO.test(value)) {
    setError(fio, 'Допускаются только кириллица и пробелы');
    return false;
  }
  setError(fio, '');
  return true;
}

function validatePhone() {
  if (!phone) return true;
  if (!phone.value.trim()) {
    setError(phone, 'Поле телефон обязательно для заполнения');
    return false;
  }
  if (!RE_PHONE.test(phone.value)) {
    setError(phone, 'Введите телефон в формате +7(XXX)-XXX-XX-XX');
    return false;
  }
  setError(phone, '');
  return true;
}

function validateEmail() {
  if (!email) return true;
  const value = email.value.trim();
  if (!value) {
    setError(email, 'Поле электронная почта обязательно для заполнения');
    return false;
  }
  if (!RE_EMAIL.test(value)) {
    setError(email, 'Введите корректный адрес электронной почты');
    return false;
  }
  setError(email, '');
  return true;
}

function validateCourse() {
  if (!course) return true;
  if (!course.value) {
    setError(course, 'Выберите курс');
    return false;
  }
  setError(course, '');
  return true;
}

function validateConsent() {
  if (!consent) return true;
  if (!consent.checked) {
    setError(consent, 'Необходимо согласие на обработку персональных данных');
    return false;
  }
  setError(consent, '');
  return true;
}

function validateForm() {
  return [
    validateFio(),
    validatePhone(),
    validateEmail(),
    validateCourse(),
    validateConsent()
  ].every(Boolean);
}

async function submitSignupForm() {
  if (!form) return;
  try {
    const res = await fetch('server/save.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fio: fio.value.trim().replace(/\s+/g, ' '),
        phone: phone.value,
        email: email.value.trim(),
        course_id: Number(course.value),
        consent: consent.checked ? 1 : 0
      })
    });

    const data = await res.json();
    if (res.ok && data.ok) {
      if (statusEl) statusEl.textContent = 'Вы записаны! Заявка №' + data.id + ' сохранена.';
      form.reset();
      [fio, phone, email, course, consent].forEach((el) => setError(el, ''));
    } else if (data.errors) {
      const map = { fio, phone, email, course, consent };
      Object.entries(data.errors).forEach(([key, msg]) => {
        if (map[key]) setError(map[key], msg);
      });
      if (statusEl) statusEl.textContent = 'Проверьте корректность заполнения полей формы.';
    } else {
      if (statusEl) statusEl.textContent = 'Не удалось сохранить заявку. Попробуйте позже.';
    }
  } catch (_) {
    if (statusEl) statusEl.textContent = 'Сервер недоступен. Попробуйте ещё раз.';
  }
}

if (form) {
  if (phone) phone.addEventListener('input', formatPhone);
  if (fio) fio.addEventListener('blur', validateFio);
  if (phone) phone.addEventListener('blur', validatePhone);
  if (email) email.addEventListener('blur', validateEmail);
  if (course) course.addEventListener('change', validateCourse);
  if (consent) consent.addEventListener('change', validateConsent);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (statusEl) statusEl.textContent = '';

    if (!validateForm()) {
      if (statusEl) statusEl.textContent = 'Проверьте корректность заполнения полей формы.';
      return;
    }

    submitSignupForm();
  });
}

/* ================= 2. СЛАЙДЕР ОТЗЫВОВ (ДЕНЬ 8) ================= */
const slider = document.querySelector('.slider');
const track = document.querySelector('.slider__track');
const prevBtn = document.querySelector('.slider__prev');
const nextBtn = document.querySelector('.slider__next');
const dots = [...document.querySelectorAll('.slider__dot')];

if (slider && track) {
  const slides = [...track.children];
  let currentIndex = 0;
  let timerId = null;

  function goToSlide(index) {
    if (!slides.length) return;
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
  }

  function startAutoplay() {
    stopAutoplay();
    if (slides.length > 1) {
      timerId = setInterval(() => goToSlide(currentIndex + 1), 4000);
    }
  }

  function stopAutoplay() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));

  slider.addEventListener('mouseenter', stopAutoplay);
  slider.addEventListener('mouseleave', startAutoplay);

  goToSlide(0);
  startAutoplay();
}

/* ================= 3. КАЛЬКУЛЯТОР СТОИМОСТИ (ДЕНЬ 8) ================= */
const durationEl = document.querySelector('#duration');
const countEl = document.querySelector('#count');
const tariffInputs = [...document.querySelectorAll('input[name="tariff"]')];
const totalEl = document.querySelector('#total');

const PRICE_BY_DURATION = {
  45: 1100,
  60: 1400,
  90: 1900
};

const TARIFF_COEFF = {
  value: 1,
  comfort: 1.35,
  power: 1.8
};

function calculateCourseCost() {
  if (!durationEl || !countEl || !totalEl) return;
  const dur = Number(durationEl.value) || 60;
  const count = Math.max(0, Number(countEl.value) || 0);
  const selectedTariff = tariffInputs.find((input) => input.checked);
  const coeff = selectedTariff ? (TARIFF_COEFF[selectedTariff.value] ?? 1) : 1;
  const basePrice = PRICE_BY_DURATION[dur] ?? 1400;

  const total = Math.round(basePrice * count * coeff);
  totalEl.textContent = new Intl.NumberFormat('ru-RU').format(total) + ' ₽';
}

if (durationEl && countEl && totalEl) {
  [durationEl, countEl, ...tariffInputs].forEach((el) => {
    el.addEventListener('input', calculateCourseCost);
    el.addEventListener('change', calculateCourseCost);
  });
  calculateCourseCost();
}
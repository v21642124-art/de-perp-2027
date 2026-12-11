'use strict';

(function initSignup() {
  const form = document.querySelector('#signup-form');
  if (!form) return;

  const fio = form.querySelector('#fio');
  const phone = form.querySelector('#phone');
  const email = form.querySelector('#email');
  const course = form.querySelector('#course');
  const consent = form.querySelector('#consent');
  const statusEl = form.querySelector('#form-status');

  const RE_FIO = /^[А-Яа-яЁё\s]+$/;
  const RE_PHONE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;
  const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(el, msg) {
    if (!el) return;
    const field = el.closest('.field');
    const errEl = field ? field.querySelector('.field__error') : null;

    if (field) field.classList.toggle('field--error', Boolean(msg));
    el.classList.toggle('invalid', Boolean(msg));
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');

    if (errEl) {
      errEl.textContent = msg || '';
      errEl.classList.toggle('visible', Boolean(msg));
    }
  }

  function setStatus(type, msg) {
    if (!statusEl) return;
    statusEl.classList.remove('form-status--error', 'form-status--success');
    statusEl.textContent = msg || '';
    if (!msg) return;
    statusEl.classList.add(type === 'success' ? 'form-status--success' : 'form-status--error');
  }

  function formatPhone(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits[0] === '8' || digits[0] === '7') {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 10);

    let res = '+7';
    if (digits.length > 0) res += '(' + digits.slice(0, 3);
    if (digits.length >= 3) res += ')';
    if (digits.length > 3) res += '-' + digits.slice(3, 6);
    if (digits.length > 6) res += '-' + digits.slice(6, 8);
    if (digits.length > 8) res += '-' + digits.slice(8, 10);
    return res;
  }

  function checkFio() {
    if (!fio) return true;
    const v = fio.value.trim();
    if (!v) {
      setError(fio, 'Поле ФИО обязательно для заполнения');
      return false;
    }
    if (!RE_FIO.test(v)) {
      setError(fio, 'Допускаются только русские буквы и пробелы');
      return false;
    }
    setError(fio, '');
    return true;
  }

  function checkPhone() {
    if (!phone) return true;
    const v = phone.value.trim();
    if (!v) {
      setError(phone, 'Поле телефон обязательно для заполнения');
      return false;
    }
    if (!RE_PHONE.test(v)) {
      setError(phone, 'Введите телефон в формате +7(XXX)-XXX-XX-XX');
      return false;
    }
    setError(phone, '');
    return true;
  }

  function checkEmail() {
    if (!email) return true;
    const v = email.value.trim();
    if (!v) {
      setError(email, 'Поле электронная почта обязательно для заполнения');
      return false;
    }
    if (!RE_EMAIL.test(v)) {
      setError(email, 'Введите корректный e-mail');
      return false;
    }
    setError(email, '');
    return true;
  }

  function checkCourse() {
    if (!course) return true;
    if (!course.value) {
      setError(course, 'Выберите курс');
      return false;
    }
    setError(course, '');
    return true;
  }

  function checkConsent() {
    if (!consent) return true;
    if (!consent.checked) {
      setError(consent, 'Необходимо согласие на обработку персональных данных');
      return false;
    }
    setError(consent, '');
    return true;
  }

  if (phone) {
    phone.addEventListener('input', () => {
      phone.value = formatPhone(phone.value);
      if (phone.getAttribute('aria-invalid') === 'true') checkPhone();
    });
    phone.addEventListener('blur', checkPhone);
  }

  if (fio) {
    fio.addEventListener('input', () => {
      if (fio.getAttribute('aria-invalid') === 'true') checkFio();
    });
    fio.addEventListener('blur', checkFio);
  }

  if (email) {
    email.addEventListener('input', () => {
      if (email.getAttribute('aria-invalid') === 'true') checkEmail();
    });
    email.addEventListener('blur', checkEmail);
  }

  if (course) {
    course.addEventListener('change', checkCourse);
  }

  if (consent) {
    consent.addEventListener('change', checkConsent);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    setStatus('', '');

    const ok =
      checkFio() &
      checkPhone() &
      checkEmail() &
      checkCourse() &
      checkConsent();

    if (!ok) {
      setStatus('error', 'Проверьте корректность заполнения полей формы.');
      const firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad && typeof firstBad.focus === 'function') firstBad.focus();
      return;
    }

    const cleanName = fio.value.trim().replace(/\s+/g, ' ');
    const courseText = course.options[course.selectedIndex]?.textContent || course.value;

    setStatus(
      'success',
      `Заявка отправлена: ${cleanName}, ${phone.value}, курс «${courseText}».`
    );

    form.reset();
    [fio, phone, email, course, consent].forEach((el) => setError(el, ''));
  });
})();
'use strict';

(function initCalc() {
  const PRICE = { 45: 1100, 60: 1400, 90: 1900 };
  const TARIFF = { value: 1, comfort: 1.35, power: 1.8 };

  const fmtRub = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';

  // Вариант 1: разметка как на скриншоте полигона
  const box = document.querySelector('.calculator-box, .calc');
  if (box) {
    let dur = 60;
    let count = 8;
    let tariffKey = 'comfort';

    const durBtns = [...box.querySelectorAll('.duration-btn, [data-dur], #c-dur button')];
    const countValEl = box.querySelector('.lessons-count-value, #c-count');
    const rangeEl = box.querySelector('.lessons-slider, #c-range, input[type="range"]');
    const minusBtn = box.querySelector('[data-step="-1"], #c-minus, .stepper-btn:first-of-type');
    const plusBtn = box.querySelector('[data-step="1"], #c-plus, .stepper-btn:last-of-type');
    const tariffEls = [...box.querySelectorAll('.tariff-option, .tariff, [data-tariff], #c-tar button')];

    const totalEl = box.querySelector('.result-total, #c-total, #total');
    const perLessonEl = box.querySelector('.result-per-lesson, #c-per');
    const formulaEl = box.querySelector('.result-formula, #c-formula');

    // Считываем стартовые значения из DOM, если они уже заданы
    const activeDur = durBtns.find((b) => b.classList.contains('active') || b.classList.contains('on'));
    if (activeDur) {
      const m = (activeDur.dataset.dur || activeDur.dataset.v || activeDur.textContent).match(/\d+/);
      if (m && PRICE[+m[0]]) dur = +m[0];
    }
    if (rangeEl && rangeEl.value !== '') {
      count = Math.max(0, Number(rangeEl.value) || 0);
    } else if (countValEl && countValEl.textContent.trim() !== '') {
      count = Math.max(0, Number(countValEl.textContent.trim()) || 0);
    }
    const activeTar = tariffEls.find((t) => t.classList.contains('active') || t.classList.contains('on'));
    if (activeTar) {
      const rawT = activeTar.dataset.tariff || activeTar.dataset.v || '';
      if (TARIFF[rawT] != null) tariffKey = rawT;
      else if (Number(rawT) === 1) tariffKey = 'value';
      else if (Number(rawT) === 1.35) tariffKey = 'comfort';
      else if (Number(rawT) === 1.8) tariffKey = 'power';
    }

    function render() {
      const min = rangeEl && rangeEl.min !== '' ? Number(rangeEl.min) : 1;
      const max = rangeEl && rangeEl.max !== '' ? Number(rangeEl.max) : 64;
      count = Math.min(max, Math.max(min, count));

      const base = PRICE[dur] ?? 1400;
      const mult = TARIFF[tariffKey] ?? 1.35;
      const perLesson = Math.round(base * mult);
      const total = Math.round(base * count * mult);

      if (countValEl) countValEl.textContent = String(count);
      if (rangeEl) rangeEl.value = String(count);
      if (totalEl) totalEl.textContent = fmtRub(total);
      if (perLessonEl) perLessonEl.textContent = fmtRub(perLesson) + ' за занятие';
      if (formulaEl) formulaEl.textContent = `${base} × ${count} × ${mult}`;
    }

    durBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = (btn.dataset.dur || btn.dataset.v || btn.textContent).match(/\d+/);
        if (!m || !PRICE[+m[0]]) return;
        dur = +m[0];
        durBtns.forEach((b) => b.classList.toggle('active', b === btn));
        durBtns.forEach((b) => b.classList.toggle('on', b === btn));
        render();
      });
    });

    if (rangeEl) {
      rangeEl.addEventListener('input', () => {
        count = Number(rangeEl.value) || 0;
        render();
      });
    }
    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        count -= 1;
        render();
      });
    }
    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        count += 1;
        render();
      });
    }

    tariffEls.forEach((el, idx) => {
      el.addEventListener('click', () => {
        const raw = el.dataset.tariff || el.dataset.v || ['value', 'comfort', 'power'][idx] || 'comfort';
        if (TARIFF[raw] != null) tariffKey = raw;
        else if (Number(raw) === 1) tariffKey = 'value';
        else if (Number(raw) === 1.35) tariffKey = 'comfort';
        else if (Number(raw) === 1.8) tariffKey = 'power';

        tariffEls.forEach((x) => x.classList.toggle('active', x === el));
        tariffEls.forEach((x) => x.classList.toggle('on', x === el));
        render();
      });
    });

    render();
    return;
  }

  // Вариант 2: классические поля #duration, #count, input[name="tariff"], #total
  const durInput = document.querySelector('#duration');
  const countInput = document.querySelector('#count');
  const totalOut = document.querySelector('#total');
  if (!durInput || !countInput || !totalOut) return;

  function calcClassic() {
    const dur = +durInput.value || 60;
    const count = Math.max(0, +countInput.value || 0);
    const checkedTariff = document.querySelector('input[name="tariff"]:checked');
    const tKey = checkedTariff ? checkedTariff.value : 'comfort';
    const mult = TARIFF[tKey] ?? (Number(tKey) || 1);
    const base = PRICE[dur] ?? 1400;
    const total = Math.round(base * count * mult);
    totalOut.textContent = fmtRub(total);
  }

  document.querySelectorAll('#duration, #count, input[name="tariff"]').forEach((el) => {
    el.addEventListener('input', calcClassic);
    el.addEventListener('change', calcClassic);
  });
  calcClassic();
})();
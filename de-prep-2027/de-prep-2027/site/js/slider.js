'use strict';

(function initSlider() {
  const box = document.querySelector('.slider');
  const track = document.querySelector('.slider__track');
  if (!box || !track) return;

  const slidesCount = track.children.length;
  if (!slidesCount) return;

  const prevBtn = document.querySelector('.slider__prev');
  const nextBtn = document.querySelector('.slider__next');
  const dots = [...document.querySelectorAll('.slider__dot')];

  let index = 0;
  let timer = null;

  function go(i) {
    index = ((i % slidesCount) + slidesCount) % slidesCount;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, k) => {
      d.classList.toggle('active', k === index);
    });
  }

  function startAutoplay() {
    clearInterval(timer);
    timer = setInterval(() => go(index + 1), 4000);
  }

  function pauseAutoplay() {
    clearInterval(timer);
    timer = null;
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => go(index - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => go(index + 1));
  }

  dots.forEach((d, k) => {
    d.addEventListener('click', () => go(k));
  });

  box.addEventListener('mouseenter', pauseAutoplay);
  box.addEventListener('focusin', pauseAutoplay);
  box.addEventListener('mouseleave', startAutoplay);
  box.addEventListener('focusout', (e) => {
    if (!box.contains(e.relatedTarget)) {
      startAutoplay();
    }
  });

  go(0);
  startAutoplay();
})();
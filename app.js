const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  let closeTimer;
  const closeMenu = () => {
    if (!mobileMenu.open || mobileMenu.classList.contains('is-closing')) return;
    mobileMenu.classList.add('is-closing');
    closeTimer = window.setTimeout(() => {
      mobileMenu.open = false;
      mobileMenu.classList.remove('is-closing');
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150);
  };

  mobileMenu.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    if (mobileMenu.open && !mobileMenu.classList.contains('is-closing')) {
      closeMenu();
    } else {
      window.clearTimeout(closeTimer);
      mobileMenu.classList.remove('is-closing');
      mobileMenu.open = true;
    }
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('pointerdown', event => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.open) {
      closeMenu();
      mobileMenu.querySelector('summary').focus();
    }
  });
}

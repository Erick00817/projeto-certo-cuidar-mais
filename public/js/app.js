document.addEventListener('DOMContentLoaded', () => {
  const flash = document.querySelector('.flash');
  if (flash) {
    setTimeout(() => {
      flash.style.transition = '0.35s ease';
      flash.style.opacity = '0';
      flash.style.transform = 'translateY(-6px)';
    }, 3500);
  }
});

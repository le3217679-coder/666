const root = document.documentElement;
const themeButton = document.getElementById('themeButton');
const saveTip = document.getElementById('saveTip');
const menuButton = document.getElementById('menuButton');
const toast = document.getElementById('toast');

const savedTheme = localStorage.getItem('preferred-theme');
const preferredTheme = savedTheme ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

root.dataset.theme = preferredTheme;

themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  localStorage.setItem('preferred-theme', nextTheme);
  themeButton.setAttribute(
    'aria-label',
    nextTheme === 'dark' ? '切换亮色模式' : '切换深色模式'
  );
});

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

saveTip.addEventListener('click', () => {
  showToast('请使用浏览器收藏本页');
});

menuButton.addEventListener('click', () => {
  showToast('“浏览器”读取了剪贴板');
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

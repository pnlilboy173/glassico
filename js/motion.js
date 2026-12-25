// Hiệu ứng khi cuộn: các khối hiện dần lên khi vào màn hình.
// Không phụ thuộc database, nên nếu dữ liệu lỗi thì trang vẫn hiện đủ.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce) {
  let pending = [];
  const add = (el, i = 0) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${Math.min(i, 6) * 80}ms`);
    pending.push(el);
  };

  const main = document.querySelector('main');
  // Các khối ngoài cùng trong main (bỏ khối lồng bên trong khối khác).
  const sections = [...main.querySelectorAll('section')].filter(s => !s.parentElement.closest('section'));
  for (const section of sections.length ? sections : [main]) {
    const box = section.querySelector(':scope > .wrap') || section;
    [...box.children].forEach((child, i) => {
      // Danh sách tĩnh thì cho từng ô hiện lần lượt, còn lại hiện cả khối.
      if (child.matches('ul:not([id]), ol:not([id])')) [...child.children].forEach(add);
      else add(child, i);
    });
  }
  document.querySelectorAll('.site-footer > .wrap').forEach(el => add(el));

  // Khối nào đã chạm 92% chiều cao màn hình (hoặc đã cuộn qua) thì cho hiện.
  let ticking = false;
  const check = () => {
    ticking = false;
    const line = innerHeight * 0.92;
    pending = pending.filter(el => {
      if (el.getBoundingClientRect().top > line) return true;
      el.classList.add('is-visible');
      return false;
    });
    if (!pending.length) {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    }
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  };

  document.documentElement.classList.add('reveal-ready');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  requestAnimationFrame(check);
}

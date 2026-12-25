import { refreshCartCount } from './common.js';
import { sendMessage } from './db.js';

refreshCartCount().catch(console.error);

const form = document.querySelector('#contact-form');
const error = document.querySelector('#contact-error');
const done = document.querySelector('#contact-done');
const button = form.querySelector('button');

form.addEventListener('submit', async event => {
  event.preventDefault();
  error.textContent = done.textContent = '';
  if (!form.checkValidity()) {
    const bad = form.querySelector('input:invalid, select:invalid, textarea:invalid');
    error.textContent = bad.name === 'phone'
      ? 'Số điện thoại cần 10 chữ số và bắt đầu bằng 0.'
      : `Bạn kiểm tra lại ô "${bad.closest('label').firstChild.textContent.trim()}".`;
    bad.focus();
    return;
  }
  const f = Object.fromEntries(new FormData(form));
  button.disabled = true;
  button.textContent = 'Đang gửi…';
  try {
    await sendMessage({ name: f.name.trim(), phone: f.phone.trim(), topic: f.topic, message: f.message.trim() });
    form.reset();
    done.textContent = 'Đã gửi lời nhắn. Cảm ơn bạn!';
  } catch (e) {
    console.error(e);
    error.textContent = 'Chưa gửi được lời nhắn, bạn thử lại sau ít phút.';
  } finally {
    button.disabled = false;
    button.textContent = 'Gửi lời nhắn';
  }
});

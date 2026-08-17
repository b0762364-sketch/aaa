/* ==========================================================================
   AUTO STUDIO — سلوك مشترك لكل الصفحات
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  setupNavToggle();
  setActiveLink();
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
});

function setupNavToggle(){
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(!toggle || !links) return;
  toggle.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
}

function setActiveLink(){
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path) a.classList.add('active');
  });
}

function updateCartBadge(){
  const el = document.querySelector('.cart-count');
  if(!el) return;
  const count = cartCount();
  el.textContent = count;
  el.style.display = count > 0 ? 'flex' : 'none';
}

/* ---------------- التوست ---------------- */
function toast(msg){
  let wrap = document.querySelector('.toast-wrap');
  if(!wrap){
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform='translateY(10px)'; el.style.transition='.3s'; setTimeout(()=>el.remove(), 300); }, 2400);
}

/* ---------------- إضافة إلى السلة (مستخدمة من صفحة السيارات) ---------------- */
function addToCart(carId, qty){
  qty = qty || 1;
  const cart = getCart();
  const existing = cart.find(i => i.id === carId);
  if(existing){ existing.qty += qty; }
  else{ cart.push({ id: carId, qty }); }
  saveCart(cart);
  updateCartBadge();
}

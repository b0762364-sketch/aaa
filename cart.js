/* ==========================================================================
   AUTO STUDIO — منطق صفحة السلة
   ========================================================================== */

const TAX_RATE = 0.14; // ضريبة القيمة المضافة
const DELIVERY_FEE = 15000;

document.addEventListener('DOMContentLoaded', renderCartPage);

function renderCartPage(){
  const section = document.getElementById('cartSection');
  const cart = getCart();

  if(cart.length === 0){
    section.innerHTML = `
      <div class="container">
        <div class="empty-cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <h3>سلتك فارغة حاليًا</h3>
          <p>تصفّح غرفة العرض وأضف السيارة التي تناسبك.</p>
          <a href="cars.html" class="btn btn-ignition">تصفّح السيارات</a>
        </div>
      </div>`;
    return;
  }

  const items = cart.map(i => ({ ...i, car: getCarById(i.id) })).filter(i => i.car);
  const subtotal = items.reduce((s,i) => s + i.car.price * i.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax + DELIVERY_FEE;

  section.innerHTML = `
    <div class="container cart-layout">
      <div class="cart-items">
        ${items.map(i => `
          <div class="cart-item" data-id="${i.id}">
            <div class="cart-item-media">${carSVG(i.car.type, i.car.color)}</div>
            <div>
              <h4 class="cart-item-name">${i.car.name}</h4>
              <div class="cart-item-meta">${i.car.brand} · ${i.car.type} · موديل ${i.car.year}</div>
              <div class="cart-item-price">${formatPrice(i.car.price)} × ${i.qty}</div>
            </div>
            <div class="cart-item-actions">
              <div class="qty-control">
                <button type="button" class="qty-minus">−</button>
                <input type="text" value="${i.qty}" readonly>
                <button type="button" class="qty-plus">+</button>
              </div>
              <button class="remove-btn" type="button">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                إزالة
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="summary-card">
        <h3>ملخص الطلب</h3>
        <div class="summary-row"><span>عدد السيارات</span><b>${items.reduce((s,i)=>s+i.qty,0)}</b></div>
        <div class="summary-row"><span>المجموع الفرعي</span><b>${formatPrice(subtotal)}</b></div>
        <div class="summary-row"><span>الضريبة (14%)</span><b>${formatPrice(tax)}</b></div>
        <div class="summary-row"><span>رسوم التسليم</span><b>${formatPrice(DELIVERY_FEE)}</b></div>
        <div class="summary-total"><span>الإجمالي</span><b>${formatPrice(total)}</b></div>

        <form class="checkout-form" id="checkoutForm">
          <div class="field">
            <label for="fullName">الاسم الكامل</label>
            <input type="text" id="fullName" required placeholder="مثال: أحمد محمد">
          </div>
          <div class="field-row">
            <div class="field">
              <label for="phone">رقم الهاتف</label>
              <input type="tel" id="phone" required placeholder="01xxxxxxxxx" pattern="[0-9+]{8,15}">
            </div>
            <div class="field">
              <label for="city">المدينة</label>
              <input type="text" id="city" required placeholder="القاهرة">
            </div>
          </div>
          <div class="field">
            <label for="address">العنوان بالتفصيل</label>
            <textarea id="address" rows="2" required placeholder="الحي، الشارع، رقم المبنى"></textarea>
          </div>
          <div class="field">
            <label for="payment">طريقة الدفع</label>
            <select id="payment">
              <option value="cash">الدفع عند الاستلام</option>
              <option value="installment">تقسيط بنكي</option>
              <option value="transfer">تحويل بنكي</option>
            </select>
          </div>
          <button type="submit" class="btn btn-ignition btn-block">تأكيد طلب الحجز</button>
        </form>
      </div>
    </div>
  `;

  bindCartItemEvents();
  document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
}

function bindCartItemEvents(){
  document.querySelectorAll('.cart-item').forEach(row => {
    const id = row.dataset.id;
    row.querySelector('.qty-plus').addEventListener('click', () => changeQty(id, 1));
    row.querySelector('.qty-minus').addEventListener('click', () => changeQty(id, -1));
    row.querySelector('.remove-btn').addEventListener('click', () => removeFromCart(id));
  });
}

function changeQty(id, delta){
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if(!item) return;
  item.qty = Math.max(1, Math.min(10, item.qty + delta));
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
}

function removeFromCart(id){
  let cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
  toast('تمت إزالة السيارة من السلة');
}

function handleCheckout(e){
  e.preventDefault();
  const cart = getCart();
  const items = cart.map(i => ({ ...i, car: getCarById(i.id) })).filter(i => i.car);
  const subtotal = items.reduce((s,i) => s + i.car.price * i.qty, 0);
  const total = subtotal + Math.round(subtotal * TAX_RATE) + DELIVERY_FEE;

  const order = {
    id: genId('ord'),
    date: new Date().toISOString(),
    customer: {
      name: document.getElementById('fullName').value,
      phone: document.getElementById('phone').value,
      city: document.getElementById('city').value,
      address: document.getElementById('address').value,
      payment: document.getElementById('payment').value,
    },
    items: items.map(i => ({ id: i.id, name: i.car.name, qty: i.qty, price: i.car.price })),
    total,
    status: 'pending',
  };

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);

  saveCart([]);
  updateCartBadge();
  renderCheckoutSuccess(order);
}

function renderCheckoutSuccess(order){
  const section = document.getElementById('cartSection');
  section.innerHTML = `
    <div class="container">
      <div class="empty-cart">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--volt)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        <h3>تم استلام طلبك بنجاح</h3>
        <p>رقم الطلب <b style="color:var(--chrome);font-family:var(--f-mono);">${order.id}</b> — سيتواصل معك فريقنا خلال 24 ساعة لتأكيد الحجز بإجمالي ${formatPrice(order.total)}.</p>
        <a href="cars.html" class="btn btn-ignition">متابعة التصفح</a>
      </div>
    </div>`;
}

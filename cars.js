/* ==========================================================================
   AUTO STUDIO — منطق صفحة السيارات
   ========================================================================== */

const state = {
  brand: 'الكل',
  type: 'الكل',
  fuel: 'الكل',
  stock: 'الكل',
  maxPrice: 10000000,
  sort: 'default',
};

document.addEventListener('DOMContentLoaded', () => {
  // قراءة الماركة من رابط الفوتر إن وُجد (?brand=...)
  const params = new URLSearchParams(location.search);
  if(params.get('brand')){
    state.brand = params.get('brand');
  }

  buildBrandTabsState();
  bindFilterEvents();
  renderCars();

  document.getElementById('closeModal').addEventListener('click', closeCarModal);
  document.getElementById('carModal').addEventListener('click', (e) => {
    if(e.target.id === 'carModal') closeCarModal();
  });
  document.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeCarModal(); });
});

function buildBrandTabsState(){
  document.querySelectorAll('#brandTabs .type-tab').forEach(btn => {
    if(btn.dataset.brand === state.brand) btn.classList.add('active');
    else btn.classList.remove('active');
  });
}

function bindFilterEvents(){
  document.querySelectorAll('#brandTabs .type-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#brandTabs .type-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.brand = btn.dataset.brand;
      renderCars();
    });
  });

  document.querySelectorAll('#typeChips .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#typeChips .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.type = chip.dataset.type;
      renderCars();
    });
  });

  document.querySelectorAll('input[name="fuel"]').forEach(r => {
    r.addEventListener('change', () => { state.fuel = r.value; renderCars(); });
  });
  document.querySelectorAll('input[name="stock"]').forEach(r => {
    r.addEventListener('change', () => { state.stock = r.value; renderCars(); });
  });

  const priceRange = document.getElementById('priceRange');
  priceRange.addEventListener('input', () => {
    state.maxPrice = Number(priceRange.value);
    document.getElementById('priceVal').textContent = formatPrice(state.maxPrice);
    renderCars();
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderCars();
  });

  document.getElementById('resetFilters').addEventListener('click', () => {
    state.brand='الكل'; state.type='الكل'; state.fuel='الكل'; state.stock='الكل'; state.maxPrice=10000000; state.sort='default';
    document.querySelectorAll('#brandTabs .type-tab').forEach((b,i) => b.classList.toggle('active', i===0));
    document.querySelectorAll('#typeChips .chip').forEach((c,i) => c.classList.toggle('active', i===0));
    document.querySelector('input[name="fuel"][value="الكل"]').checked = true;
    document.querySelector('input[name="stock"][value="الكل"]').checked = true;
    priceRange.value = 10000000;
    document.getElementById('priceVal').textContent = formatPrice(10000000);
    document.getElementById('sortSelect').value = 'default';
    renderCars();
  });
}

function getFilteredCars(){
  let cars = getCars().filter(c => {
    if(state.brand !== 'الكل' && c.brand !== state.brand) return false;
    if(state.type !== 'الكل' && c.type !== state.type) return false;
    if(state.fuel !== 'الكل' && c.fuel !== state.fuel) return false;
    if(state.stock !== 'الكل' && c.stock !== state.stock) return false;
    if(c.price > state.maxPrice) return false;
    return true;
  });

  switch(state.sort){
    case 'price-asc': cars.sort((a,b) => a.price - b.price); break;
    case 'price-desc': cars.sort((a,b) => b.price - a.price); break;
    case 'power-desc': cars.sort((a,b) => b.power - a.power); break;
    case 'year-desc': cars.sort((a,b) => b.year - a.year); break;
  }
  return cars;
}

function renderCars(){
  const grid = document.getElementById('carGrid');
  const cars = getFilteredCars();
  document.getElementById('resultCount').textContent = cars.length;

  if(cars.length === 0){
    grid.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <h4>لا توجد سيارات مطابقة</h4>
        <p>جرّب توسيع نطاق السعر أو تغيير الفلاتر المحددة.</p>
      </div>`;
    return;
  }

  grid.innerHTML = cars.map(car => `
    <div class="car-card" data-id="${car.id}">
      <div class="car-media">
        <span class="car-tag">${car.type}</span>
        <span class="car-stock ${car.stock}">${stockLabel(car.stock)}</span>
        ${carSVG(car.type, car.color)}
      </div>
      <div class="car-body">
        <div>
          <div class="car-brand">${car.brand} · ${car.year}</div>
          <h3 class="car-name">${car.name}</h3>
        </div>
        <div class="car-specs-mini">
          <div><b>${car.power} حصان</b><span>القوة</span></div>
          <div><b>${car.topSpeed} كم/س</b><span>السرعة القصوى</span></div>
          <div><b>${car.seats}</b><span>المقاعد</span></div>
        </div>
        <div class="car-foot">
          <div class="car-price"><span>يبدأ من</span>${formatPrice(car.price)}</div>
          <button class="car-details-btn" aria-label="عرض التفاصيل">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.car-card').forEach(card => {
    card.addEventListener('click', () => openCarModal(card.dataset.id));
  });
}

/* ---------------- نافذة التفاصيل ---------------- */
function openCarModal(carId){
  const car = getCarById(carId);
  if(!car) return;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-media">${carSVG(car.type, car.color)}</div>
    <div class="modal-info">
      <div class="modal-brand">${car.brand}</div>
      <h2 class="modal-name">${car.name}</h2>
      <div class="modal-cat">${car.type} · موديل ${car.year} · <span style="color:${car.stock==='in' ? 'var(--volt)' : 'var(--ignition-2)'}">${stockLabel(car.stock)}</span></div>
      <div class="modal-price"><span>السعر</span>${formatPrice(car.price)}</div>

      <div class="spec-grid">
        <div class="spec-item"><span>المحرك</span><b>${car.engine}</b></div>
        <div class="spec-item"><span>القوة الحصانية</span><b>${car.power} حصان</b></div>
        <div class="spec-item"><span>ناقل الحركة</span><b>${car.transmission}</b></div>
        <div class="spec-item"><span>نوع الوقود</span><b>${car.fuel}</b></div>
        <div class="spec-item"><span>السرعة القصوى</span><b>${car.topSpeed} كم/س</b></div>
        <div class="spec-item"><span>عدد المقاعد</span><b>${car.seats} مقاعد</b></div>
      </div>

      <p class="modal-desc">${car.desc}</p>

      <div class="modal-features">
        ${car.features.map(f => `<span class="feature-pill">${f}</span>`).join('')}
      </div>

      <div class="qty-row">
        <span style="font-size:13.5px;color:var(--chrome-dim);">الكمية</span>
        <div class="qty-control">
          <button type="button" id="qtyMinus">−</button>
          <input type="text" id="qtyInput" value="1" readonly>
          <button type="button" id="qtyPlus">+</button>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-ignition btn-block" id="addToCartBtn" ${car.stock==='out' ? 'disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          إضافة إلى السلة
        </button>
      </div>
    </div>
  `;

  let qty = 1;
  const qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty-1); qtyInput.value = qty; });
  document.getElementById('qtyPlus').addEventListener('click', () => { qty = Math.min(10, qty+1); qtyInput.value = qty; });
  document.getElementById('addToCartBtn').addEventListener('click', () => {
    addToCart(car.id, qty);
    toast(`تمت إضافة ${car.name} إلى السلة`);
  });

  document.getElementById('carModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCarModal(){
  document.getElementById('carModal').classList.remove('open');
  document.body.style.overflow = '';
}

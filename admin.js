/* ==========================================================================
   AUTO STUDIO — منطق لوحة التحكم
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if(isAdminLoggedIn()){
    showAdmin();
  } else {
    showLogin();
  }

  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAdmin(); });

  document.querySelectorAll('.admin-nav button').forEach(btn => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
  });

  document.getElementById('addCarBtn').addEventListener('click', () => openCarForm());
  document.getElementById('closeCarForm').addEventListener('click', closeCarForm);
  document.getElementById('carFormModal').addEventListener('click', (e) => { if(e.target.id==='carFormModal') closeCarForm(); });
  document.getElementById('carForm').addEventListener('submit', handleCarFormSubmit);
  document.getElementById('carSearch').addEventListener('input', renderCarsTable);
});

/* ---------------- تسجيل الدخول ---------------- */
function isAdminLoggedIn(){
  return sessionStorage.getItem(LS_KEYS.admin) === 'true';
}
function handleLogin(e){
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value.trim();
  const err = document.getElementById('loginError');
  if(user === ADMIN_CREDENTIALS.user && pass === ADMIN_CREDENTIALS.pass){
    sessionStorage.setItem(LS_KEYS.admin, 'true');
    err.style.display = 'none';
    showAdmin();
  } else {
    err.style.display = 'block';
  }
}
function logoutAdmin(){
  sessionStorage.removeItem(LS_KEYS.admin);
  showLogin();
}
function showLogin(){
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminBody').style.display = 'none';
}
function showAdmin(){
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminBody').style.display = 'flex';
  switchPanel('overview');
}

/* ---------------- التنقل بين اللوحات ---------------- */
function switchPanel(name){
  document.querySelectorAll('.admin-nav button').forEach(b => b.classList.toggle('active', b.dataset.panel === name));
  document.querySelectorAll('.admin-panel-view').forEach(p => p.style.display = 'none');
  document.getElementById('panel-' + name).style.display = 'block';

  if(name === 'overview') renderOverview();
  if(name === 'cars') renderCarsTable();
  if(name === 'orders') renderOrdersTable();
}

/* ---------------- نظرة عامة ---------------- */
function renderOverview(){
  const cars = getCars();
  const orders = getOrders();
  const totalRevenue = orders.reduce((s,o) => s + o.total, 0);
  const lowStock = cars.filter(c => c.stock === 'low' || c.stock === 'out').length;

  document.getElementById('statGrid').innerHTML = `
    <div class="stat-card">
      <span class="lbl">إجمالي السيارات</span>
      <div class="val">${cars.length}</div>
      <span class="delta up">عبر ${new Set(cars.map(c=>c.brand)).size} ماركات</span>
    </div>
    <div class="stat-card">
      <span class="lbl">إجمالي الطلبات</span>
      <div class="val">${orders.length}</div>
      <span class="delta up">${orders.filter(o=>o.status==='pending').length} قيد الانتظار</span>
    </div>
    <div class="stat-card">
      <span class="lbl">إجمالي الإيرادات</span>
      <div class="val" style="font-size:20px;">${formatPrice(totalRevenue)}</div>
      <span class="delta up">من كل الطلبات</span>
    </div>
    <div class="stat-card">
      <span class="lbl">تنبيه المخزون</span>
      <div class="val">${lowStock}</div>
      <span class="delta down">سيارة تحتاج متابعة</span>
    </div>
  `;

  const recent = orders.slice(0, 5);
  const box = document.getElementById('recentOrdersTable');
  if(recent.length === 0){
    box.innerHTML = `<div class="admin-empty">لا توجد طلبات بعد</div>`;
    return;
  }
  box.innerHTML = `
    <table>
      <thead><tr><th>رقم الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
      <tbody>
        ${recent.map(o => `
          <tr>
            <td style="font-family:var(--f-mono);">${o.id}</td>
            <td>${o.customer.name}</td>
            <td style="font-family:var(--f-mono);">${formatPrice(o.total)}</td>
            <td><span class="badge ${o.status==='pending' ? 'pending' : 'paid'}">${o.status==='pending' ? 'قيد الانتظار' : 'مؤكد'}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

/* ---------------- إدارة السيارات ---------------- */
function renderCarsTable(){
  const q = (document.getElementById('carSearch').value || '').trim();
  const cars = getCars().filter(c => c.name.includes(q) || c.brand.includes(q));
  const body = document.getElementById('carsTableBody');

  if(cars.length === 0){
    body.innerHTML = `<tr><td colspan="6" class="admin-empty">لا توجد نتائج مطابقة</td></tr>`;
    return;
  }

  body.innerHTML = cars.map(car => `
    <tr data-id="${car.id}">
      <td>
        <div class="table-car-cell">
          <div class="table-car-icon">${carSVG(car.type, car.color)}</div>
          <div>
            <div style="font-weight:700;">${car.name}</div>
            <div style="font-size:11.5px;color:var(--chrome-dim);">موديل ${car.year}</div>
          </div>
        </div>
      </td>
      <td>${car.brand}</td>
      <td>${car.type}</td>
      <td style="font-family:var(--f-mono);">${formatPrice(car.price)}</td>
      <td><span class="badge ${car.stock}">${stockLabel(car.stock)}</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn edit-car" aria-label="تعديل"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg></button>
          <button class="icon-btn danger delete-car" aria-label="حذف"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>
        </div>
      </td>
    </tr>
  `).join('');

  body.querySelectorAll('.edit-car').forEach(btn => {
    btn.addEventListener('click', (e) => openCarForm(e.target.closest('tr').dataset.id));
  });
  body.querySelectorAll('.delete-car').forEach(btn => {
    btn.addEventListener('click', (e) => deleteCar(e.target.closest('tr').dataset.id));
  });
}

function deleteCar(id){
  const car = getCarById(id);
  if(!car) return;
  if(!confirm(`هل تريد حذف "${car.name}" نهائيًا من المتجر؟`)) return;
  saveCars(getCars().filter(c => c.id !== id));
  renderCarsTable();
  toast('تم حذف السيارة بنجاح');
}

function openCarForm(id){
  const form = document.getElementById('carForm');
  form.reset();
  if(id){
    const car = getCarById(id);
    document.getElementById('carFormTitle').textContent = 'تعديل بيانات السيارة';
    document.getElementById('carId').value = car.id;
    document.getElementById('fName').value = car.name;
    document.getElementById('fBrand').value = car.brand;
    document.getElementById('fType').value = car.type;
    document.getElementById('fPrice').value = car.price;
    document.getElementById('fYear').value = car.year;
    document.getElementById('fEngine').value = car.engine;
    document.getElementById('fPower').value = car.power;
    document.getElementById('fTopSpeed').value = car.topSpeed;
    document.getElementById('fTransmission').value = car.transmission;
    document.getElementById('fFuel').value = car.fuel;
    document.getElementById('fSeats').value = car.seats;
    document.getElementById('fStock').value = car.stock;
    document.getElementById('fDesc').value = car.desc;
    document.getElementById('fFeatures').value = car.features.join(', ');
  } else {
    document.getElementById('carFormTitle').textContent = 'إضافة سيارة جديدة';
    document.getElementById('carId').value = '';
  }
  document.getElementById('carFormModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCarForm(){
  document.getElementById('carFormModal').classList.remove('open');
  document.body.style.overflow = '';
}

function handleCarFormSubmit(e){
  e.preventDefault();
  const id = document.getElementById('carId').value;
  const brandColors = { 'مرسيدس':'#C9CDD4', 'تويوتا':'#FF6A1F', 'بي إم دبليو':'#22262C', 'كيا':'#8B919C', 'هيونداي':'#3A3F47', 'نيسان':'#2ED8A7' };
  const payload = {
    brand: document.getElementById('fBrand').value,
    name: document.getElementById('fName').value.trim(),
    type: document.getElementById('fType').value,
    price: Number(document.getElementById('fPrice').value),
    year: Number(document.getElementById('fYear').value),
    engine: document.getElementById('fEngine').value.trim(),
    power: Number(document.getElementById('fPower').value),
    topSpeed: Number(document.getElementById('fTopSpeed').value),
    transmission: document.getElementById('fTransmission').value.trim(),
    fuel: document.getElementById('fFuel').value,
    seats: Number(document.getElementById('fSeats').value),
    stock: document.getElementById('fStock').value,
    desc: document.getElementById('fDesc').value.trim(),
    features: document.getElementById('fFeatures').value.split(',').map(s => s.trim()).filter(Boolean),
  };
  payload.color = brandColors[payload.brand] || '#C9CDD4';

  const cars = getCars();
  if(id){
    const idx = cars.findIndex(c => c.id === id);
    if(idx > -1) cars[idx] = { ...cars[idx], ...payload };
  } else {
    cars.unshift({ id: genId('c'), ...payload });
  }
  saveCars(cars);
  closeCarForm();
  renderCarsTable();
  toast(id ? 'تم تحديث بيانات السيارة' : 'تمت إضافة السيارة بنجاح');
}

/* ---------------- الطلبات ---------------- */
function renderOrdersTable(){
  const orders = getOrders();
  const body = document.getElementById('ordersTableBody');
  if(orders.length === 0){
    body.innerHTML = `<tr><td colspan="6" class="admin-empty">لا توجد طلبات بعد</td></tr>`;
    return;
  }
  body.innerHTML = orders.map(o => `
    <tr data-id="${o.id}">
      <td style="font-family:var(--f-mono);">${o.id}</td>
      <td>
        <div style="font-weight:700;">${o.customer.name}</div>
        <div style="font-size:11.5px;color:var(--chrome-dim);">${o.customer.phone}</div>
      </td>
      <td>${o.items.map(i => `${i.name} ×${i.qty}`).join('، ')}</td>
      <td style="font-family:var(--f-mono);">${formatPrice(o.total)}</td>
      <td><span class="badge ${o.status==='pending' ? 'pending' : 'paid'}">${o.status==='pending' ? 'قيد الانتظار' : 'مؤكد'}</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn confirm-order" aria-label="تأكيد الطلب" title="تأكيد">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </button>
          <button class="icon-btn danger delete-order" aria-label="حذف الطلب" title="حذف">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  body.querySelectorAll('.confirm-order').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('tr').dataset.id;
      const orders = getOrders();
      const o = orders.find(x => x.id === id);
      if(o) o.status = 'confirmed';
      saveOrders(orders);
      renderOrdersTable();
      toast('تم تأكيد الطلب');
    });
  });
  body.querySelectorAll('.delete-order').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('tr').dataset.id;
      if(!confirm('هل تريد حذف هذا الطلب؟')) return;
      saveOrders(getOrders().filter(o => o.id !== id));
      renderOrdersTable();
      toast('تم حذف الطلب');
    });
  });
}

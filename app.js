// ===== FONDO SOLIDARIO FAMILIAR — APP.JS =====

// ===== DATOS BASE =====
const MIEMBROS = [
  { id: 1, nombre: "Martha Pabón",       rol: "Presidenta",  iniciales: "MP", color: "#1A3A6E" },
  { id: 2, nombre: "Maria Eugenia Pabón",rol: "Tesorera",    iniciales: "ME", color: "#C0282D" },
  { id: 3, nombre: "Pastora Pabón",      rol: "Fiscal",      iniciales: "PP", color: "#2355A0" },
  { id: 4, nombre: "Karina Rincón",      rol: "Secretaria",  iniciales: "KR", color: "#1D7A4A" }
];

const USUARIOS = [
  { user: "martha",   pass: "fsf2025",  miembroId: 1, admin: true  },
  { user: "maria",    pass: "fsf2025",  miembroId: 2, admin: true  },
  { user: "pastora",  pass: "fsf2025",  miembroId: 3, admin: false },
  { user: "karina",   pass: "fsf2025",  miembroId: 4, admin: false },
  { user: "admin",    pass: "admin123", miembroId: 1, admin: true  }
];

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

// ===== ESTADO GLOBAL =====
let currentUser = null;
let DB = {};

function loadDB() {
  const saved = localStorage.getItem('fsf_db');
  if (saved) {
    DB = JSON.parse(saved);
  } else {
    DB = { aportes: [], onces: [], prestamos: [], pagos: [] };
    seedDemo();
    saveDB();
  }
}

function saveDB() {
  localStorage.setItem('fsf_db', JSON.stringify(DB));
}

function seedDemo() {
  // Aportes demo 2024-2025
  const añosSeed = [2024, 2025];
  let apId = 1;
  añosSeed.forEach(año => {
    const mesMax = año === 2024 ? 12 : 5;
    for (let m = 0; m < mesMax; m++) {
      MIEMBROS.forEach(mem => {
        DB.aportes.push({ id: apId++, miembroId: mem.id, mes: MESES[m], año, valor: 50000, obs: "", fecha: `${año}-${String(m+1).padStart(2,'0')}-05` });
      });
    }
  });

  // Onces demo 2025
  let ocId = 1;
  for (let m = 0; m < 5; m++) {
    MIEMBROS.forEach(mem => {
      if (!(mem.id === 3 && m === 3)) { // Pastora no pagó abril onces
        DB.onces.push({ id: ocId++, miembroId: mem.id, mes: MESES[m], año: 2025, valor: 10000, obs: "", fecha: `2025-${String(m+1).padStart(2,'0')}-10` });
      }
    });
  }

  // Préstamos demo
  DB.prestamos = [
    { id: 1, miembroId: 2, fecha: "2024-03-01", monto: 300000, tasa: 2, cuotas: 12, estado: "pagado", obs: "Gastos personales" },
    { id: 2, miembroId: 4, fecha: "2025-01-15", monto: 500000, tasa: 2, cuotas: 10, estado: "activo", obs: "Educación" }
  ];

  // Pagos demo
  DB.pagos = [
    { id: 1, prestamoId: 2, fecha: "2025-02-15", capital: 43000, interes: 10000, total: 53000, obs: "Cuota 1" },
    { id: 2, prestamoId: 2, fecha: "2025-03-15", capital: 44000, interes: 9140, total: 53140, obs: "Cuota 2" },
    { id: 3, prestamoId: 2, fecha: "2025-04-15", capital: 45000, interes: 8260, total: 53260, obs: "Cuota 3" },
    { id: 4, prestamoId: 2, fecha: "2025-05-15", capital: 46000, interes: 7380, total: 53380, obs: "Cuota 4" }
  ];
}

// ===== UTILIDADES =====
function fmt(n) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n || 0); }
function fmtNum(n) { return new Intl.NumberFormat('es-CO').format(n || 0); }

function getMiembro(id) { return MIEMBROS.find(m => m.id === id); }

function nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; }

function getMes() { return MESES[new Date().getMonth()]; }
function getAño() { return new Date().getFullYear(); }

function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${type}`;
  setTimeout(() => el.className = 'toast', 3000);
}

// ===== LOGIN =====
function handleLogin(e) {
  e.preventDefault();
  const u = document.getElementById('login-user').value.trim().toLowerCase();
  const p = document.getElementById('login-pass').value;
  const usr = USUARIOS.find(x => x.user === u && x.pass === p);
  if (!usr) {
    const err = document.getElementById('login-error');
    err.textContent = 'Usuario o contraseña incorrectos. Intente nuevamente.';
    err.style.display = 'block';
    return;
  }
  currentUser = { ...usr, miembro: getMiembro(usr.miembroId) };
  document.getElementById('login-error').style.display = 'none';
  initApp();
}

function togglePass() {
  const inp = document.getElementById('login-pass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function logout() {
  currentUser = null;
  document.getElementById('login-page').classList.add('active');
  document.getElementById('app-page').classList.remove('active');
  document.getElementById('login-page').style.display = '';
  document.getElementById('app-page').style.display = 'none';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
}

// ===== INIT APP =====
function initApp() {
  document.getElementById('login-page').classList.remove('active');
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('app-page').classList.add('active');
  document.getElementById('app-page').style.display = 'flex';

  const m = currentUser.miembro;
  document.getElementById('sidebar-avatar').textContent = m.iniciales;
  document.getElementById('sidebar-avatar').style.background = m.color;
  document.getElementById('sidebar-name').textContent = m.nombre;
  document.getElementById('sidebar-role').textContent = m.rol;
  document.getElementById('topbar-username').textContent = m.nombre;

  const now = new Date();
  document.getElementById('topbar-date').textContent = now.toLocaleDateString('es-CO', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  populateFilters();
  populateModals();
  renderDashboard();
  renderAportes();
  renderOnces();
  renderPrestamos();
  renderPagos();
  renderAhorros();
  renderMiembros();
  showSection('dashboard', document.querySelector('.nav-item.active'));
}

function populateFilters() {
  const años = [2022, 2023, 2024, 2025, 2026, 2027, 2028];
  ['fil-aporte-year','fil-once-year'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = '<option value="">Todos</option>' + años.map(a => `<option value="${a}" ${a===2025?'selected':''}>${a}</option>`).join('');
  });
}

function populateModals() {
  const opts = MIEMBROS.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('');
  ['ap-miembro','oc-miembro','pr-miembro'].forEach(id => {
    document.getElementById(id).innerHTML = opts;
  });
  // Fechas por defecto
  const hoy = new Date().toISOString().split('T')[0];
  document.getElementById('pr-fecha').value = hoy;
  document.getElementById('pg-fecha').value = hoy;

  // Mes actual
  const mesActual = getMes();
  ['ap-mes','oc-mes'].forEach(id => {
    const sel = document.getElementById(id);
    Array.from(sel.options).forEach(o => { if (o.value === mesActual) o.selected = true; });
  });

  // Filtro miembro préstamos
  const selMiembroPr = document.getElementById('fil-prestamo-miembro');
  selMiembroPr.innerHTML = '<option value="">Todos</option>' + MIEMBROS.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('');
  updatePagoSelects();
}

function updatePagoSelects() {
  const activos = DB.prestamos.filter(p => p.estado === 'activo');
  const sel = document.getElementById('pg-prestamo');
  sel.innerHTML = activos.map(p => {
    const mem = getMiembro(p.miembroId);
    return `<option value="${p.id}">${mem ? mem.nombre : ''} — ${fmt(p.monto)} (${p.fecha})</option>`;
  }).join('') || '<option value="">Sin préstamos activos</option>';
  const selFil = document.getElementById('fil-pago-prestamo');
  selFil.innerHTML = '<option value="">Todos</option>' + DB.prestamos.map(p => {
    const mem = getMiembro(p.miembroId);
    return `<option value="${p.id}">${mem ? mem.nombre : ''} — ${fmt(p.monto)}</option>`;
  }).join('');
}

// ===== SIDEBAR / NAVIGATION =====
function showSection(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`sec-${name}`).classList.add('active');
  if (el) el.classList.add('active');
  const titles = { dashboard:'Dashboard', aportes:'Aportes Mensuales', onces:'Pago de Onces', prestamos:'Préstamos', pagos:'Pagos de Cuotas', ahorros:'Ahorro Consolidado', miembros:'Miembros', reportes:'Reportes' };
  document.getElementById('topbar-title').textContent = titles[name] || name;
  if (window.innerWidth < 900) document.getElementById('sidebar').classList.remove('open');
  return false;
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

// ===== MODALS =====
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function closeModalOut(e, id) { if (e.target.id === id) closeModal(id); }

// ===== DASHBOARD =====
function renderDashboard() {
  const totalAportes = DB.aportes.reduce((s, a) => s + (a.valor || 0), 0);
  const totalOnces = DB.onces.reduce((s, o) => s + (o.valor || 0), 0);
  const prestamosActivos = DB.prestamos.filter(p => p.estado === 'activo');
  const totalPrestado = prestamosActivos.reduce((s, p) => s + (p.monto || 0), 0);
  const totalPagos = DB.pagos.reduce((s, p) => s + (p.capital || 0), 0);
  const totalIntereses = DB.pagos.reduce((s, p) => s + (p.interes || 0), 0);
  const saldoFondo = totalAportes + totalOnces + totalIntereses - totalPrestado + totalPagos;

  const mesActual = getMes();
  const añoActual = getAño();
  const aportesEste = DB.aportes.filter(a => a.mes === mesActual && a.año === añoActual);
  const pagaron = [...new Set(aportesEste.map(a => a.miembroId))];
  const noPagaron = MIEMBROS.filter(m => !pagaron.includes(m.id));

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card blue">
      <div class="stat-label">Total Aportes Acumulados</div>
      <div class="stat-value blue">${fmt(totalAportes)}</div>
      <div class="stat-sub">${DB.aportes.length} registros</div>
    </div>
    <div class="stat-card green">
      <div class="stat-label">Saldo Estimado del Fondo</div>
      <div class="stat-value green">${fmt(saldoFondo)}</div>
      <div class="stat-sub">Aportes + Intereses − Préstamos</div>
    </div>
    <div class="stat-card red">
      <div class="stat-label">Préstamos Activos</div>
      <div class="stat-value red">${fmt(totalPrestado)}</div>
      <div class="stat-sub">${prestamosActivos.length} préstamo(s) vigente(s)</div>
    </div>
    <div class="stat-card orange">
      <div class="stat-label">Intereses Recaudados</div>
      <div class="stat-value" style="color:#D46B08">${fmt(totalIntereses)}</div>
      <div class="stat-sub">Total histórico de intereses</div>
    </div>
  `;

  // Estado aportes mes actual
  document.getElementById('aportes-status').innerHTML = `
    <p style="font-size:0.82rem;color:#6B7280;margin-bottom:0.8rem"><strong>${mesActual} ${añoActual}</strong></p>
    ${MIEMBROS.map(m => {
      const pago = pagaron.includes(m.id);
      const a = aportesEste.find(x => x.miembroId === m.id);
      return `<div class="movement-item">
        <div class="user-avatar" style="background:${m.color};width:32px;height:32px;font-size:0.7rem;flex-shrink:0">${m.iniciales}</div>
        <div class="movement-info">
          <div class="movement-desc">${m.nombre}</div>
          <div class="movement-date">${m.rol}</div>
        </div>
        ${pago
          ? `<span class="badge badge-green">✓ Pagó ${fmt(a.valor)}</span>`
          : `<span class="badge badge-red">✗ Pendiente</span>`}
      </div>`;
    }).join('')}
  `;

  // Préstamos activos
  const loanHtml = prestamosActivos.length === 0
    ? '<div class="empty-state"><div class="empty-icon">✅</div><p>No hay préstamos activos</p></div>'
    : prestamosActivos.map(p => {
        const mem = getMiembro(p.miembroId);
        const pagosP = DB.pagos.filter(x => x.prestamoId === p.id);
        const capitalPagado = pagosP.reduce((s, x) => s + (x.capital || 0), 0);
        const saldo = p.monto - capitalPagado;
        const pct = Math.round((capitalPagado / p.monto) * 100);
        return `<div style="margin-bottom:1rem">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem">
            <span style="font-weight:700;font-size:0.88rem">${mem ? mem.nombre : ''}</span>
            <span style="font-size:0.82rem;color:#6B7280">Saldo: ${fmt(saldo)}</span>
          </div>
          <div style="background:#F0F0F0;border-radius:20px;height:8px;overflow:hidden">
            <div style="width:${pct}%;background:var(--rojo);height:100%;border-radius:20px;transition:width 0.5s"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#6B7280;margin-top:0.2rem">
            <span>Pagado: ${fmt(capitalPagado)} (${pct}%)</span>
            <span>${p.cuotas} cuotas — ${p.tasa}% mes</span>
          </div>
        </div>`;
      }).join('');
  document.getElementById('loans-status').innerHTML = loanHtml;

  // Movimientos recientes
  const movs = [
    ...DB.aportes.map(a => ({ tipo: 'aporte', fecha: a.fecha, desc: `Aporte de ${getMiembro(a.miembroId)?.nombre}`, valor: a.valor, color: 'green', icono: '💰' })),
    ...DB.onces.map(o => ({ tipo: 'once', fecha: o.fecha, desc: `Onces de ${getMiembro(o.miembroId)?.nombre}`, valor: o.valor, color: 'blue', icono: '☕' })),
    ...DB.pagos.map(p => ({ tipo: 'pago', fecha: p.fecha, desc: `Pago cuota — ${getMiembro(DB.prestamos.find(x=>x.id===p.prestamoId)?.miembroId)?.nombre}`, valor: p.total, color: 'green', icono: '📝' })),
    ...DB.prestamos.map(pr => ({ tipo: 'prestamo', fecha: pr.fecha, desc: `Préstamo a ${getMiembro(pr.miembroId)?.nombre}`, valor: -pr.monto, color: 'red', icono: '🏦' }))
  ].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).slice(0, 10);

  document.getElementById('recent-movements').innerHTML = movs.length === 0
    ? '<div class="empty-state">Sin movimientos aún</div>'
    : movs.map(mv => `
      <div class="movement-item">
        <div class="movement-icon ${mv.color}">${mv.icono}</div>
        <div class="movement-info">
          <div class="movement-desc">${mv.desc}</div>
          <div class="movement-date">${formatFecha(mv.fecha)}</div>
        </div>
        <div class="movement-amount ${mv.valor < 0 ? 'neg' : 'pos'}">${fmt(Math.abs(mv.valor))}</div>
      </div>`).join('');
}

function formatFecha(f) {
  if (!f) return '';
  try {
    const d = new Date(f + 'T12:00:00');
    return d.toLocaleDateString('es-CO', { year:'numeric', month:'short', day:'numeric' });
  } catch { return f; }
}

// ===== APORTES =====
function renderAportes() {
  const año = document.getElementById('fil-aporte-year').value;
  const mes = document.getElementById('fil-aporte-mes').value;
  let data = DB.aportes;
  if (año) data = data.filter(a => String(a.año) === String(año));
  if (mes) data = data.filter(a => a.mes === mes);
  data = data.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const total = data.reduce((s, a) => s + (a.valor || 0), 0);

  if (data.length === 0) {
    document.getElementById('table-aportes').innerHTML = `<div class="empty-state"><div class="empty-icon">💰</div><p>No hay aportes registrados con estos filtros</p></div>`;
    return;
  }

  document.getElementById('table-aportes').innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>#</th><th>Miembro</th><th>Cargo</th><th>Mes</th><th>Año</th><th>Valor</th><th>Fecha</th><th>Obs.</th><th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${data.map((a, i) => {
          const m = getMiembro(a.miembroId);
          return `<tr>
            <td>${i + 1}</td>
            <td><div style="display:flex;align-items:center;gap:0.5rem">
              <div class="user-avatar" style="background:${m?.color};width:28px;height:28px;font-size:0.65rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;flex-shrink:0">${m?.iniciales}</div>
              ${m?.nombre || '—'}
            </div></td>
            <td><span class="badge badge-blue">${m?.rol || ''}</span></td>
            <td>${a.mes}</td>
            <td>${a.año}</td>
            <td><strong>${fmt(a.valor)}</strong></td>
            <td>${formatFecha(a.fecha)}</td>
            <td style="max-width:120px;overflow:hidden;text-overflow:ellipsis">${a.obs || '—'}</td>
            <td><button class="btn-sm btn-danger" onclick="deleteAporte(${a.id})">Eliminar</button></td>
          </tr>`;
        }).join('')}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="5">TOTAL</td>
          <td>${fmt(total)}</td>
          <td colspan="3">${data.length} registros</td>
        </tr>
      </tfoot>
    </table>
  `;
}

function saveAporte() {
  const miembroId = parseInt(document.getElementById('ap-miembro').value);
  const mes = document.getElementById('ap-mes').value;
  const año = parseInt(document.getElementById('ap-año').value);
  const valor = parseFloat(document.getElementById('ap-valor').value);
  const obs = document.getElementById('ap-obs').value.trim();
  if (!miembroId || !mes || !año || isNaN(valor) || valor <= 0) { toast('Complete todos los campos correctamente', 'error'); return; }
  const existe = DB.aportes.find(a => a.miembroId === miembroId && a.mes === mes && a.año === año);
  if (existe) { toast('Ya existe un aporte de este miembro para ese mes y año', 'error'); return; }
  DB.aportes.push({ id: nextId(DB.aportes), miembroId, mes, año, valor, obs, fecha: `${año}-${String(MESES.indexOf(mes)+1).padStart(2,'0')}-05` });
  saveDB();
  closeModal('modal-aporte');
  renderAportes();
  renderDashboard();
  toast('Aporte registrado exitosamente ✓');
}

function deleteAporte(id) {
  if (!confirm('¿Eliminar este aporte?')) return;
  DB.aportes = DB.aportes.filter(a => a.id !== id);
  saveDB();
  renderAportes();
  renderDashboard();
  toast('Aporte eliminado');
}

// ===== ONCES =====
function renderOnces() {
  const año = document.getElementById('fil-once-year').value;
  const mes = document.getElementById('fil-once-mes').value;
  let data = DB.onces;
  if (año) data = data.filter(o => String(o.año) === String(año));
  if (mes) data = data.filter(o => o.mes === mes);
  data = data.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const total = data.reduce((s, o) => s + (o.valor || 0), 0);

  if (data.length === 0) {
    document.getElementById('table-onces').innerHTML = `<div class="empty-state"><div class="empty-icon">☕</div><p>No hay pagos de onces registrados</p></div>`;
    return;
  }

  document.getElementById('table-onces').innerHTML = `
    <table class="data-table">
      <thead><tr><th>#</th><th>Miembro</th><th>Mes</th><th>Año</th><th>Valor</th><th>Fecha</th><th>Obs.</th><th>Acciones</th></tr></thead>
      <tbody>
        ${data.map((o, i) => {
          const m = getMiembro(o.miembroId);
          return `<tr>
            <td>${i+1}</td>
            <td><div style="display:flex;align-items:center;gap:0.5rem">
              <div class="user-avatar" style="background:${m?.color};width:28px;height:28px;font-size:0.65rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700">${m?.iniciales}</div>
              ${m?.nombre}
            </div></td>
            <td>${o.mes}</td><td>${o.año}</td>
            <td><strong>${fmt(o.valor)}</strong></td>
            <td>${formatFecha(o.fecha)}</td>
            <td>${o.obs || '—'}</td>
            <td><button class="btn-sm btn-danger" onclick="deleteOnce(${o.id})">Eliminar</button></td>
          </tr>`;
        }).join('')}
      </tbody>
      <tfoot><tr><td colspan="4">TOTAL</td><td>${fmt(total)}</td><td colspan="3">${data.length} registros</td></tr></tfoot>
    </table>
  `;
}

function saveOnce() {
  const miembroId = parseInt(document.getElementById('oc-miembro').value);
  const mes = document.getElementById('oc-mes').value;
  const año = parseInt(document.getElementById('oc-año').value);
  const valor = parseFloat(document.getElementById('oc-valor').value);
  const obs = document.getElementById('oc-obs').value.trim();
  if (!miembroId || !mes || !año || isNaN(valor) || valor <= 0) { toast('Complete todos los campos', 'error'); return; }
  DB.onces.push({ id: nextId(DB.onces), miembroId, mes, año, valor, obs, fecha: `${año}-${String(MESES.indexOf(mes)+1).padStart(2,'0')}-10` });
  saveDB();
  closeModal('modal-once');
  renderOnces();
  renderDashboard();
  toast('Pago de onces registrado ✓');
}

function deleteOnce(id) {
  if (!confirm('¿Eliminar este pago de onces?')) return;
  DB.onces = DB.onces.filter(o => o.id !== id);
  saveDB();
  renderOnces();
  renderDashboard();
  toast('Registro eliminado');
}

// ===== PRÉSTAMOS =====
function renderPrestamos() {
  const estado = document.getElementById('fil-prestamo-estado').value;
  const miembroId = document.getElementById('fil-prestamo-miembro').value;
  let data = DB.prestamos;
  if (estado) data = data.filter(p => p.estado === estado);
  if (miembroId) data = data.filter(p => String(p.miembroId) === String(miembroId));
  data = data.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  if (data.length === 0) {
    document.getElementById('table-prestamos').innerHTML = `<div class="empty-state"><div class="empty-icon">🏦</div><p>No hay préstamos registrados</p></div>`;
    return;
  }

  document.getElementById('table-prestamos').innerHTML = `
    <table class="data-table">
      <thead><tr><th>#</th><th>Miembro</th><th>Fecha</th><th>Monto</th><th>Tasa</th><th>Cuotas</th><th>Capital Pagado</th><th>Saldo</th><th>Estado</th><th>Obs.</th><th>Acc.</th></tr></thead>
      <tbody>
        ${data.map((p, i) => {
          const m = getMiembro(p.miembroId);
          const pagosP = DB.pagos.filter(x => x.prestamoId === p.id);
          const capitalPagado = pagosP.reduce((s, x) => s + (x.capital || 0), 0);
          const saldo = p.monto - capitalPagado;
          return `<tr>
            <td>${i+1}</td>
            <td>${m?.nombre}</td>
            <td>${formatFecha(p.fecha)}</td>
            <td><strong>${fmt(p.monto)}</strong></td>
            <td>${p.tasa}%</td>
            <td>${p.cuotas}</td>
            <td>${fmt(capitalPagado)}</td>
            <td><strong>${fmt(saldo)}</strong></td>
            <td><span class="badge ${p.estado==='activo'?'badge-orange':'badge-green'}">${p.estado==='activo'?'Activo':'Pagado'}</span></td>
            <td style="max-width:100px;overflow:hidden;text-overflow:ellipsis">${p.obs||'—'}</td>
            <td>
              <button class="btn-sm btn-edit" onclick="toggleEstadoPrestamo(${p.id})">${p.estado==='activo'?'Cerrar':'Activar'}</button>
              <button class="btn-sm btn-danger" onclick="deletePrestamo(${p.id})" style="margin-top:2px">Elim.</button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  `;
}

function savePrestamo() {
  const miembroId = parseInt(document.getElementById('pr-miembro').value);
  const fecha = document.getElementById('pr-fecha').value;
  const monto = parseFloat(document.getElementById('pr-monto').value);
  const tasa = parseFloat(document.getElementById('pr-tasa').value);
  const cuotas = parseInt(document.getElementById('pr-cuotas').value);
  const estado = document.getElementById('pr-estado').value;
  const obs = document.getElementById('pr-obs').value.trim();
  if (!miembroId || !fecha || isNaN(monto) || monto <= 0 || isNaN(tasa) || isNaN(cuotas)) { toast('Complete todos los campos correctamente', 'error'); return; }
  DB.prestamos.push({ id: nextId(DB.prestamos), miembroId, fecha, monto, tasa, cuotas, estado, obs });
  saveDB();
  closeModal('modal-prestamo');
  renderPrestamos();
  renderDashboard();
  updatePagoSelects();
  toast('Préstamo registrado exitosamente ✓');
}

function toggleEstadoPrestamo(id) {
  const p = DB.prestamos.find(x => x.id === id);
  if (!p) return;
  p.estado = p.estado === 'activo' ? 'pagado' : 'activo';
  saveDB();
  renderPrestamos();
  renderDashboard();
  updatePagoSelects();
  toast(`Préstamo marcado como ${p.estado}`);
}

function deletePrestamo(id) {
  if (!confirm('¿Eliminar este préstamo y todos sus pagos?')) return;
  DB.prestamos = DB.prestamos.filter(p => p.id !== id);
  DB.pagos = DB.pagos.filter(p => p.prestamoId !== id);
  saveDB();
  renderPrestamos();
  renderPagos();
  renderDashboard();
  updatePagoSelects();
  toast('Préstamo eliminado');
}

// ===== PAGOS =====
function updatePagoInfo() {
  const id = parseInt(document.getElementById('pg-prestamo').value);
  const p = DB.prestamos.find(x => x.id === id);
  const info = document.getElementById('pg-info');
  if (!p) { info.style.display = 'none'; return; }
  const pagosP = DB.pagos.filter(x => x.prestamoId === id);
  const capitalPagado = pagosP.reduce((s, x) => s + (x.capital || 0), 0);
  const saldo = p.monto - capitalPagado;
  const interesMes = Math.round(saldo * (p.tasa / 100));
  const mem = getMiembro(p.miembroId);
  info.style.display = 'block';
  info.innerHTML = `<strong>${mem?.nombre}</strong> — Saldo capital: <strong>${fmt(saldo)}</strong> | Interés estimado mes: <strong>${fmt(interesMes)}</strong> | Cuotas pagadas: ${pagosP.length} de ${p.cuotas}`;
  document.getElementById('pg-interes').value = interesMes;
  updateTotalPago();
}

function updateTotalPago() {
  const cap = parseFloat(document.getElementById('pg-capital').value) || 0;
  const inte = parseFloat(document.getElementById('pg-interes').value) || 0;
  document.getElementById('pg-total').value = cap + inte;
}

function renderPagos() {
  const prestamoId = document.getElementById('fil-pago-prestamo').value;
  let data = DB.pagos;
  if (prestamoId) data = data.filter(p => String(p.prestamoId) === String(prestamoId));
  data = data.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const totalCap = data.reduce((s, p) => s + (p.capital || 0), 0);
  const totalInt = data.reduce((s, p) => s + (p.interes || 0), 0);
  const totalTot = data.reduce((s, p) => s + (p.total || 0), 0);

  if (data.length === 0) {
    document.getElementById('table-pagos').innerHTML = `<div class="empty-state"><div class="empty-icon">📝</div><p>No hay pagos registrados</p></div>`;
    return;
  }

  document.getElementById('table-pagos').innerHTML = `
    <table class="data-table">
      <thead><tr><th>#</th><th>Miembro</th><th>Fecha</th><th>Abono Capital</th><th>Intereses</th><th>Total Pago</th><th>Obs.</th><th>Acc.</th></tr></thead>
      <tbody>
        ${data.map((p, i) => {
          const pr = DB.prestamos.find(x => x.id === p.prestamoId);
          const mem = getMiembro(pr?.miembroId);
          return `<tr>
            <td>${i+1}</td>
            <td>${mem?.nombre || '—'}</td>
            <td>${formatFecha(p.fecha)}</td>
            <td>${fmt(p.capital)}</td>
            <td><span class="badge badge-orange">${fmt(p.interes)}</span></td>
            <td><strong>${fmt(p.total)}</strong></td>
            <td>${p.obs || '—'}</td>
            <td><button class="btn-sm btn-danger" onclick="deletePago(${p.id})">Elim.</button></td>
          </tr>`;
        }).join('')}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="3">TOTALES</td>
          <td>${fmt(totalCap)}</td>
          <td>${fmt(totalInt)}</td>
          <td>${fmt(totalTot)}</td>
          <td colspan="2">${data.length} pagos</td>
        </tr>
      </tfoot>
    </table>
  `;
}

function savePago() {
  const prestamoId = parseInt(document.getElementById('pg-prestamo').value);
  const fecha = document.getElementById('pg-fecha').value;
  const capital = parseFloat(document.getElementById('pg-capital').value) || 0;
  const interes = parseFloat(document.getElementById('pg-interes').value) || 0;
  const total = capital + interes;
  const obs = document.getElementById('pg-obs').value.trim();
  if (!prestamoId || !fecha || total <= 0) { toast('Complete los campos correctamente', 'error'); return; }
  DB.pagos.push({ id: nextId(DB.pagos), prestamoId, fecha, capital, interes, total, obs });
  saveDB();
  closeModal('modal-pago');
  renderPagos();
  renderPrestamos();
  renderDashboard();
  document.getElementById('pg-capital').value = '';
  document.getElementById('pg-interes').value = '';
  document.getElementById('pg-total').value = '';
  document.getElementById('pg-info').style.display = 'none';
  toast('Pago registrado exitosamente ✓');
}

function deletePago(id) {
  if (!confirm('¿Eliminar este pago?')) return;
  DB.pagos = DB.pagos.filter(p => p.id !== id);
  saveDB();
  renderPagos();
  renderPrestamos();
  renderDashboard();
  toast('Pago eliminado');
}

// ===== AHORRO CONSOLIDADO =====
function renderAhorros() {
  const años = [2022, 2023, 2024, 2025];
  // Calcular por miembro y año
  const totalGlobal = { aportes: 0, onces: 0, intereses: 0, total: 0 };

  const rows = MIEMBROS.map(m => {
    const row = { miembro: m, años: {} };
    let totalMiembro = 0;
    años.forEach(año => {
      const ap = DB.aportes.filter(a => a.miembroId === m.id && a.año === año).reduce((s, a) => s + a.valor, 0);
      const oc = DB.onces.filter(o => o.miembroId === m.id && o.año === año).reduce((s, o) => s + o.valor, 0);
      row.años[año] = { aportes: ap, onces: oc, total: ap + oc };
      totalMiembro += ap + oc;
    });
    row.total = totalMiembro;
    return row;
  });

  // Stats cards ahorro
  const totAportesTodos = DB.aportes.reduce((s, a) => s + a.valor, 0);
  const totOncesTodos = DB.onces.reduce((s, o) => s + o.valor, 0);
  const totInteres = DB.pagos.reduce((s, p) => s + (p.interes || 0), 0);
  const grandTotal = totAportesTodos + totOncesTodos + totInteres;

  document.getElementById('ahorro-cards').innerHTML = `
    <div class="stat-card blue"><div class="stat-label">Total Aportes</div><div class="stat-value blue">${fmt(totAportesTodos)}</div><div class="stat-sub">Histórico acumulado</div></div>
    <div class="stat-card green"><div class="stat-label">Total Onces</div><div class="stat-value green">${fmt(totOncesTodos)}</div><div class="stat-sub">Histórico acumulado</div></div>
    <div class="stat-card orange"><div class="stat-label">Intereses Cobrados</div><div class="stat-value" style="color:#D46B08">${fmt(totInteres)}</div><div class="stat-sub">De préstamos</div></div>
    <div class="stat-card red"><div class="stat-label">Gran Total Fondo</div><div class="stat-value red">${fmt(grandTotal)}</div><div class="stat-sub">Aportes + Onces + Intereses</div></div>
  `;

  // Tabla
  document.getElementById('table-ahorros').innerHTML = `
    <div style="overflow-x:auto">
    <table class="ahorro-table">
      <thead>
        <tr>
          <th rowspan="2" style="text-align:left">Miembro</th>
          ${años.map(a => `<th colspan="3">${a}</th>`).join('')}
          <th rowspan="2">TOTAL</th>
        </tr>
        <tr>
          ${años.map(() => '<th>Aportes</th><th>Onces</th><th>Subtotal</th>').join('')}
        </tr>
      </thead>
      <tbody>
        ${rows.map(row => `
          <tr>
            <td class="nombre-col" style="text-align:left">
              <div style="display:flex;align-items:center;gap:0.5rem">
                <div class="user-avatar" style="background:${row.miembro.color};width:28px;height:28px;font-size:0.65rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;flex-shrink:0">${row.miembro.iniciales}</div>
                ${row.miembro.nombre}
              </div>
            </td>
            ${años.map(año => `
              <td>${fmt(row.años[año]?.aportes || 0)}</td>
              <td>${fmt(row.años[año]?.onces || 0)}</td>
              <td><strong>${fmt(row.años[año]?.total || 0)}</strong></td>
            `).join('')}
            <td><strong style="color:var(--rojo)">${fmt(row.total)}</strong></td>
          </tr>
        `).join('')}
      </tbody>
      <tfoot>
        <tr>
          <td style="text-align:left">TOTALES</td>
          ${años.map(año => {
            const ap = rows.reduce((s, r) => s + (r.años[año]?.aportes || 0), 0);
            const oc = rows.reduce((s, r) => s + (r.años[año]?.onces || 0), 0);
            return `<td>${fmt(ap)}</td><td>${fmt(oc)}</td><td>${fmt(ap+oc)}</td>`;
          }).join('')}
          <td>${fmt(rows.reduce((s, r) => s + r.total, 0))}</td>
        </tr>
      </tfoot>
    </table>
    </div>
  `;
}

// ===== MIEMBROS =====
function renderMiembros() {
  document.getElementById('miembros-cards').innerHTML = MIEMBROS.map(m => {
    const totalAportes = DB.aportes.filter(a => a.miembroId === m.id).reduce((s, a) => s + a.valor, 0);
    const totalOnces = DB.onces.filter(o => o.miembroId === m.id).reduce((s, o) => s + o.valor, 0);
    const mesesAportados = DB.aportes.filter(a => a.miembroId === m.id).length;
    const prestamosM = DB.prestamos.filter(p => p.miembroId === m.id && p.estado === 'activo').length;
    return `
      <div class="member-card">
        <div class="member-avatar" style="background:${m.color}">${m.iniciales}</div>
        <div class="member-name">${m.nombre}</div>
        <div class="member-role">${m.rol}</div>
        <div class="member-stats">
          <div class="member-stat">
            <div class="member-stat-label">Aportes</div>
            <div class="member-stat-value">${fmt(totalAportes)}</div>
          </div>
          <div class="member-stat">
            <div class="member-stat-label">Onces</div>
            <div class="member-stat-value">${fmt(totalOnces)}</div>
          </div>
          <div class="member-stat">
            <div class="member-stat-label">Meses aportados</div>
            <div class="member-stat-value">${mesesAportados}</div>
          </div>
          <div class="member-stat">
            <div class="member-stat-label">Préstamos activos</div>
            <div class="member-stat-value">${prestamosM}</div>
          </div>
        </div>
        <div style="margin-top:1rem;font-size:0.8rem;color:#6B7280">Total acumulado: <strong style="color:var(--azul)">${fmt(totalAportes + totalOnces)}</strong></div>
      </div>
    `;
  }).join('');
}

// ===== REPORTES =====
function printReport(tipo) {
  const out = document.getElementById('report-output');
  const fecha = new Date().toLocaleDateString('es-CO', { year:'numeric', month:'long', day:'numeric' });

  let content = '';
  const logoSvg = `<svg viewBox="0 0 50 50" width="48" height="48"><polygon points="25,3 47,14 47,36 25,47 3,36 3,14" fill="#C0282D" stroke="#fff" stroke-width="1.5"/><text x="25" y="20" text-anchor="middle" fill="white" font-size="5.5" font-family="Lato" font-weight="700">FSF</text><text x="25" y="28" text-anchor="middle" fill="white" font-size="4" font-family="Lato">FONDO</text><text x="25" y="35" text-anchor="middle" fill="white" font-size="3.5" font-family="Lato">SOLIDARIO</text></svg>`;

  if (tipo === 'aportes') {
    const total = DB.aportes.reduce((s, a) => s + a.valor, 0);
    content = `
      <h3>Informe de Aportes Mensuales</h3>
      <p style="color:#6B7280;margin-bottom:1rem">Total registros: ${DB.aportes.length} — Total acumulado: <strong>${fmt(total)}</strong></p>
      <table class="data-table" style="margin-top:0.5rem">
        <thead><tr><th>Miembro</th><th>Mes</th><th>Año</th><th>Valor</th><th>Fecha</th></tr></thead>
        <tbody>${DB.aportes.sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(a=>`
          <tr><td>${getMiembro(a.miembroId)?.nombre}</td><td>${a.mes}</td><td>${a.año}</td><td>${fmt(a.valor)}</td><td>${formatFecha(a.fecha)}</td></tr>`).join('')}
        </tbody>
        <tfoot><tr><td colspan="3">TOTAL</td><td colspan="2">${fmt(total)}</td></tr></tfoot>
      </table>`;
  } else if (tipo === 'prestamos') {
    content = `
      <h3>Informe de Préstamos</h3>
      <table class="data-table" style="margin-top:0.5rem">
        <thead><tr><th>Miembro</th><th>Fecha</th><th>Monto</th><th>Tasa</th><th>Cuotas</th><th>Capital Pagado</th><th>Saldo</th><th>Estado</th></tr></thead>
        <tbody>${DB.prestamos.map(p=>{
          const cap = DB.pagos.filter(x=>x.prestamoId===p.id).reduce((s,x)=>s+x.capital,0);
          return `<tr><td>${getMiembro(p.miembroId)?.nombre}</td><td>${formatFecha(p.fecha)}</td><td>${fmt(p.monto)}</td><td>${p.tasa}%</td><td>${p.cuotas}</td><td>${fmt(cap)}</td><td>${fmt(p.monto-cap)}</td><td>${p.estado}</td></tr>`;
        }).join('')}</tbody>
      </table>`;
  } else if (tipo === 'ahorros') {
    const años = [2022, 2023, 2024, 2025];
    content = `
      <h3>Ahorro Consolidado — Proyección 4 Años</h3>
      <table class="ahorro-table" style="margin-top:0.5rem">
        <thead>
          <tr><th style="text-align:left">Miembro</th>${años.map(a=>`<th>${a}</th>`).join('')}<th>TOTAL</th></tr>
        </thead>
        <tbody>${MIEMBROS.map(m=>{
          const tots = años.map(año=>DB.aportes.filter(a=>a.miembroId===m.id&&a.año===año).reduce((s,a)=>s+a.valor,0)+DB.onces.filter(o=>o.miembroId===m.id&&o.año===año).reduce((s,o)=>s+o.valor,0));
          const total = tots.reduce((s,t)=>s+t,0);
          return `<tr><td class="nombre-col" style="text-align:left">${m.nombre} (${m.rol})</td>${tots.map(t=>`<td>${fmt(t)}</td>`).join('')}<td><strong>${fmt(total)}</strong></td></tr>`;
        }).join('')}</tbody>
        <tfoot><tr><td style="text-align:left">TOTAL</td>${años.map(año=>{
          const t = DB.aportes.filter(a=>a.año===año).reduce((s,a)=>s+a.valor,0)+DB.onces.filter(o=>o.año===año).reduce((s,o)=>s+o.valor,0);
          return `<td>${fmt(t)}</td>`;
        }).join('')}<td>${fmt(DB.aportes.reduce((s,a)=>s+a.valor,0)+DB.onces.reduce((s,o)=>s+o.valor,0))}</td></tr></tfoot>
      </table>`;
  } else if (tipo === 'financiero') {
    const tAp = DB.aportes.reduce((s,a)=>s+a.valor,0);
    const tOc = DB.onces.reduce((s,o)=>s+o.valor,0);
    const tInt = DB.pagos.reduce((s,p)=>s+p.interes,0);
    const tCap = DB.pagos.reduce((s,p)=>s+p.capital,0);
    const tPr = DB.prestamos.filter(p=>p.estado==='activo').reduce((s,p)=>s+p.monto,0);
    const capPendiente = tPr - tCap;
    const ingresos = tAp + tOc + tInt;
    content = `
      <h3>Informe Financiero General</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1rem">
        <div style="background:#F4F5F8;border-radius:10px;padding:1rem">
          <strong style="color:#1A3A6E">INGRESOS</strong>
          <table style="width:100%;margin-top:0.5rem;font-size:0.88rem"><tbody>
            <tr><td>Aportes mensuales</td><td style="text-align:right"><strong>${fmt(tAp)}</strong></td></tr>
            <tr><td>Pagos de onces</td><td style="text-align:right"><strong>${fmt(tOc)}</strong></td></tr>
            <tr><td>Intereses cobrados</td><td style="text-align:right"><strong>${fmt(tInt)}</strong></td></tr>
            <tr style="border-top:2px solid #E0E4EC"><td><strong>TOTAL INGRESOS</strong></td><td style="text-align:right"><strong style="color:var(--verde)">${fmt(ingresos)}</strong></td></tr>
          </tbody></table>
        </div>
        <div style="background:#F4F5F8;border-radius:10px;padding:1rem">
          <strong style="color:#C0282D">PRÉSTAMOS</strong>
          <table style="width:100%;margin-top:0.5rem;font-size:0.88rem"><tbody>
            <tr><td>Capital en préstamos activos</td><td style="text-align:right"><strong>${fmt(tPr)}</strong></td></tr>
            <tr><td>Capital recuperado</td><td style="text-align:right"><strong>${fmt(tCap)}</strong></td></tr>
            <tr><td>Capital pendiente</td><td style="text-align:right"><strong style="color:var(--rojo)">${fmt(Math.max(0,capPendiente))}</strong></td></tr>
            <tr style="border-top:2px solid #E0E4EC"><td><strong>SALDO ESTIMADO</strong></td><td style="text-align:right"><strong style="color:var(--verde)">${fmt(ingresos - Math.max(0,capPendiente))}</strong></td></tr>
          </tbody></table>
        </div>
      </div>`;
  }

  out.innerHTML = `
    <div class="print-report">
      <div class="print-report-header">
        <div class="print-report-logo">${logoSvg}</div>
        <div class="print-report-title">
          <h2>Fondo Solidario Familiar</h2>
          <p>Generado el ${fecha} — Sistema de Gestión FSF</p>
        </div>
      </div>
      ${content}
      <div style="margin-top:2rem;text-align:right">
        <button class="btn-primary" onclick="window.print()">🖨 Imprimir / Guardar PDF</button>
      </div>
    </div>
  `;
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  loadDB();
  // Mostrar login
  document.getElementById('login-page').style.display = 'block';
  document.getElementById('app-page').style.display = 'none';

  // Enter en login
  document.getElementById('login-form').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleLogin(e);
  });
});

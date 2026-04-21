// ============= TOAST NOTIFICATION SYSTEM =============
function showToast(message, type = 'success', duration = 3500) {
  // Remove existing toast if any
  const existing = document.getElementById('toast-container');
  if (existing) existing.remove();

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const colors = {
    success: '#22c55e',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6'
  };

  const container = document.createElement('div');
  container.id = 'toast-container';
  container.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; z-index: 99999;
    display: flex; flex-direction: column; gap: 8px;
    max-width: 380px;
  `;

  const toast = document.createElement('div');
  toast.style.cssText = `
    display: flex; align-items: flex-start; gap: 12px;
    background: var(--surface); border: 1px solid var(--border2);
    border-left: 4px solid ${colors[type]};
    border-radius: 10px; padding: 14px 18px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
    animation: slideInToast 0.3s ease;
    font-size: 14px; color: var(--text);
    min-width: 280px;
  `;
  toast.innerHTML = `
    <span style="font-size:18px;flex-shrink:0;margin-top:1px">${icons[type]}</span>
    <div style="flex:1">
      <div style="font-weight:500;line-height:1.4">${message}</div>
    </div>
    <button onclick="this.closest('#toast-container').remove()" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:18px;padding:0;flex-shrink:0;line-height:1">&times;</button>
  `;

  container.appendChild(toast);
  document.body.appendChild(container);

  // Add slide-in animation
  if (!document.getElementById('toast-style')) {
    const style = document.createElement('style');
    style.id = 'toast-style';
    style.textContent = `
      @keyframes slideInToast {
        from { transform: translateX(110%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOutToast {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(110%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    toast.style.animation = 'slideOutToast 0.3s ease forwards';
    setTimeout(() => container.remove(), 300);
  }, duration);
}

// ============= LOADING OVERLAY =============
function showLoading(message = 'Đang xử lý...') {
  let overlay = document.getElementById('loading-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99998;
      background: rgba(0,0,0,0.45); display: flex;
      align-items: center; justify-content: center;
    `;
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `
    <div style="
      background: var(--surface); border: 1px solid var(--border2);
      border-radius: 14px; padding: 32px 40px;
      display: flex; flex-direction: column; align-items: center; gap: 16px;
      box-shadow: 0 12px 40px rgba(0,0,0,0.3);
    ">
      <div style="
        width: 40px; height: 40px; border: 3px solid var(--border2);
        border-top-color: var(--gold); border-radius: 50%;
        animation: spin 0.8s linear infinite;
      "></div>
      <span style="color:var(--text2);font-size:14px">${message}</span>
    </div>
  `;
  if (!document.getElementById('spin-style')) {
    const s = document.createElement('style');
    s.id = 'spin-style';
    s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
    document.head.appendChild(s);
  }
}

function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.remove();
}

// ============= CONFIRM DIALOG (thay thế confirm()) =============
function showConfirm(title, message, onConfirm, confirmText = 'Xác nhận', dangerMode = false) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'confirm-dialog';
  modal.innerHTML = `
    <div class="modal" style="max-width:420px">
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button class="btn-close" onclick="document.getElementById('confirm-dialog').remove()">&times;</button>
      </div>
      <div style="padding:20px">
        <p style="color:var(--text2);line-height:1.6;margin-bottom:20px">${message}</p>
        <div style="display:flex;justify-content:flex-end;gap:12px">
          <button class="btn-secondary" onclick="document.getElementById('confirm-dialog').remove()">Hủy</button>
          <button id="confirm-btn" class="btn-primary" style="${dangerMode ? 'background:var(--danger)' : ''}">${confirmText}</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById('confirm-btn').onclick = () => {
    modal.remove();
    onConfirm();
  };
}

// ============= GLOBAL FILTER STATE =============
let filterState = {
  orders: { search: '', status: '', customer_id: '', dateFrom: '', dateTo: '', sortBy: 'order_date', sortDir: 'desc' },
  templates: { search: '' },
  papers: { search: '', isCommon: '' },
  customers: { search: '' },
  materialsMaster: { search: '' },
  productsMaster: { search: '' }
};

let paginationState = {
  orders: { page: 1, pageSize: 10 },
  templates: { page: 1, pageSize: 10 },
  papers: { page: 1, pageSize: 10 },
  customers: { page: 1, pageSize: 10 },
  materialsMaster: { page: 1, pageSize: 10 },
  productsMaster: { page: 1, pageSize: 10 }
};

// Apply filter + search + sort to an array
function applyFilters(arr, view) {
  const f = filterState[view];
  let result = [...arr];

  if (view === 'orders') {
    if (f.search) {
      const q = f.search.toLowerCase();
      result = result.filter(o => {
        const cust = customers.find(c => c.id === o.customer_id);
        return (
          (o.order_code || '').toLowerCase().includes(q) ||
          (cust?.name || '').toLowerCase().includes(q) ||
          (o.note || '').toLowerCase().includes(q)
        );
      });
    }
    if (f.status) {
      result = result.filter(o => o.status === f.status);
    } else {
      result = result.filter(o => o.status !== 'closed');
    }
    if (f.customer_id) result = result.filter(o => o.customer_id === parseInt(f.customer_id));
    if (f.dateFrom) result = result.filter(o => o.order_date && o.order_date.split('T')[0] >= f.dateFrom);
    if (f.dateTo) result = result.filter(o => o.order_date && o.order_date.split('T')[0] <= f.dateTo);
    // Sort
    result.sort((a, b) => {
      let va = a[f.sortBy] || '';
      let vb = b[f.sortBy] || '';
      if (f.sortDir === 'asc') return va > vb ? 1 : -1;
      return va < vb ? 1 : -1;
    });
  }

  if (view === 'templates' && f.search) {
    const q = f.search.toLowerCase();
    result = result.filter(t =>
      (t.template_name || '').toLowerCase().includes(q) ||
      (t.product_name || '').toLowerCase().includes(q) ||
      (t.kiotviet_item_code || '').toLowerCase().includes(q)
    );
  }

  if (view === 'papers') {
    if (f.search) {
      const q = f.search.toLowerCase();
      result = result.filter(p => (p.name || '').toLowerCase().includes(q));
    }
    if (f.isCommon !== '') result = result.filter(p => p.is_common === (f.isCommon === 'true'));
  }

  if (view === 'customers' && f.search) {
    const q = f.search.toLowerCase();
    result = result.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.code || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
    );
  }

  if (view === 'materialsMaster' && f.search) {
    const q = f.search.toLowerCase();
    result = result.filter(m =>
      (m.name || '').toLowerCase().includes(q) ||
      (m.description || '').toLowerCase().includes(q)
    );
  }

  if (view === 'productsMaster' && f.search) {
    const q = f.search.toLowerCase();
    result = result.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }

  return result;
}

// Apply pagination
function applyPagination(arr, view) {
  const p = paginationState[view];
  const total = arr.length;
  const totalPages = Math.max(1, Math.ceil(total / p.pageSize));
  if (p.page > totalPages) p.page = totalPages;
  const start = (p.page - 1) * p.pageSize;
  return { items: arr.slice(start, start + p.pageSize), total, totalPages, page: p.page, pageSize: p.pageSize };
}

// Render pagination controls
function renderPagination(view, total, totalPages, page) {
  if (totalPages <= 1) return '';
  const f = filterState[view];
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }
  const btns = pages.map(p => {
    if (p === '...') return `<span style="padding:6px 4px;color:var(--text3)">…</span>`;
    return `<button onclick="gotoPage('${view}',${p})" style="
      padding:6px 10px; border-radius:6px; border:1px solid var(--border2);
      background:${p === page ? 'var(--gold)' : 'transparent'};
      color:${p === page ? '#0f1117' : 'var(--text2)'};
      font-size:13px; cursor:pointer; font-weight:${p === page ? '600' : '400'};
    ">${p}</button>`;
  }).join('');

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;padding-top:16px;border-top:1px solid var(--border);margin-top:4px">
      <span style="color:var(--text3);font-size:13px">Tổng: <strong style="color:var(--text)">${total}</strong> bản ghi</span>
      <div style="display:flex;align-items:center;gap:6px">
        <button onclick="gotoPage('${view}',${page - 1})" ${page <= 1 ? 'disabled' : ''} style="
          padding:6px 10px; border-radius:6px; border:1px solid var(--border2);
          background:transparent; color:var(--text2); font-size:13px; cursor:pointer;
          opacity:${page <= 1 ? '0.4' : '1'};
        ">‹</button>
        ${btns}
        <button onclick="gotoPage('${view}',${page + 1})" ${page >= totalPages ? 'disabled' : ''} style="
          padding:6px 10px; border-radius:6px; border:1px solid var(--border2);
          background:transparent; color:var(--text2); font-size:13px; cursor:pointer;
          opacity:${page >= totalPages ? '0.4' : '1'};
        ">›</button>
      </div>
      <select onchange="changePageSize('${view}',this.value)" style="
        padding:5px 8px; border-radius:6px; border:1px solid var(--border2);
        background:var(--bg); color:var(--text2); font-size:13px; cursor:pointer;
      ">
        ${[10,20,50].map(s => `<option value="${s}" ${s === paginationState[view].pageSize ? 'selected' : ''}>${s}/trang</option>`).join('')}
      </select>
    </div>
  `;
}

function gotoPage(view, page) {
  const p = paginationState[view];
  if (page < 1) page = 1;
  p.page = page;
  renderViewContent();
}

function changePageSize(view, size) {
  paginationState[view].pageSize = parseInt(size);
  paginationState[view].page = 1;
  renderViewContent();
}

// Sort column helper
function sortOrders(field) {
  const f = filterState.orders;
  if (f.sortBy === field) {
    f.sortDir = f.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    f.sortBy = field;
    f.sortDir = 'desc';
  }
  renderViewContent();
}

function sortIcon(field) {
  const f = filterState.orders;
  if (f.sortBy !== field) return '<span style="color:var(--text3);opacity:0.4">⇅</span>';
  return f.sortDir === 'asc' ? '↑' : '↓';
}

// Main app initialization
async function initLabelsApp() {
  showLoading('Đang tải dữ liệu...');
  const success = await loadAllData();

  // Load order items for all orders
  if (success && orders.length > 0) {
    orderItems = [];
    for (const order of orders) {
      try {
        const items = await getOrderItems(order.id);
        orderItems.push(...items.map(item => ({ ...item, order_id: order.id, order })));
      } catch (error) {
        console.error(`Error loading items for order ${order.id}:`, error);
      }
    }
  }

  hideLoading();
  if (!success) {
    showToast('Không thể tải dữ liệu. Vui lòng tải lại trang.', 'error');
    return;
  }
  renderMainView();
}

// Render main view with tabs
function renderMainView() {
  const app = document.getElementById('app');

  app.innerHTML = `
    <div style="margin-bottom: 24px;">
      <div style="display: flex; gap: 12px; border-bottom: 1px solid var(--border2); padding-bottom: 12px;">
        <button onclick="switchView('orders')" class="tab-btn ${currentView === 'orders' ? 'active' : ''}" id="tab-orders">
          📦 Đơn hàng
        </button>
        <button onclick="switchView('production')" class="tab-btn ${currentView === 'production' ? 'active' : ''}" id="tab-production">
          🏭 Sản xuất
        </button>
        <button onclick="switchView('templates')" class="tab-btn ${currentView === 'templates' ? 'active' : ''}" id="tab-templates">
          🏷️ Mẫu tem
        </button>
        <button onclick="switchView('papers')" class="tab-btn ${currentView === 'papers' ? 'active' : ''}" id="tab-papers">
          📄 Khổ giấy
        </button>
        <button onclick="switchView('customers')" class="tab-btn ${currentView === 'customers' ? 'active' : ''}" id="tab-customers">
          👥 Khách hàng
        </button>
        <button onclick="switchView('materials-master')" class="tab-btn ${currentView === 'materials-master' ? 'active' : ''}" id="tab-materials-master">
          🧱 Chất liệu
        </button>
        <button onclick="switchView('products-master')" class="tab-btn ${currentView === 'products-master' ? 'active' : ''}" id="tab-products-master">
          📦 Sản phẩm
        </button>
        <button onclick="window.location.href='/pricing.html'" class="tab-btn" id="tab-pricing">
          💰 Tính giá
        </button>
        <button onclick="window.location.href='/laser-cnc.html'" class="tab-btn" id="tab-laser-cnc">
          🔥 Laser/CNC
        </button>
      </div>
    </div>

    <div id="view-content"></div>

    <style>
      .tab-btn {
        padding: 10px 20px;
        background: transparent;
        border: none;
        color: var(--text2);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        border-bottom: 2px solid transparent;
        transition: all .15s;
      }

      .tab-btn:hover {
        color: var(--gold);
      }

      .tab-btn.active {
        color: var(--gold);
        border-bottom-color: var(--gold);
      }

      .card {
        background: var(--surface);
        border: 1px solid var(--border2);
        border-radius: var(--radius);
        padding: 20px;
        margin-bottom: 20px;
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
      }

      .card-title {
        font-size: 18px;
        font-weight: 600;
        color: var(--text);
      }

      .btn-primary {
        padding: 8px 16px;
        background: var(--gold);
        border: none;
        border-radius: 8px;
        color: #0f1117;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all .15s;
      }

      .btn-primary:hover {
        background: var(--gold2);
      }

      .btn-secondary {
        padding: 6px 12px;
        background: transparent;
        border: 1px solid var(--border2);
        border-radius: 6px;
        color: var(--text2);
        font-size: 12px;
        cursor: pointer;
        transition: all .15s;
      }

      .btn-secondary:hover {
        border-color: var(--gold);
        color: var(--gold);
      }

      .btn-danger {
        padding: 6px 12px;
        background: transparent;
        border: 1px solid var(--red);
        border-radius: 6px;
        color: var(--red);
        font-size: 12px;
        cursor: pointer;
        transition: all .15s;
      }

      .btn-danger:hover {
        background: var(--red);
        color: var(--text);
      }

      .table-container {
        overflow-x: auto;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        background: var(--surface);
        border: 1px solid var(--border2);
        border-radius: var(--radius);
      }

      thead {
        background: var(--surface2);
      }

      th {
        padding: 12px;
        text-align: left;
        font-size: 12px;
        font-weight: 600;
        color: var(--text2);
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      td {
        padding: 12px;
        font-size: 13px;
        color: var(--text);
        border-top: 1px solid var(--border);
      }

      tbody tr:hover {
        background: var(--surface2);
      }

      .status-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 11px;
        font-weight: 500;
      }

      .status-draft { background: var(--gold-dim); color: var(--gold2); }
      .status-pending { background: rgba(96, 165, 250, 0.12); color: #60a5fa; }
      .status-printing { background: rgba(251, 191, 36, 0.12); color: #fbbf24; }
      .status-cutting { background: rgba(168, 85, 247, 0.12); color: #a855f7; }
      .status-completed { background: rgba(74, 222, 128, 0.12); color: #4ade80; }
      .status-delivered { background: rgba(34, 197, 94, 0.12); color: #22c55e; }

      .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: var(--text3);
      }

      .empty-state-icon {
        font-size: 48px;
        margin-bottom: 16px;
      }

      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal {
        background: var(--surface);
        border: 1px solid var(--border2);
        border-radius: var(--radius);
        padding: 24px;
        max-width: 600px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
      }

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
      }

      .modal-title {
        font-size: 18px;
        font-weight: 600;
        color: var(--text);
      }

      .btn-close {
        background: transparent;
        border: none;
        color: var(--text2);
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        transition: all .15s;
      }

      .btn-close:hover {
        background: var(--surface2);
        color: var(--text);
      }

      .form-group {
        margin-bottom: 16px;
      }

      .form-label {
        display: block;
        margin-bottom: 6px;
        font-size: 13px;
        font-weight: 500;
        color: var(--text2);
      }

      .form-input, .form-select, .form-textarea {
        width: 100%;
        padding: 10px 12px;
        background: var(--bg);
        border: 1px solid var(--border2);
        border-radius: 8px;
        color: var(--text);
        font-size: 13px;
        font-family: inherit;
        transition: border-color .15s;
      }

      .form-input:focus, .form-select:focus, .form-textarea:focus {
        outline: none;
        border-color: var(--gold);
      }

      .form-textarea {
        resize: vertical;
        min-height: 80px;
      }

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 24px;
        padding-top: 20px;
        border-top: 1px solid var(--border);
      }
    </style>
  `;

  renderViewContent();
}

// Switch between views
function switchView(view) {
  currentView = view;

  // Update active tab
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`tab-${view}`).classList.add('active');

  renderViewContent();
}

// Render view content based on current view
function renderViewContent() {
  const content = document.getElementById('view-content');

  switch(currentView) {
    case 'orders':
      renderOrdersView(content);
      break;
    case 'production':
      renderProductionView(content);
      break;
    case 'templates':
      renderTemplatesView(content);
      break;
    case 'papers':
      renderPapersView(content);
      break;
    case 'customers':
      renderCustomersView(content);
      break;
    case 'materials-master':
      renderMaterialsMasterView(content);
      break;
    case 'products-master':
      renderProductsMasterView(content);
      break;
  }
}

// ============= ORDERS VIEW =============
function renderOrdersView(container) {
  const f = filterState.orders;
  const filtered = applyFilters(orders, 'orders');
  const { items: pageOrders, total, totalPages, page } = applyPagination(filtered, 'orders');

  const statusLabels = {
    'draft': 'Nháp', 'pending': 'Chờ xử lý', 'printing': 'Đang in',
    'cutting': 'Đang cắt', 'completed': 'Hoàn thành', 'delivered': 'Đã giao', 'closed': 'Đã đóng'
  };

  const customersOpts = customers.map(c =>
    `<option value="${c.id}" ${f.customer_id == c.id ? 'selected' : ''}>${c.name}</option>`
  ).join('');

  const ordersHtml = pageOrders.length === 0 ? `
    <tr><td colspan="7" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">🔍</div>
      <div style="color:var(--text3);font-size:14px">Không tìm thấy đơn hàng nào phù hợp</div>
      ${filtered.length === 0 && orders.length > 0 ? `<button class="btn-secondary" style="margin-top:12px" onclick="resetFilters('orders')">Xóa bộ lọc</button>` : ''}
    </td></tr>
  ` : pageOrders.map(order => {
    const customer = customers.find(c => c.id === order.customer_id);
    const statusText = statusLabels[order.status] || order.status;
    const statusColors = {
      draft: '#64748b', pending: '#f59e0b', printing: '#3b82f6',
      cutting: '#8b5cf6', completed: '#22c55e', delivered: '#10b981', closed: '#14b8a6'
    };
    const color = statusColors[order.status] || '#64748b';
    return `
      <tr style="cursor:pointer" onclick="viewOrder(${order.id})">
        <td><strong style="color:var(--gold)">${order.order_code}</strong></td>
        <td>${customer ? customer.name : '<span style="color:var(--text3)">—</span>'}</td>
        <td>${formatDate(order.order_date)}</td>
        <td>${order.delivery_date ? formatDate(order.delivery_date) : '<span style="color:var(--text3)">—</span>'}</td>
        <td><span style="
          padding:3px 10px; border-radius:20px; font-size:12px; font-weight:500;
          background:${color}22; color:${color}; border:1px solid ${color}44;
        ">${statusText}</span></td>
        <td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${order.note || '<span style="color:var(--text3)">—</span>'}</td>
        <td onclick="event.stopPropagation()">
          <div style="display:flex;gap:4px">
            <button class="btn-secondary" onclick="viewOrder(${order.id})" title="Xem chi tiết" style="padding:5px 8px">👁</button>
            <button class="btn-secondary" onclick="showEditOrderModal(${order.id})" title="Sửa" style="padding:5px 8px">✏️</button>
            <button class="btn-secondary" onclick="printOrder(${order.id})" title="In/Export" style="padding:5px 8px">🖨️</button>
            <button class="btn-danger" onclick="confirmDeleteOrder(${order.id})" title="Xóa" style="padding:5px 8px">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  const hasFilters = f.search || f.status || f.customer_id || f.dateFrom || f.dateTo;

  const openOrders = orders.filter(o => !['closed', 'delivered'].includes(o.status));
  const remainingByMaterial = {};

  orderItems
    .filter(item => openOrders.some(o => o.id === item.order_id))
    .forEach(item => {
      const remainingLabels = Math.max((item.ordered_qty || 0) - (item.printed_qty || 0), 0);
      if (remainingLabels <= 0) return;

      const labelsPerSheet = item.labels_per_sheet || 1;
      const remainingSheets = Math.ceil(remainingLabels / labelsPerSheet);
      const material = item.material_type || 'Không xác định';

      if (!remainingByMaterial[material]) {
        remainingByMaterial[material] = { remainingLabels: 0, remainingSheets: 0, lines: 0 };
      }

      remainingByMaterial[material].remainingLabels += remainingLabels;
      remainingByMaterial[material].remainingSheets += remainingSheets;
      remainingByMaterial[material].lines += 1;
    });

  const materialRows = Object.entries(remainingByMaterial)
    .sort((a, b) => b[1].remainingSheets - a[1].remainingSheets)
    .map(([material, stat]) => `
      <tr>
        <td>${material}</td>
        <td style="text-align:right">${stat.remainingLabels.toLocaleString('vi-VN')}</td>
        <td style="text-align:right"><strong>${stat.remainingSheets.toLocaleString('vi-VN')}</strong></td>
        <td style="text-align:center">${stat.lines}</td>
      </tr>
    `)
    .join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Đơn hàng <span style="color:var(--text3);font-size:14px;font-weight:400">(${total} / ${orders.length})</span></h2>
        <button class="btn-primary" onclick="showCreateOrderModal()">+ Tạo đơn hàng</button>
      </div>

      <div style="margin-bottom:16px;background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:12px 14px;">
        <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:8px;">📄 Tờ còn phải in theo chất liệu (đơn chưa đóng)</div>
        ${materialRows ? `
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:var(--surface);">
                  <th style="padding:8px;text-align:left;border-bottom:1px solid var(--border);">Chất liệu</th>
                  <th style="padding:8px;text-align:right;border-bottom:1px solid var(--border);">Tem còn phải in</th>
                  <th style="padding:8px;text-align:right;border-bottom:1px solid var(--border);">Tờ còn phải in</th>
                  <th style="padding:8px;text-align:center;border-bottom:1px solid var(--border);">Số dòng</th>
                </tr>
              </thead>
              <tbody>${materialRows}</tbody>
            </table>
          </div>
        ` : `<div style="font-size:12px;color:var(--text3)">Không còn nhu cầu in ở các đơn đang mở.</div>`}
      </div>

      <!-- Filter Bar -->
      <div style="display:grid;grid-template-columns:1fr auto auto auto auto;gap:10px;margin-bottom:16px;align-items:end">
        <div style="position:relative">
          <input type="text" placeholder="🔍  Tìm mã đơn, khách hàng..." class="form-input"
            value="${f.search}" oninput="updateFilter('orders','search',this.value)"
            style="padding-left:12px">
        </div>
        <select class="form-select" onchange="updateFilter('orders','status',this.value)" style="width:140px">
          <option value="">Tất cả trạng thái</option>
          ${Object.entries(statusLabels).map(([v,l]) => `<option value="${v}" ${f.status===v?'selected':''}>${l}</option>`).join('')}
        </select>
        <select class="form-select" onchange="updateFilter('orders','customer_id',this.value)" style="width:160px">
          <option value="">Tất cả khách hàng</option>
          ${customersOpts}
        </select>
        <div style="display:flex;gap:6px;align-items:center">
          <input type="date" class="form-input" value="${f.dateFrom}" onchange="updateFilter('orders','dateFrom',this.value)" style="width:130px" title="Từ ngày">
          <span style="color:var(--text3);font-size:12px">→</span>
          <input type="date" class="form-input" value="${f.dateTo}" onchange="updateFilter('orders','dateTo',this.value)" style="width:130px" title="Đến ngày">
        </div>
        ${hasFilters ? `<button class="btn-secondary" onclick="resetFilters('orders')" title="Xóa bộ lọc" style="white-space:nowrap">✕ Xóa lọc</button>` : '<div></div>'}
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th onclick="sortOrders('order_code')" style="cursor:pointer;user-select:none">Mã đơn ${sortIcon('order_code')}</th>
              <th onclick="sortOrders('customer_id')" style="cursor:pointer;user-select:none">Khách hàng ${sortIcon('customer_id')}</th>
              <th onclick="sortOrders('order_date')" style="cursor:pointer;user-select:none">Ngày đặt ${sortIcon('order_date')}</th>
              <th onclick="sortOrders('delivery_date')" style="cursor:pointer;user-select:none">Ngày giao ${sortIcon('delivery_date')}</th>
              <th onclick="sortOrders('status')" style="cursor:pointer;user-select:none">Trạng thái ${sortIcon('status')}</th>
              <th>Ghi chú</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${ordersHtml}</tbody>
        </table>
      </div>
      ${orders.length === 0 ? `
        <div style="text-align:center;padding:60px 20px">
          <div style="font-size:48px;margin-bottom:16px">📦</div>
          <div style="color:var(--text2);font-size:16px;font-weight:500;margin-bottom:8px">Chưa có đơn hàng nào</div>
          <div style="color:var(--text3);font-size:14px;margin-bottom:20px">Tạo đơn hàng đầu tiên để bắt đầu</div>
          <button class="btn-primary" onclick="showCreateOrderModal()">+ Tạo đơn hàng đầu tiên</button>
        </div>
      ` : renderPagination('orders', total, totalPages, page)}
    </div>
  `;
}

function updateFilter(view, key, value) {
  filterState[view][key] = value;
  paginationState[view].page = 1;
  renderViewContent();
}

function resetFilters(view) {
  if (view === 'orders') filterState.orders = { search: '', status: '', customer_id: '', dateFrom: '', dateTo: '', sortBy: 'order_date', sortDir: 'desc' };
  if (view === 'templates') filterState.templates = { search: '' };
  if (view === 'papers') filterState.papers = { search: '', isCommon: '' };
  if (view === 'customers') filterState.customers = { search: '' };
  if (view === 'materialsMaster') filterState.materialsMaster = { search: '' };
  if (view === 'productsMaster') filterState.productsMaster = { search: '' };
  paginationState[view].page = 1;
  renderViewContent();
}

// Show create order modal
function showCreateOrderModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'order-modal';

  const customersOptions = customers.map(c =>
    `<option value="${c.id}">${c.name}</option>`
  ).join('');

  const templatesOptions = labelTemplates.map(t =>
    `<option value="${t.id}">${t.template_name}</option>`
  ).join('');

  // Generate order code: DH + YYYYMMDD + sequential number
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
                  (today.getMonth() + 1).toString().padStart(2, '0') +
                  today.getDate().toString().padStart(2, '0');

  // Find existing orders with today's date prefix
  const todayOrders = orders.filter(o => o.order_code.startsWith('DH' + dateStr));
  const nextNum = todayOrders.length + 1;
  const autoOrderCode = `DH${dateStr}${nextNum.toString().padStart(2, '0')}`;

  modal.innerHTML = `
    <div class="modal" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title">Tạo đơn hàng mới</h3>
        <button class="btn-close" onclick="closeModal('order-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin đơn hàng -->
        <div style="border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 16px;">
          <h4 style="font-weight: 600; margin-bottom: 12px;">Thông tin đơn hàng</h4>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label">Mã đơn hàng (tự động)</label>
              <input type="text" class="form-input" id="order-code" value="${autoOrderCode}" readonly style="background: var(--bg2);">
            </div>

            <div class="form-group">
              <label class="form-label">Khách hàng *</label>
              <select class="form-select" id="order-customer" required>
                <option value="">-- Chọn khách hàng --</option>
                ${customersOptions}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Ngày đặt *</label>
              <input type="date" class="form-input" id="order-date" value="${new Date().toISOString().split('T')[0]}" required>
            </div>

            <div class="form-group">
              <label class="form-label">Ngày giao hàng</label>
              <input type="date" class="form-input" id="delivery-date">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Ghi chú</label>
            <textarea class="form-textarea" id="order-note" placeholder="Ghi chú về đơn hàng..." rows="2"></textarea>
          </div>
        </div>

        <!-- Dòng hàng -->
        <div>
          <h4 style="font-weight: 600; margin-bottom: 12px;">Dòng hàng (bắt buộc ít nhất 1 dòng) *</h4>
          <div id="items-container">
            <!-- Item 1 -->
            <div class="item-row" style="border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="font-weight: 600; font-size: 14px;">Dòng hàng #1</span>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Mẫu tem *</label>
                  <select class="form-select template-select" required>
                    <option value="">-- Chọn mẫu tem --</option>
                    ${templatesOptions}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Khổ giấy *</label>
                  <select class="form-select paper-select" required disabled>
                    <option value="">-- Chọn mẫu tem trước --</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Số lượng tem *</label>
                  <input type="number" class="form-input qty-input" min="1" required>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Số tờ cần in</label>
                  <input type="text" class="form-input sheets-display" readonly style="background: var(--bg2);" value="0">
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Đơn giá</label>
                  <input type="text" class="form-input unit-price-display" readonly style="background: var(--bg2);" value="0">
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Thành tiền</label>
                  <input type="text" class="form-input total-price-display" readonly style="background: var(--bg2);" value="0">
                </div>
                <div class="form-group" style="grid-column: span 2; display:flex; align-items:center; gap:8px; margin-bottom:0;">
                  <input type="checkbox" class="requires-cut" checked>
                  <label class="form-label" style="font-size: 12px; margin:0;">Cần bế</label>
                </div>
                <div class="form-group" style="grid-column: span 2;">
                  <label class="form-label" style="font-size: 12px;">Ghi chú</label>
                  <input type="text" class="form-input item-note">
                </div>
              </div>
            </div>
          </div>
          <button type="button" id="add-item-btn" class="btn-secondary" style="font-size: 14px;">+ Thêm dòng hàng</button>
        </div>

        <div id="form-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('order-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleCreateOrder()">Tạo đơn hàng</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Setup item rows functionality
  let itemCount = 1;
  setupItemRow(document.querySelector('.item-row'));

  // Add more items button
  document.getElementById('add-item-btn').addEventListener('click', () => {
    itemCount++;
    const container = document.getElementById('items-container');
    const newItem = document.createElement('div');
    newItem.className = 'item-row';
    newItem.style.cssText = 'border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 12px;';
    newItem.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span style="font-weight: 600; font-size: 14px;">Dòng hàng #${itemCount}</span>
        <button type="button" class="remove-item-btn" style="color: var(--danger); font-size: 14px; background: none; border: none; cursor: pointer;">Xóa</button>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Mẫu tem *</label>
          <select class="form-select template-select" required>
            <option value="">-- Chọn mẫu tem --</option>
            ${templatesOptions}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Khổ giấy *</label>
          <select class="form-select paper-select" required disabled>
            <option value="">-- Chọn mẫu tem trước --</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Số lượng tem *</label>
          <input type="number" class="form-input qty-input" min="1" required>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Số tờ cần in</label>
          <input type="text" class="form-input sheets-display" readonly style="background: var(--bg2);" value="0">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Đơn giá</label>
          <input type="text" class="form-input unit-price-display" readonly style="background: var(--bg2);" value="0">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Thành tiền</label>
          <input type="text" class="form-input total-price-display" readonly style="background: var(--bg2);" value="0">
        </div>
        <div class="form-group" style="grid-column: span 2; display:flex; align-items:center; gap:8px; margin-bottom:0;">
          <input type="checkbox" class="requires-cut" checked>
          <label class="form-label" style="font-size: 12px; margin:0;">Cần bế</label>
        </div>
        <div class="form-group" style="grid-column: span 2;">
          <label class="form-label" style="font-size: 12px;">Ghi chú</label>
          <input type="text" class="form-input item-note">
        </div>
      </div>
    `;
    container.appendChild(newItem);
    setupItemRow(newItem);

    // Remove item button
    newItem.querySelector('.remove-item-btn').addEventListener('click', () => {
      newItem.remove();
    });
  });
}

// Setup item row cascading dropdowns and calculations
function setupItemRow(row) {
  const templateSelect = row.querySelector('.template-select');
  const paperSelect = row.querySelector('.paper-select');
  const qtyInput = row.querySelector('.qty-input');
  const sheetsDisplay = row.querySelector('.sheets-display');
  const unitPriceDisplay = row.querySelector('.unit-price-display');
  const totalPriceDisplay = row.querySelector('.total-price-display');

  let currentConfig = null;
  let currentPricing = null;

  // When template changes, load paper sizes and pricing
  templateSelect.addEventListener('change', async () => {
    const templateId = templateSelect.value;
    paperSelect.innerHTML = '<option value="">-- Đang tải... --</option>';
    paperSelect.disabled = true;
    currentConfig = null;
    currentPricing = null;
    sheetsDisplay.value = '0';
    unitPriceDisplay.value = '0';
    totalPriceDisplay.value = '0';

    if (!templateId) {
      paperSelect.innerHTML = '<option value="">-- Chọn mẫu tem trước --</option>';
      return;
    }

    try {
      // Fetch template configs (paper sizes for this template)
      const configs = await apiCall(`${API_BASE}/template-configs/template/${templateId}`);

      if (configs.length === 0) {
        paperSelect.innerHTML = '<option value="">-- Không có cấu hình --</option>';
        return;
      }

      paperSelect.innerHTML = '<option value="">-- Chọn khổ giấy --</option>' +
        configs.map(c => {
          return `<option value="${c.id}" data-labels="${c.labels_per_sheet}">${c.paper_size_name || 'N/A'} (${c.labels_per_sheet} tem/tờ)</option>`;
        }).join('');

      paperSelect.disabled = false;
    } catch (error) {
      console.error('Load configs error:', error);
      paperSelect.innerHTML = '<option value="">-- Lỗi tải dữ liệu --</option>';
    }
  });

  // When paper size changes, calculate sheets
  paperSelect.addEventListener('change', () => {
    const selectedOption = paperSelect.options[paperSelect.selectedIndex];
    const labelsPerSheet = parseInt(selectedOption.dataset.labels) || 0;
    currentConfig = { labelsPerSheet };
    calculateSheets();
  });

  // When quantity changes, calculate sheets and pricing
  qtyInput.addEventListener('input', async () => {
    calculateSheets();
    await calculatePricing();
  });

  function calculateSheets() {
    if (!currentConfig || !currentConfig.labelsPerSheet) {
      sheetsDisplay.value = '0';
      return;
    }
    const qty = parseInt(qtyInput.value) || 0;
    const sheets = Math.ceil(qty / currentConfig.labelsPerSheet);
    sheetsDisplay.value = sheets;
  }

  async function calculatePricing() {
    const templateId = templateSelect.value;
    const qty = parseInt(qtyInput.value) || 0;

    if (!templateId || qty <= 0) {
      unitPriceDisplay.value = '0';
      totalPriceDisplay.value = '0';
      currentPricing = null;
      return;
    }

    try {
      const priceTier = await findTemplatePriceForQuantity(templateId, qty);
      if (priceTier) {
        currentPricing = priceTier;
        unitPriceDisplay.value = formatNumber(priceTier.unit_price);
        totalPriceDisplay.value = formatNumber(priceTier.total_price);
      } else {
        unitPriceDisplay.value = '0';
        totalPriceDisplay.value = '0';
        currentPricing = null;
      }
    } catch (error) {
      console.error('Calculate pricing error:', error);
      unitPriceDisplay.value = '0';
      totalPriceDisplay.value = '0';
      currentPricing = null;
    }
  }
}

// Handle create order
async function handleCreateOrder() {
  const customerId = document.getElementById('order-customer').value;
  const orderDate = document.getElementById('order-date').value;
  const deliveryDate = document.getElementById('delivery-date').value;
  const note = document.getElementById('order-note').value.trim();
  const errorDiv = document.getElementById('form-error');

  const showErr = (msg) => {
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // Validate basic fields
  if (!customerId) {
    showErr('Vui lòng chọn khách hàng');
    return;
  }

  if (!orderDate) {
    showErr('Vui lòng chọn ngày đặt hàng');
    return;
  }

  // Validate date logic
  if (deliveryDate && orderDate && deliveryDate < orderDate) {
    showErr('Ngày giao hàng không được trước ngày đặt hàng');
    return;
  }

  // Collect items
  const itemRows = document.querySelectorAll('.item-row');
  const items = [];

  for (const row of itemRows) {
    const templateId = parseInt(row.querySelector('.template-select').value);
    const configId = parseInt(row.querySelector('.paper-select').value);
    const qty = parseInt(row.querySelector('.qty-input').value);
    const itemNote = row.querySelector('.item-note').value.trim();
    const unitPriceText = row.querySelector('.unit-price-display').value.replace(/,/g, '');
    const totalPriceText = row.querySelector('.total-price-display').value.replace(/,/g, '');
    const unitPrice = parseFloat(unitPriceText) || 0;
    const totalPrice = parseFloat(totalPriceText) || 0;

    if (!configId || !qty) {
      showErr('Vui lòng điền đầy đủ thông tin cho tất cả dòng hàng');
      return;
    }

    if (qty < 1) {
      showErr('Số lượng tem phải lớn hơn 0');
      return;
    }

    items.push({
      label_template_id: templateId,
      label_template_paper_config_id: configId,
      ordered_qty: qty,
      unit_price: unitPrice,
      total_price: totalPrice,
      requires_cut: row.querySelector('.requires-cut')?.checked !== false,
      note: itemNote || null
    });
  }

  if (items.length === 0) {
    showErr('Phải có ít nhất 1 dòng hàng');
    return;
  }

  const orderData = {
    customer_id: parseInt(customerId),
    order_date: orderDate,
    delivery_date: deliveryDate || null,
    note: note || null,
    items: items
  };

  const btn = document.querySelector('#order-modal .btn-primary[onclick="handleCreateOrder()"]');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang tạo...'; }

  try {
    const result = await createOrder(orderData);
    if (result) {
      orders.unshift(result); // Add to top
      closeModal('order-modal');
      renderViewContent();
      showToast(`Đã tạo đơn hàng ${result.order_code} thành công! 🎉`, 'success');
    }
  } catch (error) {
    showErr(error.message || 'Không thể tạo đơn hàng');
    if (btn) { btn.disabled = false; btn.textContent = 'Tạo đơn hàng'; }
  }
}

// Close modal
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.remove();
  }
}

// Download template file
async function downloadTemplateFile(templateId, fileTypeOrObject) {
  if (!templateId) {
    showToast('Không tìm thấy thông tin mẫu tem', 'error');
    return;
  }

  try {
    showLoading('Đang tải file...');

    // Nếu truyền vào là object { id, original_name } thì download trực tiếp
    if (typeof fileTypeOrObject === 'object' && fileTypeOrObject.id) {
      const files = await getTemplateFiles(templateId);
      const targetFile = files.find(f => f.id === fileTypeOrObject.id);
      if (!targetFile) {
        throw new Error('File không tồn tại');
      }
      // Gọi hàm downloadTemplateFile từ labels-api.js (khác tên với hàm này)
      const response = await fetch(getTemplateFileDownloadUrl(templateId, targetFile.id), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = targetFile.original_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('Đang tải xuống file...', 'success');
      return;
    }

    // Nếu truyền vào là string 'print' hoặc 'die_cut' thì tìm file theo type
    const fileType = fileTypeOrObject;
    const file = await getLabelFile(templateId, fileType);

    if (file && file.id) {
      downloadLabelFile(file.id);
      showToast('Đang tải xuống file...', 'success');
    } else {
      showToast(`Chưa có file ${fileType === 'print' ? 'in' : 'bế'} cho mẫu tem này`, 'error');
    }
  } catch (error) {
    console.error('Download file error:', error);
    showToast(error.message || 'Không thể tải file', 'error');
  } finally {
    hideLoading();
  }
}

// ============= PRINT ORDER MODAL =============
async function showPrintOrderModal(itemId) {
  // Find item
  let targetItem = null;
  for (const order of orders) {
    try {
      const items = await getOrderItems(order.id);
      targetItem = items.find(i => i.id === itemId);
      if (targetItem) {
        targetItem.order = order;
        break;
      }
    } catch (error) {
      console.error('Error loading items:', error);
    }
  }

  if (!targetItem) {
    showToast('Không tìm thấy sản phẩm', 'error');
    return;
  }

  const orderedQty = targetItem.ordered_qty || 0;
  const printedQty = targetItem.printed_qty || 0;
  const labelsPerSheet = Math.max(1, parseInt(targetItem.labels_per_sheet || '1', 10) || 1);
  const remainingToPrint = Math.max(0, orderedQty - printedQty);
  const remainingSheets = Math.ceil(remainingToPrint / labelsPerSheet);
  const fmt = (num) => (num || 0).toLocaleString('vi-VN');

  // Load pending print orders for this item
  let pendingOrders = [];
  try {
    pendingOrders = await getPrintOrdersByItem(itemId);
    pendingOrders = pendingOrders.filter(po => ['pending', 'printing'].includes(po.status));
  } catch (error) {
    console.error('Load pending print orders error:', error);
  }

  const totalPendingSheets = pendingOrders.reduce((sum, po) => sum + (po.ordered_sheets || 0), 0);
  const totalPendingLabels = pendingOrders.reduce((sum, po) => sum + (po.ordered_labels || 0), 0);

  const pendingOrdersHtml = pendingOrders.length > 0
    ? pendingOrders.map(po => {
        const statusLabels = {
          pending: '⏳ Chờ in',
          printing: '🖨️ Đang in'
        };
        const statusColors = {
          pending: '#f59e0b',
          printing: '#8b5cf6'
        };
        return `
          <div style="background: var(--surface2); padding: 12px; border-radius: 8px; margin-bottom: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <div>
                <span style="color: ${statusColors[po.status]}; font-weight: 600;">${statusLabels[po.status]}</span>
                <span style="color: var(--text3); font-size: 12px; margin-left: 8px;">${new Date(po.created_at).toLocaleString('vi-VN')}</span>
              </div>
              <div style="display: flex; gap: 6px;">
                ${po.status === 'pending' ? `
                  <button onclick="startPrintingOrder(${po.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 12px;">▶️ Bắt đầu</button>
                  <button onclick="editPrintOrder(${po.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 12px;">✏️</button>
                  <button onclick="deletePrintOrderConfirm(${po.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 12px; color: var(--red);">🗑️</button>
                ` : ''}
                <button onclick="completePrintOrderModal(${po.id})" class="btn-primary" style="padding: 4px 8px; font-size: 12px;">✅ Xong</button>
                <button onclick="cancelPrintOrderConfirm(${po.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 12px; color: var(--red);">❌ Hủy</button>
              </div>
            </div>
            <div style="font-size: 13px;">
              <strong>${fmt(po.ordered_sheets)} tờ</strong> (${fmt(po.ordered_labels)} tem)
              ${po.note ? `<br><span style="color: var(--text3);">Ghi chú: ${po.note}</span>` : ''}
            </div>
          </div>
        `;
      }).join('')
    : '<div style="text-align: center; color: var(--text3); padding: 20px;">Chưa có lệnh in nào</div>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'print-order-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 700px; max-height: 90vh; overflow-y: auto;" data-item-id="${itemId}">
      <div class="modal-header">
        <h3 class="modal-title">🖨️ Quản lý lệnh in</h3>
        <button class="btn-close" onclick="closeModal('print-order-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin sản phẩm -->
        <div style="background: var(--bg); padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px;">
          <strong>${targetItem.template_name || 'Sản phẩm'}</strong><br>
          Đơn hàng: ${targetItem.order.order_code}<br>
          Đã in: ${fmt(printedQty)} tem | Còn phải in: <strong style="color: var(--gold)">${fmt(remainingToPrint)} tem (${fmt(remainingSheets)} tờ)</strong><br>
          ${totalPendingSheets > 0 ? `Đang chờ/in: <strong style="color: var(--blue)">${fmt(totalPendingSheets)} tờ (${fmt(totalPendingLabels)} tem)</strong>` : ''}
        </div>

        <!-- Form ra lệnh mới -->
        <div style="background: var(--surface2); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
          <h4 style="margin-bottom: 12px; font-size: 15px;">➕ Ra lệnh in mới</h4>

          <div class="form-group">
            <label class="form-label">Số tờ ra lệnh:</label>
            <input type="number" id="new-print-sheets" class="form-input" min="1" max="${remainingSheets}" placeholder="Nhập số tờ" data-labels-per-sheet="${labelsPerSheet}">
            <div style="font-size: 12px; color: var(--text3); margin-top: 4px;">
              ${labelsPerSheet} tem/tờ | Tối đa: ${fmt(remainingSheets)} tờ
            </div>
            <div id="new-print-labels-display" style="font-size: 13px; color: var(--gold); margin-top: 6px;"></div>
          </div>

          <div class="form-group">
            <label class="form-label">Ghi chú:</label>
            <input type="text" id="new-print-note" class="form-input" placeholder="Ghi chú cho lệnh in này...">
          </div>

          <button onclick="createNewPrintOrder()" class="btn-primary" style="width: 100%;">➕ Tạo lệnh in</button>
        </div>

        <!-- Danh sách lệnh đang chờ/in -->
        <div>
          <h4 style="margin-bottom: 12px; font-size: 15px;">📋 Lệnh đang chờ & đang in</h4>
          <div id="pending-print-orders-list">
            ${pendingOrdersHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Auto-calculate labels when sheets input changes
  const sheetsInput = document.getElementById('new-print-sheets');
  const labelsDisplay = document.getElementById('new-print-labels-display');

  sheetsInput.addEventListener('input', () => {
    const sheets = parseInt(sheetsInput.value) || 0;
    const labels = sheets * labelsPerSheet;
    if (sheets > 0) {
      labelsDisplay.textContent = `= ${fmt(labels)} tem`;
    } else {
      labelsDisplay.textContent = '';
    }
  });
}

// ============= TEMPLATES VIEW =============
function renderTemplatesView(container) {
  const filtered = applyFilters(labelTemplates, 'templates');
  const { items: pageItems, total, totalPages, page } = applyPagination(filtered, 'templates');
  const f = filterState.templates;

  const rowsHtml = pageItems.length === 0 ? `
    <tr><td colspan="7" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">${labelTemplates.length === 0 ? '🏷️' : '🔍'}</div>
      <div style="color:var(--text3);font-size:14px">${labelTemplates.length === 0 ? 'Chưa có mẫu tem nào' : 'Không tìm thấy mẫu tem phù hợp'}</div>
      ${labelTemplates.length === 0 ? `<button class="btn-primary" style="margin-top:16px" onclick="showCreateTemplateModal()">+ Tạo mẫu tem đầu tiên</button>` : `<button class="btn-secondary" style="margin-top:12px" onclick="resetFilters('templates')">Xóa bộ lọc</button>`}
    </td></tr>
  ` : pageItems.map(template => `
    <tr>
      <td><strong>${template.template_name}</strong></td>
      <td>${template.product_name || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${template.kiotviet_item_code || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${template.size_label || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${template.width_mm && template.height_mm ? `${template.width_mm} × ${template.height_mm} mm` : '<span style="color:var(--text3)">—</span>'}</td>
      <td>${template.material_name_linked || template.material_type || '<span style="color:var(--text3)">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <button class="btn-secondary" onclick="showTemplatePricingModal(${template.id})" style="padding:5px 8px" title="Quản lý giá">💰 Giá</button>
          <button class="btn-secondary" onclick="viewTemplateConfigs(${template.id})" style="padding:5px 8px" title="Xem cấu hình">⚙️ Cấu hình</button>
          <button class="btn-secondary" onclick="showEditTemplateModal(${template.id})" style="padding:5px 8px" title="Sửa">✏️</button>
          <button class="btn-secondary" onclick="showUploadTemplateFilesModal(${template.id})" style="padding:5px 8px" title="Upload file">📤 File</button>
          <button class="btn-secondary" onclick="downloadCurrentTemplateFile(${template.id}, 'print')" style="padding:5px 8px" title="Tải file in">🖨️ In</button>
          <button class="btn-secondary" onclick="downloadCurrentTemplateFile(${template.id}, 'die_cut')" style="padding:5px 8px" title="Tải file bế">✂️ Bế</button>
          <button class="btn-danger" onclick="confirmDeleteTemplate(${template.id})" style="padding:5px 8px" title="Xóa">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Mẫu tem <span style="color:var(--text3);font-size:14px;font-weight:400">(${total})</span></h2>
        <button class="btn-primary" onclick="showCreateTemplateModal()">+ Tạo mẫu tem</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input type="text" placeholder="🔍  Tìm tên mẫu, sản phẩm, mã KiotViet..." class="form-input"
          value="${f.search}" oninput="updateFilter('templates','search',this.value)" style="flex:1">
        ${f.search ? `<button class="btn-secondary" onclick="resetFilters('templates')">✕</button>` : ''}
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Tên mẫu</th><th>Sản phẩm</th><th>Mã KiotViet</th>
              <th>Kích thước</th><th>Kích thước (mm)</th><th>Chất liệu</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${labelTemplates.length > 0 ? renderPagination('templates', total, totalPages, page) : ''}
    </div>
  `;
}

// ============= PAPERS VIEW =============
function renderPapersView(container) {
  const filtered = applyFilters(paperSizes, 'papers');
  const { items: pageItems, total, totalPages, page } = applyPagination(filtered, 'papers');
  const f = filterState.papers;

  const rowsHtml = pageItems.length === 0 ? `
    <tr><td colspan="5" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">${paperSizes.length === 0 ? '📄' : '🔍'}</div>
      <div style="color:var(--text3);font-size:14px">${paperSizes.length === 0 ? 'Chưa có khổ giấy nào' : 'Không tìm thấy khổ giấy phù hợp'}</div>
      ${paperSizes.length === 0 ? `<button class="btn-primary" style="margin-top:16px" onclick="showCreatePaperModal()">+ Thêm khổ giấy đầu tiên</button>` : `<button class="btn-secondary" style="margin-top:12px" onclick="resetFilters('papers')">Xóa bộ lọc</button>`}
    </td></tr>
  ` : pageItems.map(paper => `
    <tr>
      <td><strong>${paper.name}</strong></td>
      <td>${paper.width_mm} × ${paper.height_mm} ${paper.unit}</td>
      <td>${paper.is_common ? '<span class="status-badge status-completed">⭐ Phổ biến</span>' : '<span style="color:var(--text3);font-size:12px">—</span>'}</td>
      <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${paper.note || '<span style="color:var(--text3)">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-secondary" onclick="showEditPaperModal(${paper.id})" style="padding:5px 8px" title="Sửa">✏️</button>
          <button class="btn-danger" onclick="confirmDeletePaper(${paper.id})" style="padding:5px 8px" title="Xóa">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Khổ giấy <span style="color:var(--text3);font-size:14px;font-weight:400">(${total})</span></h2>
        <button class="btn-primary" onclick="showCreatePaperModal()">+ Thêm khổ giấy</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input type="text" placeholder="🔍  Tìm tên khổ giấy..." class="form-input"
          value="${f.search}" oninput="updateFilter('papers','search',this.value)" style="flex:1">
        <select class="form-select" onchange="updateFilter('papers','isCommon',this.value)" style="width:160px">
          <option value="">Tất cả loại</option>
          <option value="true" ${f.isCommon==='true'?'selected':''}>⭐ Phổ biến</option>
          <option value="false" ${f.isCommon==='false'?'selected':''}>Không phổ biến</option>
        </select>
        ${(f.search || f.isCommon) ? `<button class="btn-secondary" onclick="resetFilters('papers')">✕</button>` : ''}
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Tên khổ giấy</th><th>Kích thước</th><th>Loại</th><th>Ghi chú</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${paperSizes.length > 0 ? renderPagination('papers', total, totalPages, page) : ''}
    </div>
  `;
}

// ============= CUSTOMERS VIEW =============
function renderCustomersView(container) {
  const filtered = applyFilters(customers, 'customers');
  const { items: pageItems, total, totalPages, page } = applyPagination(filtered, 'customers');
  const f = filterState.customers;

  const rowsHtml = pageItems.length === 0 ? `
    <tr><td colspan="5" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">${customers.length === 0 ? '👥' : '🔍'}</div>
      <div style="color:var(--text3);font-size:14px">${customers.length === 0 ? 'Chưa có khách hàng nào' : 'Không tìm thấy khách hàng phù hợp'}</div>
      ${customers.length === 0 ? `<button class="btn-primary" style="margin-top:16px" onclick="showCreateCustomerModal()">+ Thêm khách hàng đầu tiên</button>` : `<button class="btn-secondary" style="margin-top:12px" onclick="resetFilters('customers')">Xóa bộ lọc</button>`}
    </td></tr>
  ` : pageItems.map(customer => `
    <tr>
      <td><strong>${customer.name}</strong></td>
      <td>${customer.code || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${customer.phone || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${customer.email || '<span style="color:var(--text3)">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-secondary" onclick="showEditCustomerModal(${customer.id})" style="padding:5px 8px" title="Sửa">✏️</button>
          <button class="btn-danger" onclick="confirmDeleteCustomer(${customer.id})" style="padding:5px 8px" title="Xóa">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Khách hàng <span style="color:var(--text3);font-size:14px;font-weight:400">(${total})</span></h2>
        <button class="btn-primary" onclick="showCreateCustomerModal()">+ Thêm khách hàng</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input type="text" placeholder="🔍  Tìm tên, mã KH, số điện thoại..." class="form-input"
          value="${f.search}" oninput="updateFilter('customers','search',this.value)" style="flex:1">
        ${f.search ? `<button class="btn-secondary" onclick="resetFilters('customers')">✕</button>` : ''}
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Tên khách hàng</th><th>Mã KH</th><th>Điện thoại</th><th>Email</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${customers.length > 0 ? renderPagination('customers', total, totalPages, page) : ''}
    </div>
  `;
}

// Show create customer modal
function showCreateCustomerModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'customer-modal';

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Thêm khách hàng mới</h3>
        <button class="btn-close" onclick="closeModal('customer-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Tên khách hàng *</label>
        <input type="text" class="form-input" id="customer-name" placeholder="Nhập tên khách hàng">
      </div>

      <div class="form-group">
        <label class="form-label">Mã khách hàng</label>
        <input type="text" class="form-input" id="customer-code" placeholder="VD: KH001">
      </div>

      <div class="form-group">
        <label class="form-label">Ghi chú</label>
        <textarea class="form-textarea" id="customer-note" placeholder="Ghi chú về khách hàng..."></textarea>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('customer-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreateCustomer()">Thêm khách hàng</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

// Handle create customer
async function handleCreateCustomer() {
  const name = document.getElementById('customer-name').value.trim();
  const code = document.getElementById('customer-code').value.trim();
  const note = document.getElementById('customer-note').value.trim();

  if (!name) {
    showToast('Vui lòng nhập tên khách hàng', 'warning');
    document.getElementById('customer-name').focus();
    return;
  }

  const customerData = { name, code: code || null, note: note || null };

  showLoading('Đang thêm khách hàng...');
  const result = await createCustomer(customerData);
  hideLoading();

  if (result) {
    customers.push(result);
    closeModal('customer-modal');

    // If called from order modal, refresh customer dropdown
    const orderCustomerSelect = document.getElementById('order-customer');
    if (orderCustomerSelect) {
      const newOption = document.createElement('option');
      newOption.value = result.id;
      newOption.textContent = result.name;
      newOption.selected = true;
      orderCustomerSelect.appendChild(newOption);
      showToast(`Đã thêm khách hàng ${result.name}`, 'success');
    } else {
      // If not in order modal, refresh the view
      renderViewContent();
      showToast(`Đã thêm khách hàng ${result.name}`, 'success');
    }
  }
}

// ============= PAPER SIZE MODALS =============
function showCreatePaperModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'paper-modal';

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Thêm khổ giấy mới</h3>
        <button class="btn-close" onclick="closeModal('paper-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Tên khổ giấy *</label>
        <input type="text" class="form-input" id="paper-name" placeholder="VD: 32x35, A4">
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Chiều rộng (mm) *</label>
          <input type="number" step="0.01" class="form-input" id="paper-width" placeholder="320">
        </div>
        <div class="form-group">
          <label class="form-label">Chiều cao (mm) *</label>
          <input type="number" step="0.01" class="form-input" id="paper-height" placeholder="350">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">
          <input type="checkbox" id="paper-common" style="width: auto; margin-right: 8px;">
          Khổ giấy phổ biến
        </label>
      </div>

      <div class="form-group">
        <label class="form-label">Ghi chú</label>
        <textarea class="form-textarea" id="paper-note" placeholder="Ghi chú về khổ giấy..."></textarea>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('paper-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreatePaper()">Thêm khổ giấy</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreatePaper() {
  const name = document.getElementById('paper-name').value.trim();
  const width = parseFloat(document.getElementById('paper-width').value);
  const height = parseFloat(document.getElementById('paper-height').value);
  const isCommon = document.getElementById('paper-common').checked;
  const note = document.getElementById('paper-note').value.trim();

  if (!name) {
    showToast('Vui lòng nhập tên khổ giấy', 'warning');
    return;
  }

  if (!width || !height || width <= 0 || height <= 0) {
    showToast('Vui lòng nhập kích thước hợp lệ (> 0)', 'warning');
    return;
  }

  const paperData = { name, width_mm: width, height_mm: height, unit: 'mm', is_common: isCommon, note: note || null };

  showLoading('Đang thêm khổ giấy...');
  const result = await createPaperSize(paperData);
  hideLoading();

  if (result) {
    paperSizes.push(result);
    closeModal('paper-modal');
    renderViewContent();
    showToast(`Đã thêm khổ giấy ${result.name}`, 'success');
  }
}

async function confirmDeletePaper(id) {
  const paper = paperSizes.find(p => p.id === id);
  showConfirm(
    'Xóa khổ giấy',
    `Bạn có chắc muốn xóa khổ giấy <strong>${paper?.name || ''}</strong>? Thao tác này không thể hoàn tác.`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deletePaperSize(id);
      hideLoading();
      if (success) {
        paperSizes = paperSizes.filter(p => p.id !== id);
        renderViewContent();
        showToast('Đã xóa khổ giấy thành công', 'success');
      } else {
        showToast('Không thể xóa khổ giấy', 'error');
      }
    },
    'Xóa', true
  );
}

// ============= MATERIALS MASTER VIEW =============
function renderMaterialsMasterView(container) {
  const filtered = applyFilters(materialsMaster, 'materialsMaster');
  const { items: pageItems, total, totalPages, page } = applyPagination(filtered, 'materialsMaster');
  const f = filterState.materialsMaster;

  const rowsHtml = pageItems.length === 0 ? `
    <tr><td colspan="3" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">🧱</div>
      <div style="color:var(--text3);font-size:14px">${materialsMaster.length === 0 ? 'Chưa có chất liệu nào' : 'Không tìm thấy chất liệu phù hợp'}</div>
    </td></tr>
  ` : pageItems.map(item => `
    <tr>
      <td><strong>${item.name || ''}</strong></td>
      <td>${item.description || '<span style="color:var(--text3)">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-secondary" onclick="showEditMaterialMasterModal(${item.id})" style="padding:5px 8px">✏️</button>
          <button class="btn-danger" onclick="confirmDeleteMaterialMaster(${item.id})" style="padding:5px 8px">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Chất liệu <span style="color:var(--text3);font-size:14px;font-weight:400">(${total})</span></h2>
        <button class="btn-primary" onclick="showCreateMaterialMasterModal()">+ Thêm chất liệu</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input type="text" placeholder="🔍  Tìm chất liệu..." class="form-input"
          value="${f.search}" oninput="updateFilter('materialsMaster','search',this.value)" style="flex:1">
        ${f.search ? `<button class="btn-secondary" onclick="resetFilters('materialsMaster')">✕</button>` : ''}
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr><th>Tên chất liệu</th><th>Mô tả</th><th>Thao tác</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${materialsMaster.length > 0 ? renderPagination('materialsMaster', total, totalPages, page) : ''}
    </div>
  `;
}

function showCreateMaterialMasterModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'material-master-modal';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Thêm chất liệu</h3>
        <button class="btn-close" onclick="closeModal('material-master-modal')">&times;</button>
      </div>
      <div class="form-group">
        <label class="form-label">Tên chất liệu *</label>
        <input type="text" class="form-input" id="material-master-name">
      </div>
      <div class="form-group">
        <label class="form-label">Mô tả</label>
        <textarea class="form-textarea" id="material-master-desc"></textarea>
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('material-master-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreateMaterialMaster()">Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleCreateMaterialMaster() {
  const name = document.getElementById('material-master-name').value.trim();
  const description = document.getElementById('material-master-desc').value.trim();
  if (!name) {
    showToast('Vui lòng nhập tên chất liệu', 'warning');
    return;
  }

  showLoading('Đang tạo chất liệu...');
  try {
    const result = await createMaterialMaster({ name, description: description || null });
    if (result) {
      materialsMaster.push(result);
      closeModal('material-master-modal');
      renderViewContent();
      showToast('Đã thêm chất liệu', 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể thêm chất liệu', 'error');
  } finally {
    hideLoading();
  }
}

function showEditMaterialMasterModal(id) {
  const item = materialsMaster.find(m => m.id === id);
  if (!item) return;
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'material-master-edit-modal';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Sửa chất liệu</h3>
        <button class="btn-close" onclick="closeModal('material-master-edit-modal')">&times;</button>
      </div>
      <div class="form-group">
        <label class="form-label">Tên chất liệu *</label>
        <input type="text" class="form-input" id="material-master-edit-name" value="${item.name || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Mô tả</label>
        <textarea class="form-textarea" id="material-master-edit-desc">${item.description || ''}</textarea>
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('material-master-edit-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleUpdateMaterialMaster(${id})">Cập nhật</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleUpdateMaterialMaster(id) {
  const name = document.getElementById('material-master-edit-name').value.trim();
  const description = document.getElementById('material-master-edit-desc').value.trim();
  if (!name) {
    showToast('Vui lòng nhập tên chất liệu', 'warning');
    return;
  }

  showLoading('Đang cập nhật chất liệu...');
  try {
    const result = await updateMaterialMaster(id, { name, description: description || null });

    await Promise.all(labelTemplates
      .filter(t => Number(t.material_id) === Number(id))
      .map(t => apiCall(`${API_BASE}/label-templates/${t.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          template_name: t.template_name,
          product_id: t.product_id || null,
          product_name: t.product_name || null,
          kiotviet_item_code: t.kiotviet_item_code || null,
          size_label: t.size_label || null,
          width_mm: t.width_mm || null,
          height_mm: t.height_mm || null,
          material_id: Number(id),
          material_type: name,
          note: t.note || null
        })
      }).catch(() => null)));

    await loadAllData();

    if (result) {
      materialsMaster = materialsMaster.map(m => m.id === id ? result : m);
      labelTemplates = labelTemplates.map(t => {
        if (Number(t.material_id) !== Number(id)) return t;
        return {
          ...t,
          material_type: name,
          material_name_linked: name
        };
      });
      closeModal('material-master-edit-modal');
      renderViewContent();
      showToast('Đã cập nhật chất liệu', 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể cập nhật chất liệu', 'error');
  } finally {
    hideLoading();
  }
}

async function confirmDeleteMaterialMaster(id) {
  const item = materialsMaster.find(m => m.id === id);
  showConfirm('Xóa chất liệu', `Bạn có chắc muốn xóa <strong>${item?.name || ''}</strong>?`, async () => {
    showLoading('Đang xóa chất liệu...');
    try {
      await deleteMaterialMaster(id);
      materialsMaster = materialsMaster.filter(m => m.id !== id);
      renderViewContent();
      showToast('Đã xóa chất liệu', 'success');
    } catch (error) {
      showToast(error.message || 'Không thể xóa chất liệu', 'error');
    } finally {
      hideLoading();
    }
  }, 'Xóa', true);
}

// ============= PRODUCTS MASTER VIEW =============
function renderProductsMasterView(container) {
  const filtered = applyFilters(productsMaster, 'productsMaster');
  const { items: pageItems, total, totalPages, page } = applyPagination(filtered, 'productsMaster');
  const f = filterState.productsMaster;

  const rowsHtml = pageItems.length === 0 ? `
    <tr><td colspan="7" style="padding:48px;text-align:center">
      <div style="color:var(--text3);font-size:32px;margin-bottom:12px">📦</div>
      <div style="color:var(--text3);font-size:14px">${productsMaster.length === 0 ? 'Chưa có sản phẩm nào' : 'Không tìm thấy sản phẩm phù hợp'}</div>
    </td></tr>
  ` : pageItems.map(item => `
    <tr>
      <td><strong>${item.name || ''}</strong></td>
      <td>${item.kiotviet_item_code || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${item.size_label || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${item.width_mm || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${item.height_mm || '<span style="color:var(--text3)">—</span>'}</td>
      <td>${item.category || '<span style="color:var(--text3)">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-secondary" onclick="showEditProductMasterModal(${item.id})" style="padding:5px 8px">✏️</button>
          <button class="btn-danger" onclick="confirmDeleteProductMaster(${item.id})" style="padding:5px 8px">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Sản phẩm <span style="color:var(--text3);font-size:14px;font-weight:400">(${total})</span></h2>
        <button class="btn-primary" onclick="showCreateProductMasterModal()">+ Thêm sản phẩm</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input type="text" placeholder="🔍  Tìm sản phẩm..." class="form-input"
          value="${f.search}" oninput="updateFilter('productsMaster','search',this.value)" style="flex:1">
        ${f.search ? `<button class="btn-secondary" onclick="resetFilters('productsMaster')">✕</button>` : ''}
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr><th>Tên sản phẩm</th><th>Mã KiotViet</th><th>Kích thước tem</th><th>Rộng</th><th>Cao</th><th>Danh mục</th><th>Thao tác</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${productsMaster.length > 0 ? renderPagination('productsMaster', total, totalPages, page) : ''}
    </div>
  `;
}

function showCreateProductMasterModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'product-master-modal';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Thêm sản phẩm</h3>
        <button class="btn-close" onclick="closeModal('product-master-modal')">&times;</button>
      </div>
      <div class="form-group">
        <label class="form-label">Tên sản phẩm *</label>
        <input type="text" class="form-input" id="product-master-name">
      </div>
      <div class="form-group">
        <label class="form-label">Mã KiotViet</label>
        <input type="text" class="form-input" id="product-master-kiotviet" placeholder="Mã sản phẩm trên KiotViet">
      </div>
      <div class="form-group">
        <label class="form-label">Kích thước tem</label>
        <input type="text" class="form-input" id="product-master-size-label" placeholder="VD: 50x70mm">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Chiều rộng (mm)</label>
          <input type="number" step="0.01" class="form-input" id="product-master-width-mm" placeholder="50">
        </div>
        <div class="form-group">
          <label class="form-label">Chiều cao (mm)</label>
          <input type="number" step="0.01" class="form-input" id="product-master-height-mm" placeholder="70">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Danh mục</label>
        <input type="text" class="form-input" id="product-master-category" placeholder="label">
      </div>
      <div class="form-group">
        <label class="form-label">Mô tả</label>
        <textarea class="form-textarea" id="product-master-desc"></textarea>
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('product-master-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreateProductMaster()">Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleCreateProductMaster() {
  const name = document.getElementById('product-master-name').value.trim();
  const kiotvietItemCode = document.getElementById('product-master-kiotviet').value.trim();
  const sizeLabel = document.getElementById('product-master-size-label').value.trim();
  const widthMm = document.getElementById('product-master-width-mm').value;
  const heightMm = document.getElementById('product-master-height-mm').value;
  const category = document.getElementById('product-master-category').value.trim() || 'label';
  const description = document.getElementById('product-master-desc').value.trim();
  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm', 'warning');
    return;
  }

  showLoading('Đang tạo sản phẩm...');
  try {
    const result = await createProductMaster({
      name,
      category,
      description: description || null,
      kiotviet_item_code: kiotvietItemCode || null,
      size_label: sizeLabel || null,
      width_mm: widthMm ? parseFloat(widthMm) : null,
      height_mm: heightMm ? parseFloat(heightMm) : null
    });
    if (result) {
      productsMaster.push(result);
      closeModal('product-master-modal');
      renderViewContent();
      showToast('Đã thêm sản phẩm', 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể thêm sản phẩm', 'error');
  } finally {
    hideLoading();
  }
}

function showEditProductMasterModal(id) {
  const item = productsMaster.find(p => p.id === id);
  if (!item) return;
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'product-master-edit-modal';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Sửa sản phẩm</h3>
        <button class="btn-close" onclick="closeModal('product-master-edit-modal')">&times;</button>
      </div>
      <div class="form-group">
        <label class="form-label">Tên sản phẩm *</label>
        <input type="text" class="form-input" id="product-master-edit-name" value="${item.name || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Mã KiotViet</label>
        <input type="text" class="form-input" id="product-master-edit-kiotviet" value="${item.kiotviet_item_code || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Kích thước tem</label>
        <input type="text" class="form-input" id="product-master-edit-size-label" value="${item.size_label || ''}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Chiều rộng (mm)</label>
          <input type="number" step="0.01" class="form-input" id="product-master-edit-width-mm" value="${item.width_mm || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Chiều cao (mm)</label>
          <input type="number" step="0.01" class="form-input" id="product-master-edit-height-mm" value="${item.height_mm || ''}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Danh mục</label>
        <input type="text" class="form-input" id="product-master-edit-category" value="${item.category || 'label'}">
      </div>
      <div class="form-group">
        <label class="form-label">Mô tả</label>
        <textarea class="form-textarea" id="product-master-edit-desc">${item.description || ''}</textarea>
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('product-master-edit-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleUpdateProductMaster(${id})">Cập nhật</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleUpdateProductMaster(id) {
  const name = document.getElementById('product-master-edit-name').value.trim();
  const kiotvietItemCode = document.getElementById('product-master-edit-kiotviet').value.trim();
  const sizeLabel = document.getElementById('product-master-edit-size-label').value.trim();
  const widthMm = document.getElementById('product-master-edit-width-mm').value;
  const heightMm = document.getElementById('product-master-edit-height-mm').value;
  const category = document.getElementById('product-master-edit-category').value.trim() || 'label';
  const description = document.getElementById('product-master-edit-desc').value.trim();
  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm', 'warning');
    return;
  }

  showLoading('Đang cập nhật sản phẩm...');
  try {
    const result = await updateProductMaster(id, {
      name,
      category,
      description: description || null,
      kiotviet_item_code: kiotvietItemCode || null,
      size_label: sizeLabel || null,
      width_mm: widthMm ? parseFloat(widthMm) : null,
      height_mm: heightMm ? parseFloat(heightMm) : null,
      active: true
    });

    await Promise.all(labelTemplates
      .filter(t => Number(t.product_id) === Number(id))
      .map(t => apiCall(`${API_BASE}/label-templates/${t.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          template_name: t.template_name,
          product_id: Number(id),
          product_name: name,
          kiotviet_item_code: kiotvietItemCode || null,
          size_label: sizeLabel || null,
          width_mm: widthMm ? parseFloat(widthMm) : null,
          height_mm: heightMm ? parseFloat(heightMm) : null,
          material_id: t.material_id || null,
          material_type: t.material_type || null,
          note: t.note || null
        })
      }).catch(() => null)));

    await loadAllData();
    if (result) {
      productsMaster = productsMaster.map(p => p.id === id ? result : p);
      labelTemplates = labelTemplates.map(t => {
        if (t.product_id !== id) return t;
        return {
          ...t,
          product_name: result.name || t.product_name,
          product_name_linked: result.name || t.product_name_linked,
          kiotviet_item_code: result.kiotviet_item_code ?? t.kiotviet_item_code,
          size_label: result.size_label ?? t.size_label,
          width_mm: result.width_mm ?? t.width_mm,
          height_mm: result.height_mm ?? t.height_mm
        };
      });
      closeModal('product-master-edit-modal');
      renderViewContent();
      showToast('Đã cập nhật sản phẩm', 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể cập nhật sản phẩm', 'error');
  } finally {
    hideLoading();
  }
}

async function confirmDeleteProductMaster(id) {
  const item = productsMaster.find(p => p.id === id);
  showConfirm('Xóa sản phẩm', `Bạn có chắc muốn xóa <strong>${item?.name || ''}</strong>?`, async () => {
    showLoading('Đang xóa sản phẩm...');
    try {
      await deleteProductMaster(id);
      productsMaster = productsMaster.filter(p => p.id !== id);
      renderViewContent();
      showToast('Đã xóa sản phẩm', 'success');
    } catch (error) {
      if (error.code === 'PRODUCT_LINKED_TO_LABEL_TEMPLATES') {
        const templates = Array.isArray(error.linked_templates) ? error.linked_templates : [];
        const names = templates.map(t => `• ${t.template_name}`).join('<br>');
        const detail = names ? `<br><br>Đang dùng trong mẫu tem:<br>${names}` : '';
        showToast(`Không thể xóa sản phẩm vì đang liên kết với mẫu tem.${detail}`, 'error', 7000);
      } else {
        showToast(error.message || 'Không thể xóa sản phẩm', 'error');
      }
    } finally {
      hideLoading();
    }
  }, 'Xóa', true);
}

// ============= TEMPLATE PRICING MODAL =============
async function showTemplatePricingModal(templateId) {
  const template = labelTemplates.find(t => t.id === templateId);
  if (!template) {
    showToast('Không tìm thấy mẫu tem', 'error');
    return;
  }

  let priceTiers = [];
  try {
    priceTiers = await getTemplatePriceTiers(templateId);
  } catch (error) {
    console.error('Load price tiers error:', error);
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'template-pricing-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width:900px;">
      <div class="modal-header">
        <h3 class="modal-title">Bảng giá - ${template.template_name}</h3>
        <button class="btn-close" onclick="closeModal('template-pricing-modal')">&times;</button>
      </div>

      <div style="margin-bottom:16px;padding:12px;background:var(--surface2);border-radius:8px">
        <div style="font-size:13px;color:var(--text2)">Mẫu tem: <strong style="color:var(--text)">${template.template_name}</strong></div>
        ${template.product_name ? `<div style="font-size:13px;color:var(--text2);margin-top:4px">Sản phẩm: ${template.product_name}</div>` : ''}
      </div>

      <div id="price-tiers-container" style="max-height:400px;overflow-y:auto">
        <!-- Price tiers will be rendered here -->
      </div>

      <button type="button" id="add-tier-btn" class="btn-secondary" style="margin-top:12px">+ Thêm bậc giá</button>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('template-pricing-modal')">Đóng</button>
        <button class="btn-primary" onclick="handleSaveTemplatePricing(${templateId})">💾 Lưu bảng giá</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Render existing tiers
  const container = document.getElementById('price-tiers-container');
  priceTiers.forEach((tier, index) => {
    addPriceTierRow(container, tier, index + 1);
  });

  // Add first empty row if no tiers
  if (priceTiers.length === 0) {
    addPriceTierRow(container, null, 1);
  }

  // Add tier button
  let tierCount = priceTiers.length || 1;
  document.getElementById('add-tier-btn').addEventListener('click', () => {
    tierCount++;
    addPriceTierRow(container, null, tierCount);
  });
}

function addPriceTierRow(container, tier, index) {
  const row = document.createElement('div');
  row.className = 'price-tier-row';
  row.dataset.tierId = tier?.id || '';
  row.style.cssText = 'border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:8px;background:var(--surface)';

  row.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span style="font-weight:600;font-size:13px;color:var(--text2)">Bậc #${index}</span>
      <button type="button" class="remove-tier-btn" style="color:var(--red);font-size:13px;background:none;border:none;cursor:pointer;padding:4px 8px">🗑️ Xóa</button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 2fr;gap:8px;align-items:end">
      <div class="form-group" style="margin:0">
        <label class="form-label" style="font-size:11px;margin-bottom:4px">Từ SL *</label>
        <input type="number" class="form-input tier-min-qty" value="${tier?.min_quantity || ''}" min="1" step="1" placeholder="1000" style="font-size:13px;padding:6px 8px">
      </div>
      <div class="form-group" style="margin:0">
        <label class="form-label" style="font-size:11px;margin-bottom:4px">Đến SL</label>
        <input type="number" class="form-input tier-max-qty" value="${tier?.max_quantity || ''}" min="1" step="1" placeholder="∞" style="font-size:13px;padding:6px 8px">
      </div>
      <div class="form-group" style="margin:0">
        <label class="form-label" style="font-size:11px;margin-bottom:4px">Đơn giá *</label>
        <input type="number" class="form-input tier-unit-price" value="${tier?.unit_price || ''}" min="0" step="0.01" placeholder="955" style="font-size:13px;padding:6px 8px">
      </div>
      <div class="form-group" style="margin:0">
        <label class="form-label" style="font-size:11px;margin-bottom:4px">Thành tiền *</label>
        <input type="number" class="form-input tier-total-price" value="${tier?.total_price || ''}" min="0" step="0.01" placeholder="955000" style="font-size:13px;padding:6px 8px">
      </div>
      <div class="form-group" style="margin:0">
        <label class="form-label" style="font-size:11px;margin-bottom:4px">Ghi chú</label>
        <input type="text" class="form-input tier-note" value="${tier?.note || ''}" placeholder="Ghi chú..." style="font-size:13px;padding:6px 8px">
      </div>
    </div>
  `;

  container.appendChild(row);

  // Auto-calculate unit price when total price or quantity changes
  const minQtyInput = row.querySelector('.tier-min-qty');
  const maxQtyInput = row.querySelector('.tier-max-qty');
  const unitPriceInput = row.querySelector('.tier-unit-price');
  const totalPriceInput = row.querySelector('.tier-total-price');

  function autoCalculateUnitPrice() {
    const minQty = parseInt(minQtyInput.value) || 0;
    const totalPrice = parseFloat(totalPriceInput.value) || 0;

    if (minQty > 0 && totalPrice > 0) {
      const unitPrice = totalPrice / minQty;
      unitPriceInput.value = unitPrice.toFixed(2);
    }
  }

  totalPriceInput.addEventListener('input', autoCalculateUnitPrice);
  minQtyInput.addEventListener('input', autoCalculateUnitPrice);

  // Remove button
  row.querySelector('.remove-tier-btn').addEventListener('click', () => {
    if (container.querySelectorAll('.price-tier-row').length > 1) {
      row.remove();
    } else {
      showToast('Phải có ít nhất 1 bậc giá', 'warning');
    }
  });
}

async function handleSaveTemplatePricing(templateId) {
  const rows = document.querySelectorAll('.price-tier-row');
  const tiersToSave = [];
  const tiersToUpdate = [];
  const existingIds = new Set();

  // Collect data from rows
  for (const row of rows) {
    const tierId = row.dataset.tierId;
    const minQty = parseInt(row.querySelector('.tier-min-qty').value);
    const maxQtyInput = row.querySelector('.tier-max-qty').value.trim();
    const maxQty = maxQtyInput ? parseInt(maxQtyInput) : null;
    const unitPrice = parseFloat(row.querySelector('.tier-unit-price').value);
    const totalPrice = parseFloat(row.querySelector('.tier-total-price').value);
    const note = row.querySelector('.tier-note').value.trim();

    // Validation
    if (!minQty || minQty <= 0) {
      showToast('Vui lòng nhập số lượng tối thiểu hợp lệ cho tất cả bậc giá', 'warning');
      return;
    }

    if (isNaN(unitPrice) || unitPrice < 0) {
      showToast('Vui lòng nhập đơn giá hợp lệ cho tất cả bậc giá', 'warning');
      return;
    }

    if (isNaN(totalPrice) || totalPrice < 0) {
      showToast('Vui lòng nhập thành tiền hợp lệ cho tất cả bậc giá', 'warning');
      return;
    }

    if (maxQty !== null && maxQty < minQty) {
      showToast('Số lượng tối đa phải lớn hơn hoặc bằng số lượng tối thiểu', 'warning');
      return;
    }

    const data = {
      label_template_id: templateId,
      min_quantity: minQty,
      max_quantity: maxQty,
      unit_price: unitPrice,
      total_price: totalPrice,
      note: note || null
    };

    if (tierId) {
      // Existing tier - update
      tiersToUpdate.push({ id: parseInt(tierId), data });
      existingIds.add(parseInt(tierId));
    } else {
      // New tier - create
      tiersToSave.push(data);
    }
  }

  try {
    showLoading('Đang lưu bảng giá...');

    // Get current tiers to find deleted ones
    const currentTiers = await getTemplatePriceTiers(templateId);
    const tiersToDelete = currentTiers.filter(t => !existingIds.has(t.id));

    // Delete removed tiers
    for (const tier of tiersToDelete) {
      await deleteTemplatePriceTier(tier.id);
    }

    // Update existing tiers
    for (const { id, data } of tiersToUpdate) {
      await updateTemplatePriceTier(id, data);
    }

    // Create new tiers
    for (const data of tiersToSave) {
      await createTemplatePriceTier(data);
    }

    hideLoading();
    showToast('Lưu bảng giá thành công', 'success');
    closeModal('template-pricing-modal');
  } catch (error) {
    hideLoading();
    console.error('Save pricing error:', error);
    showToast(error.message || 'Không thể lưu bảng giá', 'error');
  }
}

// ============= PRODUCT PRICING MODAL (OLD - DEPRECATED) =============
async function showProductPricingModal(productId) {
  const product = productsMaster.find(p => p.id === productId);
  if (!product) {
    showToast('Không tìm thấy sản phẩm', 'error');
    return;
  }

  // Load price tiers
  let priceTiers = [];
  try {
    priceTiers = await getPriceTiersByProduct(productId);
  } catch (error) {
    console.error('Load price tiers error:', error);
  }

  const fmt = (num) => (num || 0).toLocaleString('vi-VN');

  const tiersHtml = priceTiers.length > 0
    ? priceTiers.map(tier => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid var(--border);">${fmt(tier.min_quantity)}${tier.max_quantity ? ` - ${fmt(tier.max_quantity)}` : '+'}</td>
          <td style="padding: 12px; border-bottom: 1px solid var(--border); text-align: right;">${fmt(tier.unit_price)} đ</td>
          <td style="padding: 12px; border-bottom: 1px solid var(--border); text-align: right;">${fmt(tier.total_price)} đ</td>
          <td style="padding: 12px; border-bottom: 1px solid var(--border);">${tier.note || '<span style="color:var(--text3)">—</span>'}</td>
          <td style="padding: 12px; border-bottom: 1px solid var(--border);">
            <div style="display:flex;gap:4px">
              <button class="btn-secondary" onclick="showEditPriceTierModal(${tier.id}, ${productId})" style="padding:4px 8px;font-size:12px">✏️</button>
              <button class="btn-danger" onclick="confirmDeletePriceTier(${tier.id}, ${productId})" style="padding:4px 8px;font-size:12px">🗑️</button>
            </div>
          </td>
        </tr>
      `).join('')
    : '<tr><td colspan="5" style="padding: 20px; text-align: center; color: var(--text3);">Chưa có bậc giá nào</td></tr>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'product-pricing-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 900px;">
      <div class="modal-header">
        <h3 class="modal-title">💰 Bảng giá: ${product.name}</h3>
        <button class="btn-close" onclick="closeModal('product-pricing-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin sản phẩm -->
        <div style="background: var(--bg); padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px;">
          <strong>${product.name}</strong><br>
          ${product.kiotviet_item_code ? `Mã KiotViet: ${product.kiotviet_item_code}<br>` : ''}
          ${product.size_label ? `Kích thước: ${product.size_label}` : ''}
        </div>

        <!-- Nút thêm bậc giá -->
        <div style="margin-bottom: 16px;">
          <button class="btn-primary" onclick="showCreatePriceTierModal(${productId})">+ Thêm bậc giá</button>
        </div>

        <!-- Bảng giá -->
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: var(--surface2);">
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">Số lượng</th>
                <th style="padding: 12px; text-align: right; border-bottom: 2px solid var(--border);">Đơn giá</th>
                <th style="padding: 12px; text-align: right; border-bottom: 2px solid var(--border);">Tổng giá</th>
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">Ghi chú</th>
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${tiersHtml}
            </tbody>
          </table>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('product-pricing-modal')">Đóng</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

// ============= PRICE TIER MODALS =============
async function showCreatePriceTierModal(productId) {
  const product = productsMaster.find(p => p.id === productId);
  if (!product) {
    showToast('Không tìm thấy sản phẩm', 'error');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'create-price-tier-modal';

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Thêm bậc giá - ${product.name}</h3>
        <button class="btn-close" onclick="closeModal('create-price-tier-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Số lượng tối thiểu *</label>
        <input type="number" class="form-input" id="tier-min-qty" placeholder="VD: 1000" min="1" step="1">
      </div>

      <div class="form-group">
        <label class="form-label">Số lượng tối đa (để trống = không giới hạn)</label>
        <input type="number" class="form-input" id="tier-max-qty" placeholder="VD: 1999" min="1" step="1">
      </div>

      <div class="form-group">
        <label class="form-label">Đơn giá *</label>
        <input type="number" class="form-input" id="tier-unit-price" placeholder="VD: 955" min="0" step="0.01">
      </div>

      <div class="form-group">
        <label class="form-label">Thành tiền *</label>
        <input type="number" class="form-input" id="tier-total-price" placeholder="VD: 955000" min="0" step="0.01">
      </div>

      <div class="form-group">
        <label class="form-label">Ghi chú</label>
        <textarea class="form-textarea" id="tier-note" placeholder="Ghi chú về bậc giá này..."></textarea>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('create-price-tier-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreatePriceTier(${productId})">Tạo bậc giá</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreatePriceTier(productId) {
  const minQty = parseInt(document.getElementById('tier-min-qty').value);
  const maxQtyInput = document.getElementById('tier-max-qty').value.trim();
  const maxQty = maxQtyInput ? parseInt(maxQtyInput) : null;
  const unitPrice = parseFloat(document.getElementById('tier-unit-price').value);
  const totalPrice = parseFloat(document.getElementById('tier-total-price').value);
  const note = document.getElementById('tier-note').value.trim();

  if (!minQty || minQty <= 0) {
    showToast('Vui lòng nhập số lượng tối thiểu hợp lệ', 'warning');
    return;
  }

  if (isNaN(unitPrice) || unitPrice < 0) {
    showToast('Vui lòng nhập đơn giá hợp lệ', 'warning');
    return;
  }

  if (isNaN(totalPrice) || totalPrice < 0) {
    showToast('Vui lòng nhập thành tiền hợp lệ', 'warning');
    return;
  }

  if (maxQty !== null && maxQty < minQty) {
    showToast('Số lượng tối đa phải lớn hơn hoặc bằng số lượng tối thiểu', 'warning');
    return;
  }

  const data = {
    product_id: productId,
    min_quantity: minQty,
    max_quantity: maxQty,
    unit_price: unitPrice,
    total_price: totalPrice,
    note: note || null
  };

  const result = await createPriceTier(data);
  if (result) {
    showToast('Tạo bậc giá thành công', 'success');
    closeModal('create-price-tier-modal');
    closeModal('product-pricing-modal');
    showProductPricingModal(productId);
  }
}

async function showEditPriceTierModal(tierId, productId) {
  const product = productsMaster.find(p => p.id === productId);
  if (!product) {
    showToast('Không tìm thấy sản phẩm', 'error');
    return;
  }

  let priceTiers = [];
  try {
    priceTiers = await getPriceTiersByProduct(productId);
  } catch (error) {
    showToast('Không thể tải thông tin bậc giá', 'error');
    return;
  }

  const tier = priceTiers.find(t => t.id === tierId);
  if (!tier) {
    showToast('Không tìm thấy bậc giá', 'error');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-price-tier-modal';

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Sửa bậc giá - ${product.name}</h3>
        <button class="btn-close" onclick="closeModal('edit-price-tier-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Số lượng tối thiểu *</label>
        <input type="number" class="form-input" id="edit-tier-min-qty" value="${tier.min_quantity}" min="1" step="1">
      </div>

      <div class="form-group">
        <label class="form-label">Số lượng tối đa (để trống = không giới hạn)</label>
        <input type="number" class="form-input" id="edit-tier-max-qty" value="${tier.max_quantity || ''}" min="1" step="1">
      </div>

      <div class="form-group">
        <label class="form-label">Đơn giá *</label>
        <input type="number" class="form-input" id="edit-tier-unit-price" value="${tier.unit_price}" min="0" step="0.01">
      </div>

      <div class="form-group">
        <label class="form-label">Thành tiền *</label>
        <input type="number" class="form-input" id="edit-tier-total-price" value="${tier.total_price}" min="0" step="0.01">
      </div>

      <div class="form-group">
        <label class="form-label">Ghi chú</label>
        <textarea class="form-textarea" id="edit-tier-note">${tier.note || ''}</textarea>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('edit-price-tier-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleUpdatePriceTier(${tierId}, ${productId})">Cập nhật</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdatePriceTier(tierId, productId) {
  const minQty = parseInt(document.getElementById('edit-tier-min-qty').value);
  const maxQtyInput = document.getElementById('edit-tier-max-qty').value.trim();
  const maxQty = maxQtyInput ? parseInt(maxQtyInput) : null;
  const unitPrice = parseFloat(document.getElementById('edit-tier-unit-price').value);
  const totalPrice = parseFloat(document.getElementById('edit-tier-total-price').value);
  const note = document.getElementById('edit-tier-note').value.trim();

  if (!minQty || minQty <= 0) {
    showToast('Vui lòng nhập số lượng tối thiểu hợp lệ', 'warning');
    return;
  }

  if (isNaN(unitPrice) || unitPrice < 0) {
    showToast('Vui lòng nhập đơn giá hợp lệ', 'warning');
    return;
  }

  if (isNaN(totalPrice) || totalPrice < 0) {
    showToast('Vui lòng nhập thành tiền hợp lệ', 'warning');
    return;
  }

  if (maxQty !== null && maxQty < minQty) {
    showToast('Số lượng tối đa phải lớn hơn hoặc bằng số lượng tối thiểu', 'warning');
    return;
  }

  const data = {
    min_quantity: minQty,
    max_quantity: maxQty,
    unit_price: unitPrice,
    total_price: totalPrice,
    note: note || null
  };

  const result = await updatePriceTier(tierId, data);
  if (result) {
    showToast('Cập nhật bậc giá thành công', 'success');
    closeModal('edit-price-tier-modal');
    closeModal('product-pricing-modal');
    showProductPricingModal(productId);
  }
}

async function confirmDeletePriceTier(tierId, productId) {
  if (!confirm('Bạn có chắc muốn xóa bậc giá này?')) {
    return;
  }

  const success = await deletePriceTier(tierId);
  if (success) {
    showToast('Xóa bậc giá thành công', 'success');
    closeModal('product-pricing-modal');
    showProductPricingModal(productId);
  }
}

// ============= TEMPLATE MODALS =============
function showCreateTemplateModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'template-modal';

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Tạo mẫu tem mới</h3>
        <button class="btn-close" onclick="closeModal('template-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Tên mẫu tem *</label>
        <input type="text" class="form-input" id="template-name" placeholder="VD: Tem Coca Cola 330ml">
      </div>

      <div class="form-group">
        <label class="form-label">Sản phẩm</label>
        <select class="form-select" id="template-product-id" onchange="syncTemplateProductFields()">
          <option value="">-- Chọn sản phẩm --</option>
          ${productsMaster.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
        </select>
      </div>


      <div class="form-group">
        <label class="form-label">Mã KiotViet</label>
        <input type="text" class="form-input" id="template-kiotviet" placeholder="Mã sản phẩm trên KiotViet">
      </div>

      <div class="form-group">
        <label class="form-label">Kích thước tem</label>
        <input type="text" class="form-input" id="template-size" placeholder="VD: 5x7cm, 10x15cm">
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Chiều rộng (mm)</label>
          <input type="number" step="0.01" class="form-input" id="template-width" placeholder="50">
        </div>
        <div class="form-group">
          <label class="form-label">Chiều cao (mm)</label>
          <input type="number" step="0.01" class="form-input" id="template-height" placeholder="70">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Chất liệu</label>
        <select class="form-select" id="template-material-id" onchange="syncTemplateMaterialField()">
          <option value="">-- Chọn chất liệu --</option>
          ${materialsMaster.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
        </select>
      </div>


      <div class="form-group">
        <label class="form-label">File in (PDF/AI/CDR/EPS/SVG)</label>
        <input type="file" class="form-input" id="template-print-file" accept=".pdf,.ai,.cdr,.eps,.svg">
      </div>

      <div class="form-group">
        <label class="form-label">File bế (PDF/AI/CDR/EPS/SVG)</label>
        <input type="file" class="form-input" id="template-die-file" accept=".pdf,.ai,.cdr,.eps,.svg">
      </div>

      <div class="form-group">
        <label class="form-label">Ghi chú</label>
        <textarea class="form-textarea" id="template-note" placeholder="Ghi chú về mẫu tem..."></textarea>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('template-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleCreateTemplate()">Tạo mẫu tem</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreateTemplate() {
  const name = document.getElementById('template-name').value.trim();
  const productId = parseInt(document.getElementById('template-product-id')?.value || '') || null;
  const materialId = parseInt(document.getElementById('template-material-id')?.value || '') || null;
  const selectedProduct = productsMaster.find(p => p.id === productId) || null;
  const selectedMaterial = materialsMaster.find(m => m.id === materialId) || null;
  const kiotviet = document.getElementById('template-kiotviet').value.trim();
  const size = document.getElementById('template-size').value.trim();
  const width = parseFloat(document.getElementById('template-width').value) || null;
  const height = parseFloat(document.getElementById('template-height').value) || null;
  const note = document.getElementById('template-note').value.trim();
  const printFile = document.getElementById('template-print-file')?.files?.[0] || null;
  const dieFile = document.getElementById('template-die-file')?.files?.[0] || null;

  if (!name) {
    showToast('Vui lòng nhập tên mẫu tem', 'warning');
    document.getElementById('template-name').focus();
    return;
  }

  const templateData = {
    template_name: name,
    product_id: productId,
    product_name: selectedProduct?.name || null,
    kiotviet_item_code: kiotviet || selectedProduct?.kiotviet_item_code || null,
    size_label: size || selectedProduct?.size_label || null,
    width_mm: width || selectedProduct?.width_mm || null,
    height_mm: height || selectedProduct?.height_mm || null,
    material_id: materialId,
    material_type: selectedMaterial?.name || null,
    note: note || null
  };

  showLoading('Đang tạo mẫu tem...');
  try {
    const result = await createLabelTemplate(templateData);

    if (result) {
      if (printFile) {
        await uploadTemplateFile(result.id, 'print', printFile);
      }
      if (dieFile) {
        await uploadTemplateFile(result.id, 'die_cut', dieFile);
      }

      labelTemplates.push(result);
      closeModal('template-modal');
      await loadAllData();
      renderViewContent();
      showToast(`Đã tạo mẫu tem ${result.template_name}`, 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể tạo mẫu tem', 'error');
  } finally {
    hideLoading();
  }
}

function syncTemplateProductFields() {
  const productId = parseInt(document.getElementById('template-product-id')?.value || '', 10);
  if (!productId) return;
  const product = productsMaster.find(p => p.id === productId);
  if (!product) return;

  const kiotvietInput = document.getElementById('template-kiotviet');
  const sizeLabelInput = document.getElementById('template-size');
  const widthInput = document.getElementById('template-width');
  const heightInput = document.getElementById('template-height');

  if (kiotvietInput && !kiotvietInput.value.trim()) {
    kiotvietInput.value = product.kiotviet_item_code || '';
  }
  if (sizeLabelInput && !sizeLabelInput.value.trim()) {
    sizeLabelInput.value = product.size_label || '';
  }
  if (widthInput && !widthInput.value) {
    widthInput.value = product.width_mm || '';
  }
  if (heightInput && !heightInput.value) {
    heightInput.value = product.height_mm || '';
  }
}

function syncTemplateMaterialField() {
  const materialId = parseInt(document.getElementById('template-material-id')?.value || '', 10);
  if (!materialId) return;
  const material = materialsMaster.find(m => m.id === materialId);
  if (!material) return;

  const materialInput = document.getElementById('template-material');
  if (materialInput && !materialInput.value.trim()) {
    materialInput.value = material.name || '';
  }
}

async function showUploadTemplateFilesModal(templateId) {
  const tmpl = labelTemplates.find(t => t.id === templateId);
  const files = await getTemplateFiles(templateId).catch(() => []);
  const grouped = {
    print: files.find(f => f.file_type === 'print' && f.is_current),
    die_cut: files.find(f => f.file_type === 'die_cut' && f.is_current)
  };

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'template-files-modal';
  modal.innerHTML = `
    <div class="modal" style="max-width:640px;">
      <div class="modal-header">
        <h3 class="modal-title">File mẫu: ${tmpl?.template_name || ''}</h3>
        <button class="btn-close" onclick="closeModal('template-files-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">File in hiện tại</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <span style="font-size:12px;color:var(--text2);flex:1">${grouped.print?.original_name || 'Chưa có file'}</span>
          ${grouped.print ? `
            <button class="btn-secondary" onclick="downloadTemplateFile(${templateId}, { id: ${grouped.print.id}, original_name: '${(grouped.print.original_name || '').replace(/'/g, "\\'")}' })" style="padding:4px 8px">Tải</button>
            <button class="btn-secondary" onclick="showRenameFileModal(${templateId}, ${grouped.print.id}, '${(grouped.print.original_name || '').replace(/'/g, "\\'")}', 'print')" style="padding:4px 8px">✏️</button>
          ` : ''}
        </div>
        <input type="file" class="form-input" id="upload-print-file" accept=".pdf,.ai,.cdr,.eps,.svg" style="margin-top:8px;">
      </div>

      <div class="form-group">
        <label class="form-label">File bế hiện tại</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <span style="font-size:12px;color:var(--text2);flex:1">${grouped.die_cut?.original_name || 'Chưa có file'}</span>
          ${grouped.die_cut ? `
            <button class="btn-secondary" onclick="downloadTemplateFile(${templateId}, { id: ${grouped.die_cut.id}, original_name: '${(grouped.die_cut.original_name || '').replace(/'/g, "\\'")}' })" style="padding:4px 8px">Tải</button>
            <button class="btn-secondary" onclick="showRenameFileModal(${templateId}, ${grouped.die_cut.id}, '${(grouped.die_cut.original_name || '').replace(/'/g, "\\'")}', 'die_cut')" style="padding:4px 8px">✏️</button>
          ` : ''}
        </div>
        <input type="file" class="form-input" id="upload-die-file" accept=".pdf,.ai,.cdr,.eps,.svg" style="margin-top:8px;">
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('template-files-modal')">Đóng</button>
        <button class="btn-primary" onclick="handleUploadTemplateFiles(${templateId})">Upload</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUploadTemplateFiles(templateId) {
  const printFile = document.getElementById('upload-print-file')?.files?.[0] || null;
  const dieFile = document.getElementById('upload-die-file')?.files?.[0] || null;

  if (!printFile && !dieFile) {
    showToast('Vui lòng chọn ít nhất 1 file', 'warning');
    return;
  }

  showLoading('Đang upload file...');
  try {
    if (printFile) await uploadTemplateFile(templateId, 'print', printFile);
    if (dieFile) await uploadTemplateFile(templateId, 'die_cut', dieFile);
    hideLoading();
    showToast('Upload file thành công', 'success');
    closeModal('template-files-modal');
  } catch (error) {
    hideLoading();
    showToast(error.message || 'Không thể upload file', 'error');
  }
}

async function downloadCurrentTemplateFile(templateId, fileType) {
  try {
    const files = await getTemplateFiles(templateId);
    const file = files.find(f => f.file_type === fileType && f.is_current);
    if (!file) {
      showToast(fileType === 'print' ? 'Mẫu này chưa có file in' : 'Mẫu này chưa có file bế', 'warning');
      return;
    }
    await downloadTemplateFile(templateId, file);
  } catch (error) {
    showToast(error.message || 'Không thể tải file', 'error');
  }
}

async function showRenameFileModal(templateId, fileId, currentName, fileType) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'rename-file-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width:480px;">
      <div class="modal-header">
        <h3 class="modal-title">Đổi tên file ${fileType === 'print' ? 'in' : 'bế'}</h3>
        <button class="btn-close" onclick="closeModal('rename-file-modal')">&times;</button>
      </div>

      <div class="form-group">
        <label class="form-label">Tên file mới *</label>
        <input type="text" class="form-input" id="new-file-name" value="${currentName.replace(/"/g, '&quot;')}" placeholder="Nhập tên file mới">
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" onclick="closeModal('rename-file-modal')">Hủy</button>
        <button class="btn-primary" onclick="handleRenameFile(${templateId}, ${fileId})">Đổi tên</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  setTimeout(() => {
    document.getElementById('new-file-name')?.focus();
  }, 100);
}

async function handleRenameFile(templateId, fileId) {
  const newName = document.getElementById('new-file-name')?.value.trim();

  if (!newName) {
    showToast('Vui lòng nhập tên file mới', 'warning');
    return;
  }

  try {
    showLoading('Đang đổi tên...');
    await renameTemplateFile(templateId, fileId, newName);
    showToast('Đổi tên file thành công', 'success');
    closeModal('rename-file-modal');
    closeModal('template-files-modal');
    await loadAllData();
    renderViewContent();
  } catch (error) {
    console.error('Rename file error:', error);
    showToast(error.message || 'Không thể đổi tên file', 'error');
  } finally {
    hideLoading();
  }
}

async function confirmDeleteTemplate(id) {
  const tmpl = labelTemplates.find(t => t.id === id);
  showConfirm(
    'Xóa mẫu tem',
    `Bạn có chắc muốn xóa mẫu tem <strong>${tmpl?.template_name || ''}</strong>? Thao tác này không thể hoàn tác.`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deleteLabelTemplate(id);
      hideLoading();
      if (success) {
        labelTemplates = labelTemplates.filter(t => t.id !== id);
        renderViewContent();
        showToast('Đã xóa mẫu tem thành công', 'success');
      } else {
        showToast('Không thể xóa mẫu tem', 'error');
      }
    },
    'Xóa', true
  );
}

// ============= CUSTOMER MODALS =============
async function confirmDeleteCustomer(id) {
  const cust = customers.find(c => c.id === id);
  showConfirm(
    'Xóa khách hàng',
    `Bạn có chắc muốn xóa khách hàng <strong>${cust?.name || ''}</strong>? Thao tác này không thể hoàn tác.`,
    async () => {
      showLoading('Đang xóa...');
      try {
        await apiCall(`${API_BASE}/customers/${id}`, { method: 'DELETE' });
        hideLoading();
        customers = customers.filter(c => c.id !== id);
        renderViewContent();
        showToast('Đã xóa khách hàng thành công', 'success');
      } catch (error) {
        hideLoading();
        console.error('Delete customer error:', error);
        showToast('Không thể xóa khách hàng: ' + (error.message || ''), 'error');
      }
    },
    'Xóa', true
  );
}

// Placeholder functions (to be implemented)
async function showEditOrderModal(id) {
  const order = orders.find(o => o.id === id);
  if (!order) {
    alert('Không tìm thấy đơn hàng');
    return;
  }

  const customersOptions = customers.map(c =>
    `<option value="${c.id}" ${c.id === order.customer_id ? 'selected' : ''}>${c.name}</option>`
  ).join('');

  const templatesOptions = labelTemplates.map(t =>
    `<option value="${t.id}">${t.template_name}</option>`
  ).join('');

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return dateStr.split('T')[0];
  };

  let existingItems = [];
  try {
    existingItems = await getOrderItems(id);
  } catch (error) {
    console.error('Load order items error:', error);
  }

  const existingItemsHtml = existingItems.length > 0
    ? existingItems.map((item, index) => `
      <tr class="existing-item-row" data-item-id="${item.id}" data-printed-qty="${item.printed_qty || 0}" data-cut-qty="${item.cut_qty || 0}" data-delivered-qty="${item.delivered_qty || 0}">
        <td style="padding:8px;border-bottom:1px solid var(--border);">${index + 1}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${item.template_name || 'N/A'}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${item.paper_size_name || 'N/A'}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);text-align:right;">
          <input type="number" class="form-input existing-qty" min="1" value="${item.ordered_qty || 0}" style="max-width:120px;display:inline-block;text-align:right;">
        </td>
        <td style="padding:8px;border-bottom:1px solid var(--border);text-align:center;">
          <input type="checkbox" class="existing-requires-cut" ${item.requires_cut === false ? '' : 'checked'}>
        </td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">
          <input type="text" class="form-input existing-note" value="${item.note || ''}" placeholder="Ghi chú dòng hàng" style="min-width:160px;">
        </td>
      </tr>
    `).join('')
    : '<tr><td colspan="6" style="padding:12px;text-align:center;color:var(--text3);">Chưa có dòng hàng</td></tr>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-order-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title">Sửa đơn hàng: ${order.order_code}</h3>
        <button class="btn-close" onclick="closeModal('edit-order-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Khách hàng</label>
          <select class="form-select" id="edit-customer" disabled style="background: var(--bg2);">
            ${customersOptions}
          </select>
          <small style="color: var(--text3); font-size: 11px;">Không thể đổi khách hàng sau khi tạo đơn</small>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="form-group">
            <label class="form-label">Ngày đặt</label>
            <input type="date" class="form-input" id="edit-order-date" value="${formatDate(order.order_date)}">
          </div>

          <div class="form-group">
            <label class="form-label">Ngày giao hàng</label>
            <input type="date" class="form-input" id="edit-delivery-date" value="${formatDate(order.delivery_date)}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Trạng thái</label>
          <select class="form-select" id="edit-status">
            <option value="draft" ${order.status === 'draft' ? 'selected' : ''}>Nháp</option>
            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Chờ xử lý</option>
            <option value="printing" ${order.status === 'printing' ? 'selected' : ''}>Đang in</option>
            <option value="cutting" ${order.status === 'cutting' ? 'selected' : ''}>Đang cắt</option>
            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Hoàn thành</option>
            <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Đã giao</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="edit-note" rows="3">${order.note || ''}</textarea>
        </div>

        <div style="margin-top: 16px; border-top: 1px solid var(--border); padding-top: 16px;">
          <h4 style="font-weight:600;margin-bottom:10px;">Dòng hàng hiện tại</h4>
          <div class="table-container" style="margin-bottom: 16px;">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Mẫu tem</th>
                  <th>Khổ giấy</th>
                  <th style="text-align:right;">SL tem</th>
                  <th style="text-align:center;">Cần bế</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>${existingItemsHtml}</tbody>
            </table>
          </div>

          <h4 style="font-weight:600;margin-bottom:10px;">Thêm dòng hàng mới</h4>
          <div id="edit-items-container">
            <div class="item-row" style="border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 12px;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Mẫu tem</label>
                  <select class="form-select template-select">
                    <option value="">-- Chọn mẫu tem --</option>
                    ${templatesOptions}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Khổ giấy</label>
                  <select class="form-select paper-select" disabled>
                    <option value="">-- Chọn mẫu tem trước --</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Số lượng tem</label>
                  <input type="number" class="form-input qty-input" min="1">
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size: 12px;">Số tờ cần in</label>
                  <input type="text" class="form-input sheets-display" readonly style="background: var(--bg2);" value="0">
                </div>
                <div class="form-group" style="grid-column: span 2; display:flex; align-items:center; gap:8px; margin-bottom:0;">
                  <input type="checkbox" class="requires-cut" checked>
                  <label class="form-label" style="font-size: 12px; margin:0;">Cần bế</label>
                </div>
                <div class="form-group" style="grid-column: span 2;">
                  <label class="form-label" style="font-size: 12px;">Ghi chú</label>
                  <input type="text" class="form-input item-note">
                </div>
              </div>
            </div>
          </div>
          <button type="button" id="edit-add-item-btn" class="btn-secondary" style="font-size: 14px;">+ Thêm dòng hàng</button>
        </div>

        <div id="edit-form-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('edit-order-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleUpdateOrder(${id})">Cập nhật</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  let editItemCount = 1;
  setupItemRow(document.querySelector('#edit-items-container .item-row'));

  document.getElementById('edit-add-item-btn').addEventListener('click', () => {
    editItemCount++;
    const container = document.getElementById('edit-items-container');
    const newItem = document.createElement('div');
    newItem.className = 'item-row';
    newItem.style.cssText = 'border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 12px;';
    newItem.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span style="font-weight: 600; font-size: 14px;">Dòng hàng mới #${editItemCount}</span>
        <button type="button" class="remove-item-btn" style="color: var(--danger); font-size: 14px; background: none; border: none; cursor: pointer;">Xóa</button>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Mẫu tem</label>
          <select class="form-select template-select">
            <option value="">-- Chọn mẫu tem --</option>
            ${templatesOptions}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Khổ giấy</label>
          <select class="form-select paper-select" disabled>
            <option value="">-- Chọn mẫu tem trước --</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Số lượng tem</label>
          <input type="number" class="form-input qty-input" min="1">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 12px;">Số tờ cần in</label>
          <input type="text" class="form-input sheets-display" readonly style="background: var(--bg2);" value="0">
        </div>
        <div class="form-group" style="grid-column: span 2;">
          <label class="form-label" style="font-size: 12px;">Ghi chú</label>
          <input type="text" class="form-input item-note">
        </div>
      </div>
    `;
    container.appendChild(newItem);
    setupItemRow(newItem);
    const removeBtn = newItem.querySelector('.remove-item-btn');
    if (removeBtn) removeBtn.addEventListener('click', () => newItem.remove());
  });
}

async function handleUpdateOrder(id) {
  const orderDate = document.getElementById('edit-order-date').value;
  const deliveryDate = document.getElementById('edit-delivery-date').value;
  const status = document.getElementById('edit-status').value;
  const note = document.getElementById('edit-note').value.trim();
  const errorDiv = document.getElementById('edit-form-error');

  if (deliveryDate && orderDate && deliveryDate < orderDate) {
    errorDiv.textContent = 'Ngày giao hàng không được trước ngày đặt hàng';
    errorDiv.style.display = 'block';
    return;
  }

  const orderData = {
    order_date: orderDate || null,
    delivery_date: deliveryDate || null,
    status: status,
    note: note || null
  };

  const btn = document.querySelector('#edit-order-modal .btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang cập nhật...'; }

  try {
    const result = await updateOrder(id, orderData);

    const existingRows = document.querySelectorAll('#edit-order-modal .existing-item-row');
    let updatedCount = 0;

    for (const row of existingRows) {
      const itemId = parseInt(row.dataset.itemId);
      const qty = parseInt(row.querySelector('.existing-qty')?.value || '0');
      const requiresCut = row.querySelector('.existing-requires-cut')?.checked !== false;
      const itemNote = row.querySelector('.existing-note')?.value?.trim() || null;

      if (!itemId || !qty || qty < 1) {
        throw new Error('Dòng hàng hiện có phải có số lượng hợp lệ');
      }

      const printedQty = parseInt(row.dataset.printedQty || '0');

      // Allow ordered_qty to be less than printed_qty if within 1 sheet tolerance
      // This handles the case where we printed slightly more for sheet rounding
      if (qty < printedQty) {
        const templateName = row.querySelector('td:nth-child(2)')?.textContent || 'N/A';

        // Get labels_per_sheet from the row's config (we need to fetch this)
        // For now, we'll just warn but allow it if the difference is small
        const diff = printedQty - qty;

        // If difference is more than 100 labels, it's likely not just rounding
        if (diff > 100) {
          throw new Error(`Dòng "${templateName}": SL tem (${qty}) không được nhỏ hơn SL đã in (${printedQty}) quá nhiều. Chênh lệch: ${diff} tem`);
        }

        // Otherwise allow it (sheet rounding tolerance)
      }

      const updatedItem = await updateOrderItem(itemId, {
        ordered_qty: qty,
        requires_cut: requiresCut,
        note: itemNote
      });

      if (!updatedItem) {
        throw new Error('Không thể cập nhật dòng hàng hiện có');
      }

      updatedCount++;
    }

    const itemRows = document.querySelectorAll('#edit-items-container .item-row');
    let addedCount = 0;

    for (const row of itemRows) {
      const configId = parseInt(row.querySelector('.paper-select').value);
      const qty = parseInt(row.querySelector('.qty-input').value);
      const itemNote = row.querySelector('.item-note').value.trim();

      const hasAnyInput = !!configId || !!qty || !!itemNote;
      if (!hasAnyInput) {
        continue;
      }

      if (!configId || !qty || qty < 1) {
        throw new Error('Dòng hàng mới phải chọn khổ giấy và nhập số lượng tem hợp lệ');
      }

      await addOrderItem({
        order_id: id,
        label_template_paper_config_id: configId,
        ordered_qty: qty,
        requires_cut: row.querySelector('.requires-cut')?.checked !== false,
        note: itemNote || null
      });

      addedCount++;
    }

    if (result) {
      const index = orders.findIndex(o => o.id === id);
      if (index !== -1) orders[index] = { ...orders[index], ...result };
      closeModal('edit-order-modal');
      renderViewContent();
      if (addedCount > 0 || updatedCount > 0) {
        showToast(`Đã cập nhật ${updatedCount} dòng hiện có và thêm ${addedCount} dòng mới`, 'success');
      } else {
        showToast('Đã cập nhật đơn hàng thành công', 'success');
      }
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể cập nhật đơn hàng';
    errorDiv.style.display = 'block';
    if (btn) { btn.disabled = false; btn.textContent = 'Cập nhật'; }
  }
}
async function confirmDeleteOrder(id) {
  const order = orders.find(o => o.id === id);
  if (!order) {
    alert('Không tìm thấy đơn hàng');
    return;
  }

  // Chỉ cho phép xóa đơn hàng draft
  if (order.status !== 'draft') {
    alert('Chỉ có thể xóa đơn hàng ở trạng thái Nháp');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'delete-order-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title">Xác nhận xóa đơn hàng</h3>
        <button class="btn-close" onclick="closeModal('delete-order-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <p style="margin-bottom: 16px;">Bạn có chắc chắn muốn xóa đơn hàng <strong>${order.order_code}</strong>?</p>

        <div class="form-group">
          <label class="form-label">Lý do xóa *</label>
          <textarea class="form-textarea" id="delete-reason" rows="3" placeholder="Nhập lý do xóa đơn hàng..." required></textarea>
        </div>

        <div id="delete-form-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('delete-order-modal')">Hủy</button>
          <button class="btn-primary" style="background: var(--danger);" onclick="handleDeleteOrder(${id})">Xóa đơn hàng</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleDeleteOrder(id) {
  const reason = document.getElementById('delete-reason').value.trim();
  const errorDiv = document.getElementById('delete-form-error');

  if (!reason) {
    errorDiv.textContent = 'Vui lòng nhập lý do xóa';
    errorDiv.style.display = 'block';
    return;
  }

  const btn = document.querySelector('#delete-order-modal .btn-primary[onclick*="handleDeleteOrder"]');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang xóa...'; }

  try {
    await apiCall(`${API_BASE}/orders/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ reason: reason })
    });

    const orderCode = orders.find(o => o.id === id)?.order_code || '';
    orders = orders.filter(o => o.id !== id);
    closeModal('delete-order-modal');
    renderViewContent();
    showToast(`Đã xóa đơn hàng ${orderCode}`, 'success');
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể xóa đơn hàng';
    errorDiv.style.display = 'block';
    if (btn) { btn.disabled = false; btn.textContent = 'Xóa đơn hàng'; }
  }
}

async function closeOrder(id) {
  try {
    showLoading('Đang đóng đơn hàng...');
    await updateOrder(id, { status: 'closed' });
    hideLoading();
    showToast('Đã đóng đơn hàng thành công', 'success');
    await loadAllData();
    closeModal('view-order-modal');
    setTimeout(() => viewOrder(id), 100);
  } catch (error) {
    hideLoading();
    showToast('Không thể đóng đơn hàng: ' + (error.message || ''), 'error');
  }
}
async function viewOrder(id) {
  const order = orders.find(o => o.id === id);
  if (!order) {
    showToast('Không tìm thấy đơn hàng', 'error');
    return;
  }

  // Load order items
  let items = [];
  try {
    const response = await apiCall(`${API_BASE}/order-items/order/${id}`);
    items = Array.isArray(response) ? response : [];

    // Load print orders for each item
    for (const item of items) {
      try {
        const printOrders = await getPrintOrdersByItem(item.id);
        item.printOrders = printOrders || [];
      } catch (error) {
        console.error('Load print orders error:', error);
        item.printOrders = [];
      }
    }
  } catch (error) {
    console.error('Load items error:', error);
  }

  const statusLabels = {
    'draft': 'Nháp',
    'pending': 'Chờ xử lý',
    'printing': 'Đang in',
    'cutting': 'Đang cắt',
    'completed': 'Hoàn thành',
    'delivered': 'Đã giao',
    'closed': 'Đã đóng'
  };

  const canCloseOrder = order.status !== 'closed' && items.length > 0 && items.every(item => (item.delivered_qty || 0) >= (item.ordered_qty || 0));

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Chưa có';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN');
  };

  // Calculate sheets to print by material for this order
  const sheetsByMaterial = {};
  if (order.status !== 'closed') {
    items.forEach(item => {
      const remainingToPrint = Math.max(0, (item.ordered_qty || 0) - (item.printed_qty || 0));
      if (remainingToPrint === 0) return;

      const labelsPerSheet = Math.max(1, parseInt(item.labels_per_sheet || '1', 10) || 1);
      const sheetsNeeded = Math.ceil(remainingToPrint / labelsPerSheet);
      const materialName = item.material_name || 'Chưa xác định';

      if (!sheetsByMaterial[materialName]) {
        sheetsByMaterial[materialName] = 0;
      }
      sheetsByMaterial[materialName] += sheetsNeeded;
    });
  }

  const materialStatsHtml = Object.keys(sheetsByMaterial).length > 0
    ? `<div style="background: var(--bg2); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <h4 style="font-size: 14px; color: var(--text); margin-bottom: 12px;">📋 Tờ còn phải in theo chất liệu</h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px;">
          ${Object.entries(sheetsByMaterial).map(([material, sheets]) => `
            <div style="background: var(--bg); border-radius: 8px; padding: 12px; text-align: center;">
              <div style="font-size: 24px; font-weight: 700; color: var(--gold); margin-bottom: 4px;">${sheets.toLocaleString('vi-VN')}</div>
              <div style="font-size: 12px; color: var(--text2);">${material}</div>
            </div>
          `).join('')}
        </div>
      </div>`
    : '';

  const itemsHtml = items.length > 0 ? items.map((item, index) => {
    const orderedQty = item.ordered_qty || 0;
    const printedQty = item.printed_qty || 0;
    const cutQty = item.cut_qty || 0;
    const deliveredQty = item.delivered_qty || 0;
    const labelsPerSheet = Math.max(1, parseInt(item.labels_per_sheet || '1', 10) || 1);

    const toSheets = (qty) => Math.ceil((qty || 0) / labelsPerSheet);
    const fmt = (num) => (num || 0).toLocaleString('vi-VN');

    const printProgress = orderedQty > 0 ? (printedQty / orderedQty * 100) : 0;
    const cutProgress = printedQty > 0 ? (cutQty / printedQty * 100) : 0;
    const maxDeliverable = item.requires_cut === false ? printedQty : cutQty;
    const deliveryProgress = maxDeliverable > 0 ? (deliveredQty / maxDeliverable * 100) : 0;

    const remainingPrint = Math.max(0, orderedQty - printedQty);
    const remainingCut = item.requires_cut === false ? 0 : Math.max(0, printedQty - cutQty);
    const remainingDeliver = Math.max(0, maxDeliverable - deliveredQty);

    return `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid var(--border); vertical-align: top;">${index + 1}</td>
      <td style="padding: 12px; border-bottom: 1px solid var(--border); vertical-align: top;" colspan="6">
        <div style="margin-bottom: 8px;">
          <strong style="font-size: 15px;">${item.template_name || 'N/A'}</strong>
          <span style="color: var(--text3); font-size: 13px; margin-left: 8px;">
            Khổ: ${item.paper_size_name || 'N/A'} | ${item.labels_per_sheet || 0} tem/tờ
          </span>
        </div>

        <!-- Pricing info -->
        ${item.unit_price || item.total_price ? `
        <div style="background: var(--gold-dim); padding: 8px 12px; border-radius: 6px; margin-bottom: 8px; display: inline-block;">
          <span style="font-size: 13px; color: var(--text2);">
            Đơn giá: <strong style="color: var(--gold2);">${fmt(Math.round(item.unit_price || 0))}đ</strong>
            <span style="margin: 0 8px; color: var(--text3);">|</span>
            Thành tiền: <strong style="color: var(--gold2);">${fmt(Math.round(item.total_price || 0))}đ</strong>
          </span>
        </div>
        ` : ''}

        <!-- Progress bars -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 12px 0;">
          <div style="text-align: center;">
            <div style="font-size: 11px; color: var(--text3); margin-bottom: 4px;">Đặt hàng</div>
            <div style="font-size: 16px; font-weight: 600;">${fmt(orderedQty)} tem</div>
            <div style="font-size: 12px; color: var(--text3); margin-top: 2px;">${fmt(toSheets(orderedQty))} tờ</div>
            <div style="font-size: 12px; color: var(--text3); margin-top: 2px;">Còn in: ${fmt(remainingPrint)} tem (${fmt(toSheets(remainingPrint))} tờ)</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 11px; color: var(--text3); margin-bottom: 4px;">Đã in</div>
            <div style="font-size: 16px; font-weight: 600; color: #8b5cf6;">${fmt(printedQty)} tem (${fmt(toSheets(printedQty))} tờ)</div>
            ${(() => {
              const printOrders = item.printOrders || [];
              const pendingOrders = printOrders.filter(po => po.status === 'pending');
              const printingOrders = printOrders.filter(po => po.status === 'printing');
              const completedOrders = printOrders.filter(po => po.status === 'completed');

              const pendingSheets = pendingOrders.reduce((sum, po) => sum + (po.ordered_sheets || 0), 0);
              const printingSheets = printingOrders.reduce((sum, po) => sum + (po.ordered_sheets || 0), 0);
              const completedSheets = completedOrders.reduce((sum, po) => sum + (po.actual_sheets || po.ordered_sheets || 0), 0);

              let printOrderInfo = '';
              if (printingSheets > 0) {
                printOrderInfo += `<div style="font-size: 11px; color: #8b5cf6; margin-top: 2px;">🖨️ Đang in: ${fmt(printingSheets)} tờ</div>`;
              }
              if (completedSheets > 0) {
                const remainingPending = pendingSheets + printingSheets;
                printOrderInfo += `<div style="font-size: 11px; color: #10b981; margin-top: 2px;">✅ Đã xong: ${fmt(completedSheets)} tờ</div>`;
                if (remainingPending > 0) {
                  printOrderInfo += `<div style="font-size: 11px; color: #f59e0b; margin-top: 2px;">⏳ Còn lại: ${fmt(remainingPending)} tờ</div>`;
                }
              } else if (pendingSheets > 0) {
                printOrderInfo += `<div style="font-size: 11px; color: #f59e0b; margin-top: 2px;">⏳ Chờ in: ${fmt(pendingSheets)} tờ</div>`;
              }

              return printOrderInfo || `<div style="font-size: 12px; color: var(--text3); margin-top: 2px;">Còn bế: ${fmt(remainingCut)} tem (${fmt(toSheets(remainingCut))} tờ)</div>`;
            })()}
            <div style="height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; margin-top: 6px;">
              <div style="height: 100%; background: #8b5cf6; width: ${printProgress}%; transition: width 0.3s;"></div>
            </div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 11px; color: var(--text3); margin-bottom: 4px;">Đã bế</div>
            <div style="font-size: 16px; font-weight: 600; color: #f59e0b;">${fmt(cutQty)} tem (${fmt(toSheets(cutQty))} tờ)</div>
            <div style="font-size: 12px; color: var(--text3); margin-top: 2px;">Còn giao: ${fmt(remainingDeliver)} tem (${fmt(toSheets(remainingDeliver))} tờ)</div>
            <div style="height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; margin-top: 6px;">
              <div style="height: 100%; background: #f59e0b; width: ${cutProgress}%; transition: width 0.3s;"></div>
            </div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 11px; color: var(--text3); margin-bottom: 4px;">Đã giao</div>
            <div style="font-size: 16px; font-weight: 600; color: #10b981;">${fmt(deliveredQty)} tem (${fmt(toSheets(deliveredQty))} tờ)</div>
            <div style="font-size: 12px; color: var(--text3); margin-top: 2px;">Còn giao: ${fmt(remainingDeliver)} tem (${fmt(toSheets(remainingDeliver))} tờ)</div>
            <div style="height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; margin-top: 6px;">
              <div style="height: 100%; background: #10b981; width: ${deliveryProgress}%; transition: width 0.3s;"></div>
            </div>
          </div>
        </div>

        <!-- Action buttons -->
        <div style="display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap;">
          <button onclick="showPrintOrderModal(${item.id})" class="btn-secondary" style="padding: 6px 12px; font-size: 13px;">🖨️ Quản lý In</button>
          ${item.requires_cut === false ? '' : `<button onclick="showProductionUpdateModal(${item.id}, 'cut')" class="btn-secondary" style="padding: 6px 12px; font-size: 13px;">✂️ Cập nhật Bế</button>`}
          <button onclick="showProductionUpdateModal(${item.id}, 'deliver')" class="btn-secondary" style="padding: 6px 12px; font-size: 13px;">📦 Cập nhật Đã giao</button>
          <button onclick="downloadTemplateFile(${item.label_template_id || 'null'}, 'print')" class="btn-secondary" style="padding: 6px 12px; font-size: 13px; background: #60a5fa; color: #0f1117; border-color: #60a5fa;">📄 Tải file in</button>
          <button onclick="downloadTemplateFile(${item.label_template_id || 'null'}, 'die_cut')" class="btn-secondary" style="padding: 6px 12px; font-size: 13px; background: #60a5fa; color: #0f1117; border-color: #60a5fa;">📄 Tải file bế</button>
        </div>

        ${item.note ? `<div style="margin-top: 8px; font-size: 13px; color: var(--text3);">Ghi chú: ${item.note}</div>` : ''}
      </td>
    </tr>
  `;
  }).join('') : '<tr><td colspan="7" style="padding: 20px; text-align: center; color: var(--text3);">Chưa có dòng hàng nào</td></tr>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'view-order-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 900px; max-height: 90vh; overflow-y: auto;" data-order-id="${id}">
      <div class="modal-header">
        <h3 class="modal-title">Chi tiết đơn hàng: ${order.order_code}</h3>
        <button class="btn-close" onclick="closeModal('view-order-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin đơn hàng -->
        <div style="background: var(--bg2); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Khách hàng:</strong>
              <div>${order.customer_name || 'N/A'}</div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Trạng thái:</strong>
              <div><span style="padding: 4px 8px; background: var(--primary); color: white; border-radius: 4px; font-size: 12px;">${statusLabels[order.status] || order.status}</span></div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Ngày đặt:</strong>
              <div>${formatDate(order.order_date)}</div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Ngày giao:</strong>
              <div>${formatDate(order.delivery_date)}</div>
            </div>
            <div style="grid-column: span 2;">
              <strong style="color: var(--text3); font-size: 12px;">Ghi chú:</strong>
              <div>${order.note || 'Không có'}</div>
            </div>
          </div>
        </div>

        ${materialStatsHtml}

        <!-- Danh sách items -->
        <h4 style="margin-bottom: 12px;">Dòng hàng (${items.length})</h4>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: var(--bg2);">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid var(--border); width: 40px;">#</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid var(--border);" colspan="6">Sản phẩm & Tiến độ</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
        </div>

        <!-- Tổng tiền đơn hàng -->
        ${(() => {
          const totalAmount = items.reduce((sum, item) => sum + (parseFloat(item.total_price) || 0), 0);
          return totalAmount > 0 ? `
            <div style="background: var(--gold-dim); padding: 16px; border-radius: 8px; margin-top: 20px; text-align: right;">
              <div style="font-size: 14px; color: var(--text2); margin-bottom: 4px;">Tổng tiền đơn hàng:</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--gold2);">${formatNumber(Math.round(totalAmount))}đ</div>
            </div>
          ` : '';
        })()}

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('view-order-modal')">Đóng</button>
          <button class="btn-secondary" onclick="printOrder(${id})" style="display:inline-flex;align-items:center;gap:6px">🖨️ In / Xuất PDF</button>
          <button class="btn-secondary" onclick="showDeliveryModal(${id})">🚚 Giao hàng gộp</button>
          ${canCloseOrder ? `<button class="btn-secondary" onclick="closeOrder(${id})" style="background:#14b8a6;color:#fff;border-color:#14b8a6;">✅ Đóng đơn</button>` : ''}
          <button class="btn-primary" onclick="closeModal('view-order-modal'); showEditOrderModal(${id})">✏️ Sửa đơn hàng</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}
function showQuickAddCustomer() { showCreateCustomerModal(); }
async function showEditTemplateModal(id) {
  const template = labelTemplates.find(t => t.id === id);
  if (!template) {
    alert('Không tìm thấy mẫu tem');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-template-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 600px;">
      <div class="modal-header">
        <h3 class="modal-title">Sửa mẫu tem</h3>
        <button class="btn-close" onclick="closeModal('edit-template-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Tên mẫu tem *</label>
          <input type="text" class="form-input" id="edit-template-name" value="${template.template_name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Sản phẩm</label>
          <select class="form-select" id="edit-product-id">
            <option value="">-- Chọn sản phẩm --</option>
            ${productsMaster.map(p => {
              const linkedById = Number(template.product_id) === Number(p.id);
              const linkedByName = !template.product_id && (template.product_name || '').trim().toLowerCase() === (p.name || '').trim().toLowerCase();
              return `<option value="${p.id}" ${(linkedById || linkedByName) ? 'selected' : ''}>${p.name}</option>`;
            }).join('')}
          </select>
        </div>


        <div class="form-group">
          <label class="form-label">Mã KiotViet</label>
          <input type="text" class="form-input" id="edit-kiotviet-code" value="${template.kiotviet_item_code || ''}">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
          <div class="form-group">
            <label class="form-label">Nhãn kích thước</label>
            <input type="text" class="form-input" id="edit-size-label" value="${template.size_label || ''}" placeholder="VD: 21 x 29.7">
          </div>
          <div class="form-group">
            <label class="form-label">Rộng (mm)</label>
            <input type="number" class="form-input" id="edit-width" value="${template.width_mm || ''}" step="0.01">
          </div>
          <div class="form-group">
            <label class="form-label">Cao (mm)</label>
            <input type="number" class="form-input" id="edit-height" value="${template.height_mm || ''}" step="0.01">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Chất liệu</label>
          <select class="form-select" id="edit-material-id">
            <option value="">-- Chọn chất liệu --</option>
            ${materialsMaster.map(m => {
              const linkedById = Number(template.material_id) === Number(m.id);
              const linkedByName = !template.material_id && (template.material_type || '').trim().toLowerCase() === (m.name || '').trim().toLowerCase();
              return `<option value="${m.id}" ${(linkedById || linkedByName) ? 'selected' : ''}>${m.name}</option>`;
            }).join('')}
          </select>
        </div>


        <div class="form-group">
          <label class="form-label">Upload file in mới (tùy chọn)</label>
          <input type="file" class="form-input" id="edit-template-print-file" accept=".pdf,.ai,.cdr,.eps,.svg">
        </div>

        <div class="form-group">
          <label class="form-label">Upload file bế mới (tùy chọn)</label>
          <input type="file" class="form-input" id="edit-template-die-file" accept=".pdf,.ai,.cdr,.eps,.svg">
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="edit-template-note" rows="2">${template.note || ''}</textarea>
        </div>

        <div id="edit-template-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('edit-template-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleUpdateTemplate(${id})">Cập nhật</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const editProductSelect = document.getElementById('edit-product-id');
  const editMaterialSelect = document.getElementById('edit-material-id');

  editProductSelect?.addEventListener('change', () => {
    const selectedId = parseInt(editProductSelect.value || '', 10);
    if (Number.isNaN(selectedId)) return;
    const product = productsMaster.find(p => p.id === selectedId);
    if (!product) return;

    const kiotvietInput = document.getElementById('edit-kiotviet-code');
    const sizeLabelInput = document.getElementById('edit-size-label');
    const widthInput = document.getElementById('edit-width');
    const heightInput = document.getElementById('edit-height');

    if (kiotvietInput && !kiotvietInput.value.trim()) kiotvietInput.value = product.kiotviet_item_code || '';
    if (sizeLabelInput && !sizeLabelInput.value.trim()) sizeLabelInput.value = product.size_label || '';
    if (widthInput && !widthInput.value) widthInput.value = product.width_mm || '';
    if (heightInput && !heightInput.value) heightInput.value = product.height_mm || '';
  });

  editMaterialSelect?.addEventListener('change', () => {
    // Chất liệu lưu theo material_id, không cần text nhập tay.
  });
}

async function handleUpdateTemplate(id) {
  const templateName = document.getElementById('edit-template-name').value.trim();
  const productId = parseInt(document.getElementById('edit-product-id').value || '', 10);
  const materialId = parseInt(document.getElementById('edit-material-id').value || '', 10);
  const selectedProduct = productsMaster.find(p => p.id === productId) || null;
  const selectedMaterial = materialsMaster.find(m => m.id === materialId) || null;
  const kiotvietCode = document.getElementById('edit-kiotviet-code').value.trim();
  const sizeLabel = document.getElementById('edit-size-label').value.trim();
  const width = document.getElementById('edit-width').value;
  const height = document.getElementById('edit-height').value;
  const note = document.getElementById('edit-template-note').value.trim();
  const printFile = document.getElementById('edit-template-print-file')?.files?.[0];
  const dieFile = document.getElementById('edit-template-die-file')?.files?.[0];
  const errorDiv = document.getElementById('edit-template-error');

  if (!templateName) {
    errorDiv.textContent = 'Vui lòng nhập tên mẫu tem';
    errorDiv.style.display = 'block';
    return;
  }

  errorDiv.style.display = 'none';

  const templateData = {
    template_name: templateName,
    product_id: Number.isNaN(productId) ? null : Number(productId),
    material_id: Number.isNaN(materialId) ? null : Number(materialId),
    product_name: selectedProduct?.name || null,
    kiotviet_item_code: kiotvietCode || selectedProduct?.kiotviet_item_code || null,
    size_label: sizeLabel || selectedProduct?.size_label || null,
    width_mm: width ? parseFloat(width) : (selectedProduct?.width_mm || null),
    height_mm: height ? parseFloat(height) : (selectedProduct?.height_mm || null),
    material_type: selectedMaterial?.name || null,
    note: note || null
  };

  try {
    showLoading('Đang cập nhật mẫu tem...');
    const result = await apiCall(`${API_BASE}/label-templates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(templateData)
    });

    if (printFile) {
      await uploadTemplateFile(id, 'print', printFile);
    }
    if (dieFile) {
      await uploadTemplateFile(id, 'die_cut', dieFile);
    }

    hideLoading();

    if (result) {
      const index = labelTemplates.findIndex(t => t.id === id);
      if (index !== -1) {
        labelTemplates[index] = { ...labelTemplates[index], ...result };
      }
      closeModal('edit-template-modal');
      await loadAllData();
      renderViewContent();
      showToast('Đã cập nhật mẫu tem thành công', 'success');
    }
  } catch (error) {
    hideLoading();
    errorDiv.textContent = error.message || 'Không thể cập nhật mẫu tem';
    errorDiv.style.display = 'block';
  }
}
async function viewTemplateConfigs(id) {
  const template = labelTemplates.find(t => t.id === id);
  if (!template) {
    alert('Không tìm thấy mẫu tem');
    return;
  }

  // Load template configs
  let configs = [];
  try {
    const response = await apiCall(`${API_BASE}/template-configs/template/${id}`);
    configs = Array.isArray(response) ? response : [];
  } catch (error) {
    console.error('Load configs error:', error);
  }

  const configsHtml = configs.length > 0 ? configs.map((config, index) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid var(--border);">${index + 1}</td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border);">${config.paper_size_name || 'N/A'}</td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border); text-align: center;">${config.width_mm || 0} x ${config.height_mm || 0} mm</td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border); text-align: center;">${config.labels_per_sheet || 0}</td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border); text-align: center;">
        <span style="padding: 4px 8px; background: ${config.is_active_version ? 'var(--success)' : 'var(--bg2)'}; color: ${config.is_active_version ? 'white' : 'var(--text3)'}; border-radius: 4px; font-size: 12px;">
          ${config.is_active_version ? 'Đang dùng' : 'Không dùng'}
        </span>
      </td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border);">${config.note || ''}</td>
      <td style="padding: 8px; border-bottom: 1px solid var(--border); text-align: center;">
        <button class="btn-secondary" style="padding: 4px 8px; font-size: 12px;" onclick="editTemplateConfig(${config.id})">Sửa</button>
        <button class="btn-secondary" style="padding: 4px 8px; font-size: 12px; background: var(--danger); color: white;" onclick="deleteTemplateConfig(${config.id})">Xóa</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="7" style="padding: 20px; text-align: center; color: var(--text3);">Chưa có cấu hình nào</td></tr>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'view-configs-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title">Cấu hình khổ giấy: ${template.template_name}</h3>
        <button class="btn-close" onclick="closeModal('view-configs-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin mẫu tem -->
        <div style="background: var(--bg2); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Tên mẫu tem:</strong>
              <div>${template.template_name || 'N/A'}</div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Kích thước:</strong>
              <div>${template.size_label || 'N/A'}</div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Chất liệu:</strong>
              <div>${template.material_type || 'N/A'}</div>
            </div>
          </div>
        </div>

        <!-- Danh sách cấu hình -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <h4>Danh sách cấu hình (${configs.length})</h4>
          <button class="btn-primary" onclick="showAddConfigModal(${id})">+ Thêm cấu hình</button>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: var(--bg2);">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid var(--border);">#</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid var(--border);">Khổ giấy</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid var(--border);">Kích thước</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid var(--border);">Tem/tờ</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid var(--border);">Trạng thái</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid var(--border);">Ghi chú</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid var(--border);">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${configsHtml}
            </tbody>
          </table>
        </div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('view-configs-modal')">Đóng</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

function showAddConfigModal(templateId) {
  const paperOptions = paperSizes.map(p =>
    `<option value="${p.id}">${p.name} (${p.width_mm} x ${p.height_mm} mm)</option>`
  ).join('');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'add-config-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title">Thêm cấu hình khổ giấy</h3>
        <button class="btn-close" onclick="closeModal('add-config-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Khổ giấy *</label>
          <select class="form-select" id="config-paper-size" required>
            <option value="">-- Chọn khổ giấy --</option>
            ${paperOptions}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Số tem trên 1 tờ *</label>
          <input type="number" class="form-input" id="config-labels-per-sheet" min="1" required>
        </div>

        <div class="form-group">
          <label class="form-label">
            <input type="checkbox" id="config-is-active" checked> Đặt làm cấu hình mặc định
          </label>
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="config-note" rows="2"></textarea>
        </div>

        <div id="add-config-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('add-config-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleAddConfig(${templateId})">Thêm cấu hình</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleAddConfig(templateId) {
  const paperSizeId = document.getElementById('config-paper-size').value;
  const labelsPerSheet = document.getElementById('config-labels-per-sheet').value;
  const isActive = document.getElementById('config-is-active').checked;
  const note = document.getElementById('config-note').value.trim();
  const errorDiv = document.getElementById('add-config-error');

  if (!paperSizeId || !labelsPerSheet) {
    errorDiv.textContent = 'Vui lòng điền đầy đủ thông tin';
    errorDiv.style.display = 'block';
    return;
  }

  const configData = {
    label_template_id: templateId,
    paper_size_id: parseInt(paperSizeId),
    labels_per_sheet: parseInt(labelsPerSheet),
    is_active_version: isActive,
    note: note || null
  };

  try {
    const result = await apiCall(`${API_BASE}/template-configs`, {
      method: 'POST',
      body: JSON.stringify(configData)
    });

    if (result) {
      closeModal('add-config-modal');
      closeModal('view-configs-modal');
      viewTemplateConfigs(templateId);
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể thêm cấu hình';
    errorDiv.style.display = 'block';
  }
}

async function editTemplateConfig(configId) {
  // Load config data
  let config = null;
  try {
    config = await apiCall(`${API_BASE}/template-configs/${configId}`);
  } catch (error) {
    alert('Không thể tải thông tin cấu hình');
    return;
  }

  if (!config) {
    alert('Không tìm thấy cấu hình');
    return;
  }

  const paperOptions = paperSizes.map(p =>
    `<option value="${p.id}" ${p.id === config.paper_size_id ? 'selected' : ''}>${p.name} (${p.width_mm} x ${p.height_mm} mm)</option>`
  ).join('');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-config-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title">Sửa cấu hình khổ giấy</h3>
        <button class="btn-close" onclick="closeModal('edit-config-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Khổ giấy</label>
          <select class="form-select" id="edit-config-paper-size" disabled style="background: var(--bg2);">
            ${paperOptions}
          </select>
          <small style="color: var(--text3); font-size: 11px;">Không thể đổi khổ giấy sau khi tạo</small>
        </div>

        <div class="form-group">
          <label class="form-label">Số tem trên 1 tờ *</label>
          <input type="number" class="form-input" id="edit-config-labels-per-sheet" value="${config.labels_per_sheet || ''}" min="1" required>
        </div>

        <div class="form-group">
          <label class="form-label">
            <input type="checkbox" id="edit-config-is-active" ${config.is_active_version ? 'checked' : ''}> Đặt làm cấu hình mặc định
          </label>
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="edit-config-note" rows="2">${config.note || ''}</textarea>
        </div>

        <div id="edit-config-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('edit-config-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleUpdateConfig(${configId}, ${config.label_template_id})">Cập nhật</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateConfig(configId, templateId) {
  const labelsPerSheet = document.getElementById('edit-config-labels-per-sheet').value;
  const isActive = document.getElementById('edit-config-is-active').checked;
  const note = document.getElementById('edit-config-note').value.trim();
  const errorDiv = document.getElementById('edit-config-error');

  if (!labelsPerSheet) {
    errorDiv.textContent = 'Vui lòng nhập số tem trên 1 tờ';
    errorDiv.style.display = 'block';
    return;
  }

  const configData = {
    labels_per_sheet: parseInt(labelsPerSheet),
    is_active_version: isActive,
    note: note || null
  };

  try {
    const result = await apiCall(`${API_BASE}/template-configs/${configId}`, {
      method: 'PATCH',
      body: JSON.stringify(configData)
    });

    if (result) {
      closeModal('edit-config-modal');
      closeModal('view-configs-modal');
      viewTemplateConfigs(templateId);
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể cập nhật cấu hình';
    errorDiv.style.display = 'block';
  }
}

async function deleteTemplateConfig(configId) {
  showConfirm(
    'Xóa cấu hình',
    'Bạn có chắc chắn muốn xóa cấu hình này không?',
    async () => {
      let templateId = null;
      try {
        const config = await apiCall(`${API_BASE}/template-configs/${configId}`);
        templateId = config.label_template_id;
      } catch (error) {
        console.error('Load config error:', error);
      }

      showLoading('Đang xóa cấu hình...');
      try {
        await apiCall(`${API_BASE}/template-configs/${configId}`, { method: 'DELETE' });
        hideLoading();
        closeModal('view-configs-modal');
        if (templateId) {
          viewTemplateConfigs(templateId);
          showToast('Đã xóa cấu hình thành công', 'success');
        }
      } catch (error) {
        hideLoading();
        showToast(error.message || 'Không thể xóa cấu hình', 'error');
      }
    },
    'Xóa', true
  );
}
async function showEditPaperModal(id) {
  const paper = paperSizes.find(p => p.id === id);
  if (!paper) {
    alert('Không tìm thấy khổ giấy');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-paper-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title">Sửa khổ giấy</h3>
        <button class="btn-close" onclick="closeModal('edit-paper-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Tên khổ giấy *</label>
          <input type="text" class="form-input" id="edit-paper-name" value="${paper.name || ''}" required>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="form-group">
            <label class="form-label">Rộng (mm) *</label>
            <input type="number" class="form-input" id="edit-paper-width" value="${paper.width_mm || ''}" step="0.01" required>
          </div>
          <div class="form-group">
            <label class="form-label">Cao (mm) *</label>
            <input type="number" class="form-input" id="edit-paper-height" value="${paper.height_mm || ''}" step="0.01" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            <input type="checkbox" id="edit-paper-is-common" ${paper.is_common ? 'checked' : ''}> Khổ giấy phổ biến
          </label>
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="edit-paper-note" rows="2">${paper.note || ''}</textarea>
        </div>

        <div id="edit-paper-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('edit-paper-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleUpdatePaper(${id})">Cập nhật</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdatePaper(id) {
  const name = document.getElementById('edit-paper-name').value.trim();
  const width = document.getElementById('edit-paper-width').value;
  const height = document.getElementById('edit-paper-height').value;
  const isCommon = document.getElementById('edit-paper-is-common').checked;
  const note = document.getElementById('edit-paper-note').value.trim();
  const errorDiv = document.getElementById('edit-paper-error');

  if (!name || !width || !height) {
    errorDiv.textContent = 'Vui lòng điền đầy đủ thông tin';
    errorDiv.style.display = 'block';
    return;
  }

  // Get current paper data to preserve unit
  const currentPaper = paperSizes.find(p => p.id === id);

  const paperData = {
    name: name,
    width_mm: parseFloat(width),
    height_mm: parseFloat(height),
    unit: currentPaper?.unit || 'mm',
    is_common: isCommon,
    note: note || null
  };

  try {
    const result = await apiCall(`${API_BASE}/paper-sizes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(paperData)
    });

    if (result) {
      const index = paperSizes.findIndex(p => p.id === id);
      if (index !== -1) paperSizes[index] = { ...paperSizes[index], ...result };
      closeModal('edit-paper-modal');
      renderViewContent();
      showToast('Đã cập nhật khổ giấy thành công', 'success');
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể cập nhật khổ giấy';
    errorDiv.style.display = 'block';
  }
}
async function showEditCustomerModal(id) {
  const customer = customers.find(c => c.id === id);
  if (!customer) {
    alert('Không tìm thấy khách hàng');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'edit-customer-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title">Sửa khách hàng</h3>
        <button class="btn-close" onclick="closeModal('edit-customer-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Tên khách hàng *</label>
          <input type="text" class="form-input" id="edit-customer-name" value="${customer.name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Mã khách hàng</label>
          <input type="text" class="form-input" id="edit-customer-code" value="${customer.code || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Số điện thoại</label>
          <input type="text" class="form-input" id="edit-customer-phone" value="${customer.phone || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" id="edit-customer-email" value="${customer.email || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Địa chỉ</label>
          <textarea class="form-textarea" id="edit-customer-address" rows="2">${customer.address || ''}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chú</label>
          <textarea class="form-textarea" id="edit-customer-note" rows="2">${customer.note || ''}</textarea>
        </div>

        <div id="edit-customer-error" style="color: var(--danger); font-size: 14px; margin-top: 12px; display: none;"></div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('edit-customer-modal')">Hủy</button>
          <button class="btn-primary" onclick="handleUpdateCustomer(${id})">Cập nhật</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateCustomer(id) {
  const name = document.getElementById('edit-customer-name').value.trim();
  const code = document.getElementById('edit-customer-code').value.trim();
  const phone = document.getElementById('edit-customer-phone').value.trim();
  const email = document.getElementById('edit-customer-email').value.trim();
  const address = document.getElementById('edit-customer-address').value.trim();
  const note = document.getElementById('edit-customer-note').value.trim();
  const errorDiv = document.getElementById('edit-customer-error');

  if (!name) {
    errorDiv.textContent = 'Vui lòng nhập tên khách hàng';
    errorDiv.style.display = 'block';
    return;
  }

  const customerData = {
    name: name,
    code: code || null,
    phone: phone || null,
    email: email || null,
    address: address || null,
    note: note || null
  };

  try {
    const result = await apiCall(`${API_BASE}/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(customerData)
    });

    if (result) {
      const index = customers.findIndex(c => c.id === id);
      if (index !== -1) customers[index] = { ...customers[index], ...result };
      closeModal('edit-customer-modal');
      renderViewContent();
      showToast('Đã cập nhật khách hàng thành công', 'success');
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Không thể cập nhật khách hàng';
    errorDiv.style.display = 'block';
  }
}

// ============= PRINT / EXPORT PDF =============
async function printOrder(id) {
  const order = orders.find(o => o.id === id);
  if (!order) { showToast('Không tìm thấy đơn hàng', 'error'); return; }

  showLoading('Đang tải dữ liệu in...');
  let items = [];
  try {
    const response = await apiCall(`${API_BASE}/order-items/order/${id}`);
    items = Array.isArray(response) ? response : [];
  } catch(e) { /* ignore */ }
  hideLoading();

  const customer = customers.find(c => c.id === order.customer_id);
  const statusLabels = {
    draft: 'Nháp', pending: 'Chờ xử lý', printing: 'Đang in',
    cutting: 'Đang cắt', completed: 'Hoàn thành', delivered: 'Đã giao', closed: 'Đã đóng'
  };

  const totalQty = items.reduce((s, i) => s + (i.ordered_qty || 0), 0);
  const totalSheets = items.reduce((s, i) => s + Math.ceil((i.ordered_qty || 0) / (i.labels_per_sheet || 1)), 0);

  const itemsRows = items.map((item, idx) => `
    <tr>
      <td style="border:1px solid #ddd;padding:8px;text-align:center">${idx + 1}</td>
      <td style="border:1px solid #ddd;padding:8px">${item.template_name || '—'}</td>
      <td style="border:1px solid #ddd;padding:8px">${item.paper_size_name || '—'}</td>
      <td style="border:1px solid #ddd;padding:8px;text-align:center">${item.labels_per_sheet || 0}</td>
      <td style="border:1px solid #ddd;padding:8px;text-align:right;font-weight:600">${(item.ordered_qty || 0).toLocaleString('vi-VN')}</td>
      <td style="border:1px solid #ddd;padding:8px;text-align:right">${Math.ceil((item.ordered_qty || 0) / (item.labels_per_sheet || 1)).toLocaleString('vi-VN')}</td>
      <td style="border:1px solid #ddd;padding:8px">${item.note || ''}</td>
    </tr>
  `).join('');

  const printHtml = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>Đơn hàng ${order.order_code}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 13px; color: #1a1a1a; padding: 24px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; border-bottom: 2px solid #333; padding-bottom: 16px; }
        .company { font-size: 18px; font-weight: 700; color: #c9a227; }
        .doc-title { font-size: 22px; font-weight: 700; text-align: right; }
        .doc-code { font-size: 14px; color: #666; text-align: right; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; background: #f9f9f9; padding: 16px; border-radius: 8px; border: 1px solid #e0e0e0; }
        .info-row { }
        .info-label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
        .info-value { font-weight: 600; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #333; color: white; padding: 10px 8px; text-align: left; font-size: 12px; }
        td { border: 1px solid #ddd; padding: 8px; font-size: 13px; }
        tr:nth-child(even) { background: #f9f9f9; }
        .total-row td { background: #f0f0f0; font-weight: 700; border-top: 2px solid #333; }
        .footer { margin-top: 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; text-align: center; }
        .sign-box { border-top: 1px solid #999; padding-top: 8px; margin-top: 60px; font-size: 12px; color: #666; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; background: #e0e0e0; }
        @media print {
          body { padding: 12px; }
          @page { size: A4; margin: 15mm; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="company">CNT Technology Solution</div>
          <div style="color:#666;font-size:12px;margin-top:4px">Hệ thống quản lý tem nhãn</div>
        </div>
        <div>
          <div class="doc-title">PHIẾU ĐẶT IN TEM NHÃN</div>
          <div class="doc-code">${order.order_code}</div>
          <div style="color:#666;font-size:12px;text-align:right">In ngày: ${new Date().toLocaleDateString('vi-VN', {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}</div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-row">
          <div class="info-label">Khách hàng</div>
          <div class="info-value">${customer?.name || '—'}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Trạng thái</div>
          <div class="info-value"><span class="badge">${statusLabels[order.status] || order.status}</span></div>
        </div>
        <div class="info-row">
          <div class="info-label">Ngày đặt hàng</div>
          <div class="info-value">${order.order_date ? new Date(order.order_date).toLocaleDateString('vi-VN') : '—'}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Ngày giao hàng</div>
          <div class="info-value">${order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('vi-VN') : 'Chưa xác định'}</div>
        </div>
        ${order.note ? `<div class="info-row" style="grid-column:span 2">
          <div class="info-label">Ghi chú</div>
          <div class="info-value" style="font-weight:400">${order.note}</div>
        </div>` : ''}
      </div>

      <h3 style="margin-bottom:12px;font-size:14px">Chi tiết dòng hàng (${items.length} loại)</h3>
      <table>
        <thead>
          <tr>
            <th style="width:40px;text-align:center">#</th>
            <th>Mẫu tem</th>
            <th>Khổ giấy</th>
            <th style="width:70px;text-align:center">Tem/tờ</th>
            <th style="width:90px;text-align:right">SL tem</th>
            <th style="width:80px;text-align:right">SL tờ</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
          <tr class="total-row">
            <td colspan="4" style="border:1px solid #ddd;padding:8px;text-align:right">Tổng cộng:</td>
            <td style="border:1px solid #ddd;padding:8px;text-align:right">${totalQty.toLocaleString('vi-VN')} tem</td>
            <td style="border:1px solid #ddd;padding:8px;text-align:right">${totalSheets.toLocaleString('vi-VN')} tờ</td>
            <td style="border:1px solid #ddd;padding:8px"></td>
          </tr>
        </tbody>
      </table>

      <div class="footer">
        <div>
          <div style="font-size:12px;color:#666;margin-bottom:4px">Ngày ........... tháng ........... năm ...........</div>
          <div style="font-weight:600;font-size:13px">Khách hàng ký tên</div>
          <div class="sign-box">(Ký, ghi rõ họ tên)</div>
        </div>
        <div>
          <div style="font-size:12px;color:#666;margin-bottom:4px">Ngày ........... tháng ........... năm ...........</div>
          <div style="font-weight:600;font-size:13px">Người lập phiếu</div>
          <div class="sign-box">(Ký, ghi rõ họ tên)</div>
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank', 'width=900,height=700');
  win.document.write(printHtml);
  win.document.close();
  win.focus();
  // Auto-trigger print dialog
  setTimeout(() => {
    win.print();
  }, 500);

  showToast('Đang mở cửa sổ in...', 'info');
}

// ============= PRODUCTION VIEW =============
let productionLogs = [];
let deliveryRecords = [];
let productionFilter = 'all';

function productionMaxDeliverable(item) {
  return item.requires_cut === false ? (item.printed_qty || 0) : (item.cut_qty || 0);
}

function productionStage(item) {
  const orderedQty = item.ordered_qty || 0;
  const printedQty = item.printed_qty || 0;
  const cutQty = item.cut_qty || 0;
  const deliveredQty = item.delivered_qty || 0;
  const maxDeliverable = productionMaxDeliverable(item);

  // Completed: delivered everything
  if (deliveredQty >= orderedQty && orderedQty > 0) return 'completed';

  // Ready: has stock ready to deliver
  if (deliveredQty < maxDeliverable && maxDeliverable > 0) return 'ready';

  // Cutting: printed but not cut yet (for items requiring cut)
  if (item.requires_cut !== false && printedQty > 0 && cutQty < printedQty) return 'cutting';

  // Printing: started printing but not finished
  if (printedQty > 0 && printedQty < orderedQty) return 'printing';

  // Pending: not started yet
  return 'pending';
}

function productionProgress(item) {
  const orderedQty = item.ordered_qty || 0;
  const printedQty = item.printed_qty || 0;
  const cutQty = item.cut_qty || 0;
  const deliveredQty = item.delivered_qty || 0;
  const maxDeliverable = productionMaxDeliverable(item);

  return {
    printProgress: orderedQty > 0 ? (printedQty / orderedQty) * 100 : 0,
    cutProgress: item.requires_cut === false
      ? (printedQty > 0 ? 100 : 0)
      : (printedQty > 0 ? (cutQty / printedQty) * 100 : 0),
    deliveryProgress: maxDeliverable > 0 ? (deliveredQty / maxDeliverable) * 100 : 0,
    maxDeliverable
  };
}

async function renderProductionView(container) {
  // Load production data
  try {
    showLoading('Đang tải dữ liệu sản xuất...');
    const [logsData, deliveriesData] = await Promise.all([
      getAllProductionLogs(),
      getAllDeliveryRecords()
    ]);
    productionLogs = logsData;
    deliveryRecords = deliveriesData;
    hideLoading();
  } catch (error) {
    hideLoading();
    showToast('Lỗi tải dữ liệu sản xuất: ' + error.message, 'error');
  }

  // Calculate stats
  const allItems = [];
  for (const order of orders) {
    // Skip closed orders
    if (order.status === 'closed') continue;

    const items = await getOrderItems(order.id);

    // Load print orders for each item
    for (const item of items) {
      try {
        const printOrders = await getPrintOrdersByItem(item.id);
        item.printOrders = printOrders || [];
      } catch (error) {
        console.error('Load print orders error:', error);
        item.printOrders = [];
      }
    }

    items.forEach(item => allItems.push({ ...item, order }));
  }

  const pending = allItems.filter(item => productionStage(item) === 'pending').length;
  const printing = allItems.filter(item => productionStage(item) === 'printing').length;
  const cutting = allItems.filter(item => productionStage(item) === 'cutting').length;
  const ready = allItems.filter(item => productionStage(item) === 'ready').length;

  // Calculate sheets to print by material (only for non-closed orders)
  const sheetsByMaterial = {};
  allItems.forEach(item => {
    if (item.order.status === 'closed') return;

    const remainingToPrint = Math.max(0, (item.ordered_qty || 0) - (item.printed_qty || 0));
    if (remainingToPrint === 0) return;

    const labelsPerSheet = Math.max(1, parseInt(item.labels_per_sheet || '1', 10) || 1);
    const sheetsNeeded = Math.ceil(remainingToPrint / labelsPerSheet);
    const materialName = item.material_name || 'Chưa xác định';

    if (!sheetsByMaterial[materialName]) {
      sheetsByMaterial[materialName] = 0;
    }
    sheetsByMaterial[materialName] += sheetsNeeded;
  });

  const materialStatsHtml = Object.keys(sheetsByMaterial).length > 0
    ? `<div style="background:var(--surface);border:1px solid var(--border2);border-radius:12px;padding:20px;margin-top:16px">
        <h3 style="font-size:15px;color:var(--text);margin-bottom:12px">📋 Tờ còn phải in theo chất liệu (đơn chưa đóng)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
          ${Object.entries(sheetsByMaterial).map(([material, sheets]) => `
            <div style="background:var(--bg);border-radius:8px;padding:12px">
              <div style="font-size:24px;font-weight:700;color:var(--gold);margin-bottom:4px">${sheets.toLocaleString('vi-VN')}</div>
              <div style="font-size:13px;color:var(--text2)">${material}</div>
            </div>
          `).join('')}
        </div>
      </div>`
    : '';

  container.innerHTML = `
    <div style="margin-bottom:24px">
      <h2 style="font-size:20px;margin-bottom:16px;color:var(--text)">📊 Thống kê Sản xuất</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:16px">
        <div style="background:var(--surface);border:1px solid var(--border2);border-left:4px solid #f59e0b;border-radius:12px;padding:20px">
          <div style="font-size:32px;font-weight:700;color:var(--text);margin-bottom:8px">${pending}</div>
          <div style="font-size:13px;color:var(--text2)">⏳ Chờ xử lý file</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border2);border-left:4px solid #06b6d4;border-radius:12px;padding:20px">
          <div style="font-size:32px;font-weight:700;color:var(--text);margin-bottom:8px">${printing}</div>
          <div style="font-size:13px;color:var(--text2)">🖨️ Đang in</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border2);border-left:4px solid #2563eb;border-radius:12px;padding:20px">
          <div style="font-size:32px;font-weight:700;color:var(--text);margin-bottom:8px">${cutting}</div>
          <div style="font-size:13px;color:var(--text2)">✂️ Đang bế</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border2);border-left:4px solid #10b981;border-radius:12px;padding:20px">
          <div style="font-size:32px;font-weight:700;color:var(--text);margin-bottom:8px">${ready}</div>
          <div style="font-size:13px;color:var(--text2)">✅ Sẵn sàng giao</div>
        </div>
      </div>
      ${materialStatsHtml}
    </div>

    <div style="margin-bottom:24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h2 style="font-size:18px;color:var(--text)">📦 Đơn hàng đang sản xuất</h2>
        <div style="display:flex;gap:8px">
          <button onclick="productionFilterOrders('all')" class="filter-btn ${productionFilter === 'all' ? 'active' : ''}" id="prod-filter-all">Tất cả</button>
          <button onclick="productionFilterOrders('pending')" class="filter-btn ${productionFilter === 'pending' ? 'active' : ''}" id="prod-filter-pending">Chờ xử lý</button>
          <button onclick="productionFilterOrders('printing')" class="filter-btn ${productionFilter === 'printing' ? 'active' : ''}" id="prod-filter-printing">Đang in</button>
          <button onclick="productionFilterOrders('cutting')" class="filter-btn ${productionFilter === 'cutting' ? 'active' : ''}" id="prod-filter-cutting">Đang bế</button>
          <button onclick="productionFilterOrders('ready')" class="filter-btn ${productionFilter === 'ready' ? 'active' : ''}" id="prod-filter-ready">Sẵn sàng</button>
        </div>
      </div>
      <div id="production-orders-list"></div>
    </div>

    <style>
      .filter-btn {
        padding: 8px 16px;
        background: transparent;
        border: 1px solid var(--border2);
        border-radius: 8px;
        color: var(--text2);
        font-size: 13px;
        cursor: pointer;
        transition: all .15s;
      }
      .filter-btn:hover {
        border-color: var(--gold);
        color: var(--gold);
      }
      .filter-btn.active {
        background: var(--gold);
        color: var(--bg);
        border-color: var(--gold);
      }
      .production-order-card {
        background: var(--surface);
        border: 1px solid var(--border2);
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 16px;
      }
      .production-order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--border);
      }
      .production-item {
        background: var(--bg);
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 12px;
      }
      .production-progress {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
        margin: 12px 0;
      }
      .progress-step {
        text-align: center;
      }
      .progress-label {
        font-size: 11px;
        color: var(--text2);
        margin-bottom: 4px;
      }
      .progress-value {
        font-size: 16px;
        font-weight: 600;
        color: var(--text);
      }
      .progress-bar {
        height: 6px;
        background: var(--border);
        border-radius: 3px;
        overflow: hidden;
        margin-top: 8px;
      }
      .progress-fill {
        height: 100%;
        background: #10b981;
        transition: width 0.3s;
      }
    </style>
  `;

  renderProductionOrdersList(allItems);
}

function productionFilterOrders(filter) {
  productionFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`prod-filter-${filter}`).classList.add('active');
  
  // Re-render orders list
  const allItems = [];
  orders.forEach(order => {
    // This is simplified - in real implementation we'd await getOrderItems
    allItems.push(...orderItems.filter(item => item.order_id === order.id).map(item => ({ ...item, order })));
  });
  renderProductionOrdersList(allItems);
}

function renderProductionOrdersList(allItems) {
  const container = document.getElementById('production-orders-list');
  
  // Group items by order
  const orderGroups = {};
  allItems.forEach(item => {
    if (!orderGroups[item.order.id]) {
      orderGroups[item.order.id] = {
        order: item.order,
        items: []
      };
    }
    orderGroups[item.order.id].items.push(item);
  });

  // Filter orders based on current filter
  const filteredOrders = Object.values(orderGroups).filter(group => {
    if (productionFilter === 'all') return true;
    
    const items = group.items;
    if (productionFilter === 'pending') {
      return items.some(item => productionStage(item) === 'pending');
    } else if (productionFilter === 'printing') {
      return items.some(item => productionStage(item) === 'printing');
    } else if (productionFilter === 'cutting') {
      return items.some(item => productionStage(item) === 'cutting');
    } else if (productionFilter === 'ready') {
      return items.some(item => productionStage(item) === 'ready');
    }
    return true;
  });

  if (filteredOrders.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:48px;color:var(--text3)"><div style="font-size:48px;margin-bottom:16px">📦</div><p>Không có đơn hàng</p></div>';
    return;
  }

  container.innerHTML = filteredOrders.map(group => {
    const customer = customers.find(c => c.id === group.order.customer_id);
    const itemsHtml = group.items.map(item => renderProductionItem(item)).join('');
    
    return `
      <div class="production-order-card">
        <div class="production-order-header">
          <div>
            <div style="font-size:18px;font-weight:600;color:var(--text)">${group.order.order_code}</div>
            <div style="font-size:14px;color:var(--text2);margin-top:4px">Khách: ${customer ? customer.name : 'N/A'}</div>
          </div>
          <div style="font-size:13px;color:var(--text2)">${formatDate(group.order.order_date)}</div>
        </div>
        ${itemsHtml}
      </div>
    `;
  }).join('');
}

function renderProductionItem(item) {
  const { printProgress, cutProgress, deliveryProgress, maxDeliverable } = productionProgress(item);

  const orderedQty = item.ordered_qty || 0;
  const printedQty = item.printed_qty || 0;
  const cutQty = item.cut_qty || 0;
  const deliveredQty = item.delivered_qty || 0;
  const labelsPerSheet = Math.max(1, parseInt(item.labels_per_sheet || '1', 10) || 1);

  const toSheets = (qty) => Math.ceil((qty || 0) / labelsPerSheet);
  const fmt = (num) => (num || 0).toLocaleString('vi-VN');

  const remainingPrint = Math.max(0, orderedQty - printedQty);
  const remainingCut = item.requires_cut === false ? 0 : Math.max(0, printedQty - cutQty);
  const remainingDeliver = Math.max(0, maxDeliverable - deliveredQty);

  return `
    <div class="production-item">
      <div style="font-weight:600;color:var(--text);margin-bottom:8px">${item.template_name || 'Sản phẩm'}</div>
      <div class="production-progress">
        <div class="progress-step">
          <div class="progress-label">Đặt hàng</div>
          <div class="progress-value">${fmt(orderedQty)} tem</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">${fmt(toSheets(orderedQty))} tờ</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">Còn in: ${fmt(remainingPrint)} tem (${fmt(toSheets(remainingPrint))} tờ)</div>
        </div>
        <div class="progress-step">
          <div class="progress-label">Đã in</div>
          <div class="progress-value">${fmt(printedQty)} tem (${fmt(toSheets(printedQty))} tờ)</div>
          ${(() => {
            const printOrders = item.printOrders || [];
            const pendingOrders = printOrders.filter(po => po.status === 'pending');
            const printingOrders = printOrders.filter(po => po.status === 'printing');
            const completedOrders = printOrders.filter(po => po.status === 'completed');

            const pendingSheets = pendingOrders.reduce((sum, po) => sum + (po.ordered_sheets || 0), 0);
            const printingSheets = printingOrders.reduce((sum, po) => sum + (po.ordered_sheets || 0), 0);
            const completedSheets = completedOrders.reduce((sum, po) => sum + (po.actual_sheets || po.ordered_sheets || 0), 0);

            let printOrderInfo = '';
            if (printingSheets > 0) {
              printOrderInfo += `<div style="font-size:11px;color:#8b5cf6;margin-top:2px">🖨️ Đang in: ${fmt(printingSheets)} tờ</div>`;
            }
            if (completedSheets > 0) {
              const remainingPending = pendingSheets + printingSheets;
              printOrderInfo += `<div style="font-size:11px;color:#10b981;margin-top:2px">✅ Đã xong: ${fmt(completedSheets)} tờ</div>`;
              if (remainingPending > 0) {
                printOrderInfo += `<div style="font-size:11px;color:#f59e0b;margin-top:2px">⏳ Còn lại: ${fmt(remainingPending)} tờ</div>`;
              }
            } else if (pendingSheets > 0) {
              printOrderInfo += `<div style="font-size:11px;color:#f59e0b;margin-top:2px">⏳ Chờ in: ${fmt(pendingSheets)} tờ</div>`;
            }

            return printOrderInfo || `<div style="font-size:12px;color:var(--text3);margin-top:2px">Còn bế: ${fmt(remainingCut)} tem (${fmt(toSheets(remainingCut))} tờ)</div>`;
          })()}
          <div class="progress-bar"><div class="progress-fill" style="width: ${printProgress}%"></div></div>
        </div>
        <div class="progress-step">
          <div class="progress-label">Đã bế</div>
          <div class="progress-value">${fmt(cutQty)} tem (${fmt(toSheets(cutQty))} tờ)</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">Còn giao: ${fmt(remainingDeliver)} tem (${fmt(toSheets(remainingDeliver))} tờ)</div>
          <div class="progress-bar"><div class="progress-fill" style="width: ${cutProgress}%"></div></div>
        </div>
        <div class="progress-step">
          <div class="progress-label">Đã giao</div>
          <div class="progress-value">${fmt(deliveredQty)} tem (${fmt(toSheets(deliveredQty))} tờ)</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">Còn giao: ${fmt(remainingDeliver)} tem (${fmt(toSheets(remainingDeliver))} tờ)</div>
          <div class="progress-bar"><div class="progress-fill" style="width: ${deliveryProgress}%"></div></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button onclick="showPrintOrderModal(${item.id})" class="btn-secondary" style="padding:6px 12px;font-size:13px">🖨️ Quản lý In</button>
        ${item.requires_cut === false ? '' : `<button onclick="showProductionUpdateModal(${item.id}, 'cut')" class="btn-secondary" style="padding:6px 12px;font-size:13px">✂️ Cập nhật Bế</button>`}
        <button onclick="showProductionUpdateModal(${item.id}, 'deliver')" class="btn-secondary" style="padding:6px 12px;font-size:13px">📦 Cập nhật Đã giao</button>
        <button onclick="showDeliveryModal(${item.order_id})" class="btn-primary" style="padding:6px 12px;font-size:13px">🚚 Giao hàng</button>
        <button onclick="downloadTemplateFile(${item.label_template_id || 'null'}, 'print')" class="btn-secondary" style="padding:6px 12px;font-size:13px;background:#60a5fa;color:#0f1117;border-color:#60a5fa">📄 File in</button>
        <button onclick="downloadTemplateFile(${item.label_template_id || 'null'}, 'die_cut')" class="btn-secondary" style="padding:6px 12px;font-size:13px;background:#60a5fa;color:#0f1117;border-color:#60a5fa">📄 File bế</button>
      </div>
    </div>
  `;
}

// ============= PRODUCTION UPDATE MODAL =============
async function showProductionUpdateModal(itemId, actionType) {
  // Find item
  let targetItem = null;
  for (const order of orders) {
    try {
      const items = await getOrderItems(order.id);
      targetItem = items.find(i => i.id === itemId);
      if (targetItem) {
        targetItem.order = order;
        break;
      }
    } catch (error) {
      console.error('Error loading items:', error);
    }
  }
  
  if (!targetItem) {
    showToast('Không tìm thấy sản phẩm', 'error');
    return;
  }

  const titles = {
    print: '🖨️ Cập nhật In',
    cut: '✂️ Cập nhật Bế',
    deliver: '🚚 Giao hàng'
  };

  const orderedQty = targetItem.ordered_qty || 0;
  const printedQty = targetItem.printed_qty || 0;
  const cutQty = targetItem.cut_qty || 0;
  const deliveredQty = targetItem.delivered_qty || 0;
  const labelsPerSheet = Math.max(1, parseInt(targetItem.labels_per_sheet || '1', 10) || 1);
  const fmt = (num) => (num || 0).toLocaleString('vi-VN');
  const toSheets = (qty) => Math.ceil((qty || 0) / labelsPerSheet);

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'production-update-modal';

  modal.innerHTML = `
    <div class="modal" style="max-width: 600px;">
      <div class="modal-header">
        <h3 class="modal-title">${titles[actionType]}</h3>
        <button class="btn-close" onclick="closeModal('production-update-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <!-- Thông tin sản phẩm -->
        <div style="background: var(--bg); padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px;">
          <strong>${targetItem.template_name || 'Sản phẩm'}</strong><br>
          Đơn hàng: ${targetItem.order.order_code}<br>
          Số lượng đặt: ${fmt(orderedQty)} tem (${fmt(toSheets(orderedQty))} tờ)<br>
          Đã in: ${fmt(printedQty)} tem (${fmt(toSheets(printedQty))} tờ) |
          Đã bế: ${fmt(cutQty)} tem (${fmt(toSheets(cutQty))} tờ) |
          Đã giao: ${fmt(deliveredQty)} tem (${fmt(toSheets(deliveredQty))} tờ)
        </div>

        <!-- Chế độ nhập -->
        <div class="form-group">
          <label class="form-label">Chế độ nhập:</label>
          <select id="prod-input-mode" class="form-input" onchange="toggleProductionInputMode()">
            <option value="increment">Cộng thêm</option>
            <option value="absolute">Số tuyệt đối</option>
          </select>
        </div>

        <!-- Đơn vị nhập -->
        <div class="form-group">
          <label class="form-label">Đơn vị nhập:</label>
          <div style="display: flex; gap: 16px;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="prod-unit" value="labels" checked onchange="updateProductionQuantityLabel()">
              <span>Số tem</span>
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="prod-unit" value="sheets" onchange="updateProductionQuantityLabel()">
              <span>Số tờ</span>
            </label>
          </div>
          <div style="font-size: 12px; color: var(--text3); margin-top: 4px;">
            ${targetItem.labels_per_sheet} tem/tờ
          </div>
        </div>

        <!-- Số lượng -->
        <div class="form-group">
          <label class="form-label" id="prod-quantity-label">Số lượng cộng thêm (tem):</label>
          <input type="number" id="prod-quantity" class="form-input" min="0" placeholder="Nhập số lượng" data-labels-per-sheet="${targetItem.labels_per_sheet || 1}" data-current-print="${targetItem.printed_qty || 0}" data-current-cut="${targetItem.cut_qty || 0}" data-current-deliver="${targetItem.delivered_qty || 0}">
          <div id="prod-help-text" style="font-size: 12px; color: var(--text3); margin-top: 6px;">
            Nhập số lượng muốn cộng thêm vào giá trị hiện tại
          </div>
          <div id="prod-equivalent" style="font-size: 12px; color: var(--gold); margin-top: 4px; display: none;"></div>
        </div>

        <!-- Ghi chú -->
        <div class="form-group">
          <label class="form-label">Ghi chú:</label>
          <textarea id="prod-note" class="form-input" rows="2" placeholder="Ghi chú về lần cập nhật này..."></textarea>
        </div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('production-update-modal')">Hủy</button>
          <button class="btn-primary" onclick="saveProductionUpdate(${itemId}, '${actionType}', ${targetItem.labels_per_sheet})">💾 Lưu</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Add event listener for quantity input
  document.getElementById('prod-quantity').addEventListener('input', updateProductionEquivalent);
}

function toggleProductionInputMode() {
  const mode = document.getElementById('prod-input-mode').value;
  const helpText = document.getElementById('prod-help-text');

  if (mode === 'increment') {
    helpText.textContent = 'Nhập số lượng muốn cộng thêm vào giá trị hiện tại';
  } else {
    helpText.textContent = 'Nhập giá trị mới (sẽ thay thế giá trị hiện tại)';
  }
  
  updateProductionQuantityLabel();
}

function updateProductionQuantityLabel() {
  const mode = document.getElementById('prod-input-mode').value;
  const unit = document.querySelector('input[name="prod-unit"]:checked').value;
  const label = document.getElementById('prod-quantity-label');

  const modeText = mode === 'increment' ? 'Số lượng cộng thêm' : 'Số lượng tuyệt đối';
  const unitText = unit === 'labels' ? 'tem' : 'tờ';

  label.textContent = `${modeText} (${unitText}):`;
  
  updateProductionEquivalent();
}

function updateProductionEquivalent() {
  const unit = document.querySelector('input[name="prod-unit"]:checked').value;
  const quantityInput = document.getElementById('prod-quantity');
  const quantity = parseInt(quantityInput.value) || 0;
  const labelsPerSheet = parseInt(quantityInput.dataset.labelsPerSheet || '1') || 1;
  const equivalent = document.getElementById('prod-equivalent');

  if (quantity > 0 && unit === 'sheets') {
    const totalLabels = quantity * labelsPerSheet;
    equivalent.textContent = `Tương đương: ${totalLabels.toLocaleString('vi-VN')} tem`;
    equivalent.style.display = 'block';
  } else {
    equivalent.style.display = 'none';
  }
}

async function saveProductionUpdate(itemId, actionType, labelsPerSheet) {
  const inputMode = document.getElementById('prod-input-mode').value;
  const unit = document.querySelector('input[name="prod-unit"]:checked').value;
  const quantityInput = document.getElementById('prod-quantity');
  let quantity = parseInt(quantityInput.value);
  const note = document.getElementById('prod-note').value;

  // Get labelsPerSheet from data attribute if parameter is invalid
  const actualLabelsPerSheet = labelsPerSheet && labelsPerSheet > 0
    ? labelsPerSheet
    : parseInt(quantityInput.dataset.labelsPerSheet || '1');

  if (Number.isNaN(quantity)) {
    showToast('Vui lòng nhập số lượng hợp lệ', 'error');
    return;
  }

  if (inputMode === 'increment' && quantity <= 0) {
    showToast('Chế độ cộng thêm yêu cầu số lượng > 0', 'error');
    return;
  }

  if (inputMode === 'absolute' && quantity < 0) {
    showToast('Chế độ tuyệt đối yêu cầu số lượng >= 0', 'error');
    return;
  }

  if (unit === 'sheets') {
    quantity = quantity * actualLabelsPerSheet;
  }

  try {
    showLoading('Đang cập nhật...');

    const data = {
      order_item_id: itemId,
      action_type: actionType,
      input_mode: inputMode,
      quantity: quantity,
      note: note
    };

    await createProductionLog(data);

    hideLoading();
    showToast('✅ Đã cập nhật sản xuất', 'success');
    closeModal('production-update-modal');

    await loadAllData();
    renderViewContent();

    // Refresh order modal if it's open
    const orderModal = document.getElementById('view-order-modal');
    if (orderModal && orderModal.style.display !== 'none') {
      const modalContent = orderModal.querySelector('[data-order-id]');
      if (modalContent) {
        const orderId = parseInt(modalContent.dataset.orderId);
        if (orderId) {
          await viewOrder(orderId);
        }
      }
    }
  } catch (error) {
    hideLoading();
    showToast(error.message || 'Lỗi cập nhật', 'error');
  }
}

// ============= PRINT ORDER FUNCTIONS =============
async function createNewPrintOrder() {
  const modal = document.getElementById('print-order-modal');
  if (!modal) return;

  const itemId = parseInt(modal.querySelector('[data-item-id]')?.dataset.itemId);
  if (!itemId) {
    showToast('Không tìm thấy thông tin sản phẩm', 'error');
    return;
  }

  const sheetsInput = document.getElementById('new-print-sheets');
  const noteInput = document.getElementById('new-print-note');
  const sheets = parseInt(sheetsInput.value);
  const note = noteInput.value.trim();

  if (!sheets || sheets <= 0) {
    showToast('Vui lòng nhập số tờ hợp lệ', 'error');
    return;
  }

  try {
    showLoading('Đang tạo lệnh in...');

    await createPrintOrder({
      order_item_id: itemId,
      ordered_sheets: sheets,
      note: note || null
    });

    hideLoading();
    showToast('✅ Đã tạo lệnh in', 'success');

    // Refresh modal
    await showPrintOrderModal(itemId);
  } catch (error) {
    hideLoading();
    showToast(error.message || 'Lỗi tạo lệnh in', 'error');
  }
}

async function startPrintingOrder(printOrderId) {
  try {
    showLoading('Đang bắt đầu in...');
    await startPrinting(printOrderId);
    hideLoading();
    showToast('✅ Đã bắt đầu in', 'success');

    // Refresh modal
    const modal = document.getElementById('print-order-modal');
    if (modal) {
      const itemId = parseInt(modal.querySelector('[data-item-id]')?.dataset.itemId);
      if (itemId) {
        await showPrintOrderModal(itemId);
      }
    }
  } catch (error) {
    hideLoading();
    showToast(error.message || 'Lỗi bắt đầu in', 'error');
  }
}

async function completePrintOrderModal(printOrderId) {
  showConfirm(
    'Xác nhận hoàn thành lệnh in này?',
    'Số lượng đã in sẽ được cộng vào tổng số đã in.',
    async () => {
      try {
        showLoading('Đang xác nhận...');
        await completePrintOrder(printOrderId, {});
        hideLoading();
        showToast('✅ Đã xác nhận hoàn thành', 'success');

        await loadAllData();
        renderViewContent();

        // Refresh modal
        const modal = document.getElementById('print-order-modal');
        if (modal) {
          const itemId = parseInt(modal.dataset.itemId);
          if (itemId) {
            await showPrintOrderModal(itemId);
          }
        }
      } catch (error) {
        hideLoading();
        showToast(error.message || 'Lỗi xác nhận', 'error');
      }
    },
    'Xác nhận',
    false
  );
}

async function cancelPrintOrderConfirm(printOrderId) {
  showConfirm(
    'Hủy lệnh in này?',
    'Lệnh in sẽ bị hủy và không thể khôi phục.',
    async () => {
      try {
        showLoading('Đang hủy...');
        await cancelPrintOrder(printOrderId, {});
        hideLoading();
        showToast('✅ Đã hủy lệnh in', 'success');

        // Refresh modal
        const modal = document.getElementById('print-order-modal');
        if (modal) {
          const itemId = parseInt(modal.dataset.itemId);
          if (itemId) {
            await showPrintOrderModal(itemId);
          }
        }
      } catch (error) {
        hideLoading();
        showToast(error.message || 'Lỗi hủy lệnh', 'error');
      }
    },
    'Hủy lệnh',
    true
  );
}

async function deletePrintOrderConfirm(printOrderId) {
  showConfirm(
    'Xóa lệnh in này?',
    'Lệnh in sẽ bị xóa vĩnh viễn.',
    async () => {
      try {
        showLoading('Đang xóa...');
        await deletePrintOrder(printOrderId);
        hideLoading();
        showToast('✅ Đã xóa lệnh in', 'success');

        // Refresh modal
        const modal = document.getElementById('print-order-modal');
        if (modal) {
          const itemId = parseInt(modal.dataset.itemId);
          if (itemId) {
            await showPrintOrderModal(itemId);
          }
        }
      } catch (error) {
        hideLoading();
        showToast(error.message || 'Lỗi xóa lệnh', 'error');
      }
    },
    'Xóa',
    true
  );
}

// ===== DELIVERY MODAL =====
async function showDeliveryModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    showToast('Không tìm thấy đơn hàng', 'error');
    return;
  }

  // Get order items
  const items = await getOrderItems(orderId);
  if (!items || items.length === 0) {
    showToast('Đơn hàng chưa có dòng hàng nào', 'error');
    return;
  }

  // Filter items that have available quantity to deliver
  const deliverableItems = items.filter(item => {
    const maxDeliverable = item.requires_cut === false ? (item.printed_qty || 0) : (item.cut_qty || 0);
    const available = maxDeliverable - (item.delivered_qty || 0);
    return available > 0;
  });

  if (deliverableItems.length === 0) {
    showToast('Không có hàng nào sẵn sàng để giao', 'error');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'delivery-modal';

  const itemsHtml = deliverableItems.map((item, index) => {
    const maxDeliverable = item.requires_cut === false ? (item.printed_qty || 0) : (item.cut_qty || 0);
    const available = maxDeliverable - (item.delivered_qty || 0);
    return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid var(--border);">
          <input type="checkbox" id="delivery-item-${item.id}" checked onchange="toggleDeliveryItem(${item.id})">
        </td>
        <td style="padding: 12px; border-bottom: 1px solid var(--border);">${index + 1}</td>
        <td style="padding: 12px; border-bottom: 1px solid var(--border);">
          <strong>${item.template_name || 'N/A'}</strong><br>
          <span style="color: var(--text3); font-size: 13px;">${item.paper_size_name || 'N/A'}</span>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid var(--border); text-align: center;">
          <strong style="color: #10b981;">${available}</strong>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid var(--border);">
          <input type="number"
            id="delivery-qty-${item.id}"
            class="form-input"
            min="1"
            max="${available}"
            value="${available}"
            style="width: 100px; text-align: center;">
        </td>
      </tr>
    `;
  }).join('');

  modal.innerHTML = `
    <div class="modal" style="max-width: 800px;">
      <div class="modal-header">
        <h3 class="modal-title">🚚 Giao hàng - ${order.order_code}</h3>
        <button class="btn-close" onclick="closeModal('delivery-modal')">&times;</button>
      </div>

      <div style="padding: 20px;">
        <div style="background: var(--bg2); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Khách hàng:</strong>
              <div>${order.customer_name || 'N/A'}</div>
            </div>
            <div>
              <strong style="color: var(--text3); font-size: 12px;">Ngày giao dự kiến:</strong>
              <div>${order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('vi-VN') : 'Chưa có'}</div>
            </div>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: var(--bg2);">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border); width: 40px;">
                <input type="checkbox" checked onchange="toggleAllDeliveryItems(this.checked)">
              </th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">STT</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">Sản phẩm</th>
              <th style="padding: 12px; text-align: center; border-bottom: 2px solid var(--border);">Có thể giao</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border);">Số lượng giao</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="margin-bottom: 20px;">
          <label class="form-label">Ghi chú giao hàng</label>
          <textarea id="delivery-note" class="form-input" rows="3" placeholder="Ghi chú về lần giao hàng này..."></textarea>
        </div>

        <div class="modal-footer" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border);">
          <button class="btn-secondary" onclick="closeModal('delivery-modal')">Hủy</button>
          <button class="btn-primary" onclick="saveDelivery(${orderId})">💾 Lưu & In phiếu giao hàng</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

function toggleDeliveryItem(itemId) {
  const checkbox = document.getElementById(`delivery-item-${itemId}`);
  const qtyInput = document.getElementById(`delivery-qty-${itemId}`);
  qtyInput.disabled = !checkbox.checked;
}

function toggleAllDeliveryItems(checked) {
  const checkboxes = document.querySelectorAll('[id^="delivery-item-"]');
  checkboxes.forEach(cb => {
    cb.checked = checked;
    const itemId = cb.id.replace('delivery-item-', '');
    toggleDeliveryItem(parseInt(itemId));
  });
}

async function saveDelivery(orderId) {
  const note = document.getElementById('delivery-note').value.trim();

  // Collect selected items with quantities
  const items = [];
  const checkboxes = document.querySelectorAll('[id^="delivery-item-"]:checked');

  if (checkboxes.length === 0) {
    showToast('Vui lòng chọn ít nhất một sản phẩm để giao', 'error');
    return;
  }

  for (const checkbox of checkboxes) {
    const itemId = parseInt(checkbox.id.replace('delivery-item-', ''));
    const qtyInput = document.getElementById(`delivery-qty-${itemId}`);
    const quantity = parseInt(qtyInput.value);

    if (!quantity || quantity <= 0) {
      showToast('Vui lòng nhập số lượng hợp lệ cho tất cả sản phẩm', 'error');
      return;
    }

    items.push({
      order_item_id: itemId,
      delivery_qty: quantity
    });
  }

  try {
    showLoading('Đang tạo phiếu giao hàng...');

    const data = {
      items: items,
      note: note || null
    };

    const result = await createDeliveryRecord(data);

    hideLoading();
    showToast('✅ Đã tạo phiếu giao hàng: ' + result.delivery_code, 'success');
    closeModal('delivery-modal');

    // Reload data and refresh current dashboard view
    await loadAllData();
    renderViewContent();

    // Keep order detail flow only when user is on Orders view
    if (currentView === 'orders') {
      closeModal('view-order-modal');
      setTimeout(() => viewOrder(orderId), 100);
    }

    // Print delivery slip
    printDeliverySlip(result.delivery_code);

  } catch (error) {
    hideLoading();
    showToast('Lỗi tạo phiếu giao hàng: ' + error.message, 'error');
  }
}

async function printDeliverySlip(deliveryCode) {
  try {
    const delivery = await getDeliveryByCode(deliveryCode);
    const itemRows = (delivery.items || []).map((item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${item.template_name || 'N/A'}</td>
        <td>${item.delivery_qty || 0}</td>
      </tr>
    `).join('');

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Phiếu giao hàng ${deliveryCode}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { margin: 0; font-size: 24px; }
          .header p { margin: 5px 0; color: #666; }
          .info { margin-bottom: 20px; }
          .info-row { display: flex; margin-bottom: 10px; }
          .info-label { font-weight: bold; width: 150px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background: #f5f5f5; font-weight: bold; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; }
          .signature { text-align: center; }
          .signature-line { border-top: 1px solid #000; margin-top: 60px; padding-top: 5px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>PHIẾU GIAO HÀNG</h1>
          <p>Mã phiếu: <strong>${deliveryCode}</strong></p>
          <p>Ngày: ${delivery.delivery_date ? new Date(delivery.delivery_date).toLocaleDateString('vi-VN') : new Date().toLocaleDateString('vi-VN')}</p>
        </div>

        <div class="info">
          <div class="info-row">
            <div class="info-label">Khách hàng:</div>
            <div>${delivery.customer_name || 'N/A'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Mã đơn hàng:</div>
            <div>${delivery.order_code || 'N/A'}</div>
          </div>
          ${delivery.note ? `
          <div class="info-row">
            <div class="info-label">Ghi chú:</div>
            <div>${delivery.note}</div>
          </div>
          ` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Sản phẩm</th>
              <th>Số lượng giao</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>

        <div class="footer">
          <div class="signature">
            <div>Người giao hàng</div>
            <div class="signature-line">${delivery.created_by || ''}</div>
          </div>
          <div class="signature">
            <div>Người nhận hàng</div>
            <div class="signature-line"></div>
          </div>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="padding: 10px 20px; font-size: 16px; cursor: pointer;">In phiếu</button>
          <button onclick="window.close()" style="padding: 10px 20px; font-size: 16px; cursor: pointer; margin-left: 10px;">Đóng</button>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
  } catch (error) {
    showToast('Lỗi in phiếu: ' + error.message, 'error');
  }
}

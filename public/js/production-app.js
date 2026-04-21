/**
 * Production Management App
 */

let currentUser = null;
let orders = [];
let orderItems = [];
let productionLogs = [];
let deliveryRecords = [];
let customers = [];
let currentFilter = 'all';
let currentHistoryFilter = 'all';

function getItemMaxDeliverable(item) {
  return item.requires_cut === false ? (item.printed_qty || 0) : (item.cut_qty || 0);
}

function getItemStage(item) {
  const orderedQty = item.ordered_qty || 0;
  const printedQty = item.printed_qty || 0;
  const cutQty = item.cut_qty || 0;
  const deliveredQty = item.delivered_qty || 0;
  const maxDeliverable = getItemMaxDeliverable(item);

  if (deliveredQty >= orderedQty && orderedQty > 0) return 'completed';
  if (deliveredQty > 0) return 'delivering';
  if (maxDeliverable > 0) return 'ready';
  if (item.requires_cut !== false && cutQty > 0) return 'cutting';
  if (printedQty > 0) return 'printing';
  return 'pending';
}

function getItemProgress(item) {
  const orderedQty = item.ordered_qty || 0;
  const printedQty = item.printed_qty || 0;
  const cutQty = item.cut_qty || 0;
  const deliveredQty = item.delivered_qty || 0;
  const maxDeliverable = getItemMaxDeliverable(item);

  return {
    printProgress: orderedQty > 0 ? (printedQty / orderedQty) * 100 : 0,
    cutProgress: item.requires_cut === false
      ? (printedQty > 0 ? 100 : 0)
      : (printedQty > 0 ? (cutQty / printedQty) * 100 : 0),
    deliveryProgress: maxDeliverable > 0 ? (deliveredQty / maxDeliverable) * 100 : 0
  };
}

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', async () => {
  checkAuth();
  setupTabs();
  setupForms();
  await loadAllData();
  setDefaultDeliveryDate();
});

function checkAuth() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  if (!token || !userStr) {
    window.location.href = '/login.html';
    return;
  }

  currentUser = JSON.parse(userStr);
  document.getElementById('username-display').textContent = currentUser.username;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

function setDefaultDeliveryDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('delivery-date').value = today;
}

// ===== TAB NAVIGATION =====

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      switchTab(tabName);
    });
  });
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabName}`);
  });

  if (tabName === 'dashboard') {
    renderDashboard();
  } else if (tabName === 'orders') {
    renderOrdersList();
  } else if (tabName === 'delivery') {
    loadDeliveryOrders();
    loadRecentDeliveries();
  } else if (tabName === 'history') {
    renderHistory();
  }
}

// ===== LOAD DATA =====

async function loadAllData() {
  try {
    const [ordersData, logsData, deliveriesData, customersData] = await Promise.all([
      getAllOrders(),
      getAllProductionLogs(),
      getAllDeliveryRecords(),
      getAllCustomers()
    ]);

    orders = ordersData;
    productionLogs = logsData;
    deliveryRecords = deliveriesData;
    customers = customersData;

    // Load all order items
    orderItems = [];
    for (const order of orders) {
      const items = await getOrderItems(order.id);
      orderItems.push(...items.map(item => ({ ...item, order })));
    }

    renderDashboard();
  } catch (error) {
    console.error('Load data error:', error);
    alert('Lỗi tải dữ liệu: ' + error.message);
  }
}

// ===== DASHBOARD =====

function renderDashboard() {
  // Calculate stats
  const pending = orderItems.filter(item => getItemStage(item) === 'pending').length;
  const printing = orderItems.filter(item => getItemStage(item) === 'printing').length;
  const cutting = orderItems.filter(item => getItemStage(item) === 'cutting').length;
  const ready = orderItems.filter(item => getItemStage(item) === 'ready').length;

  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-printing').textContent = printing;
  document.getElementById('stat-cutting').textContent = cutting;
  document.getElementById('stat-ready').textContent = ready;

  // Render urgent orders
  const urgentOrders = orders.filter(order => order.status !== 'completed').slice(0, 5);
  const container = document.getElementById('urgent-orders');

  if (urgentOrders.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">✅</div><p>Không có đơn hàng cần xử lý</p></div>';
    return;
  }

  container.innerHTML = '';
  urgentOrders.forEach(order => {
    container.appendChild(renderOrderCard(order));
  });
}

// ===== ORDERS LIST =====

function renderOrdersList() {
  const container = document.getElementById('orders-list');
  const filteredOrders = filterOrdersByStatus(orders, currentFilter);

  if (filteredOrders.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📦</div><p>Không có đơn hàng</p></div>';
    return;
  }

  container.innerHTML = '';
  filteredOrders.forEach(order => {
    container.appendChild(renderOrderCard(order));
  });
}

function renderOrderCard(order) {
  const card = document.createElement('div');
  card.className = 'order-card';

  const customer = customers.find(c => c.id === order.customer_id);
  const items = orderItems.filter(item => item.order.id === order.id);

  card.innerHTML = `
    <div class="order-header">
      <div>
        <div class="order-code">${order.order_code}</div>
        <div class="order-customer">Khách: ${customer ? customer.name : 'N/A'}</div>
      </div>
      <div class="order-date">${formatDate(order.order_date)}</div>
    </div>
    <div class="order-items" id="order-items-${order.id}"></div>
  `;

  const itemsContainer = card.querySelector(`#order-items-${order.id}`);
  items.forEach(item => {
    itemsContainer.appendChild(renderOrderItem(item));
  });

  return card;
}

function renderOrderItem(item) {
  const itemEl = document.createElement('div');
  itemEl.className = 'order-item';

  const { printProgress, cutProgress, deliveryProgress } = getItemProgress(item);
  const maxDeliverable = getItemMaxDeliverable(item);
  const canCut = item.requires_cut !== false;

  itemEl.innerHTML = `
    <div class="item-name">${item.template_name || 'Sản phẩm'}</div>
    <div class="item-progress">
      <div class="progress-step">
        <div class="progress-label">Đặt hàng</div>
        <div class="progress-value">${item.ordered_qty}</div>
      </div>
      <div class="progress-step">
        <div class="progress-label">Đã in</div>
        <div class="progress-value">${item.printed_qty}</div>
        <div class="progress-bar"><div class="progress-fill" style="width: ${printProgress}%"></div></div>
      </div>
      <div class="progress-step">
        <div class="progress-label">Đã bế</div>
        <div class="progress-value">${item.cut_qty}</div>
        <div class="progress-bar"><div class="progress-fill" style="width: ${cutProgress}%"></div></div>
      </div>
      <div class="progress-step">
        <div class="progress-label">Đã giao</div>
        <div class="progress-value">${item.delivered_qty}/${maxDeliverable}</div>
        <div class="progress-bar"><div class="progress-fill" style="width: ${deliveryProgress}%"></div></div>
      </div>
    </div>
    <div class="item-actions">
      <button onclick="showProductionModal(${item.id}, 'print')" class="btn btn-sm btn-primary">🖨️ Cập nhật In</button>
      ${canCut ? `<button onclick="showProductionModal(${item.id}, 'cut')" class="btn btn-sm btn-primary">✂️ Cập nhật Bế</button>` : ''}
    </div>
  `;

  return itemEl;
}

// ===== PRODUCTION MODAL =====

function showProductionModal(orderItemId, actionType) {
  const item = orderItems.find(i => i.id === orderItemId);
  if (!item) return;

  document.getElementById('prod-order-item-id').value = orderItemId;
  document.getElementById('prod-action-type').value = actionType;

  const titles = {
    print: '🖨️ Cập nhật In',
    cut: '✂️ Cập nhật Bế'
  };
  document.getElementById('modal-production-title').textContent = titles[actionType];

  document.getElementById('prod-item-info').innerHTML = `
    <strong>${item.template_name || 'Sản phẩm'}</strong><br>
    Đơn hàng: ${item.order.order_code}<br>
    Số lượng đặt: ${item.ordered_qty}
  `;

  document.getElementById('prod-input-mode').value = 'increment';
  document.getElementById('prod-quantity').value = '';
  document.getElementById('prod-note').value = '';

  toggleInputMode();
  openModal('modal-production');
}

function toggleInputMode() {
  const mode = document.getElementById('prod-input-mode').value;
  const label = document.getElementById('prod-quantity-label');
  const helpText = document.getElementById('prod-help-text');

  if (mode === 'increment') {
    label.textContent = 'Số lượng cộng thêm:';
    helpText.textContent = 'Nhập số lượng muốn cộng thêm vào giá trị hiện tại';
  } else {
    label.textContent = 'Số lượng tuyệt đối:';
    helpText.textContent = 'Nhập giá trị mới (sẽ thay thế giá trị hiện tại)';
  }
}

// ===== FORMS =====

function setupForms() {
  document.getElementById('form-production').addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveProduction();
  });
}

async function saveProduction() {
  const orderItemId = parseInt(document.getElementById('prod-order-item-id').value);
  const actionType = document.getElementById('prod-action-type').value;
  const inputMode = document.getElementById('prod-input-mode').value;
  const quantity = parseInt(document.getElementById('prod-quantity').value);
  const note = document.getElementById('prod-note').value;

  if (!quantity || quantity < 0) {
    alert('Vui lòng nhập số lượng hợp lệ');
    return;
  }

  try {
    const data = {
      order_item_id: orderItemId,
      action_type: actionType,
      input_mode: inputMode,
      quantity: quantity,
      note: note
    };

    await createProductionLog(data);
    alert('✅ Đã cập nhật sản xuất');
    closeModal('modal-production');
    await loadAllData();
  } catch (error) {
    alert('Lỗi cập nhật: ' + error.message);
  }
}

// ===== DELIVERY =====

async function loadDeliveryOrders() {
  const select = document.getElementById('delivery-order-select');
  select.innerHTML = '<option value="">-- Chọn đơn hàng --</option>';

  const readyOrders = orders.filter(order => {
    const items = orderItems.filter(i => i.order.id === order.id);
    return items.some(item => getItemMaxDeliverable(item) > (item.delivered_qty || 0));
  });

  readyOrders.forEach(order => {
    const customer = customers.find(c => c.id === order.customer_id);
    const option = document.createElement('option');
    option.value = order.id;
    option.textContent = `${order.order_code} - ${customer ? customer.name : 'N/A'}`;
    select.appendChild(option);
  });
}

async function loadOrderItemsForDelivery() {
  const orderId = parseInt(document.getElementById('delivery-order-select').value);
  if (!orderId) {
    document.getElementById('delivery-items-container').style.display = 'none';
    return;
  }

  const items = orderItems.filter(i => i.order.id === orderId && getItemMaxDeliverable(i) > (i.delivered_qty || 0));
  const container = document.getElementById('delivery-items-list');

  container.innerHTML = '';
  items.forEach(item => {
    const availableQty = getItemMaxDeliverable(item) - (item.delivered_qty || 0);
    const itemEl = document.createElement('div');
    itemEl.className = 'delivery-item';
    itemEl.innerHTML = `
      <input type="checkbox" id="delivery-check-${item.id}" data-item-id="${item.id}">
      <div class="delivery-item-info">
        <div class="delivery-item-name">${item.template_name || 'Sản phẩm'}</div>
        <div class="delivery-item-qty">Có thể giao: ${availableQty}</div>
      </div>
      <input type="number" id="delivery-qty-${item.id}" min="1" max="${availableQty}" value="${availableQty}" placeholder="Số lượng">
    `;
    container.appendChild(itemEl);
  });

  document.getElementById('delivery-items-container').style.display = 'block';
}

async function createDelivery() {
  const orderId = parseInt(document.getElementById('delivery-order-select').value);
  const deliveryDate = document.getElementById('delivery-date').value;
  const note = document.getElementById('delivery-note').value;

  if (!orderId || !deliveryDate) {
    alert('Vui lòng chọn đơn hàng và ngày giao');
    return;
  }

  const selectedItems = [];
  document.querySelectorAll('[id^="delivery-check-"]').forEach(checkbox => {
    if (checkbox.checked) {
      const itemId = parseInt(checkbox.dataset.itemId);
      const qty = parseInt(document.getElementById(`delivery-qty-${itemId}`).value);
      if (qty > 0) {
        selectedItems.push({ order_item_id: itemId, delivery_qty: qty });
      }
    }
  });

  if (selectedItems.length === 0) {
    alert('Vui lòng chọn ít nhất một sản phẩm để giao');
    return;
  }

  try {
    await createDeliveryRecord({
      order_id: orderId,
      delivery_date: deliveryDate,
      note: note,
      items: selectedItems
    });

    alert('✅ Đã tạo phiếu giao hàng');
    document.getElementById('delivery-order-select').value = '';
    document.getElementById('delivery-items-container').style.display = 'none';
    document.getElementById('delivery-note').value = '';
    await loadAllData();
    loadRecentDeliveries();
  } catch (error) {
    alert('Lỗi tạo phiếu giao: ' + error.message);
  }
}

async function loadRecentDeliveries() {
  const container = document.getElementById('recent-deliveries');
  const recent = deliveryRecords.slice(0, 10);

  if (recent.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>Chưa có lịch sử giao hàng</p></div>';
    return;
  }

  container.innerHTML = '<div class="history-timeline"></div>';
  const timeline = container.querySelector('.history-timeline');

  recent.forEach(record => {
    const item = orderItems.find(i => i.id === record.order_item_id);
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
      <div class="history-header">
        <div class="history-action">🚚 Giao hàng</div>
        <div class="history-time">${formatDateTime(record.created_at)}</div>
      </div>
      <div class="history-details">
        ${item ? item.template_name : 'Sản phẩm'} - Số lượng: ${record.delivery_qty}<br>
        Ngày giao: ${formatDate(record.delivery_date)}
        ${record.note ? `<br>Ghi chú: ${record.note}` : ''}
      </div>
    `;
    timeline.appendChild(historyItem);
  });
}

// ===== HISTORY =====

function renderHistory() {
  const container = document.getElementById('history-list');
  const allHistory = [...productionLogs, ...deliveryRecords].sort((a, b) =>
    new Date(b.performed_at || b.created_at) - new Date(a.performed_at || a.created_at)
  );

  if (allHistory.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>Chưa có lịch sử</p></div>';
    return;
  }

  container.innerHTML = '<div class="history-timeline"></div>';
  const timeline = container.querySelector('.history-timeline');

  allHistory.slice(0, 50).forEach(record => {
    const item = orderItems.find(i => i.id === record.order_item_id);
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';

    let icon = '📝';
    let action = 'Thao tác';

    if (record.action_type === 'print') {
      icon = '🖨️';
      action = 'Cập nhật In';
    } else if (record.action_type === 'cut') {
      icon = '✂️';
      action = 'Cập nhật Bế';
    } else if (record.delivery_qty) {
      icon = '🚚';
      action = 'Giao hàng';
    }

    historyItem.innerHTML = `
      <div class="history-header">
        <div class="history-action">${icon} ${action}</div>
        <div class="history-time">${formatDateTime(record.performed_at || record.created_at)}</div>
      </div>
      <div class="history-details">
        ${item ? item.template_name : 'Sản phẩm'} -
        ${record.delivery_qty ? `Số lượng: ${record.delivery_qty}` : `${record.before_value} → ${record.after_value}`}
        ${record.note ? `<br>Ghi chú: ${record.note}` : ''}
      </div>
    `;
    timeline.appendChild(historyItem);
  });
}

// ===== FILTERS =====

function filterByStatus(status) {
  currentFilter = status;
  document.querySelectorAll('.filter-btn[data-status]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.status === status);
  });
  renderOrdersList();
}

function filterOrdersByStatus(orders, status) {
  if (status === 'all') return orders;

  return orders.filter(order => {
    const items = orderItems.filter(i => i.order.id === order.id);

    if (status === 'pending') {
      return items.some(item => getItemStage(item) === 'pending');
    } else if (status === 'printing') {
      return items.some(item => getItemStage(item) === 'printing');
    } else if (status === 'cutting') {
      return items.some(item => getItemStage(item) === 'cutting');
    } else if (status === 'ready') {
      return items.some(item => getItemStage(item) === 'ready');
    }

    return true;
  });
}

function filterOrders() {
  // Implement search filter
  renderOrdersList();
}

function filterHistoryByType(type) {
  currentHistoryFilter = type;
  document.querySelectorAll('.filter-btn[data-type]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
  renderHistory();
}

function filterHistory() {
  // Implement search filter
  renderHistory();
}

// ===== MODAL HELPERS =====

function openModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// ===== UTILITIES =====

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN');
}

function formatDateTime(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleString('vi-VN');
}

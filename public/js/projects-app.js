// API Configuration
const API_BASE = '/api/projects';
const token = localStorage.getItem('token');

// Format number with thousand separators
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// API Helper
async function apiCall(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
}

// State
let currentProject = null;
let projects = [];
let items = [];
let payments = [];

// Load all projects
async function loadProjects() {
  try {
    const result = await apiCall(API_BASE);
    projects = result.data;
    renderProjectsList();
  } catch (error) {
    console.error('Load projects error:', error);
    alert('Không thể tải danh sách dự án');
  }
}

// Load project detail
async function loadProject(id) {
  try {
    const result = await apiCall(`${API_BASE}/${id}`);
    currentProject = result.data;
    items = result.data.items || [];
    payments = result.data.payments || [];

    showProjectDetail();
    renderProjectInfo();
    renderItems();
    renderPayments();
    updateStats();
  } catch (error) {
    console.error('Load project error:', error);
    alert('Không thể tải thông tin dự án');
  }
}

// Create new project
async function createProject() {
  const name = prompt('Tên dự án:');
  if (!name) return;

  try {
    const result = await apiCall(API_BASE, {
      method: 'POST',
      body: JSON.stringify({
        name,
        client: '',
        address: '',
        start_date: null,
        end_date: null,
        note: ''
      })
    });

    await loadProjects();
    await loadProject(result.data.id);
  } catch (error) {
    console.error('Create project error:', error);
    alert('Không thể tạo dự án mới');
  }
}

// Update project info
async function updateProjectInfo() {
  if (!currentProject) return;

  const name = document.getElementById('project-name').value;
  const client = document.getElementById('project-client').value;
  const address = document.getElementById('project-addr').value;
  const start_date = document.getElementById('project-start').value || null;
  const end_date = document.getElementById('project-end').value || null;
  const note = document.getElementById('project-note').value;

  try {
    await apiCall(`${API_BASE}/${currentProject.id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, client, address, start_date, end_date, note })
    });

    currentProject = { ...currentProject, name, client, address, start_date, end_date, note };
    await loadProjects();
    alert('Đã lưu thông tin dự án');
  } catch (error) {
    console.error('Update project error:', error);
    alert('Không thể cập nhật dự án');
  }
}

// Delete project
async function deleteProject(id) {
  if (!confirm('Xóa dự án này? Tất cả dữ liệu liên quan sẽ bị xóa.')) return;

  try {
    await apiCall(`${API_BASE}/${id}`, { method: 'DELETE' });
    await loadProjects();
    showProjectsList();
  } catch (error) {
    console.error('Delete project error:', error);
    alert('Không thể xóa dự án');
  }
}

// Add item
async function addItem() {
  if (!currentProject) return;
  showAddItemModal();
}

// Show add item modal
function showAddItemModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 600px;">
      <div class="modal-header">
        <h3>Thêm hạng mục thi công</h3>
        <button onclick="this.closest('.modal-overlay').remove()" class="btn-close">×</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Tên hạng mục *</label>
          <input type="text" id="item-name" class="form-control" required>
        </div>

        <div class="form-group">
          <label>Loại</label>
          <select id="item-type" class="form-control">
            <option value="bang-hieu">Bảng hiệu</option>
            <option value="den">Đèn</option>
            <option value="camera">Camera</option>
            <option value="in-an">In ấn</option>
            <option value="khac">Khác</option>
          </select>
        </div>

        <div class="form-group">
          <label>Đơn vị tính</label>
          <select id="item-unit-type" class="form-control" onchange="handleUnitTypeChange()">
            <option value="other">Khác (số lượng × đơn giá)</option>
            <option value="m2">m² (rộng × cao × số lượng × đơn giá)</option>
            <option value="m">m (rộng × số lượng × đơn giá)</option>
          </select>
        </div>

        <div id="dimension-fields" style="display: none;">
          <div class="form-row">
            <div class="form-group" style="flex: 1;">
              <label>Chiều rộng (m)</label>
              <input type="number" id="item-width" class="form-control" step="0.01" min="0" oninput="calculateItemPrice()">
            </div>
            <div class="form-group" id="height-field" style="flex: 1; display: none;">
              <label>Chiều cao (m)</label>
              <input type="number" id="item-height" class="form-control" step="0.01" min="0" oninput="calculateItemPrice()">
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group" style="flex: 1;">
            <label>Số lượng</label>
            <input type="number" id="item-qty" class="form-control" value="1" step="0.01" min="0" oninput="calculateItemPrice()">
          </div>
          <div class="form-group" style="flex: 1;">
            <label>Đơn giá (VNĐ)</label>
            <input type="number" id="item-unit-price" class="form-control" value="0" step="1000" min="0" oninput="calculateItemPrice()">
          </div>
        </div>

        <div class="form-group">
          <label>Giảm giá (VNĐ)</label>
          <input type="number" id="item-discount" class="form-control" value="0" step="1000" min="0" oninput="calculateItemPrice()">
        </div>

        <div style="background: var(--gold-dim); padding: 16px; border-radius: 8px; margin-top: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--text2);">Tạm tính:</span>
            <strong id="item-subtotal" style="color: var(--gold2);">0đ</strong>
          </div>
          <div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border);">
            <span style="color: var(--text2); font-size: 16px;">Thành tiền:</span>
            <strong id="item-final-price" style="color: var(--gold2); font-size: 20px;">0đ</strong>
          </div>
        </div>

        <div class="form-group">
          <label>Ghi chú</label>
          <textarea id="item-note" class="form-control" rows="2"></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button onclick="this.closest('.modal-overlay').remove()" class="btn btn-secondary">Hủy</button>
        <button onclick="submitAddItem()" class="btn btn-primary">Thêm hạng mục</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// Handle unit type change
function handleUnitTypeChange() {
  const unitType = document.getElementById('item-unit-type').value;
  const dimensionFields = document.getElementById('dimension-fields');
  const heightField = document.getElementById('height-field');

  if (unitType === 'm2') {
    dimensionFields.style.display = 'block';
    heightField.style.display = 'block';
  } else if (unitType === 'm') {
    dimensionFields.style.display = 'block';
    heightField.style.display = 'none';
    document.getElementById('item-height').value = '';
  } else {
    dimensionFields.style.display = 'none';
    document.getElementById('item-width').value = '';
    document.getElementById('item-height').value = '';
  }
  calculateItemPrice();
}

// Calculate item price
function calculateItemPrice() {
  const unitType = document.getElementById('item-unit-type').value;
  const width = parseFloat(document.getElementById('item-width').value) || 0;
  const height = parseFloat(document.getElementById('item-height').value) || 0;
  const qty = parseFloat(document.getElementById('item-qty').value) || 0;
  const unitPrice = parseFloat(document.getElementById('item-unit-price').value) || 0;
  const discount = parseFloat(document.getElementById('item-discount').value) || 0;

  let subtotal = 0;

  if (unitType === 'm2') {
    subtotal = width * height * qty * unitPrice;
  } else if (unitType === 'm') {
    subtotal = width * qty * unitPrice;
  } else {
    subtotal = qty * unitPrice;
  }

  const finalPrice = Math.max(0, subtotal - discount);

  document.getElementById('item-subtotal').textContent = formatNumber(Math.round(subtotal)) + 'đ';
  document.getElementById('item-final-price').textContent = formatNumber(Math.round(finalPrice)) + 'đ';
}

// Submit add item
async function submitAddItem() {
  const name = document.getElementById('item-name').value.trim();
  if (!name) {
    alert('Vui lòng nhập tên hạng mục');
    return;
  }

  const type = document.getElementById('item-type').value;
  const unitType = document.getElementById('item-unit-type').value;
  const width = parseFloat(document.getElementById('item-width').value) || null;
  const height = parseFloat(document.getElementById('item-height').value) || null;
  const qty = parseFloat(document.getElementById('item-qty').value) || 1;
  const unitPrice = parseFloat(document.getElementById('item-unit-price').value) || 0;
  const discount = parseFloat(document.getElementById('item-discount').value) || 0;
  const note = document.getElementById('item-note').value.trim();

  let subtotal = 0;
  if (unitType === 'm2') {
    subtotal = (width || 0) * (height || 0) * qty * unitPrice;
  } else if (unitType === 'm') {
    subtotal = (width || 0) * qty * unitPrice;
  } else {
    subtotal = qty * unitPrice;
  }

  const finalPrice = Math.max(0, subtotal - discount);

  try {
    await apiCall(`${API_BASE}/items`, {
      method: 'POST',
      body: JSON.stringify({
        project_id: currentProject.id,
        name,
        type,
        status: 'new',
        unit_type: unitType,
        width,
        height,
        qty,
        unit_price: unitPrice,
        discount,
        subtotal,
        final_price: finalPrice,
        price: finalPrice,
        note
      })
    });

    document.querySelector('.modal-overlay').remove();
    await loadProject(currentProject.id);
  } catch (error) {
    console.error('Add item error:', error);
    alert('Không thể thêm hạng mục');
  }
}

// Update item status
async function updateItemStatus(id, status) {
  const item = items.find(i => i.id === id);
  if (!item) return;

  try {
    await apiCall(`${API_BASE}/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...item, status })
    });

    await loadProject(currentProject.id);
  } catch (error) {
    console.error('Update item error:', error);
    alert('Không thể cập nhật trạng thái');
  }
}

// Delete item
async function deleteItem(id) {
  if (!confirm('Xóa hạng mục này?')) return;

  try {
    await apiCall(`${API_BASE}/items/${id}`, { method: 'DELETE' });
    await loadProject(currentProject.id);
  } catch (error) {
    console.error('Delete item error:', error);
    alert('Không thể xóa hạng mục');
  }
}

// Add payment
async function addPayment() {
  if (!currentProject) return;

  const amount = parseFloat(prompt('Số tiền (VNĐ):') || 0);
  if (amount <= 0) return;

  const note = prompt('Ghi chú:', 'Đợt thanh toán');
  const payment_date = prompt('Ngày (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);

  try {
    await apiCall(`${API_BASE}/payments`, {
      method: 'POST',
      body: JSON.stringify({
        project_id: currentProject.id,
        payment_date,
        amount,
        note
      })
    });

    await loadProject(currentProject.id);
  } catch (error) {
    console.error('Add payment error:', error);
    alert('Không thể thêm thanh toán');
  }
}

// Delete payment
async function deletePayment(id) {
  if (!confirm('Xóa thanh toán này?')) return;

  try {
    await apiCall(`${API_BASE}/payments/${id}`, { method: 'DELETE' });
    await loadProject(currentProject.id);
  } catch (error) {
    console.error('Delete payment error:', error);
    alert('Không thể xóa thanh toán');
  }
}

// UI Functions
function showProjectsList() {
  document.getElementById('projects-list').style.display = 'block';
  document.getElementById('project-detail').style.display = 'none';
}

function showProjectDetail() {
  document.getElementById('projects-list').style.display = 'none';
  document.getElementById('project-detail').style.display = 'block';
}

function renderProjectsList() {
  const container = document.getElementById('projects-container');

  if (projects.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--text2);padding:40px;">Chưa có dự án nào. Nhấn "Tạo dự án mới" để bắt đầu.</p>';
    return;
  }

  container.innerHTML = projects.map(p => `
    <div class="project-card" onclick="loadProject(${p.id})">
      <div class="project-card-header">
        <h3>${p.name}</h3>
        <button onclick="event.stopPropagation(); deleteProject(${p.id})" class="btn-delete">×</button>
      </div>
      <div class="project-card-body">
        ${p.client ? `<p><strong>Khách hàng:</strong> ${p.client}</p>` : ''}
        ${p.address ? `<p><strong>Địa chỉ:</strong> ${p.address}</p>` : ''}
        ${p.start_date ? `<p><strong>Bắt đầu:</strong> ${new Date(p.start_date).toLocaleDateString('vi-VN')}</p>` : ''}
      </div>
    </div>
  `).join('');
}

function renderProjectInfo() {
  if (!currentProject) return;

  document.getElementById('project-name').value = currentProject.name || '';
  document.getElementById('project-client').value = currentProject.client || '';
  document.getElementById('project-addr').value = currentProject.address || '';
  document.getElementById('project-start').value = currentProject.start_date || '';
  document.getElementById('project-end').value = currentProject.end_date || '';
  document.getElementById('project-note').value = currentProject.note || '';
}

function renderItems() {
  const container = document.getElementById('items-list');

  if (items.length === 0) {
    container.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text2);">Chưa có hạng mục nào</td></tr>';
    return;
  }

  const statusMap = {
    'new': { label: 'Chưa thi công', color: 'var(--text2)' },
    'doing': { label: 'Đang thi công', color: 'var(--blue)' },
    'done': { label: 'Hoàn thiện', color: 'var(--green)' },
    'hold': { label: 'Tạm dừng', color: 'var(--red)' }
  };

  const unitTypeMap = {
    'm2': 'm²',
    'm': 'm',
    'other': 'Khác'
  };

  container.innerHTML = items.map(item => {
    const status = statusMap[item.status] || statusMap['new'];
    const displayPrice = item.final_price || item.price || 0;

    let calcInfo = '';
    if (item.unit_type && item.unit_type !== 'other') {
      const parts = [];
      if (item.unit_type === 'm2' && item.width && item.height) {
        parts.push(`${item.width}m × ${item.height}m × ${item.qty || 1} × ${formatNumber(Math.round(item.unit_price || 0))}đ`);
      } else if (item.unit_type === 'm' && item.width) {
        parts.push(`${item.width}m × ${item.qty || 1} × ${formatNumber(Math.round(item.unit_price || 0))}đ`);
      }
      if (item.discount > 0) {
        parts.push(`- ${formatNumber(Math.round(item.discount))}đ`);
      }
      if (parts.length > 0) {
        calcInfo = `<div style="font-size: 11px; color: var(--text3); margin-top: 4px;">${parts.join(' ')}</div>`;
      }
    }

    return `
      <tr>
        <td>
          ${item.name}
          ${item.unit_type ? `<span style="font-size: 11px; color: var(--text3); margin-left: 8px;">[${unitTypeMap[item.unit_type] || item.unit_type}]</span>` : ''}
          ${calcInfo}
        </td>
        <td>${item.type}</td>
        <td style="text-align:right;">${formatNumber(Math.round(displayPrice))} đ</td>
        <td>
          <select onchange="updateItemStatus(${item.id}, this.value)" style="color:${status.color};">
            <option value="new" ${item.status === 'new' ? 'selected' : ''}>Chưa thi công</option>
            <option value="doing" ${item.status === 'doing' ? 'selected' : ''}>Đang thi công</option>
            <option value="done" ${item.status === 'done' ? 'selected' : ''}>Hoàn thiện</option>
            <option value="hold" ${item.status === 'hold' ? 'selected' : ''}>Tạm dừng</option>
          </select>
        </td>
        <td>
          <button onclick="deleteItem(${item.id})" class="btn-delete-small">Xóa</button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderPayments() {
  const container = document.getElementById('payments-list');

  if (payments.length === 0) {
    container.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text2);">Chưa có thanh toán nào</td></tr>';
    return;
  }

  container.innerHTML = payments.map(p => `
    <tr>
      <td>${new Date(p.payment_date).toLocaleDateString('vi-VN')}</td>
      <td style="text-align:right;">${p.amount.toLocaleString('vi-VN')} đ</td>
      <td>${p.note || '-'}</td>
      <td>
        <button onclick="deletePayment(${p.id})" class="btn-delete-small">Xóa</button>
      </td>
    </tr>
  `).join('');
}

function updateStats() {
  if (!currentProject || !currentProject.stats) return;

  const stats = currentProject.stats;
  const totalValue = parseFloat(stats.total_value) || 0;
  const totalPaid = parseFloat(stats.total_paid) || 0;
  const remaining = totalValue - totalPaid;

  document.getElementById('stat-total').textContent = totalValue.toLocaleString('vi-VN') + ' đ';
  document.getElementById('stat-paid').textContent = totalPaid.toLocaleString('vi-VN') + ' đ';
  document.getElementById('stat-remaining').textContent = remaining.toLocaleString('vi-VN') + ' đ';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadProjects();
});

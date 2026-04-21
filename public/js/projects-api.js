// API Configuration
const API_BASE = '/api/projects';
const token = localStorage.getItem('token');
const currentProjectId = localStorage.getItem('current_project_id');

if (!token) {
  window.location.href = '/login.html';
}

if (!currentProjectId) {
  window.location.href = '/projects-list.html';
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
  if (!response.ok) throw new Error(data.error || 'API request failed');
  return data;
}

// Global state
let project = null;
let items = [];
let payments = [];

// Load project data from API
async function loadProjectData() {
  try {
    const result = await apiCall(`${API_BASE}/${currentProjectId}`);
    project = {
      id: result.data.id,
      name: result.data.name,
      client: result.data.client,
      addr: result.data.address,
      start: result.data.start_date,
      end: result.data.end_date,
      note: result.data.note
    };
    
    items = (result.data.items || []).map(it => ({
      id: it.id,
      name: it.name,
      location: it.location || '',
      type: it.type,
      status: it.status,
      qty: it.quantity || '',
      amount: parseFloat(it.final_price || it.price) || 0,
      due: it.due_date || '',
      assign: it.assigned_to || '',
      desc: it.description || '',
      unitType: it.unit_type || 'other',
      width: parseFloat(it.width) || null,
      height: parseFloat(it.height) || null,
      qtyNum: parseFloat(it.qty) || 1,
      unitPrice: parseFloat(it.unit_price) || 0,
      discount: parseFloat(it.discount) || 0,
      subtotal: parseFloat(it.subtotal) || 0,
      finalPrice: parseFloat(it.final_price) || 0
    }));
    
    payments = (result.data.payments || []).map(p => ({
      id: p.id,
      name: p.note || 'Đợt thanh toán',
      amount: parseFloat(p.amount) || 0,
      due: p.payment_date,
      status: 'paid',
      note: p.note
    }));

    return true;
  } catch (error) {
    console.error('Load project error:', error);
    alert('Không thể tải dữ liệu dự án');
    return false;
  }
}

// Save project info
async function saveProjectAPI(data) {
  try {
    await apiCall(`${API_BASE}/${currentProjectId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: data.name,
        client: data.client,
        address: data.addr,
        start_date: data.start || null,
        end_date: data.end || null,
        note: data.note
      })
    });
    return true;
  } catch (error) {
    console.error('Save project error:', error);
    alert('Không thể lưu thông tin dự án');
    return false;
  }
}

// Add item
async function addItemAPI(itemData) {
  try {
    const result = await apiCall(`${API_BASE}/items`, {
      method: 'POST',
      body: JSON.stringify({
        project_id: currentProjectId,
        name: itemData.name,
        type: itemData.type,
        status: itemData.status,
        price: itemData.amount,
        location: itemData.location,
        quantity: itemData.qty,
        due_date: itemData.due || null,
        assigned_to: itemData.assign,
        description: itemData.desc,
        unit_type: itemData.unitType || 'other',
        width: itemData.width || null,
        height: itemData.height || null,
        qty: itemData.qtyNum || 1,
        unit_price: itemData.unitPrice || 0,
        discount: itemData.discount || 0,
        subtotal: itemData.subtotal || 0,
        final_price: itemData.finalPrice || 0
      })
    });
    return result.data;
  } catch (error) {
    console.error('Add item error:', error);
    alert('Không thể thêm hạng mục');
    return null;
  }
}

// Update item
async function updateItemAPI(id, itemData) {
  try {
    const result = await apiCall(`${API_BASE}/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: itemData.name,
        type: itemData.type,
        status: itemData.status,
        price: itemData.amount,
        location: itemData.location,
        quantity: itemData.qty,
        due_date: itemData.due || null,
        assigned_to: itemData.assign,
        description: itemData.desc,
        unit_type: itemData.unitType || 'other',
        width: itemData.width || null,
        height: itemData.height || null,
        qty: itemData.qtyNum || 1,
        unit_price: itemData.unitPrice || 0,
        discount: itemData.discount || 0,
        subtotal: itemData.subtotal || 0,
        final_price: itemData.finalPrice || 0
      })
    });
    return result.data;
  } catch (error) {
    console.error('Update item error:', error);
    alert('Không thể cập nhật hạng mục');
    return null;
  }
}

// Delete item
async function deleteItemAPI(id) {
  try {
    await apiCall(`${API_BASE}/items/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete item error:', error);
    alert('Không thể xóa hạng mục');
    return false;
  }
}

// Add payment
async function addPaymentAPI(payData) {
  try {
    const result = await apiCall(`${API_BASE}/payments`, {
      method: 'POST',
      body: JSON.stringify({
        project_id: currentProjectId,
        payment_date: payData.due || new Date().toISOString().split('T')[0],
        amount: payData.amount,
        note: payData.name
      })
    });
    return result.data;
  } catch (error) {
    console.error('Add payment error:', error);
    alert('Không thể thêm thanh toán');
    return null;
  }
}

// Update payment
async function updatePaymentAPI(id, payData) {
  try {
    const result = await apiCall(`${API_BASE}/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        payment_date: payData.due || new Date().toISOString().split('T')[0],
        amount: payData.amount,
        note: payData.name
      })
    });
    return result.data;
  } catch (error) {
    console.error('Update payment error:', error);
    alert('Không thể cập nhật thanh toán');
    return null;
  }
}

// Delete payment
async function deletePaymentAPI(id) {
  try {
    await apiCall(`${API_BASE}/payments/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete payment error:', error);
    alert('Không thể xóa thanh toán');
    return false;
  }
}

// Calculate area from width x height x count
function calcArea() {
  const width = parseFloat(document.getElementById('f-width')?.value) || 0;
  const height = parseFloat(document.getElementById('f-height')?.value) || 0;
  const count = parseFloat(document.getElementById('f-count')?.value) || 1;
  const qtyField = document.getElementById('f-qty');

  if (qtyField) {
    if (width > 0 && height > 0) {
      const area = width * height * count;
      qtyField.value = area.toFixed(2) + ' m²';
    } else {
      // Nếu không nhập width/height, để trống cho user tự nhập
      qtyField.value = '';
    }
  }

  // Tự động tính tổng tiền
  calcTotal();
}

function calcAreaEdit() {
  const width = parseFloat(document.getElementById('e-width')?.value) || 0;
  const height = parseFloat(document.getElementById('e-height')?.value) || 0;
  const count = parseFloat(document.getElementById('e-count')?.value) || 1;
  const qtyField = document.getElementById('e-qty');

  if (qtyField) {
    if (width > 0 && height > 0) {
      const area = width * height * count;
      qtyField.value = area.toFixed(2) + ' m²';
    }
    // Khi edit, không xóa giá trị cũ nếu không có width/height
  }

  // Tự động tính tổng tiền
  calcTotalEdit();
}

// Calculate total = (area x unit_price) - discount
function calcTotal() {
  const width = parseFloat(document.getElementById('f-width')?.value) || 0;
  const height = parseFloat(document.getElementById('f-height')?.value) || 0;
  const count = parseFloat(document.getElementById('f-count')?.value) || 1;
  const unitPriceInput = document.getElementById('f-unit-price')?.value || '0';
  const unitPrice = parseFloat(unitPriceInput.replace(/,/g, '')) || 0;
  const discountInput = document.getElementById('f-discount')?.value || '0';
  const discount = parseFloat(discountInput.replace(/,/g, '')) || 0;
  const subtotalField = document.getElementById('f-subtotal');
  const amountField = document.getElementById('f-amount');

  if (width > 0 && height > 0 && unitPrice > 0) {
    const area = width * height * count;
    const subtotal = area * unitPrice;
    const total = subtotal - discount;

    if (subtotalField) subtotalField.value = Math.round(subtotal).toLocaleString('en-US');
    if (amountField) amountField.value = Math.round(total).toLocaleString('en-US');
  } else {
    if (subtotalField) subtotalField.value = '';
    if (amountField) amountField.value = '';
  }
}

function calcTotalEdit() {
  const width = parseFloat(document.getElementById('e-width')?.value) || 0;
  const height = parseFloat(document.getElementById('e-height')?.value) || 0;
  const count = parseFloat(document.getElementById('e-count')?.value) || 1;
  const unitPriceInput = document.getElementById('e-unit-price')?.value || '0';
  const unitPrice = parseFloat(unitPriceInput.replace(/,/g, '')) || 0;
  const discountInput = document.getElementById('e-discount')?.value || '0';
  const discount = parseFloat(discountInput.replace(/,/g, '')) || 0;
  const subtotalField = document.getElementById('e-subtotal');
  const amountField = document.getElementById('e-amount');

  if (width > 0 && height > 0 && unitPrice > 0) {
    const area = width * height * count;
    const subtotal = area * unitPrice;
    const total = subtotal - discount;

    if (subtotalField) subtotalField.value = Math.round(subtotal).toLocaleString('en-US');
    if (amountField) amountField.value = Math.round(total).toLocaleString('en-US');
  }
}

// Format number with thousand separator
function formatNumber(input) {
  let value = input.value.replace(/,/g, '');
  if (value && !isNaN(value)) {
    input.value = parseFloat(value).toLocaleString('en-US');
  }
}

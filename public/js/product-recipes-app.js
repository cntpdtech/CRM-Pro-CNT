/**
 * Product Recipes App - Main Logic
 */

let currentUser = null;
let currentRecipeId = null;
let printingServices = [];
let processingServices = [];
let laserMaterials = [];
let recipes = [];

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', async () => {
  checkAuth();
  setupTabs();
  setupForms();
  await loadAllData();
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

  // Hide admin buttons if not admin
  if (currentUser.role !== 'admin') {
    document.querySelectorAll('#btn-add-printing, #btn-add-processing, #btn-add-recipe').forEach(btn => {
      btn.style.display = 'none';
    });
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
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
  // Update buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  // Update content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabName}`);
  });

  // Load data if needed
  if (tabName === 'calculator') {
    loadCalculatorRecipes();
  }
}

// ===== LOAD DATA =====

async function loadAllData() {
  try {
    await Promise.all([
      loadPrintingServices(),
      loadProcessingServices(),
      loadRecipes()
    ]);
  } catch (error) {
    console.error('Load data error:', error);
    alert('Lỗi tải dữ liệu: ' + error.message);
  }
}

async function loadPrintingServices() {
  try {
    printingServices = await getAllPrintingServices();
    renderPrintingTable();
  } catch (error) {
    console.error('Load printing services error:', error);
    alert('Lỗi tải dịch vụ in: ' + error.message);
  }
}

async function loadProcessingServices() {
  try {
    processingServices = await getAllProcessingServices();
    renderProcessingTable();
  } catch (error) {
    console.error('Load processing services error:', error);
    alert('Lỗi tải dịch vụ gia công: ' + error.message);
  }
}

async function loadRecipes() {
  try {
    recipes = await getAllRecipes();
    renderRecipesList();
  } catch (error) {
    console.error('Load recipes error:', error);
    alert('Lỗi tải công thức: ' + error.message);
  }
}

// ===== PRINTING SERVICES TABLE =====

function renderPrintingTable() {
  const tbody = document.getElementById('printing-tbody');
  tbody.innerHTML = '';

  printingServices.forEach(service => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${service.name}</td>
      <td>${service.category || '-'}</td>
      <td>${formatPrice(service.base_price_per_m2)}</td>
      <td>${formatPrice(service.dealer_price_per_m2)}</td>
      <td>${service.retail_margin_pct}%</td>
      <td>${formatPrice(service.retail_price_per_m2)}</td>
      <td>${service.active ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-secondary">Tạm dừng</span>'}</td>
      <td>
        ${currentUser.role === 'admin' ? `
          <button onclick="editPrintingService(${service.id})" class="btn btn-sm btn-primary">Sửa</button>
          <button onclick="deletePrintingServiceConfirm(${service.id})" class="btn btn-sm btn-danger">Xóa</button>
        ` : ''}
      </td>
    `;
    tbody.appendChild(row);
  });
}

function showAddPrintingModal() {
  document.getElementById('modal-printing-title').textContent = 'Thêm dịch vụ In KTS';
  document.getElementById('form-printing').reset();
  document.getElementById('printing-id').value = '';
  document.getElementById('printing-margin').value = '30';
  openModal('modal-printing');
}

async function editPrintingService(id) {
  try {
    const service = await getPrintingServiceById(id);
    document.getElementById('modal-printing-title').textContent = 'Sửa dịch vụ In KTS';
    document.getElementById('printing-id').value = service.id;
    document.getElementById('printing-name').value = service.name;
    document.getElementById('printing-category').value = service.category || '';
    document.getElementById('printing-description').value = service.description || '';
    document.getElementById('printing-base-price').value = service.base_price_per_m2;
    document.getElementById('printing-margin').value = service.retail_margin_pct;
    openModal('modal-printing');
  } catch (error) {
    alert('Lỗi tải dịch vụ: ' + error.message);
  }
}

async function deletePrintingServiceConfirm(id) {
  if (!confirm('Xác nhận xóa dịch vụ in này?')) return;

  try {
    await deletePrintingService(id);
    alert('Đã xóa dịch vụ');
    await loadPrintingServices();
  } catch (error) {
    alert('Lỗi xóa dịch vụ: ' + error.message);
  }
}

// ===== PROCESSING SERVICES TABLE =====

function renderProcessingTable() {
  const tbody = document.getElementById('processing-tbody');
  tbody.innerHTML = '';

  processingServices.forEach(service => {
    const row = document.createElement('tr');
    const isPricePerM2 = service.price_type === 'per_m2';

    row.innerHTML = `
      <td>${service.name}</td>
      <td>${service.category || '-'}</td>
      <td>${isPricePerM2 ? 'Theo m²' : 'Cố định'}</td>
      <td>${isPricePerM2 ? formatPrice(service.base_price_per_m2) : formatPrice(service.base_fixed_price)}</td>
      <td>${isPricePerM2 ? formatPrice(service.dealer_price_per_m2) : formatPrice(service.dealer_fixed_price)}</td>
      <td>${service.retail_margin_pct}%</td>
      <td>${isPricePerM2 ? formatPrice(service.retail_price_per_m2) : formatPrice(service.retail_fixed_price)}</td>
      <td>${service.active ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-secondary">Tạm dừng</span>'}</td>
      <td>
        ${currentUser.role === 'admin' ? `
          <button onclick="editProcessingService(${service.id})" class="btn btn-sm btn-primary">Sửa</button>
          <button onclick="deleteProcessingServiceConfirm(${service.id})" class="btn btn-sm btn-danger">Xóa</button>
        ` : ''}
      </td>
    `;
    tbody.appendChild(row);
  });
}

function showAddProcessingModal() {
  document.getElementById('modal-processing-title').textContent = 'Thêm dịch vụ Gia công';
  document.getElementById('form-processing').reset();
  document.getElementById('processing-id').value = '';
  document.getElementById('processing-margin').value = '30';
  document.getElementById('processing-price-type').value = 'per_m2';
  toggleProcessingPriceFields();
  openModal('modal-processing');
}

async function editProcessingService(id) {
  try {
    const service = await getProcessingServiceById(id);
    document.getElementById('modal-processing-title').textContent = 'Sửa dịch vụ Gia công';
    document.getElementById('processing-id').value = service.id;
    document.getElementById('processing-name').value = service.name;
    document.getElementById('processing-category').value = service.category || '';
    document.getElementById('processing-description').value = service.description || '';
    document.getElementById('processing-price-type').value = service.price_type;
    document.getElementById('processing-base-price-m2').value = service.base_price_per_m2;
    document.getElementById('processing-base-price-fixed').value = service.base_fixed_price;
    document.getElementById('processing-margin').value = service.retail_margin_pct;
    toggleProcessingPriceFields();
    openModal('modal-processing');
  } catch (error) {
    alert('Lỗi tải dịch vụ: ' + error.message);
  }
}

async function deleteProcessingServiceConfirm(id) {
  if (!confirm('Xác nhận xóa dịch vụ gia công này?')) return;

  try {
    await deleteProcessingService(id);
    alert('Đã xóa dịch vụ');
    await loadProcessingServices();
  } catch (error) {
    alert('Lỗi xóa dịch vụ: ' + error.message);
  }
}

function toggleProcessingPriceFields() {
  const priceType = document.getElementById('processing-price-type').value;
  const m2Group = document.getElementById('processing-price-m2-group');
  const fixedGroup = document.getElementById('processing-price-fixed-group');

  if (priceType === 'per_m2') {
    m2Group.style.display = 'block';
    fixedGroup.style.display = 'none';
    document.getElementById('processing-base-price-fixed').value = '0';
  } else {
    m2Group.style.display = 'none';
    fixedGroup.style.display = 'block';
    document.getElementById('processing-base-price-m2').value = '0';
  }
}

// ===== RECIPES LIST =====

function renderRecipesList() {
  const container = document.getElementById('recipes-list');
  container.innerHTML = '';

  if (recipes.length === 0) {
    container.innerHTML = '<p class="text-muted">Chưa có công thức nào. Nhấn "Tạo công thức" để bắt đầu.</p>';
    return;
  }

  recipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <div class="recipe-header">
        <h3>${recipe.name}</h3>
        ${recipe.active ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-secondary">Tạm dừng</span>'}
      </div>
      <div class="recipe-body">
        <p><strong>Danh mục:</strong> ${recipe.category || '-'}</p>
        <p><strong>Kích thước menu:</strong> ${recipe.menu_size || '-'}</p>
        <p><strong>Mô tả:</strong> ${recipe.description || '-'}</p>
      </div>
      <div class="recipe-actions">
        <button onclick="viewRecipeDetails(${recipe.id})" class="btn btn-sm btn-info">Xem chi tiết</button>
        ${currentUser.role === 'admin' ? `
          <button onclick="editRecipe(${recipe.id})" class="btn btn-sm btn-primary">Sửa</button>
          <button onclick="deleteRecipeConfirm(${recipe.id})" class="btn btn-sm btn-danger">Xóa</button>
        ` : ''}
      </div>
    `;
    container.appendChild(card);
  });
}

function showAddRecipeModal() {
  document.getElementById('modal-recipe-title').textContent = 'Tạo công thức sản phẩm';
  document.getElementById('form-recipe').reset();
  document.getElementById('recipe-id').value = '';
  document.getElementById('recipe-items-section').style.display = 'none';
  currentRecipeId = null;
  openModal('modal-recipe');
}

async function editRecipe(id) {
  try {
    const recipe = await getRecipeById(id);
    document.getElementById('modal-recipe-title').textContent = 'Sửa công thức sản phẩm';
    document.getElementById('recipe-id').value = recipe.id;
    document.getElementById('recipe-name').value = recipe.name;
    document.getElementById('recipe-category').value = recipe.category || '';
    document.getElementById('recipe-menu-size').value = recipe.menu_size || '';
    document.getElementById('recipe-description').value = recipe.description || '';

    currentRecipeId = recipe.id;
    document.getElementById('recipe-items-section').style.display = 'block';
    renderRecipeItems(recipe.items || []);

    openModal('modal-recipe');
  } catch (error) {
    alert('Lỗi tải công thức: ' + error.message);
  }
}

async function viewRecipeDetails(id) {
  await editRecipe(id);
}

async function deleteRecipeConfirm(id) {
  if (!confirm('Xác nhận xóa công thức này?')) return;

  try {
    await deleteRecipe(id);
    alert('Đã xóa công thức');
    await loadRecipes();
  } catch (error) {
    alert('Lỗi xóa công thức: ' + error.message);
  }
}

function renderRecipeItems(items) {
  const container = document.getElementById('recipe-items-list');
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = '<p class="text-muted">Chưa có thành phần nào. Nhấn "Thêm thành phần" để bắt đầu.</p>';
    return;
  }

  items.forEach((item, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'recipe-item';

    let itemName = '';
    let itemPrice = '';

    if (item.item_type === 'printing') {
      itemName = item.printing_name;
      itemPrice = `${formatPrice(item.printing_dealer_price)} / ${formatPrice(item.printing_retail_price)}`;
    } else if (item.item_type === 'service') {
      itemName = item.service_name;
      if (item.service_price_type === 'per_m2') {
        itemPrice = `${formatPrice(item.service_dealer_price_m2)} / ${formatPrice(item.service_retail_price_m2)} (m²)`;
      } else {
        itemPrice = `${formatPrice(item.service_dealer_fixed)} / ${formatPrice(item.service_retail_fixed)} (cố định)`;
      }
    } else if (item.item_type === 'material') {
      itemName = item.material_name;
      itemPrice = `${formatPrice(item.material_dealer_price)} / ${formatPrice(item.material_retail_price)}`;
    }

    itemDiv.innerHTML = `
      <div class="recipe-item-info">
        <strong>${index + 1}. ${itemName}</strong>
        <span class="badge">${item.item_type === 'printing' ? 'In KTS' : item.item_type === 'service' ? 'Dịch vụ' : 'Vật tư'}</span>
        <p>Số lượng: ${item.quantity} | Giá: ${itemPrice}</p>
        ${item.notes ? `<p class="text-muted">Ghi chú: ${item.notes}</p>` : ''}
      </div>
      ${currentUser.role === 'admin' ? `
        <button onclick="deleteRecipeItemConfirm(${item.id})" class="btn btn-sm btn-danger">Xóa</button>
      ` : ''}
    `;
    container.appendChild(itemDiv);
  });
}

async function deleteRecipeItemConfirm(itemId) {
  if (!confirm('Xác nhận xóa thành phần này?')) return;

  try {
    await deleteRecipeItem(itemId);
    alert('Đã xóa thành phần');
    const recipe = await getRecipeById(currentRecipeId);
    renderRecipeItems(recipe.items || []);
  } catch (error) {
    alert('Lỗi xóa thành phần: ' + error.message);
  }
}

// ===== RECIPE ITEMS MODAL =====

async function showAddItemModal() {
  if (!currentRecipeId) {
    alert('Vui lòng lưu công thức trước khi thêm thành phần');
    return;
  }

  document.getElementById('form-recipe-item').reset();
  document.getElementById('item-quantity').value = '1';
  await loadItemOptions();
  openModal('modal-recipe-item');
}

async function loadItemOptions() {
  const itemType = document.getElementById('item-type').value;
  const select = document.getElementById('item-select');
  select.innerHTML = '<option value="">Đang tải...</option>';

  try {
    let options = [];

    if (itemType === 'printing') {
      if (printingServices.length === 0) {
        await loadPrintingServices();
      }
      options = printingServices.map(s => ({ id: s.id, name: s.name }));
    } else if (itemType === 'service') {
      if (processingServices.length === 0) {
        await loadProcessingServices();
      }
      options = processingServices.map(s => ({ id: s.id, name: s.name }));
    } else if (itemType === 'material') {
      if (laserMaterials.length === 0) {
        laserMaterials = await getAllLaserMaterials();
      }
      options = laserMaterials.map(m => ({ id: m.id, name: m.name }));
    }

    select.innerHTML = options.map(opt =>
      `<option value="${opt.id}">${opt.name}</option>`
    ).join('');
  } catch (error) {
    select.innerHTML = '<option value="">Lỗi tải dữ liệu</option>';
    console.error('Load item options error:', error);
  }
}

// ===== CALCULATOR =====

async function loadCalculatorRecipes() {
  const select = document.getElementById('calc-recipe-select');
  select.innerHTML = '<option value="">-- Chọn công thức --</option>';

  recipes.filter(r => r.active).forEach(recipe => {
    const option = document.createElement('option');
    option.value = recipe.id;
    option.textContent = `${recipe.name} ${recipe.menu_size ? `(${recipe.menu_size})` : ''}`;
    select.appendChild(option);
  });
}

async function calculatePrice() {
  const recipeId = document.getElementById('calc-recipe-select').value;
  const width = parseFloat(document.getElementById('calc-width').value);
  const height = parseFloat(document.getElementById('calc-height').value);

  if (!recipeId || !width || !height) {
    alert('Vui lòng chọn công thức và nhập kích thước');
    return;
  }

  try {
    const result = await calculateRecipePrice(recipeId, width, height);
    renderCalculationResult(result);
  } catch (error) {
    alert('Lỗi tính giá: ' + error.message);
  }
}

function renderCalculationResult(result) {
  const container = document.getElementById('calc-result');

  let breakdownHtml = '<table class="calc-breakdown"><thead><tr><th>Thành phần</th><th>Loại</th><th>SL</th><th>Giá đại lý</th><th>Giá khách lẻ</th></tr></thead><tbody>';

  result.breakdown.forEach(item => {
    breakdownHtml += `
      <tr>
        <td>${item.name}</td>
        <td>${item.type === 'printing' ? 'In KTS' : item.type === 'service' ? 'Dịch vụ' : 'Vật tư'}</td>
        <td>${item.quantity}</td>
        <td>${formatPrice(item.dealer_price)}</td>
        <td>${formatPrice(item.retail_price)}</td>
      </tr>
    `;
  });

  breakdownHtml += '</tbody></table>';

  container.innerHTML = `
    <div class="calc-result-card">
      <h3>${result.recipe.name}</h3>
      <div class="calc-dimensions">
        <p><strong>Kích thước:</strong> ${result.dimensions.width_m}m × ${result.dimensions.height_m}m = ${result.dimensions.area_m2.toFixed(4)} m²</p>
      </div>
      ${breakdownHtml}
      <div class="calc-total">
        <p><strong>Tổng giá đại lý:</strong> <span class="price-highlight">${formatPrice(result.total.dealer_price)}</span></p>
        <p><strong>Tổng giá khách lẻ:</strong> <span class="price-highlight">${formatPrice(result.total.retail_price)}</span></p>
      </div>
    </div>
  `;
}

// ===== FORM SUBMISSIONS =====

function setupForms() {
  document.getElementById('form-printing').addEventListener('submit', async (e) => {
    e.preventDefault();
    await savePrintingService();
  });

  document.getElementById('form-processing').addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveProcessingService();
  });

  document.getElementById('form-recipe').addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveRecipe();
  });

  document.getElementById('form-recipe-item').addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveRecipeItem();
  });
}

async function savePrintingService() {
  const id = document.getElementById('printing-id').value;
  const data = {
    name: document.getElementById('printing-name').value,
    category: document.getElementById('printing-category').value,
    description: document.getElementById('printing-description').value,
    base_price_per_m2: parseFloat(document.getElementById('printing-base-price').value),
    retail_margin_pct: parseFloat(document.getElementById('printing-margin').value)
  };

  try {
    if (id) {
      await updatePrintingService(id, data);
      alert('Đã cập nhật dịch vụ');
    } else {
      await createPrintingService(data);
      alert('Đã thêm dịch vụ');
    }
    closeModal('modal-printing');
    await loadPrintingServices();
  } catch (error) {
    alert('Lỗi lưu dịch vụ: ' + error.message);
  }
}

async function saveProcessingService() {
  const id = document.getElementById('processing-id').value;
  const priceType = document.getElementById('processing-price-type').value;

  const data = {
    name: document.getElementById('processing-name').value,
    category: document.getElementById('processing-category').value,
    description: document.getElementById('processing-description').value,
    price_type: priceType,
    base_price_per_m2: priceType === 'per_m2' ? parseFloat(document.getElementById('processing-base-price-m2').value) : 0,
    base_fixed_price: priceType === 'fixed' ? parseFloat(document.getElementById('processing-base-price-fixed').value) : 0,
    retail_margin_pct: parseFloat(document.getElementById('processing-margin').value)
  };

  try {
    if (id) {
      await updateProcessingService(id, data);
      alert('Đã cập nhật dịch vụ');
    } else {
      await createProcessingService(data);
      alert('Đã thêm dịch vụ');
    }
    closeModal('modal-processing');
    await loadProcessingServices();
  } catch (error) {
    alert('Lỗi lưu dịch vụ: ' + error.message);
  }
}

async function saveRecipe() {
  const id = document.getElementById('recipe-id').value;
  const data = {
    name: document.getElementById('recipe-name').value,
    category: document.getElementById('recipe-category').value,
    menu_size: document.getElementById('recipe-menu-size').value,
    description: document.getElementById('recipe-description').value
  };

  try {
    if (id) {
      await updateRecipe(id, data);
      alert('Đã cập nhật công thức');
    } else {
      const newRecipe = await createRecipe(data);
      alert('Đã tạo công thức');
      currentRecipeId = newRecipe.id;
      document.getElementById('recipe-id').value = newRecipe.id;
      document.getElementById('recipe-items-section').style.display = 'block';
    }
    await loadRecipes();
  } catch (error) {
    alert('Lỗi lưu công thức: ' + error.message);
  }
}

async function saveRecipeItem() {
  const itemType = document.getElementById('item-type').value;
  const itemId = document.getElementById('item-select').value;
  const quantity = parseFloat(document.getElementById('item-quantity').value);
  const notes = document.getElementById('item-notes').value;

  const data = {
    item_type: itemType,
    quantity,
    notes
  };

  if (itemType === 'printing') {
    data.printing_service_id = parseInt(itemId);
  } else if (itemType === 'service') {
    data.processing_service_id = parseInt(itemId);
  } else if (itemType === 'material') {
    data.material_id = parseInt(itemId);
  }

  try {
    await addRecipeItem(currentRecipeId, data);
    alert('Đã thêm thành phần');
    closeModal('modal-recipe-item');
    const recipe = await getRecipeById(currentRecipeId);
    renderRecipeItems(recipe.items || []);
  } catch (error) {
    alert('Lỗi thêm thành phần: ' + error.message);
  }
}

// ===== MODAL HELPERS =====

function openModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// ===== UTILITIES =====

function formatPrice(price) {
  if (!price) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0
  }).format(price);
}

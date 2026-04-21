/**
 * Recipe Builder App - Tree View Interface
 */

let currentUser = null;
let recipeComponents = [];
let printingServices = [];
let processingServices = [];
let laserMaterials = [];
let currentRecipeId = null;

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', async () => {
  checkAuth();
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
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

// ===== LOAD DATA =====

async function loadAllData() {
  try {
    const [printing, processing, materials] = await Promise.all([
      getAllPrintingServices(),
      getAllProcessingServices(),
      getAllLaserMaterials()
    ]);

    printingServices = printing;
    processingServices = processing;
    laserMaterials = materials;

    console.log('Loaded data:', { printing: printing.length, processing: processing.length, materials: materials.length });
  } catch (error) {
    console.error('Load data error:', error);
    alert('Lỗi tải dữ liệu: ' + error.message);
  }
}

// ===== FORM SETUP =====

function setupForms() {
  document.getElementById('form-add-component').addEventListener('submit', (e) => {
    e.preventDefault();
    addComponentToRecipe();
  });
}

// ===== ADD COMPONENT MODAL =====

function showAddComponentModal(type) {
  const modal = document.getElementById('modal-add-component');
  const title = document.getElementById('modal-component-title');
  const select = document.getElementById('component-select');
  const typeInput = document.getElementById('component-type');

  typeInput.value = type;

  // Set title
  const titles = {
    printing: '🖨️ Thêm dịch vụ In KTS',
    service: '⚙️ Thêm dịch vụ Gia công',
    material: '📦 Thêm Vật tư'
  };
  title.textContent = titles[type];

  // Populate select
  select.innerHTML = '<option value="">-- Chọn --</option>';
  let options = [];

  if (type === 'printing') {
    options = printingServices.filter(s => s.active).map(s => ({
      id: s.id,
      name: s.name,
      price: s.retail_price_per_m2
    }));
  } else if (type === 'service') {
    options = processingServices.filter(s => s.active).map(s => ({
      id: s.id,
      name: s.name,
      price: s.price_type === 'per_m2' ? s.retail_price_per_m2 : s.retail_fixed_price
    }));
  } else if (type === 'material') {
    options = laserMaterials.filter(m => m.active).map(m => ({
      id: m.id,
      name: m.name,
      price: m.retail_price_per_m2
    }));
  }

  options.forEach(opt => {
    const option = document.createElement('option');
    option.value = opt.id;
    option.textContent = `${opt.name} (${formatPrice(opt.price)})`;
    select.appendChild(option);
  });

  openModal('modal-add-component');
}

function addComponentToRecipe() {
  const type = document.getElementById('component-type').value;
  const id = parseInt(document.getElementById('component-select').value);
  const quantity = parseFloat(document.getElementById('component-quantity').value);
  const notes = document.getElementById('component-notes').value;

  if (!id) {
    alert('Vui lòng chọn thành phần');
    return;
  }

  // Find component data
  let component = null;
  let componentData = null;

  if (type === 'printing') {
    componentData = printingServices.find(s => s.id === id);
    component = {
      type: 'printing',
      id: id,
      name: componentData.name,
      quantity: quantity,
      notes: notes,
      price_per_m2: componentData.retail_price_per_m2,
      dealer_price_per_m2: componentData.dealer_price_per_m2,
      data: componentData
    };
  } else if (type === 'service') {
    componentData = processingServices.find(s => s.id === id);
    component = {
      type: 'service',
      id: id,
      name: componentData.name,
      quantity: quantity,
      notes: notes,
      price_type: componentData.price_type,
      price_per_m2: componentData.retail_price_per_m2,
      fixed_price: componentData.retail_fixed_price,
      dealer_price_per_m2: componentData.dealer_price_per_m2,
      dealer_fixed_price: componentData.dealer_fixed_price,
      data: componentData
    };
  } else if (type === 'material') {
    componentData = laserMaterials.find(m => m.id === id);
    component = {
      type: 'material',
      id: id,
      name: componentData.name,
      quantity: quantity,
      notes: notes,
      price_per_m2: componentData.retail_price_per_m2,
      dealer_price_per_m2: componentData.dealer_price_per_m2,
      data: componentData
    };
  }

  // Add to array
  recipeComponents.push(component);

  // Update UI
  renderTreeView();
  renderComponentsList();
  updatePreview();

  // Close modal and reset form
  closeModal('modal-add-component');
  document.getElementById('form-add-component').reset();
  document.getElementById('component-quantity').value = '1';
}

// ===== TREE VIEW RENDERING =====

function renderTreeView() {
  const treeView = document.getElementById('tree-view');

  if (recipeComponents.length === 0) {
    treeView.innerHTML = `
      <div class="tree-empty">
        <div class="empty-icon">🌳</div>
        <p>Chưa có thành phần nào</p>
        <p class="text-muted">Nhấn các nút bên trái để thêm thành phần vào công thức</p>
      </div>
    `;
    return;
  }

  treeView.innerHTML = '';

  recipeComponents.forEach((component, index) => {
    const node = document.createElement('div');
    node.className = 'tree-node';

    const typeClass = `type-${component.type}`;
    const icon = component.type === 'printing' ? '🖨️' : component.type === 'service' ? '⚙️' : '📦';
    const typeName = component.type === 'printing' ? 'In KTS' : component.type === 'service' ? 'Dịch vụ' : 'Vật tư';

    let priceInfo = '';
    if (component.type === 'service' && component.price_type === 'fixed') {
      priceInfo = `${formatPrice(component.fixed_price)} (cố định)`;
    } else {
      priceInfo = `${formatPrice(component.price_per_m2)}/m²`;
    }

    node.innerHTML = `
      <div class="tree-node-content ${typeClass}">
        <div class="node-icon">${icon}</div>
        <div class="node-info">
          <div class="node-name">${component.name}</div>
          <div class="node-meta">
            ${typeName} • SL: ${component.quantity} • ${priceInfo}
            ${component.notes ? ` • ${component.notes}` : ''}
          </div>
        </div>
        <div class="node-actions">
          <button class="btn-node-action btn-node-delete" onclick="removeComponent(${index})">Xóa</button>
        </div>
      </div>
    `;

    treeView.appendChild(node);
  });
}

function removeComponent(index) {
  if (!confirm('Xác nhận xóa thành phần này?')) return;

  recipeComponents.splice(index, 1);
  renderTreeView();
  renderComponentsList();
  updatePreview();
}

// ===== COMPONENTS LIST =====

function renderComponentsList() {
  const container = document.getElementById('components-list');

  if (recipeComponents.length === 0) {
    container.innerHTML = '<p class="text-muted">Chưa có thành phần</p>';
    return;
  }

  container.innerHTML = '';

  recipeComponents.forEach((component, index) => {
    const item = document.createElement('div');
    item.className = 'component-item';

    const typeName = component.type === 'printing' ? 'In KTS' : component.type === 'service' ? 'Dịch vụ' : 'Vật tư';

    item.innerHTML = `
      <strong>${index + 1}. ${component.name}</strong>
      <span>${typeName} • SL: ${component.quantity}</span>
    `;

    container.appendChild(item);
  });
}

// ===== PREVIEW CALCULATION =====

function updatePreview() {
  // Auto-calculate when components change
  if (recipeComponents.length > 0) {
    calculatePreview();
  }
}

function calculatePreview() {
  const width = parseFloat(document.getElementById('preview-width').value);
  const height = parseFloat(document.getElementById('preview-height').value);

  if (!width || !height || recipeComponents.length === 0) {
    document.getElementById('preview-result').style.display = 'none';
    return;
  }

  const area = width * height;
  let dealerTotal = 0;
  let retailTotal = 0;
  const breakdown = [];

  recipeComponents.forEach(component => {
    let dealerPrice = 0;
    let retailPrice = 0;

    if (component.type === 'printing') {
      dealerPrice = component.dealer_price_per_m2 * area * component.quantity;
      retailPrice = component.price_per_m2 * area * component.quantity;
    } else if (component.type === 'service') {
      if (component.price_type === 'per_m2') {
        dealerPrice = component.dealer_price_per_m2 * area * component.quantity;
        retailPrice = component.price_per_m2 * area * component.quantity;
      } else {
        dealerPrice = component.dealer_fixed_price * component.quantity;
        retailPrice = component.fixed_price * component.quantity;
      }
    } else if (component.type === 'material') {
      dealerPrice = component.dealer_price_per_m2 * area * component.quantity;
      retailPrice = component.price_per_m2 * area * component.quantity;
    }

    dealerTotal += dealerPrice;
    retailTotal += retailPrice;

    breakdown.push({
      name: component.name,
      dealer: dealerPrice,
      retail: retailPrice
    });
  });

  // Display results
  document.getElementById('preview-result').style.display = 'block';
  document.getElementById('preview-area').textContent = `${area.toFixed(4)} m²`;
  document.getElementById('preview-dealer').textContent = formatPrice(dealerTotal);
  document.getElementById('preview-retail').textContent = formatPrice(retailTotal);

  // Breakdown
  const breakdownHtml = breakdown.map(item => `
    <div style="margin-bottom: 8px;">
      <strong>${item.name}:</strong><br>
      Đại lý: ${formatPrice(item.dealer)} | Khách lẻ: ${formatPrice(item.retail)}
    </div>
  `).join('');

  document.getElementById('preview-breakdown').innerHTML = breakdownHtml;
}

// ===== SAVE RECIPE =====

async function saveRecipe() {
  const name = document.getElementById('recipe-name').value.trim();
  const category = document.getElementById('recipe-category').value.trim();
  const menuSize = document.getElementById('recipe-menu-size').value.trim();
  const description = document.getElementById('recipe-description').value.trim();

  if (!name) {
    alert('Vui lòng nhập tên công thức');
    return;
  }

  if (recipeComponents.length === 0) {
    alert('Vui lòng thêm ít nhất một thành phần vào công thức');
    return;
  }

  try {
    // Create recipe
    const recipeData = {
      name,
      category,
      menu_size: menuSize,
      description
    };

    const recipe = await createRecipe(recipeData);
    currentRecipeId = recipe.id;

    // Add components
    for (const component of recipeComponents) {
      const itemData = {
        item_type: component.type,
        quantity: component.quantity,
        notes: component.notes
      };

      if (component.type === 'printing') {
        itemData.printing_service_id = component.id;
      } else if (component.type === 'service') {
        itemData.processing_service_id = component.id;
      } else if (component.type === 'material') {
        itemData.material_id = component.id;
      }

      await addRecipeItem(recipe.id, itemData);
    }

    alert('✅ Đã lưu công thức thành công!\n\nCông thức: ' + name);

    // Ask if user wants to create another
    if (confirm('Bạn có muốn tạo công thức mới không?')) {
      clearRecipe();
    } else {
      window.location.href = '/product-recipes.html';
    }
  } catch (error) {
    console.error('Save recipe error:', error);
    alert('Lỗi lưu công thức: ' + error.message);
  }
}

// ===== CLEAR RECIPE =====

function clearRecipe() {
  if (recipeComponents.length > 0) {
    if (!confirm('Xác nhận xóa toàn bộ công thức hiện tại?')) return;
  }

  document.getElementById('recipe-name').value = '';
  document.getElementById('recipe-category').value = '';
  document.getElementById('recipe-menu-size').value = '';
  document.getElementById('recipe-description').value = '';

  recipeComponents = [];
  currentRecipeId = null;

  renderTreeView();
  renderComponentsList();
  document.getElementById('preview-result').style.display = 'none';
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

// Toast system
function showToast(message, type = 'success', duration = 3500) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-size: 14px;
    z-index: 9999;
    animation: slideIn 0.3s ease-out;
    max-width: 400px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  `;

  const colors = {
    success: '#4ade80',
    error: '#e05555',
    warning: '#fb923c',
    info: '#60a5fa'
  };

  toast.style.background = colors[type] || colors.info;
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Loading overlay
function showLoading(message = 'Đang xử lý...') {
  const overlay = document.createElement('div');
  overlay.id = 'loading-overlay';
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9998;
  `;
  overlay.innerHTML = `
    <div style="background: var(--surface); padding: 24px 32px; border-radius: 12px; text-align: center;">
      <div style="font-size: 32px; margin-bottom: 12px;">⏳</div>
      <div style="color: var(--text2);">${message}</div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.remove();
}

// Confirm dialog
function showConfirm(title, message, onConfirm, confirmText = 'Xác nhận', dangerMode = false) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  `;

  const btnColor = dangerMode ? 'var(--red)' : 'var(--gold)';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 400px; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 12px; color: var(--text);">${title}</h3>
      <p style="margin-bottom: 20px; color: var(--text2);">${message}</p>
      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button id="confirm-cancel" style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button id="confirm-ok" style="padding: 8px 16px; background: ${btnColor}; border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          ${confirmText}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById('confirm-cancel').onclick = () => modal.remove();
  document.getElementById('confirm-ok').onclick = () => {
    modal.remove();
    onConfirm();
  };
}

// Global filter state
let filterState = {
  materials: { search: '', category: '' },
  products: { search: '', category: '' },
  services: { search: '', category: '' },
  recipes: { search: '', product_id: '' },
  fixedPrices: { search: '', product_id: '', material_id: '' }
};

// Pagination state
let paginationState = {
  materials: { page: 1, pageSize: 10 },
  products: { page: 1, pageSize: 10 },
  services: { page: 1, pageSize: 10 },
  recipes: { page: 1, pageSize: 10 },
  fixedPrices: { page: 1, pageSize: 10 }
};

function applyFilters(arr, view) {
  const filters = filterState[view];
  if (!filters) return arr;

  return arr.filter(item => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchName = item.name?.toLowerCase().includes(searchLower);
      const matchDesc = item.description?.toLowerCase().includes(searchLower);
      const matchProductName = item.product_name?.toLowerCase().includes(searchLower);
      const matchMaterialName = item.material_name?.toLowerCase().includes(searchLower);
      if (!matchName && !matchDesc && !matchProductName && !matchMaterialName) return false;
    }

    if (filters.category && item.category !== filters.category) return false;
    if (filters.product_id && item.product_id != filters.product_id) return false;
    if (filters.material_id && item.material_id != filters.material_id) return false;

    return true;
  });
}

function applyPagination(arr, view) {
  const { page, pageSize } = paginationState[view];
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return arr.slice(start, end);
}

function renderPagination(view, total, totalPages, page) {
  const { pageSize } = paginationState[view];
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
      <div style="color: var(--text2); font-size: 13px;">
        Hiển thị ${start}-${end} / ${total}
      </div>
      <div style="display: flex; gap: 8px; align-items: center;">
        <button onclick="gotoPage('${view}', ${page - 1})" ${page === 1 ? 'disabled' : ''}
          style="padding: 6px 12px; background: var(--surface); border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; font-size: 13px;">
          ← Trước
        </button>
        <span style="color: var(--text2); font-size: 13px;">Trang ${page} / ${totalPages}</span>
        <button onclick="gotoPage('${view}', ${page + 1})" ${page === totalPages ? 'disabled' : ''}
          style="padding: 6px 12px; background: var(--surface); border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; font-size: 13px;">
          Sau →
        </button>
        <select onchange="changePageSize('${view}', this.value)"
          style="padding: 6px 10px; background: var(--surface); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 13px;">
          <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 / trang</option>
          <option value="20" ${pageSize === 20 ? 'selected' : ''}>20 / trang</option>
          <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 / trang</option>
        </select>
      </div>
    </div>
  `;
}

function gotoPage(view, page) {
  const filtered = applyFilters(
    view === 'materials' ? pricingMaterials :
    view === 'products' ? pricingProducts :
    view === 'services' ? pricingServices :
    view === 'recipes' ? pricingRecipes :
    fixedPrices,
    view
  );
  const totalPages = Math.ceil(filtered.length / paginationState[view].pageSize);
  if (page < 1 || page > totalPages) return;
  paginationState[view].page = page;
  renderViewContent();
}

function changePageSize(view, size) {
  paginationState[view].pageSize = parseInt(size);
  paginationState[view].page = 1;
  renderViewContent();
}

function updateFilter(view, key, value) {
  filterState[view][key] = value;
  paginationState[view].page = 1;
  renderViewContent();
}

function resetFilters(view) {
  filterState[view] = view === 'materials' ? { search: '', category: '' } :
                      view === 'products' ? { search: '', category: '' } :
                      view === 'services' ? { search: '', category: '' } :
                      view === 'recipes' ? { search: '', product_id: '' } :
                      { search: '', product_id: '', material_id: '' };
  paginationState[view].page = 1;
  renderViewContent();
}

// Initialize app
async function initPricingApp() {
  showLoading('Đang tải dữ liệu...');
  const success = await loadAllData();
  hideLoading();

  if (!success) return;

  renderNavigation();
  renderViewContent();
}

function renderNavigation() {
  const nav = `
    <div style="display: flex; gap: 12px; margin-bottom: 24px; border-bottom: 1px solid var(--border); padding-bottom: 12px; flex-wrap: wrap;">
      <button onclick="switchView('materials')" class="nav-btn ${currentView === 'materials' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'materials' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'materials' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'materials' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        📦 Vật tư
      </button>
      <button onclick="switchView('products')" class="nav-btn ${currentView === 'products' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'products' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'products' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'products' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        🏷️ Sản phẩm
      </button>
      <button onclick="switchView('services')" class="nav-btn ${currentView === 'services' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'services' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'services' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'services' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        ⚙️ Dịch vụ
      </button>
      <button onclick="switchView('recipes')" class="nav-btn ${currentView === 'recipes' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'recipes' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'recipes' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'recipes' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        📋 Công thức
      </button>
      <button onclick="switchView('calculator')" class="nav-btn ${currentView === 'calculator' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'calculator' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'calculator' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'calculator' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        🧮 Tính giá
      </button>
      <button onclick="switchView('fixed-prices')" class="nav-btn ${currentView === 'fixed-prices' ? 'active' : ''}"
        style="padding: 8px 16px; background: ${currentView === 'fixed-prices' ? 'var(--gold)' : 'transparent'};
        border: 1px solid ${currentView === 'fixed-prices' ? 'var(--gold)' : 'var(--border2)'};
        border-radius: 8px; color: ${currentView === 'fixed-prices' ? '#0f1117' : 'var(--text2)'};
        cursor: pointer; font-size: 14px; font-weight: 500;">
        💰 Giá cố định
      </button>
    </div>
  `;

  document.getElementById('app').innerHTML = nav + '<div id="view-content"></div>';
}

function switchView(view) {
  currentView = view;
  renderNavigation();
  renderViewContent();
}

function renderViewContent() {
  const content = document.getElementById('view-content');
  if (!content) return;

  switch (currentView) {
    case 'materials':
      content.innerHTML = renderMaterialsView();
      break;
    case 'products':
      content.innerHTML = renderProductsView();
      break;
    case 'services':
      content.innerHTML = renderServicesView();
      break;
    case 'recipes':
      content.innerHTML = renderRecipesView();
      break;
    case 'calculator':
      content.innerHTML = renderCalculatorView();
      break;
    case 'fixed-prices':
      content.innerHTML = renderFixedPricesView();
      break;
  }
}

// ============================================
// MATERIALS VIEW
// ============================================

function renderMaterialsView() {
  const filtered = applyFilters(pricingMaterials, 'materials');
  const paginated = applyPagination(filtered, 'materials');
  const { page, pageSize } = paginationState.materials;
  const totalPages = Math.ceil(filtered.length / pageSize);

  const categories = [...new Set(pricingMaterials.map(m => m.category).filter(Boolean))];

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h2 style="font-size: 20px; font-weight: 600; color: var(--text);">📦 Quản lý Vật tư</h2>
        <button onclick="openCreateMaterialModal()" 
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          + Thêm vật tư
        </button>
      </div>

      <!-- Filter bar -->
      <div style="display: flex; gap: 12px; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <input type="text" placeholder="🔍 Tìm kiếm..." value="${filterState.materials.search}"
          oninput="updateFilter('materials', 'search', this.value)"
          style="flex: 1; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
        
        <select onchange="updateFilter('materials', 'category', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
          <option value="">Tất cả danh mục</option>
          ${categories.map(cat => `<option value="${cat}" ${filterState.materials.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
        </select>

        <button onclick="resetFilters('materials')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; font-size: 14px;">
          🔄 Reset
        </button>
      </div>

      ${paginated.length === 0 ? `
        <div style="text-align: center; padding: 60px 20px; color: var(--text2);">
          <div style="font-size: 48px; margin-bottom: 16px;">📦</div>
          <p>Chưa có vật tư nào</p>
          <button onclick="openCreateMaterialModal()" 
            style="margin-top: 16px; padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer;">
            + Thêm vật tư đầu tiên
          </button>
        </div>
      ` : `
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid var(--border2);">
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Tên vật tư</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Danh mục</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Khổ cuộn (cm)</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-weight: 600; font-size: 13px;">Giá/m²</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-weight: 600; font-size: 13px;">Phụ phí lỡ khổ</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Trạng thái</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${paginated.map(material => {
              const rollWidths = Array.isArray(material.roll_widths) ? material.roll_widths : JSON.parse(material.roll_widths || '[]');
              return `
                <tr>
                  <td style="padding: 12px; color: var(--text);">${material.name}</td>
                  <td style="padding: 12px; color: var(--text2);">${material.category || '—'}</td>
                  <td style="padding: 12px; color: var(--text2);">${rollWidths.join(', ')}</td>
                  <td style="padding: 12px; text-align: right; color: var(--text);">${formatCurrency(material.price_per_m2)}</td>
                  <td style="padding: 12px; text-align: right; color: var(--orange);">+${material.off_width_surcharge_pct}%</td>
                  <td style="padding: 12px; text-align: center;">
                    <span style="padding: 4px 8px; background: ${material.active ? 'var(--green)' : 'var(--red)'}; color: white; border-radius: 4px; font-size: 12px;">
                      ${material.active ? 'Hoạt động' : 'Tắt'}
                    </span>
                  </td>
                  <td style="padding: 12px; text-align: center;">
                    <button onclick="openEditMaterialModal(${material.id})" title="Sửa"
                      style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; margin-right: 6px;">
                      ✏️
                    </button>
                    <button onclick="handleDeleteMaterial(${material.id})" title="Xóa"
                      style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--red); cursor: pointer;">
                      🗑️
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
        ${renderPagination('materials', filtered.length, totalPages, page)}
      `}
    </div>
  `;
}

function openCreateMaterialModal() {
  const modal = document.createElement('div');
  modal.id = 'material-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2); max-height: 90vh; overflow-y: auto;">
      <h3 style="margin-bottom: 20px; color: var(--text);">Thêm vật tư mới</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên vật tư *</label>
        <input type="text" id="material-name" placeholder="VD: Decal in KTS"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="material-category" placeholder="VD: decal, pp, bạt, giấy"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Khổ cuộn (cm) - Cách nhau bởi dấu phẩy *</label>
        <input type="text" id="material-roll-widths" placeholder="VD: 90, 100, 140, 150"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
        <small style="color: var(--text3); font-size: 12px;">Khổ in thực tế = Khổ cuộn - 10cm</small>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá/m² (đ) *</label>
        <input type="number" id="material-price" placeholder="VD: 25000"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Phụ phí lỡ khổ (%) *</label>
        <input type="number" id="material-surcharge" placeholder="VD: 30" value="30"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
        <small style="color: var(--text3); font-size: 12px;">Áp dụng khi khổ in < 80% khổ cuộn</small>
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Mô tả</label>
        <textarea id="material-description" rows="3" placeholder="Mô tả chi tiết..."
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); resize: vertical;"></textarea>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('material-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleCreateMaterial()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Tạo vật tư
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreateMaterial() {
  const name = document.getElementById('material-name').value.trim();
  const category = document.getElementById('material-category').value.trim();
  const rollWidthsStr = document.getElementById('material-roll-widths').value.trim();
  const price = parseFloat(document.getElementById('material-price').value);
  const surcharge = parseFloat(document.getElementById('material-surcharge').value);
  const description = document.getElementById('material-description').value.trim();

  if (!name) {
    showToast('Vui lòng nhập tên vật tư', 'warning');
    return;
  }

  if (!rollWidthsStr) {
    showToast('Vui lòng nhập khổ cuộn', 'warning');
    return;
  }

  if (!price || price <= 0) {
    showToast('Vui lòng nhập giá hợp lệ', 'warning');
    return;
  }

  if (isNaN(surcharge) || surcharge < 0) {
    showToast('Vui lòng nhập phụ phí hợp lệ', 'warning');
    return;
  }

  // Parse roll widths
  const rollWidths = rollWidthsStr.split(',').map(w => parseFloat(w.trim())).filter(w => !isNaN(w) && w > 0);
  if (rollWidths.length === 0) {
    showToast('Khổ cuộn không hợp lệ', 'warning');
    return;
  }

  showLoading('Đang tạo vật tư...');

  const result = await createPricingMaterial({
    name,
    category,
    roll_widths: rollWidths,
    price_per_m2: price,
    off_width_surcharge_pct: surcharge,
    description
  });

  hideLoading();

  if (result) {
    pricingMaterials.push(result);
    closeModal('material-modal');
    renderViewContent();
    showToast('Tạo vật tư thành công', 'success');
  }
}

function openEditMaterialModal(id) {
  const material = pricingMaterials.find(m => m.id === id);
  if (!material) return;

  const rollWidths = Array.isArray(material.roll_widths) ? material.roll_widths : JSON.parse(material.roll_widths || '[]');

  const modal = document.createElement('div');
  modal.id = 'material-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2); max-height: 90vh; overflow-y: auto;">
      <h3 style="margin-bottom: 20px; color: var(--text);">Sửa vật tư</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên vật tư *</label>
        <input type="text" id="material-name" value="${material.name}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="material-category" value="${material.category || ''}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Khổ cuộn (cm) *</label>
        <input type="text" id="material-roll-widths" value="${rollWidths.join(', ')}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá/m² (đ) *</label>
        <input type="number" id="material-price" value="${material.price_per_m2}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Phụ phí lỡ khổ (%) *</label>
        <input type="number" id="material-surcharge" value="${material.off_width_surcharge_pct}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Mô tả</label>
        <textarea id="material-description" rows="3"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); resize: vertical;">${material.description || ''}</textarea>
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: flex; align-items: center; gap: 8px; color: var(--text2); font-size: 14px; cursor: pointer;">
          <input type="checkbox" id="material-active" ${material.active ? 'checked' : ''}
            style="width: 18px; height: 18px; cursor: pointer;">
          Hoạt động
        </label>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('material-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleUpdateMaterial(${id})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Cập nhật
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateMaterial(id) {
  const name = document.getElementById('material-name').value.trim();
  const category = document.getElementById('material-category').value.trim();
  const rollWidthsStr = document.getElementById('material-roll-widths').value.trim();
  const price = parseFloat(document.getElementById('material-price').value);
  const surcharge = parseFloat(document.getElementById('material-surcharge').value);
  const description = document.getElementById('material-description').value.trim();
  const active = document.getElementById('material-active').checked;

  if (!name || !rollWidthsStr || !price || isNaN(surcharge)) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  const rollWidths = rollWidthsStr.split(',').map(w => parseFloat(w.trim())).filter(w => !isNaN(w) && w > 0);
  if (rollWidths.length === 0) {
    showToast('Khổ cuộn không hợp lệ', 'warning');
    return;
  }

  showLoading('Đang cập nhật...');

  const result = await updatePricingMaterial(id, {
    name,
    category,
    unit_type: 'm2',
    roll_widths: rollWidths,
    price_per_m2: price,
    off_width_surcharge_pct: surcharge,
    description,
    active
  });

  hideLoading();

  if (result) {
    const index = pricingMaterials.findIndex(m => m.id === id);
    if (index !== -1) pricingMaterials[index] = result;
    closeModal('material-modal');
    renderViewContent();
    showToast('Cập nhật thành công', 'success');
  }
}

async function handleDeleteMaterial(id) {
  const material = pricingMaterials.find(m => m.id === id);
  if (!material) return;

  showConfirm(
    'Xóa vật tư',
    `Bạn có chắc muốn xóa vật tư "${material.name}"?`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deletePricingMaterial(id);
      hideLoading();

      if (success) {
        const index = pricingMaterials.findIndex(m => m.id === id);
        if (index !== -1) pricingMaterials.splice(index, 1);
        renderViewContent();
        showToast('Xóa vật tư thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.remove();
}

// ============================================
// PRODUCTS VIEW
// ============================================

function renderProductsView() {
  const filtered = applyFilters(pricingProducts, 'products');
  const paginated = applyPagination(filtered, 'products');
  const { page, pageSize } = paginationState.products;
  const totalPages = Math.ceil(filtered.length / pageSize);

  const categories = [...new Set(pricingProducts.map(p => p.category).filter(Boolean))];

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h2 style="font-size: 20px; font-weight: 600; color: var(--text);">🏷️ Quản lý Sản phẩm</h2>
        <button onclick="openCreateProductModal()" 
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          + Thêm sản phẩm
        </button>
      </div>

      <!-- Filter bar -->
      <div style="display: flex; gap: 12px; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <input type="text" placeholder="🔍 Tìm kiếm..." value="${filterState.products.search}"
          oninput="updateFilter('products', 'search', this.value)"
          style="flex: 1; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
        
        <select onchange="updateFilter('products', 'category', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
          <option value="">Tất cả danh mục</option>
          ${categories.map(cat => `<option value="${cat}" ${filterState.products.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
        </select>

        <button onclick="resetFilters('products')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; font-size: 14px;">
          🔄 Reset
        </button>
      </div>

      ${paginated.length === 0 ? `
        <div style="text-align: center; padding: 60px 20px; color: var(--text2);">
          <div style="font-size: 48px; margin-bottom: 16px;">🏷️</div>
          <p>Chưa có sản phẩm nào</p>
          <button onclick="openCreateProductModal()" 
            style="margin-top: 16px; padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer;">
            + Thêm sản phẩm đầu tiên
          </button>
        </div>
      ` : `
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid var(--border2);">
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Tên sản phẩm</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Danh mục</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Mô tả</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Trạng thái</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${paginated.map(product => `
              <tr>
                <td style="padding: 12px; color: var(--text);">${product.name}</td>
                <td style="padding: 12px; color: var(--text2);">${product.category || '—'}</td>
                <td style="padding: 12px; color: var(--text2); max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${product.description || '—'}</td>
                <td style="padding: 12px; text-align: center;">
                  <span style="padding: 4px 8px; background: ${product.active ? 'var(--green)' : 'var(--red)'}; color: white; border-radius: 4px; font-size: 12px;">
                    ${product.active ? 'Hoạt động' : 'Tắt'}
                  </span>
                </td>
                <td style="padding: 12px; text-align: center;">
                  <button onclick="openManageMaterialsModal(${product.id})" title="Quản lý vật tư"
                    style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--blue); cursor: pointer; margin-right: 6px;">
                    🔗
                  </button>
                  <button onclick="openEditProductModal(${product.id})" title="Sửa"
                    style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; margin-right: 6px;">
                    ✏️
                  </button>
                  <button onclick="handleDeleteProduct(${product.id})" title="Xóa"
                    style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--red); cursor: pointer;">
                    🗑️
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ${renderPagination('products', filtered.length, totalPages, page)}
      `}
    </div>
  `;
}

function openCreateProductModal() {
  const modal = document.createElement('div');
  modal.id = 'product-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Thêm sản phẩm mới</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên sản phẩm *</label>
        <input type="text" id="product-name" placeholder="VD: Menu, Bảng hiệu, Backdrop"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="product-category" placeholder="VD: menu, bảng hiệu, backdrop"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Mô tả</label>
        <textarea id="product-description" rows="3" placeholder="Mô tả chi tiết..."
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); resize: vertical;"></textarea>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('product-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleCreateProduct()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Tạo sản phẩm
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreateProduct() {
  const name = document.getElementById('product-name').value.trim();
  const category = document.getElementById('product-category').value.trim();
  const description = document.getElementById('product-description').value.trim();

  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm', 'warning');
    return;
  }

  showLoading('Đang tạo sản phẩm...');

  const result = await createPricingProduct({ name, category, description });

  hideLoading();

  if (result) {
    pricingProducts.push(result);
    closeModal('product-modal');
    renderViewContent();
    showToast('Tạo sản phẩm thành công', 'success');
  }
}

function openEditProductModal(id) {
  const product = pricingProducts.find(p => p.id === id);
  if (!product) return;

  const modal = document.createElement('div');
  modal.id = 'product-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Sửa sản phẩm</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên sản phẩm *</label>
        <input type="text" id="product-name" value="${product.name}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="product-category" value="${product.category || ''}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Mô tả</label>
        <textarea id="product-description" rows="3"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); resize: vertical;">${product.description || ''}</textarea>
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: flex; align-items: center; gap: 8px; color: var(--text2); font-size: 14px; cursor: pointer;">
          <input type="checkbox" id="product-active" ${product.active ? 'checked' : ''}
            style="width: 18px; height: 18px; cursor: pointer;">
          Hoạt động
        </label>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('product-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleUpdateProduct(${id})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Cập nhật
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateProduct(id) {
  const name = document.getElementById('product-name').value.trim();
  const category = document.getElementById('product-category').value.trim();
  const description = document.getElementById('product-description').value.trim();
  const active = document.getElementById('product-active').checked;

  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm', 'warning');
    return;
  }

  showLoading('Đang cập nhật...');

  const result = await updatePricingProduct(id, { name, category, description, active });

  hideLoading();

  if (result) {
    const index = pricingProducts.findIndex(p => p.id === id);
    if (index !== -1) pricingProducts[index] = result;
    closeModal('product-modal');
    renderViewContent();
    showToast('Cập nhật thành công', 'success');
  }
}

async function handleDeleteProduct(id) {
  const product = pricingProducts.find(p => p.id === id);
  if (!product) return;

  showConfirm(
    'Xóa sản phẩm',
    `Bạn có chắc muốn xóa sản phẩm "${product.name}"?`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deletePricingProduct(id);
      hideLoading();

      if (success) {
        const index = pricingProducts.findIndex(p => p.id === id);
        if (index !== -1) pricingProducts.splice(index, 1);
        renderViewContent();
        showToast('Xóa sản phẩm thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}

async function openManageMaterialsModal(productId) {
  const product = pricingProducts.find(p => p.id === productId);
  if (!product) return;

  showLoading('Đang tải vật tư...');
  const linkedMaterials = await getProductMaterials(productId);
  hideLoading();

  const modal = document.createElement('div');
  modal.id = 'manage-materials-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  const linkedIds = linkedMaterials.map(m => m.id);
  const availableMaterials = pricingMaterials.filter(m => !linkedIds.includes(m.id) && m.active);

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 700px; width: 90%; border: 1px solid var(--border2); max-height: 80vh; overflow-y: auto;">
      <h3 style="margin-bottom: 20px; color: var(--text);">Quản lý vật tư cho: ${product.name}</h3>
      
      <div style="margin-bottom: 24px;">
        <h4 style="margin-bottom: 12px; color: var(--text2); font-size: 14px;">Vật tư đã liên kết (${linkedMaterials.length})</h4>
        ${linkedMaterials.length === 0 ? `
          <p style="color: var(--text3); font-size: 13px; padding: 12px; background: var(--surface2); border-radius: 6px;">
            Chưa có vật tư nào được liên kết
          </p>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${linkedMaterials.map(m => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--surface2); border-radius: 6px;">
                <div>
                  <div style="color: var(--text); font-weight: 500;">${m.name}</div>
                  <div style="color: var(--text3); font-size: 12px;">${m.category || '—'} • ${formatCurrency(m.price_per_m2)}/m²</div>
                </div>
                <button onclick="handleUnlinkMaterial(${productId}, ${m.id})"
                  style="padding: 6px 12px; background: var(--red); border: none; border-radius: 6px; color: white; cursor: pointer; font-size: 12px;">
                  Hủy liên kết
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div>
        <h4 style="margin-bottom: 12px; color: var(--text2); font-size: 14px;">Thêm vật tư (${availableMaterials.length})</h4>
        ${availableMaterials.length === 0 ? `
          <p style="color: var(--text3); font-size: 13px; padding: 12px; background: var(--surface2); border-radius: 6px;">
            Không còn vật tư nào để liên kết
          </p>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${availableMaterials.map(m => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--surface2); border-radius: 6px;">
                <div>
                  <div style="color: var(--text); font-weight: 500;">${m.name}</div>
                  <div style="color: var(--text3); font-size: 12px;">${m.category || '—'} • ${formatCurrency(m.price_per_m2)}/m²</div>
                </div>
                <button onclick="handleLinkMaterial(${productId}, ${m.id})"
                  style="padding: 6px 12px; background: var(--gold); border: none; border-radius: 6px; color: #0f1117; cursor: pointer; font-size: 12px; font-weight: 500;">
                  + Liên kết
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div style="margin-top: 24px; display: flex; justify-content: flex-end;">
        <button onclick="closeModal('manage-materials-modal')"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Đóng
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleLinkMaterial(productId, materialId) {
  showLoading('Đang liên kết...');
  const success = await linkProductMaterial(productId, materialId);
  hideLoading();

  if (success) {
    closeModal('manage-materials-modal');
    showToast('Liên kết vật tư thành công', 'success');
    // Reopen modal to refresh
    setTimeout(() => openManageMaterialsModal(productId), 300);
  }
}

async function handleUnlinkMaterial(productId, materialId) {
  showConfirm(
    'Hủy liên kết',
    'Bạn có chắc muốn hủy liên kết vật tư này?',
    async () => {
      showLoading('Đang hủy liên kết...');
      const success = await unlinkProductMaterial(productId, materialId);
      hideLoading();

      if (success) {
        closeModal('manage-materials-modal');
        showToast('Hủy liên kết thành công', 'success');
        setTimeout(() => openManageMaterialsModal(productId), 300);
      }
    },
    'Hủy liên kết',
    true
  );
}

// ============================================
// CALCULATOR VIEW
// ============================================

function renderCalculatorView() {
  return `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600; color: var(--text); margin-bottom: 20px;">🧮 Công cụ Tính giá BOM</h2>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
        <!-- Left: Input form -->
        <div style="background: var(--surface); padding: 20px; border-radius: 12px; border: 1px solid var(--border2);">
          <h3 style="margin-bottom: 16px; color: var(--text); font-size: 16px;">Thông tin sản phẩm</h3>

          <div style="margin-bottom: 16px;">
            <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Chọn công thức *</label>
            <select id="calc-recipe" onchange="handleRecipeChange()"
              style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
              <option value="">-- Chọn công thức --</option>
              ${pricingRecipes.map(r => `<option value="${r.id}">${r.name} (${r.product_name})</option>`).join('')}
            </select>
          </div>

          <div id="recipe-info" style="display: none; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px; font-size: 13px; color: var(--text2);">
            <div style="margin-bottom: 4px;">📦 Sản phẩm: <span id="recipe-product-name" style="color: var(--text);"></span></div>
            <div style="margin-bottom: 4px;">💰 Lợi nhuận: <span id="recipe-profit" style="color: var(--gold);"></span></div>
            <div>📏 Diện tích min: <span id="recipe-min-area" style="color: var(--text);"></span></div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
            <div>
              <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Rộng (cm) *</label>
              <input type="number" id="calc-width" placeholder="20"
                style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
            </div>
            <div>
              <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Cao (cm) *</label>
              <input type="number" id="calc-height" placeholder="30"
                style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
            </div>
            <div>
              <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Số lượng</label>
              <input type="number" id="calc-quantity" value="1" min="1"
                style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
            </div>
          </div>

          <button onclick="handleBOMCalculate()" id="calc-btn"
            style="width: 100%; padding: 10px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 600; font-size: 15px;">
            🧮 Tính giá BOM
          </button>
        </div>

        <!-- Right: Result -->
        <div id="calc-result" style="background: var(--surface); padding: 20px; border-radius: 12px; border: 1px solid var(--border2);">
          <div style="text-align: center; padding: 40px 20px; color: var(--text3);">
            <div style="font-size: 48px; margin-bottom: 12px;">📊</div>
            <p>Chọn công thức và nhập thông tin để tính giá</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function handleRecipeChange() {
  const recipeId = document.getElementById('calc-recipe').value;
  const recipeInfo = document.getElementById('recipe-info');

  document.getElementById('calc-result').innerHTML = `
    <div style="text-align: center; padding: 40px 20px; color: var(--text3);">
      <div style="font-size: 48px; margin-bottom: 12px;">📊</div>
      <p>Chọn công thức và nhập thông tin để tính giá</p>
    </div>
  `;

  if (!recipeId) {
    recipeInfo.style.display = 'none';
    return;
  }

  const recipe = pricingRecipes.find(r => r.id == recipeId);
  if (recipe) {
    document.getElementById('recipe-product-name').textContent = recipe.product_name;
    document.getElementById('recipe-profit').textContent = recipe.profit_margin_pct + '%';
    document.getElementById('recipe-min-area').textContent = recipe.min_area_m2 + 'm²';
    recipeInfo.style.display = 'block';
  }
}

async function handleBOMCalculate() {
  const recipeId = document.getElementById('calc-recipe').value;
  const width = parseFloat(document.getElementById('calc-width').value);
  const height = parseFloat(document.getElementById('calc-height').value);
  const quantity = parseInt(document.getElementById('calc-quantity').value) || 1;

  if (!recipeId || !width || !height) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  if (width <= 0 || height <= 0 || quantity <= 0) {
    showToast('Kích thước và số lượng phải > 0', 'warning');
    return;
  }

  showLoading('Đang tính giá BOM...');
  const result = await calculateBOMPricing({ recipe_id: recipeId, width_cm: width, height_cm: height, quantity });
  hideLoading();

  if (!result) return;

  const recipe = pricingRecipes.find(r => r.id == recipeId);

  if (result.pricing_mode === 'fixed') {
    document.getElementById('calc-result').innerHTML = `
      <h3 style="margin-bottom: 16px; color: var(--text); font-size: 16px;">Kết quả tính giá</h3>

      <div style="padding: 16px; background: var(--gold); color: #0f1117; border-radius: 8px; margin-bottom: 16px; text-align: center;">
        <div style="font-size: 13px; margin-bottom: 4px;">Giá cố định (diện tích < ${result.dimensions.area_m2}m²)</div>
        <div style="font-size: 28px; font-weight: 700;">${formatCurrency(result.total_price)}</div>
        <div style="font-size: 12px; margin-top: 4px; opacity: 0.8;">${formatCurrency(result.fixed_price)} × ${quantity} cái</div>
      </div>

      <div style="padding: 12px; background: var(--surface2); border-radius: 8px; font-size: 13px; color: var(--text2);">
        ${result.note}
      </div>
    `;
  } else {
    document.getElementById('calc-result').innerHTML = `
      <h3 style="margin-bottom: 16px; color: var(--text); font-size: 16px;">Kết quả tính giá BOM</h3>

      <div style="padding: 16px; background: var(--gold); color: #0f1117; border-radius: 8px; margin-bottom: 16px; text-align: center;">
        <div style="font-size: 13px; margin-bottom: 4px;">Tổng giá đề xuất</div>
        <div style="font-size: 28px; font-weight: 700;">${formatCurrency(result.suggested_total)}</div>
        <div style="font-size: 12px; margin-top: 4px; opacity: 0.8;">${formatCurrency(result.suggested_price_per_unit)} × ${quantity} cái</div>
      </div>

      <div style="margin-bottom: 16px;">
        <div style="font-weight: 500; margin-bottom: 8px; color: var(--text);">Chi tiết các bước:</div>
        ${result.steps.map((step, idx) => `
          <div style="padding: 10px; background: var(--surface2); border-radius: 6px; margin-bottom: 8px; font-size: 13px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="color: var(--text);">${step.step_order}. ${step.name}</span>
              <span style="color: var(--gold); font-weight: 500;">${formatCurrency(step.cost)}</span>
            </div>
            <div style="color: var(--text3); font-size: 12px;">${step.note}</div>
          </div>
        `).join('')}
      </div>

      <div style="padding: 12px; background: var(--surface2); border-radius: 8px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: var(--text2);">Tổng chi phí vật tư + dịch vụ:</span>
          <span style="color: var(--text);">${formatCurrency(result.cost_breakdown.material_service_cost)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: var(--text2);">Lợi nhuận (${result.recipe.profit_margin_pct}%):</span>
          <span style="color: var(--green);">+${formatCurrency(result.cost_breakdown.profit_amount)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding-top: 6px; border-top: 1px solid var(--border); font-weight: 500;">
          <span style="color: var(--text);">Giá 1 cái:</span>
          <span style="color: var(--gold);">${formatCurrency(result.cost_breakdown.total_before_quantity)}</span>
        </div>
      </div>
    `;
  }
}


async function handleSaveFixedPrice(productId, materialId, widthCm, heightCm, quantity) {
  const finalPrice = parseFloat(document.getElementById('final-price-input').value);

  if (!finalPrice || finalPrice <= 0) {
    showToast('Vui lòng nhập giá hợp lệ', 'warning');
    return;
  }

  showConfirm(
    'Lưu giá cố định',
    `Lưu giá ${formatCurrency(finalPrice)} cho quy cách này?`,
    async () => {
      showLoading('Đang lưu...');
      const result = await createFixedPrice({
        product_id: productId,
        material_id: materialId,
        width_cm: widthCm,
        height_cm: heightCm,
        quantity: quantity,
        final_price: finalPrice
      });
      hideLoading();

      if (result) {
        fixedPrices.push(result);
        showToast('Lưu giá cố định thành công', 'success');
        
        // Update lookup result
        document.getElementById('calc-lookup-result').innerHTML = `
          <div style="padding: 12px; background: var(--green); color: white; border-radius: 8px; font-size: 14px;">
            ✅ Đã lưu giá cố định: <strong>${formatCurrency(finalPrice)}</strong>
          </div>
        `;
      }
    }
  );
}

// ============================================
// FIXED PRICES VIEW
// ============================================

function renderFixedPricesView() {
  const filtered = applyFilters(fixedPrices, 'fixedPrices');
  const paginated = applyPagination(filtered, 'fixedPrices');
  const { page, pageSize } = paginationState.fixedPrices;
  const totalPages = Math.ceil(filtered.length / pageSize);

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h2 style="font-size: 20px; font-weight: 600; color: var(--text);">💰 Giá cố định đã lưu</h2>
      </div>

      <!-- Filter bar -->
      <div style="display: flex; gap: 12px; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <input type="text" placeholder="🔍 Tìm kiếm..." value="${filterState.fixedPrices.search}"
          oninput="updateFilter('fixedPrices', 'search', this.value)"
          style="flex: 1; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
        
        <select onchange="updateFilter('fixedPrices', 'product_id', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
          <option value="">Tất cả sản phẩm</option>
          ${pricingProducts.map(p => `<option value="${p.id}" ${filterState.fixedPrices.product_id == p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>

        <select onchange="updateFilter('fixedPrices', 'material_id', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); font-size: 14px;">
          <option value="">Tất cả vật tư</option>
          ${pricingMaterials.map(m => `<option value="${m.id}" ${filterState.fixedPrices.material_id == m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
        </select>

        <button onclick="resetFilters('fixedPrices')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; font-size: 14px;">
          🔄 Reset
        </button>
      </div>

      ${paginated.length === 0 ? `
        <div style="text-align: center; padding: 60px 20px; color: var(--text2);">
          <div style="font-size: 48px; margin-bottom: 16px;">💰</div>
          <p>Chưa có giá cố định nào được lưu</p>
          <p style="font-size: 13px; color: var(--text3); margin-top: 8px;">Sử dụng công cụ Tính giá để tạo và lưu giá cố định</p>
        </div>
      ` : `
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid var(--border2);">
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Sản phẩm</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-weight: 600; font-size: 13px;">Vật tư</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Kích thước</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">SL</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-weight: 600; font-size: 13px;">Giá</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Ngày lưu</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-weight: 600; font-size: 13px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${paginated.map(price => `
              <tr>
                <td style="padding: 12px; color: var(--text);">${price.product_name}</td>
                <td style="padding: 12px; color: var(--text2);">${price.material_name}</td>
                <td style="padding: 12px; text-align: center; color: var(--text2);">${price.width_cm} × ${price.height_cm} cm</td>
                <td style="padding: 12px; text-align: center; color: var(--text2);">${price.quantity}</td>
                <td style="padding: 12px; text-align: right; color: var(--gold2); font-weight: 600;">${formatCurrency(price.final_price)}</td>
                <td style="padding: 12px; text-align: center; color: var(--text3); font-size: 12px;">${formatDate(price.created_at)}</td>
                <td style="padding: 12px; text-align: center;">
                  <button onclick="openEditFixedPriceModal(${price.id})" title="Sửa"
                    style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; margin-right: 6px;">
                    ✏️
                  </button>
                  <button onclick="handleDeleteFixedPrice(${price.id})" title="Xóa"
                    style="padding: 6px 10px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--red); cursor: pointer;">
                    🗑️
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ${renderPagination('fixedPrices', filtered.length, totalPages, page)}
      `}
    </div>
  `;
}

function openEditFixedPriceModal(id) {
  const price = fixedPrices.find(p => p.id === id);
  if (!price) return;

  const modal = document.createElement('div');
  modal.id = 'fixed-price-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  
  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 500px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Sửa giá cố định</h3>
      
      <div style="margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <div style="color: var(--text2); font-size: 13px; margin-bottom: 4px;">Sản phẩm</div>
        <div style="color: var(--text); font-weight: 500;">${price.product_name}</div>
      </div>

      <div style="margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <div style="color: var(--text2); font-size: 13px; margin-bottom: 4px;">Vật tư</div>
        <div style="color: var(--text); font-weight: 500;">${price.material_name}</div>
      </div>

      <div style="margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <div style="color: var(--text2); font-size: 13px; margin-bottom: 4px;">Kích thước & Số lượng</div>
        <div style="color: var(--text);">${price.width_cm} × ${price.height_cm} cm × ${price.quantity} cái</div>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá (đ) *</label>
        <input type="number" id="fixed-price-value" value="${price.final_price}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Ghi chú</label>
        <textarea id="fixed-price-note" rows="2"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text); resize: vertical;">${price.note || ''}</textarea>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('fixed-price-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleUpdateFixedPrice(${id})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Cập nhật
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateFixedPrice(id) {
  const finalPrice = parseFloat(document.getElementById('fixed-price-value').value);
  const note = document.getElementById('fixed-price-note').value.trim();

  if (!finalPrice || finalPrice <= 0) {
    showToast('Vui lòng nhập giá hợp lệ', 'warning');
    return;
  }

  showLoading('Đang cập nhật...');

  const result = await updateFixedPrice(id, { final_price: finalPrice, note });

  hideLoading();

  if (result) {
    const index = fixedPrices.findIndex(p => p.id === id);
    if (index !== -1) {
      fixedPrices[index].final_price = finalPrice;
      fixedPrices[index].note = note;
    }
    closeModal('fixed-price-modal');
    renderViewContent();
    showToast('Cập nhật thành công', 'success');
  }
}

async function handleDeleteFixedPrice(id) {
  const price = fixedPrices.find(p => p.id === id);
  if (!price) return;

  showConfirm(
    'Xóa giá cố định',
    `Bạn có chắc muốn xóa giá cố định này?`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deleteFixedPrice(id);
      hideLoading();

      if (success) {
        const index = fixedPrices.findIndex(p => p.id === id);
        if (index !== -1) fixedPrices.splice(index, 1);
        renderViewContent();
        showToast('Xóa giá cố định thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}
// ============================================
// SERVICES VIEW
// ============================================

function renderServicesView() {
  const filtered = applyFilters(pricingServices, 'services');
  const paginated = applyPagination(filtered, 'services');
  const { page, pageSize } = paginationState.services;
  const totalPages = Math.ceil(filtered.length / pageSize);

  const categories = [...new Set(pricingServices.map(s => s.category).filter(Boolean))];

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h2 style="font-size: 20px; font-weight: 600; color: var(--text);">⚙️ Quản lý Dịch vụ</h2>
        <button onclick="openCreateServiceModal()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          + Thêm dịch vụ
        </button>
      </div>

      <!-- Filter bar -->
      <div style="display: flex; gap: 12px; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <input type="text" placeholder="🔍 Tìm kiếm..." value="${filterState.services.search}"
          oninput="updateFilter('services', 'search', this.value)"
          style="flex: 1; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">

        <select onchange="updateFilter('services', 'category', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">Tất cả danh mục</option>
          ${categories.map(cat => `<option value="${cat}" ${filterState.services.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
        </select>

        <button onclick="resetFilters('services')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer;">
          🔄 Reset
        </button>
      </div>

      <!-- Services table -->
      <div style="background: var(--surface); border-radius: 12px; border: 1px solid var(--border2); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: var(--surface2); border-bottom: 1px solid var(--border2);">
              <th style="padding: 12px; text-align: left; color: var(--text2); font-size: 13px; font-weight: 500;">Tên dịch vụ</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-size: 13px; font-weight: 500;">Danh mục</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-size: 13px; font-weight: 500;">Giá/m²</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-size: 13px; font-weight: 500;">Phí tối thiểu</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-size: 13px; font-weight: 500;">Trạng thái</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-size: 13px; font-weight: 500;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${paginated.length === 0 ? `
              <tr>
                <td colspan="6" style="padding: 40px; text-align: center; color: var(--text3);">
                  Không có dịch vụ nào
                </td>
              </tr>
            ` : paginated.map(service => `
              <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 12px; color: var(--text);">${service.name}</td>
                <td style="padding: 12px; color: var(--text2); font-size: 13px;">${service.category || '-'}</td>
                <td style="padding: 12px; text-align: right; color: var(--text); font-weight: 500;">${formatCurrency(service.price_per_m2)}</td>
                <td style="padding: 12px; text-align: right; color: var(--text2);">${service.min_charge ? formatCurrency(service.min_charge) : '-'}</td>
                <td style="padding: 12px; text-align: center;">
                  <span style="padding: 4px 8px; background: ${service.active ? 'var(--green)' : 'var(--red)'}; color: white; border-radius: 4px; font-size: 12px;">
                    ${service.active ? 'Hoạt động' : 'Tắt'}
                  </span>
                </td>
                <td style="padding: 12px; text-align: center;">
                  <button onclick="openEditServiceModal(${service.id})"
                    style="padding: 6px 12px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; margin-right: 6px;">
                    ✏️ Sửa
                  </button>
                  <button onclick="handleDeleteService(${service.id})"
                    style="padding: 6px 12px; background: transparent; border: 1px solid var(--red); border-radius: 6px; color: var(--red); cursor: pointer;">
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${renderPagination('services', filtered.length, totalPages, page)}
    </div>
  `;
}

function openCreateServiceModal() {
  const modal = document.createElement('div');
  modal.id = 'service-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 500px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Thêm dịch vụ mới</h3>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên dịch vụ *</label>
        <input type="text" id="service-name" placeholder="VD: Cán màng, Cắt CNC"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="service-category" placeholder="VD: Gia công, In ấn"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá/m² (đ) *</label>
        <input type="number" id="service-price" placeholder="0"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Phí tối thiểu (đ)</label>
        <input type="number" id="service-min-charge" placeholder="0"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
        <div style="font-size: 12px; color: var(--text3); margin-top: 4px;">Nếu diện tích nhỏ, sẽ tính theo phí tối thiểu</div>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('service-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleCreateService()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Tạo dịch vụ
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreateService() {
  const name = document.getElementById('service-name').value.trim();
  const category = document.getElementById('service-category').value.trim();
  const price = parseFloat(document.getElementById('service-price').value);
  const minCharge = parseFloat(document.getElementById('service-min-charge').value) || 0;

  if (!name || !price || isNaN(price)) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  showLoading('Đang tạo dịch vụ...');

  const result = await createPricingService({
    name,
    category,
    price_per_m2: price,
    min_charge: minCharge
  });

  hideLoading();

  if (result) {
    pricingServices.push(result);
    closeModal('service-modal');
    renderViewContent();
    showToast('Tạo dịch vụ thành công', 'success');
  }
}

function openEditServiceModal(id) {
  const service = pricingServices.find(s => s.id === id);
  if (!service) return;

  const modal = document.createElement('div');
  modal.id = 'service-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 500px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Sửa dịch vụ</h3>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên dịch vụ *</label>
        <input type="text" id="service-name" value="${service.name}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Danh mục</label>
        <input type="text" id="service-category" value="${service.category || ''}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá/m² (đ) *</label>
        <input type="number" id="service-price" value="${service.price_per_m2}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Phí tối thiểu (đ)</label>
        <input type="number" id="service-min-charge" value="${service.min_charge || 0}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: flex; align-items: center; gap: 8px; color: var(--text2); font-size: 14px; cursor: pointer;">
          <input type="checkbox" id="service-active" ${service.active ? 'checked' : ''}
            style="width: 18px; height: 18px; cursor: pointer;">
          Hoạt động
        </label>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('service-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleUpdateService(${id})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Cập nhật
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateService(id) {
  const name = document.getElementById('service-name').value.trim();
  const category = document.getElementById('service-category').value.trim();
  const price = parseFloat(document.getElementById('service-price').value);
  const minCharge = parseFloat(document.getElementById('service-min-charge').value) || 0;
  const active = document.getElementById('service-active').checked;

  if (!name || !price || isNaN(price)) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  showLoading('Đang cập nhật...');

  const result = await updatePricingService(id, {
    name,
    category,
    price_per_m2: price,
    min_charge: minCharge,
    active
  });

  hideLoading();

  if (result) {
    const index = pricingServices.findIndex(s => s.id === id);
    if (index !== -1) pricingServices[index] = result;
    closeModal('service-modal');
    renderViewContent();
    showToast('Cập nhật thành công', 'success');
  }
}

async function handleDeleteService(id) {
  const service = pricingServices.find(s => s.id === id);
  if (!service) return;

  showConfirm(
    'Xóa dịch vụ',
    `Bạn có chắc muốn xóa dịch vụ "${service.name}"?`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deletePricingService(id);
      hideLoading();

      if (success) {
        const index = pricingServices.findIndex(s => s.id === id);
        if (index !== -1) pricingServices.splice(index, 1);
        renderViewContent();
        showToast('Xóa dịch vụ thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}

// ============================================
// RECIPES VIEW
// ============================================

function renderRecipesView() {
  const filtered = applyFilters(pricingRecipes, 'recipes');
  const paginated = applyPagination(filtered, 'recipes');
  const { page, pageSize } = paginationState.recipes;
  const totalPages = Math.ceil(filtered.length / pageSize);

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h2 style="font-size: 20px; font-weight: 600; color: var(--text);">📋 Quản lý Công thức</h2>
        <button onclick="openCreateRecipeModal()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          + Thêm công thức
        </button>
      </div>

      <!-- Filter bar -->
      <div style="display: flex; gap: 12px; margin-bottom: 16px; padding: 12px; background: var(--surface2); border-radius: 8px;">
        <input type="text" placeholder="🔍 Tìm kiếm..." value="${filterState.recipes.search}"
          oninput="updateFilter('recipes', 'search', this.value)"
          style="flex: 1; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">

        <select onchange="updateFilter('recipes', 'product_id', this.value)"
          style="padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">Tất cả sản phẩm</option>
          ${pricingProducts.map(p => `<option value="${p.id}" ${filterState.recipes.product_id == p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>

        <button onclick="resetFilters('recipes')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer;">
          🔄 Reset
        </button>
      </div>

      <!-- Recipes table -->
      <div style="background: var(--surface); border-radius: 12px; border: 1px solid var(--border2); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: var(--surface2); border-bottom: 1px solid var(--border2);">
              <th style="padding: 12px; text-align: left; color: var(--text2); font-size: 13px; font-weight: 500;">Tên công thức</th>
              <th style="padding: 12px; text-align: left; color: var(--text2); font-size: 13px; font-weight: 500;">Sản phẩm</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-size: 13px; font-weight: 500;">Lợi nhuận (%)</th>
              <th style="padding: 12px; text-align: right; color: var(--text2); font-size: 13px; font-weight: 500;">Diện tích tối thiểu</th>
              <th style="padding: 12px; text-align: center; color: var(--text2); font-size: 13px; font-weight: 500;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${paginated.length === 0 ? `
              <tr>
                <td colspan="5" style="padding: 40px; text-align: center; color: var(--text3);">
                  Chưa có công thức nào
                </td>
              </tr>
            ` : paginated.map(recipe => `
              <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 12px; color: var(--text); font-weight: 500;">${recipe.name}</td>
                <td style="padding: 12px; color: var(--text2); font-size: 13px;">${recipe.product_name}</td>
                <td style="padding: 12px; text-align: right; color: var(--gold); font-weight: 500;">${recipe.profit_margin_pct}%</td>
                <td style="padding: 12px; text-align: right; color: var(--text2);">${recipe.min_area_m2}m²</td>
                <td style="padding: 12px; text-align: center;">
                  <button onclick="openRecipeStepsModal(${recipe.id})"
                    style="padding: 6px 12px; background: var(--blue); border: none; border-radius: 6px; color: white; cursor: pointer; margin-right: 6px;">
                    📝 Bước
                  </button>
                  <button onclick="openEditRecipeModal(${recipe.id})"
                    style="padding: 6px 12px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer; margin-right: 6px;">
                    ✏️ Sửa
                  </button>
                  <button onclick="handleDeleteRecipe(${recipe.id})"
                    style="padding: 6px 12px; background: transparent; border: 1px solid var(--red); border-radius: 6px; color: var(--red); cursor: pointer;">
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${renderPagination('recipes', filtered.length, totalPages, page)}
    </div>
  `;
}

function openCreateRecipeModal() {
  const modal = document.createElement('div');
  modal.id = 'recipe-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Thêm công thức mới</h3>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Sản phẩm *</label>
        <select id="recipe-product"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">-- Chọn sản phẩm --</option>
          ${pricingProducts.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
        </select>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên công thức *</label>
        <input type="text" id="recipe-name" placeholder="VD: Menu Fomex 5mm + Decal in"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Lợi nhuận (%) *</label>
        <input type="number" id="recipe-profit" value="200" placeholder="200"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Diện tích tối thiểu (m²) *</label>
        <input type="number" id="recipe-min-area" value="0.5" step="0.01"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
        <div style="font-size: 12px; color: var(--text3); margin-top: 4px;">Diện tích < giá trị này sẽ dùng giá cố định</div>
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá cố định dưới min (đ)</label>
        <input type="number" id="recipe-fixed-price" placeholder="0"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('recipe-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleCreateRecipe()"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Tạo công thức
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCreateRecipe() {
  const productId = document.getElementById('recipe-product').value;
  const name = document.getElementById('recipe-name').value.trim();
  const profit = parseFloat(document.getElementById('recipe-profit').value);
  const minArea = parseFloat(document.getElementById('recipe-min-area').value);
  const fixedPrice = parseFloat(document.getElementById('recipe-fixed-price').value) || null;

  if (!productId || !name || !profit || !minArea) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  showLoading('Đang tạo công thức...');

  const result = await createPricingRecipe({
    product_id: productId,
    name,
    profit_margin_pct: profit,
    min_area_m2: minArea,
    fixed_price_under_min: fixedPrice
  });

  hideLoading();

  if (result) {
    pricingRecipes.push(result);
    closeModal('recipe-modal');
    renderViewContent();
    showToast('Tạo công thức thành công', 'success');
  }
}

function openEditRecipeModal(id) {
  const recipe = pricingRecipes.find(r => r.id === id);
  if (!recipe) return;

  const modal = document.createElement('div');
  modal.id = 'recipe-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 600px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Sửa công thức</h3>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Sản phẩm *</label>
        <select id="recipe-product"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          ${pricingProducts.map(p => `<option value="${p.id}" ${p.id == recipe.product_id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Tên công thức *</label>
        <input type="text" id="recipe-name" value="${recipe.name}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Lợi nhuận (%) *</label>
        <input type="number" id="recipe-profit" value="${recipe.profit_margin_pct}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Diện tích tối thiểu (m²) *</label>
        <input type="number" id="recipe-min-area" value="${recipe.min_area_m2}" step="0.01"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Giá cố định dưới min (đ)</label>
        <input type="number" id="recipe-fixed-price" value="${recipe.fixed_price_under_min || ''}"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('recipe-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleUpdateRecipe(${id})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Cập nhật
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleUpdateRecipe(id) {
  const productId = document.getElementById('recipe-product').value;
  const name = document.getElementById('recipe-name').value.trim();
  const profit = parseFloat(document.getElementById('recipe-profit').value);
  const minArea = parseFloat(document.getElementById('recipe-min-area').value);
  const fixedPrice = parseFloat(document.getElementById('recipe-fixed-price').value) || null;

  if (!productId || !name || !profit || !minArea) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  showLoading('Đang cập nhật...');

  const result = await updatePricingRecipe(id, {
    product_id: productId,
    name,
    profit_margin_pct: profit,
    min_area_m2: minArea,
    fixed_price_under_min: fixedPrice
  });

  hideLoading();

  if (result) {
    const index = pricingRecipes.findIndex(r => r.id === id);
    if (index !== -1) pricingRecipes[index] = result;
    closeModal('recipe-modal');
    renderViewContent();
    showToast('Cập nhật thành công', 'success');
  }
}

async function handleDeleteRecipe(id) {
  const recipe = pricingRecipes.find(r => r.id === id);
  if (!recipe) return;

  showConfirm(
    'Xóa công thức',
    `Bạn có chắc muốn xóa công thức "${recipe.name}"?`,
    async () => {
      showLoading('Đang xóa...');
      const success = await deletePricingRecipe(id);
      hideLoading();

      if (success) {
        const index = pricingRecipes.findIndex(r => r.id === id);
        if (index !== -1) pricingRecipes.splice(index, 1);
        renderViewContent();
        showToast('Xóa công thức thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}

async function openRecipeStepsModal(recipeId) {
  showLoading('Đang tải bước...');
  const recipe = await getPricingRecipe(recipeId);
  const steps = await getRecipeSteps(recipeId);
  hideLoading();

  if (!recipe) return;

  const modal = document.createElement('div');
  modal.id = 'recipe-steps-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999; overflow-y: auto;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 900px; width: 95%; border: 1px solid var(--border2); margin: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="color: var(--text);">Bước công thức: ${recipe.name}</h3>
        <button onclick="closeModal('recipe-steps-modal')"
          style="padding: 6px 12px; background: transparent; border: 1px solid var(--border2); border-radius: 6px; color: var(--text2); cursor: pointer;">
          ✕ Đóng
        </button>
      </div>

      <div style="margin-bottom: 16px;">
        <button onclick="openAddStepModal(${recipeId})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          + Thêm bước
        </button>
      </div>

      <div id="steps-list" style="background: var(--bg); border-radius: 8px; border: 1px solid var(--border2);">
        ${steps.length === 0 ? `
          <div style="padding: 40px; text-align: center; color: var(--text3);">
            Chưa có bước nào. Nhấn "Thêm bước" để bắt đầu.
          </div>
        ` : steps.map(step => `
          <div style="padding: 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: start;">
            <div style="flex: 1;">
              <div style="color: var(--text); font-weight: 500; margin-bottom: 8px;">
                Bước ${step.step_order}: ${step.step_type === 'material' ? '📦 Vật tư' : '⚙️ Dịch vụ'}
              </div>
              <div style="color: var(--text2); font-size: 14px;">
                ${step.step_type === 'material' ? 
                  `${step.material_name} (${step.material_type === 'roll' ? 'Cuộn' : 'Tấm'})` : 
                  step.service_name
                }
              </div>
              <div style="color: var(--text3); font-size: 13px; margin-top: 4px;">
                Hệ số: ${step.quantity_multiplier}x
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button onclick="handleDeleteStep(${recipeId}, ${step.id})"
                style="padding: 6px 12px; background: transparent; border: 1px solid var(--red); border-radius: 6px; color: var(--red); cursor: pointer;">
                🗑️ Xóa
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

function openAddStepModal(recipeId) {
  const modal = document.createElement('div');
  modal.id = 'add-step-modal';
  modal.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;';

  modal.innerHTML = `
    <div style="background: var(--surface); padding: 24px; border-radius: 12px; max-width: 500px; width: 90%; border: 1px solid var(--border2);">
      <h3 style="margin-bottom: 20px; color: var(--text);">Thêm bước mới</h3>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Loại bước *</label>
        <select id="step-type" onchange="handleStepTypeChange()"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">-- Chọn loại --</option>
          <option value="material">📦 Vật tư</option>
          <option value="service">⚙️ Dịch vụ</option>
        </select>
      </div>

      <div id="step-material-select" style="display: none; margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Vật tư *</label>
        <select id="step-material"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">-- Chọn vật tư --</option>
          ${pricingMaterials.filter(m => m.active).map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
        </select>
      </div>

      <div id="step-service-select" style="display: none; margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Dịch vụ *</label>
        <select id="step-service"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
          <option value="">-- Chọn dịch vụ --</option>
          ${pricingServices.filter(s => s.active).map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
        </select>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Thứ tự bước *</label>
        <input type="number" id="step-order" value="1" min="1"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
      </div>

      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; color: var(--text2); font-size: 14px;">Hệ số nhân *</label>
        <input type="number" id="step-multiplier" value="1" step="0.01" min="0"
          style="width: 100%; padding: 8px 12px; background: var(--bg); border: 1px solid var(--border2); border-radius: 6px; color: var(--text);">
        <div style="font-size: 12px; color: var(--text3); margin-top: 4px;">VD: 1.2 = tăng 20%, 2 = gấp đôi</div>
      </div>

      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button onclick="closeModal('add-step-modal')"
          style="padding: 8px 16px; background: transparent; border: 1px solid var(--border2); border-radius: 8px; color: var(--text2); cursor: pointer;">
          Hủy
        </button>
        <button onclick="handleAddStep(${recipeId})"
          style="padding: 8px 16px; background: var(--gold); border: none; border-radius: 8px; color: #0f1117; cursor: pointer; font-weight: 500;">
          Thêm bước
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

function handleStepTypeChange() {
  const type = document.getElementById('step-type').value;
  document.getElementById('step-material-select').style.display = type === 'material' ? 'block' : 'none';
  document.getElementById('step-service-select').style.display = type === 'service' ? 'block' : 'none';
}

async function handleAddStep(recipeId) {
  const type = document.getElementById('step-type').value;
  const materialId = document.getElementById('step-material').value;
  const serviceId = document.getElementById('step-service').value;
  const order = parseInt(document.getElementById('step-order').value);
  const multiplier = parseFloat(document.getElementById('step-multiplier').value);

  if (!type || !order || !multiplier) {
    showToast('Vui lòng điền đầy đủ thông tin', 'warning');
    return;
  }

  if (type === 'material' && !materialId) {
    showToast('Vui lòng chọn vật tư', 'warning');
    return;
  }

  if (type === 'service' && !serviceId) {
    showToast('Vui lòng chọn dịch vụ', 'warning');
    return;
  }

  showLoading('Đang thêm bước...');

  const result = await addRecipeStep(recipeId, {
    step_type: type,
    step_order: order,
    material_id: type === 'material' ? materialId : null,
    service_id: type === 'service' ? serviceId : null,
    quantity_multiplier: multiplier
  });

  hideLoading();

  if (result) {
    closeModal('add-step-modal');
    closeModal('recipe-steps-modal');
    openRecipeStepsModal(recipeId);
    showToast('Thêm bước thành công', 'success');
  }
}

async function handleDeleteStep(recipeId, stepId) {
  showConfirm(
    'Xóa bước',
    'Bạn có chắc muốn xóa bước này?',
    async () => {
      showLoading('Đang xóa...');
      const success = await deleteRecipeStep(recipeId, stepId);
      hideLoading();

      if (success) {
        closeModal('recipe-steps-modal');
        openRecipeStepsModal(recipeId);
        showToast('Xóa bước thành công', 'success');
      }
    },
    'Xóa',
    true
  );
}

/**
 * Laser/CNC Application
 * Logic chính cho module tính giá laser/CNC
 */

const LaserCncApp = {
  // State
  currentUser: null,
  materials: [],
  productionOptions: [],
  priceHistory: [],

  // Cache timestamps
  cache: {
    materials: null,
    options: null,
    history: null
  },

  // Debounce timers
  debounceTimers: {},

  // Initialization
  async init() {
    console.log('Initializing Laser/CNC App...');

    // Check authentication
    await this.checkAuth();

    // Initialize UI
    this.initTabs();
    this.initEventListeners();

    // Load initial data
    await this.loadInitialData();

    // Show first tab
    this.showTab('materials');
  },

  // Check authentication
  async checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login.html';
      return;
    }

    try {
      // Try to get user info
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      this.currentUser = user;
    } catch (error) {
      console.error('Auth check failed:', error);
      window.location.href = '/login.html';
    }
  },

  // Initialize tab navigation
  initTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        this.showTab(tabId);
      });
    });
  },

  // Show specific tab
  showTab(tabId) {
    // Update active tab
    document.querySelectorAll('.tab').forEach(t => {
      t.classList.remove('active');
    });
    document.querySelector(`.tab[data-tab="${tabId}"]`).classList.add('active');

    // Update active content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');

    // Load tab-specific data
    switch (tabId) {
      case 'materials':
        this.loadMaterials();
        break;
      case 'calculator':
        this.loadCalculatorData();
        break;
      case 'quick-menu':
        this.loadQuickMenuData();
        break;
      case 'history':
        this.loadHistory();
        break;
    }
  },

  // Initialize event listeners
  initEventListeners() {
    // Back button
    document.querySelector('.btn-back').addEventListener('click', () => {
      window.location.href = '/';
    });

    // Debounce for dimension inputs
    ['widthCm', 'heightCm', 'quickWidthCm', 'quickHeightCm'].forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener('input', (e) => {
          this.debounce(`validate_${id}`, () => {
            this.validateDimensionInput(e.target);
          }, 500);
        });
      }
    });
  },

  // Debounce helper
  debounce(id, func, delay) {
    clearTimeout(this.debounceTimers[id]);
    this.debounceTimers[id] = setTimeout(func, delay);
  },

  // Validate dimension input
  validateDimensionInput(input) {
    const value = parseFloat(input.value);
    if (isNaN(value) || value <= 0) {
      input.style.borderColor = 'var(--red)';
    } else if (value > 1000) {
      input.style.borderColor = 'var(--orange)';
    } else {
      input.style.borderColor = '';
    }
  },

  // Load initial data with caching
  async loadInitialData() {
    try {
      const now = Date.now();
      const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

      // Load materials (with cache)
      if (!this.cache.materials || now - this.cache.materials.timestamp > CACHE_DURATION) {
        this.materials = await LaserCncAPI.getAllMaterials();
        this.cache.materials = {
          data: this.materials,
          timestamp: now
        };
      } else {
        this.materials = this.cache.materials.data;
      }

      // Load production options (with cache)
      if (!this.cache.options || now - this.cache.options.timestamp > CACHE_DURATION) {
        this.productionOptions = await LaserCncAPI.getAllProductionOptions();
        this.cache.options = {
          data: this.productionOptions,
          timestamp: now
        };
      } else {
        this.productionOptions = this.cache.options.data;
      }

      console.log('Initial data loaded:', {
        materials: this.materials.length,
        options: this.productionOptions.length,
        cached: this.cache.materials.timestamp !== now
      });
    } catch (error) {
      LaserCncAPI.showError(`Không thể tải dữ liệu ban đầu: ${error.message}`);
    }
  },

  // ===== TAB 1: MATERIALS MANAGEMENT =====

  async loadMaterials() {
    const container = document.getElementById('materialsTableContainer');
    container.innerHTML = '<div class="loading" style="margin: 40px auto;"></div>';

    try {
      this.materials = await LaserCncAPI.getAllMaterials();
      this.renderMaterialsTable();
    } catch (error) {
      container.innerHTML = `
        <div class="alert alert-error">
          Không thể tải danh sách vật liệu: ${error.message}
        </div>
      `;
    }
  },

  renderMaterialsTable() {
    const container = document.getElementById('materialsTableContainer');

    if (this.materials.length === 0) {
      container.innerHTML = `
        <div class="alert">
          Chưa có vật liệu nào. Hãy thêm vật liệu mới.
        </div>
      `;
      return;
    }

    const isAdmin = LaserCncAPI.isAdmin();
    console.log('User role check:', {
      isAdmin,
      user: JSON.parse(localStorage.getItem('user') || '{}')
    });

    const actionsHtml = isAdmin ? `
      <th style="width: 120px;">Thao tác</th>
    ` : '';

    let tableHtml = `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên vật liệu</th>
              <th>Loại</th>
              <th>Kích thước tấm</th>
              <th>Giá nhập</th>
              <th>Giá/m²</th>
              <th>Giá cắt/m²</th>
              <th>Giá đại lý/m²</th>
              <th>Giá khách lẻ/m²</th>
              ${actionsHtml}
            </tr>
          </thead>
          <tbody>
    `;

    this.materials.forEach(material => {
      const actionsCell = isAdmin ? `
        <td class="actions-cell">
          <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 12px;"
                  onclick="LaserCncApp.openEditMaterialModal(${material.id})">
            Sửa
          </button>
          <button class="btn btn-danger" style="padding: 4px 8px; font-size: 12px;"
                  onclick="LaserCncApp.deleteMaterial(${material.id})">
            Xóa
          </button>
        </td>
      ` : '';

      tableHtml += `
        <tr>
          <td>${material.id}</td>
          <td>${material.name}</td>
          <td>${material.category || 'N/A'}</td>
          <td>${material.sheet_width_cm}×${material.sheet_height_cm} cm</td>
          <td>${LaserCncAPI.formatCurrency(material.purchase_price)}</td>
          <td>${LaserCncAPI.formatCurrency(material.price_per_m2)}</td>
          <td>${LaserCncAPI.formatCurrency(material.cutting_price_per_m2)}</td>
          <td>${LaserCncAPI.formatCurrency(material.dealer_price_per_m2)}</td>
          <td>${LaserCncAPI.formatCurrency(material.retail_price_per_m2)}</td>
          ${actionsCell}
        </tr>
      `;
    });

    tableHtml += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = tableHtml;
  },

  openAddMaterialModal() {
    if (!LaserCncAPI.isAdmin()) {
      LaserCncAPI.showError('Chỉ admin mới có thể thêm vật liệu');
      return;
    }

    const modalHtml = `
      <div id="addMaterialModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 1000; display: flex; align-items: center; justify-content: center;">
        <div style="background: var(--surface); border-radius: var(--radius); padding: 24px; width: 90%; max-width: 500px; border: 1px solid var(--border);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="font-size: 18px; font-weight: 600;">Thêm vật liệu mới</h2>
            <button onclick="document.getElementById('addMaterialModal').remove()" style="background: none; border: none; color: var(--text2); font-size: 20px; cursor: pointer;">×</button>
          </div>

          <div class="form-group">
            <label class="form-label">Tên vật liệu</label>
            <input type="text" id="newMaterialName" class="form-control" placeholder="Ví dụ: Mica trong 2mm">
          </div>

          <div class="form-group">
            <label class="form-label">Loại</label>
            <input type="text" id="newMaterialCategory" class="form-control" placeholder="Ví dụ: Mica, Alu, Gỗ">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Chiều rộng tấm (cm)</label>
              <input type="number" id="newMaterialWidth" class="form-control" placeholder="122" step="0.1">
            </div>
            <div class="form-group">
              <label class="form-label">Chiều cao tấm (cm)</label>
              <input type="number" id="newMaterialHeight" class="form-control" placeholder="244" step="0.1">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Giá nhập (VND)</label>
            <input type="number" id="newMaterialPurchasePrice" class="form-control" placeholder="500000">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Giá cắt/m² (VND)</label>
              <input type="number" id="newMaterialCuttingPrice" class="form-control" placeholder="80000" value="80000">
            </div>
            <div class="form-group">
              <label class="form-label">Lợi nhuận (%)</label>
              <input type="number" id="newMaterialProfitMargin" class="form-control" placeholder="65" value="65" step="0.1">
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 24px;">
            <button class="btn" onclick="LaserCncApp.saveNewMaterial()" style="flex: 1;">Lưu</button>
            <button class="btn btn-secondary" onclick="document.getElementById('addMaterialModal').remove()" style="flex: 1;">Hủy</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
  },

  async saveNewMaterial() {
    try {
      const data = {
        name: document.getElementById('newMaterialName').value,
        category: document.getElementById('newMaterialCategory').value,
        sheet_width_cm: parseFloat(document.getElementById('newMaterialWidth').value),
        sheet_height_cm: parseFloat(document.getElementById('newMaterialHeight').value),
        purchase_price: parseFloat(document.getElementById('newMaterialPurchasePrice').value),
        cutting_price_per_m2: parseFloat(document.getElementById('newMaterialCuttingPrice').value),
        profit_margin_pct: parseFloat(document.getElementById('newMaterialProfitMargin').value)
      };

      // Validate
      if (!data.name || !data.sheet_width_cm || !data.sheet_height_cm || !data.purchase_price) {
        LaserCncAPI.showError('Vui lòng điền đầy đủ thông tin bắt buộc');
        return;
      }

      await LaserCncAPI.createMaterial(data);
      LaserCncAPI.showSuccess('Đã thêm vật liệu thành công');

      // Close modal and refresh
      document.getElementById('addMaterialModal').remove();
      await this.loadMaterials();
    } catch (error) {
      LaserCncAPI.showError(`Không thể thêm vật liệu: ${error.message}`);
    }
  },

  async deleteMaterial(id) {
    if (!LaserCncAPI.isAdmin()) {
      LaserCncAPI.showError('Chỉ admin mới có thể xóa vật liệu');
      return;
    }

    if (!confirm('Bạn có chắc chắn muốn xóa vật liệu này?')) {
      return;
    }

    try {
      await LaserCncAPI.deleteMaterial(id);
      LaserCncAPI.showSuccess('Đã xóa vật liệu thành công');
      await this.loadMaterials();
    } catch (error) {
      LaserCncAPI.showError(`Không thể xóa vật liệu: ${error.message}`);
    }
  },

  openEditMaterialModal(id) {
    if (!LaserCncAPI.isAdmin()) {
      LaserCncAPI.showError('Chỉ admin mới có thể sửa vật liệu');
      return;
    }

    const material = this.materials.find(m => m.id === id);
    if (!material) {
      LaserCncAPI.showError('Không tìm thấy vật liệu');
      return;
    }

    const modalHtml = `
      <div id="editMaterialModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 1000; display: flex; align-items: center; justify-content: center;">
        <div style="background: var(--surface); border-radius: var(--radius); padding: 24px; width: 90%; max-width: 600px; border: 1px solid var(--border); max-height: 90vh; overflow-y: auto;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="font-size: 18px; font-weight: 600;">Chỉnh sửa vật liệu</h2>
            <button onclick="document.getElementById('editMaterialModal').remove()" style="background: none; border: none; color: var(--text2); font-size: 20px; cursor: pointer;">×</button>
          </div>

          <div class="form-group">
            <label class="form-label">Tên vật liệu</label>
            <input type="text" id="editMaterialName" class="form-control" value="${material.name}">
          </div>

          <div class="form-group">
            <label class="form-label">Loại</label>
            <input type="text" id="editMaterialCategory" class="form-control" value="${material.category || ''}">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Chiều rộng tấm (cm)</label>
              <input type="number" id="editMaterialWidth" class="form-control" value="${material.sheet_width_cm}" step="0.1">
            </div>
            <div class="form-group">
              <label class="form-label">Chiều cao tấm (cm)</label>
              <input type="number" id="editMaterialHeight" class="form-control" value="${material.sheet_height_cm}" step="0.1">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Giá nhập (VND)</label>
            <input type="number" id="editMaterialPurchasePrice" class="form-control" value="${material.purchase_price}">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Giá cắt/m² (VND)</label>
              <input type="number" id="editMaterialCuttingPrice" class="form-control" value="${material.cutting_price_per_m2}">
            </div>
            <div class="form-group">
              <label class="form-label">Lợi nhuận (%)</label>
              <input type="number" id="editMaterialProfitMargin" class="form-control" value="${material.profit_margin_pct}" step="0.1">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Giá cố định cho sản phẩm nhỏ (<0.5m²) - VND</label>
            <input type="number" id="editMaterialFixedSmallPrice" class="form-control" value="${material.fixed_small_price || 0}" placeholder="0 = tính theo m²">
            <div style="font-size: 12px; color: var(--text2); margin-top: 4px;">
              Để 0 nếu muốn tính theo m² cho cả sản phẩm nhỏ
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Trạng thái</label>
            <select id="editMaterialActive" class="form-control">
              <option value="true" ${material.active ? 'selected' : ''}>Đang hoạt động</option>
              <option value="false" ${!material.active ? 'selected' : ''}>Tạm ngưng</option>
            </select>
          </div>

          <div style="background: var(--surface2); padding: 12px; border-radius: 8px; margin: 16px 0; font-size: 13px;">
            <div style="font-weight: 600; margin-bottom: 8px; color: var(--gold2);">📊 Giá tự động tính:</div>
            <div style="color: var(--text2);">
              • Giá tấm = Giá nhập × 1.05<br>
              • Giá/m² = Giá tấm / Diện tích tấm<br>
              • Chi phí/m² = Giá/m² + Giá cắt/m²<br>
              • Giá bán/m² = Chi phí/m² × (1 + Lợi nhuận%/100)
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 24px;">
            <button class="btn" onclick="LaserCncApp.saveEditMaterial(${id})" style="flex: 1;">Lưu thay đổi</button>
            <button class="btn btn-secondary" onclick="document.getElementById('editMaterialModal').remove()" style="flex: 1;">Hủy</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
  },

  async saveEditMaterial(id) {
    try {
      const data = {
        name: document.getElementById('editMaterialName').value,
        category: document.getElementById('editMaterialCategory').value,
        sheet_width_cm: parseFloat(document.getElementById('editMaterialWidth').value),
        sheet_height_cm: parseFloat(document.getElementById('editMaterialHeight').value),
        purchase_price: parseFloat(document.getElementById('editMaterialPurchasePrice').value),
        cutting_price_per_m2: parseFloat(document.getElementById('editMaterialCuttingPrice').value),
        profit_margin_pct: parseFloat(document.getElementById('editMaterialProfitMargin').value),
        fixed_small_price: parseFloat(document.getElementById('editMaterialFixedSmallPrice').value) || 0,
        active: document.getElementById('editMaterialActive').value === 'true'
      };

      // Validate
      if (!data.name || !data.sheet_width_cm || !data.sheet_height_cm || !data.purchase_price) {
        LaserCncAPI.showError('Vui lòng điền đầy đủ thông tin bắt buộc');
        return;
      }

      await LaserCncAPI.updateMaterial(id, data);
      LaserCncAPI.showSuccess('Đã cập nhật vật liệu thành công');

      // Close modal and refresh
      document.getElementById('editMaterialModal').remove();
      await this.loadMaterials();
    } catch (error) {
      LaserCncAPI.showError(`Không thể cập nhật vật liệu: ${error.message}`);
    }
  },

  // ===== TAB 2: CALCULATOR =====

  async loadCalculatorData() {
    // Populate material select
    const materialSelect = document.getElementById('materialSelect');
    materialSelect.innerHTML = '<option value="">Chọn vật liệu...</option>';

    this.materials.forEach(material => {
      const option = document.createElement('option');
      option.value = material.id;
      option.textContent = `${material.name} (${material.category})`;
      materialSelect.appendChild(option);
    });

    // Set default values
    document.getElementById('widthCm').value = '30';
    document.getElementById('heightCm').value = '40';
  },

  async calculateDetailedPrice() {
    const materialId = document.getElementById('materialSelect').value;
    const widthCm = document.getElementById('widthCm').value;
    const heightCm = document.getElementById('heightCm').value;
    const sides = document.getElementById('sidesSelect').value;
    const lamination = document.getElementById('laminationSelect').value;
    const cuttingType = document.getElementById('cuttingTypeSelect').value;
    const surfaceTreatment = document.getElementById('surfaceTreatmentSelect').value;

    if (!materialId || !widthCm || !heightCm) {
      LaserCncAPI.showError('Vui lòng chọn vật liệu và nhập kích thước');
      return;
    }

    // Validate numeric inputs
    if (isNaN(parseFloat(widthCm)) || isNaN(parseFloat(heightCm))) {
      LaserCncAPI.showError('Kích thước phải là số hợp lệ');
      return;
    }

    const data = {
      material_id: materialId,
      width_cm: parseFloat(widthCm),
      height_cm: parseFloat(heightCm),
      sides: parseInt(sides),
      lamination: lamination === 'true',
      cutting_type: cuttingType,
      surface_treatment: surfaceTreatment === 'true'
    };

    // Show loading
    const calculateBtn = document.querySelector('#calculator .btn');
    const originalText = calculateBtn.textContent;
    calculateBtn.innerHTML = '<div class="loading" style="display: inline-block; margin-right: 8px;"></div> Đang tính...';
    calculateBtn.disabled = true;

    try {
      const result = await LaserCncAPI.calculateDetailedPrice(data);
      this.renderCalculationResult(result);
    } catch (error) {
      LaserCncAPI.showError(`Không thể tính giá: ${error.message}`);
    } finally {
      // Restore button
      calculateBtn.textContent = originalText;
      calculateBtn.disabled = false;
    }
  },

  renderCalculationResult(result) {
    const container = document.getElementById('calculationResult');

    const areaM2 = result.dimensions.area_m2;
    const pricingMethod = result.pricing.method === 'fixed' ? 'Giá cố định (sản phẩm nhỏ)' : 'Giá theo m²';

    let optionsHtml = '';
    if (result.options && result.options.length > 0) {
      optionsHtml = `
        <div class="result-item">
          <span class="result-label">Tùy chọn:</span>
          <span class="result-value">
            ${result.options.map(opt => `${opt.name}: ${LaserCncAPI.formatCurrency(opt.cost)}`).join(', ')}
          </span>
        </div>
      `;
    }

    const html = `
      <div class="result-card">
        <div class="result-title">Kết quả tính giá</div>

        <div class="result-item">
          <span class="result-label">Vật liệu:</span>
          <span class="result-value">${result.material.name} (${result.material.category})</span>
        </div>

        <div class="result-item">
          <span class="result-label">Kích thước:</span>
          <span class="result-value">${result.dimensions.width_cm} × ${result.dimensions.height_cm} cm = ${LaserCncAPI.formatArea(areaM2)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Phương pháp tính:</span>
          <span class="result-value">${pricingMethod}</span>
        </div>

        ${optionsHtml}

        <div class="result-item">
          <span class="result-label">Giá vật liệu:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.material_cost)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Giá cắt:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.cutting_cost)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Phí tùy chọn:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.options_cost)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Tổng chi phí:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.total_cost)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Lợi nhuận (${result.pricing.profit_margin_pct}%):</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.customer_price - result.pricing.total_cost)}</span>
        </div>

        <div class="result-total">
          <span class="result-label">Giá bán cho khách:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.customer_price)}</span>
        </div>
      </div>
    `;

    container.innerHTML = html;
    container.style.display = 'block';

    // Show export buttons
    document.getElementById('exportButtons').style.display = 'flex';
  },

  // ===== TAB 3: QUICK MENU =====

  async loadQuickMenuData() {
    // Populate material select
    const materialSelect = document.getElementById('quickMaterialSelect');
    materialSelect.innerHTML = '<option value="">Chọn vật liệu...</option>';

    this.materials.forEach(material => {
      const option = document.createElement('option');
      option.value = material.id;
      option.textContent = `${material.name} (${material.category})`;
      materialSelect.appendChild(option);
    });

    // Set default values
    document.getElementById('quickWidthCm').value = '30';
    document.getElementById('quickHeightCm').value = '40';
  },

  async quickCalculate(formulaId) {
    const materialId = document.getElementById('quickMaterialSelect').value;
    const widthCm = document.getElementById('quickWidthCm').value;
    const heightCm = document.getElementById('quickHeightCm').value;

    if (!materialId || !widthCm || !heightCm) {
      LaserCncAPI.showError('Vui lòng chọn vật liệu và nhập kích thước');
      return;
    }

    // Validate numeric inputs
    if (isNaN(parseFloat(widthCm)) || isNaN(parseFloat(heightCm))) {
      LaserCncAPI.showError('Kích thước phải là số hợp lệ');
      return;
    }

    const data = {
      formula_id: formulaId,
      material_id: materialId,
      width_cm: parseFloat(widthCm),
      height_cm: parseFloat(heightCm)
    };

    // Disable all quick calculate buttons
    const quickButtons = document.querySelectorAll('#quick-menu .btn-secondary');
    quickButtons.forEach(btn => btn.disabled = true);

    // Find the clicked button and show loading
    const clickedBtn = event.target.closest('.btn-secondary');
    const originalHtml = clickedBtn.innerHTML;
    clickedBtn.innerHTML = '<div class="loading" style="display: inline-block; margin-right: 8px;"></div> Đang tính...';

    try {
      const result = await LaserCncAPI.quickCalculate(data);
      this.renderQuickResult(result);
    } catch (error) {
      LaserCncAPI.showError(`Không thể tính giá: ${error.message}`);
    } finally {
      // Restore buttons
      quickButtons.forEach(btn => btn.disabled = false);
      clickedBtn.innerHTML = originalHtml;
    }
  },

  renderQuickResult(result) {
    const container = document.getElementById('quickResult');

    const html = `
      <div class="result-card">
        <div class="result-title">${result.formula_name || 'Kết quả tính giá nhanh'}</div>

        <div class="result-item">
          <span class="result-label">Vật liệu:</span>
          <span class="result-value">${result.material.name}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Kích thước:</span>
          <span class="result-value">${result.dimensions.width_cm} × ${result.dimensions.height_cm} cm</span>
        </div>

        <div class="result-item">
          <span class="result-label">Diện tích:</span>
          <span class="result-value">${LaserCncAPI.formatArea(result.dimensions.area_m2)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Tổng chi phí:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.total_cost)}</span>
        </div>

        <div class="result-item">
          <span class="result-label">Lợi nhuận:</span>
          <span class="result-value">${result.pricing.profit_margin_pct}%</span>
        </div>

        <div class="result-total">
          <span class="result-label">Giá bán cho khách:</span>
          <span class="result-value">${LaserCncAPI.formatCurrency(result.pricing.customer_price)}</span>
        </div>

        <div style="margin-top: 12px; font-size: 12px; color: var(--text2);">
          <i>Đã lưu vào lịch sử tính giá</i>
        </div>
      </div>
    `;

    container.innerHTML = html;
    container.style.display = 'block';
  },

  // ===== TAB 4: HISTORY =====

  async loadHistory() {
    const container = document.getElementById('historyTableContainer');
    container.innerHTML = '<div class="loading" style="margin: 40px auto;"></div>';

    try {
      this.priceHistory = await LaserCncAPI.getPriceHistory();
      this.renderHistoryTable();
    } catch (error) {
      container.innerHTML = `
        <div class="alert alert-error">
          Không thể tải lịch sử tính giá: ${error.message}
        </div>
      `;
    }
  },

  renderHistoryTable() {
    const container = document.getElementById('historyTableContainer');

    if (this.priceHistory.length === 0) {
      container.innerHTML = `
        <div class="alert">
          Chưa có lịch sử tính giá nào.
        </div>
      `;
      return;
    }

    let tableHtml = `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Vật liệu</th>
              <th>Kích thước</th>
              <th>Diện tích</th>
              <th>Chi phí</th>
              <th>Giá bán</th>
            </tr>
          </thead>
          <tbody>
    `;

    this.priceHistory.forEach(record => {
      const date = new Date(record.created_at);
      const timeStr = date.toLocaleString('vi-VN');

      tableHtml += `
        <tr>
          <td>${timeStr}</td>
          <td>${record.material_name} (${record.category})</td>
          <td>${record.width_cm}×${record.height_cm} cm</td>
          <td>${LaserCncAPI.formatArea(record.area_m2)}</td>
          <td>${LaserCncAPI.formatCurrency(record.calculated_price)}</td>
          <td>${LaserCncAPI.formatCurrency(record.customer_price)}</td>
        </tr>
      `;
    });

    tableHtml += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = tableHtml;
  },

  async refreshHistory() {
    await this.loadHistory();
  },

  // ===== EXPORT FUNCTIONS =====

  async exportToPDF() {
    const resultContainer = document.getElementById('calculationResult');
    if (!resultContainer || resultContainer.style.display === 'none') {
      LaserCncAPI.showError('Không có kết quả nào để xuất');
      return;
    }

    try {
      // Get current calculation data
      const materialSelect = document.getElementById('materialSelect');
      const widthCm = document.getElementById('widthCm').value;
      const heightCm = document.getElementById('heightCm').value;
      const sides = document.getElementById('sidesSelect').value;
      const lamination = document.getElementById('laminationSelect').value;
      const cuttingType = document.getElementById('cuttingTypeSelect').value;
      const surfaceTreatment = document.getElementById('surfaceTreatmentSelect').value;

      const material = this.materials.find(m => m.id == materialSelect.value);
      if (!material) {
        LaserCncAPI.showError('Không tìm thấy thông tin vật liệu');
        return;
      }

      // Create PDF content
      const date = new Date().toLocaleString('vi-VN');
      const areaM2 = (widthCm * heightCm) / 10000;

      const pdfContent = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; border-bottom: 2px solid #c9a84c; padding-bottom: 10px; }
              .header { text-align: center; margin-bottom: 30px; }
              .info { margin-bottom: 20px; }
              .info-row { display: flex; margin-bottom: 8px; }
              .label { font-weight: bold; width: 200px; }
              .value { flex: 1; }
              .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              .table th { background-color: #f5f5f5; }
              .total { font-weight: bold; font-size: 18px; color: #c9a84c; margin-top: 20px; }
              .footer { margin-top: 40px; font-size: 12px; color: #666; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>BÁO GIÁ CẮT/KHẮC LASER/CNC</h1>
              <p>Ngày xuất: ${date}</p>
            </div>

            <div class="info">
              <div class="info-row">
                <div class="label">Vật liệu:</div>
                <div class="value">${material.name} (${material.category})</div>
              </div>
              <div class="info-row">
                <div class="label">Kích thước:</div>
                <div class="value">${widthCm} × ${heightCm} cm = ${areaM2.toFixed(4)} m²</div>
              </div>
              <div class="info-row">
                <div class="label">Số mặt:</div>
                <div class="value">${sides} mặt</div>
              </div>
              <div class="info-row">
                <div class="label">Cán màng:</div>
                <div class="value">${lamination === 'true' ? 'Có' : 'Không'}</div>
              </div>
              <div class="info-row">
                <div class="label">Loại cắt:</div>
                <div class="value">${cuttingType}</div>
              </div>
              <div class="info-row">
                <div class="label">Xử lý bề mặt:</div>
                <div class="value">${surfaceTreatment === 'true' ? 'Có' : 'Không'}</div>
              </div>
            </div>

            <table class="table">
              <thead>
                <tr>
                  <th>Hạng mục</th>
                  <th>Đơn vị</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Vật liệu (${material.name})</td>
                  <td>${areaM2.toFixed(4)} m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.price_per_m2)}/m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.price_per_m2 * areaM2)}</td>
                </tr>
                <tr>
                  <td>Cắt laser/CNC</td>
                  <td>${areaM2.toFixed(4)} m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.cutting_price_per_m2)}/m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.cutting_price_per_m2 * areaM2)}</td>
                </tr>
                ${lamination === 'true' ? `
                <tr>
                  <td>Cán màng bảo vệ</td>
                  <td>1 lần</td>
                  <td>50,000 VND</td>
                  <td>50,000 VND</td>
                </tr>
                ` : ''}
                ${surfaceTreatment === 'true' ? `
                <tr>
                  <td>Xử lý bề mặt</td>
                  <td>1 lần</td>
                  <td>100,000 VND</td>
                  <td>100,000 VND</td>
                </tr>
                ` : ''}
                ${sides === '2' ? `
                <tr>
                  <td>Cắt mặt thứ 2</td>
                  <td>${areaM2.toFixed(4)} m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.price_per_m2)}/m²</td>
                  <td>${LaserCncAPI.formatCurrency(material.price_per_m2 * areaM2)}</td>
                </tr>
                ` : ''}
              </tbody>
            </table>

            <div class="total">
              TỔNG CỘNG: ${LaserCncAPI.formatCurrency(material.selling_price_per_m2 * areaM2 * (sides === '2' ? 2 : 1))}
            </div>

            <div class="footer">
              <p>Báo giá có hiệu lực trong 7 ngày kể từ ngày xuất</p>
              <p>CNT Technology Solution - ĐT: 0908 447 247</p>
            </div>
          </body>
        </html>
      `;

      // Open print dialog for PDF
      const printWindow = window.open('', '_blank');
      printWindow.document.write(pdfContent);
      printWindow.document.close();
      printWindow.focus();

      // Wait a bit then print
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);

      LaserCncAPI.showSuccess('Đang mở cửa sổ in PDF...');

    } catch (error) {
      LaserCncAPI.showError(`Không thể xuất PDF: ${error.message}`);
    }
  },

  async exportToExcel() {
    const resultContainer = document.getElementById('calculationResult');
    if (!resultContainer || resultContainer.style.display === 'none') {
      LaserCncAPI.showError('Không có kết quả nào để xuất');
      return;
    }

    try {
      // Get current calculation data
      const materialSelect = document.getElementById('materialSelect');
      const widthCm = document.getElementById('widthCm').value;
      const heightCm = document.getElementById('heightCm').value;
      const sides = document.getElementById('sidesSelect').value;
      const lamination = document.getElementById('laminationSelect').value;
      const cuttingType = document.getElementById('cuttingTypeSelect').value;
      const surfaceTreatment = document.getElementById('surfaceTreatmentSelect').value;

      const material = this.materials.find(m => m.id == materialSelect.value);
      if (!material) {
        LaserCncAPI.showError('Không tìm thấy thông tin vật liệu');
        return;
      }

      const date = new Date().toLocaleString('vi-VN');
      const areaM2 = (widthCm * heightCm) / 10000;

      // Create CSV content
      const csvContent = [
        ['BÁO GIÁ CẮT/KHẮC LASER/CNC', '', '', ''],
        ['Ngày xuất:', date, '', ''],
        ['', '', '', ''],
        ['Thông tin sản phẩm', '', '', ''],
        ['Vật liệu:', `${material.name} (${material.category})`, '', ''],
        ['Kích thước:', `${widthCm} × ${heightCm} cm`, 'Diện tích:', `${areaM2.toFixed(4)} m²`],
        ['Số mặt:', `${sides} mặt`, 'Cán màng:', lamination === 'true' ? 'Có' : 'Không'],
        ['Loại cắt:', cuttingType, 'Xử lý bề mặt:', surfaceTreatment === 'true' ? 'Có' : 'Không'],
        ['', '', '', ''],
        ['Chi tiết báo giá', '', '', ''],
        ['Hạng mục', 'Đơn vị', 'Đơn giá', 'Thành tiền'],
        ['Vật liệu', `${areaM2.toFixed(4)} m²`, `${material.price_per_m2}`, `${material.price_per_m2 * areaM2}`],
        ['Cắt laser/CNC', `${areaM2.toFixed(4)} m²`, `${material.cutting_price_per_m2}`, `${material.cutting_price_per_m2 * areaM2}`]
      ];

      // Add optional items
      if (lamination === 'true') {
        csvContent.push(['Cán màng bảo vệ', '1 lần', '50000', '50000']);
      }
      if (surfaceTreatment === 'true') {
        csvContent.push(['Xử lý bề mặt', '1 lần', '100000', '100000']);
      }
      if (sides === '2') {
        csvContent.push(['Cắt mặt thứ 2', `${areaM2.toFixed(4)} m²`, `${material.price_per_m2}`, `${material.price_per_m2 * areaM2}`]);
      }

      csvContent.push(
        ['', '', '', ''],
        ['', '', 'TỔNG CỘNG:', `${material.selling_price_per_m2 * areaM2 * (sides === '2' ? 2 : 1)}`],
        ['', '', '', ''],
        ['Ghi chú:', 'Báo giá có hiệu lực trong 7 ngày kể từ ngày xuất', '', ''],
        ['', 'CNT Technology Solution - ĐT: 0908 447 247', '', '']
      );

      // Convert to CSV string
      const csvString = csvContent.map(row =>
        row.map(cell => `"${cell}"`).join(',')
      ).join('\n');

      // Create download link
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bao-gia-laser-cnc-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      LaserCncAPI.showSuccess('Đã xuất file Excel thành công');

    } catch (error) {
      LaserCncAPI.showError(`Không thể xuất Excel: ${error.message}`);
    }
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  LaserCncApp.init();
});

// Export for use in HTML
window.LaserCncApp = LaserCncApp;
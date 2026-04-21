// API wrapper
const API_BASE = '/api';
let authToken = localStorage.getItem('token');

const api = {
  async request(method, path, data = null) {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (authToken) {
      options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}${path}`, options);
    const json = await response.json();

    if (!response.ok) {
      throw new Error(json.error || 'Request failed');
    }

    return json;
  },

  get(path) {
    return this.request('GET', path);
  },

  post(path, data) {
    return this.request('POST', path, data);
  },

  patch(path, data) {
    return this.request('PATCH', path, data);
  },

  delete(path) {
    return this.request('DELETE', path);
  }
};

// Auth helpers
const auth = {
  login(username, password) {
    return api.post('/auth/login', { username, password }).then(data => {
      authToken = data.token;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    });
  },

  logout() {
    authToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return api.post('/auth/logout');
  },

  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated() {
    return !!authToken;
  }
};

// Router
const router = {
  currentPage: null,

  navigate(page) {
    this.currentPage = page;
    this.render();
  },

  render() {
    const app = document.getElementById('app');

    if (!auth.isAuthenticated() && this.currentPage !== 'login') {
      this.renderLogin();
      return;
    }

    switch (this.currentPage) {
      case 'login':
        this.renderLogin();
        break;
      case 'templates':
        this.renderTemplates();
        break;
      case 'materials':
        this.renderMaterials();
        break;
      case 'paper-sizes':
        this.renderPaperSizes();
        break;
      case 'customers':
        this.renderCustomers();
        break;
      case 'orders':
        this.renderOrders();
        break;
      case 'order-detail':
        this.renderOrderDetail();
        break;
      case 'dashboard':
      default:
        this.renderDashboard();
        break;
    }
  },

  renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-gray-100">
        <div class="bg-white p-8 rounded-lg shadow-md w-96">
          <h1 class="text-2xl font-bold mb-6 text-center">CNT Label System</h1>
          <form id="loginForm" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Username</label>
              <input type="text" id="username" class="w-full px-3 py-2 border rounded" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Password</label>
              <input type="password" id="password" class="w-full px-3 py-2 border rounded" required>
            </div>
            <div id="loginError" class="text-red-600 text-sm hidden"></div>
            <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
              Đăng nhập
            </button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      const errorDiv = document.getElementById('loginError');

      try {
        await auth.login(username, password);
        router.navigate('dashboard');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  renderNav() {
    const user = auth.getUser();
    return `
      <nav class="bg-white shadow-sm">
        <div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 class="text-xl font-bold">CNT Label System</h1>
          <div class="flex items-center gap-6">
            <a href="#" onclick="router.navigate('dashboard'); return false;" class="text-gray-700 hover:text-blue-600">Dashboard</a>
            <a href="#" onclick="router.navigate('orders'); return false;" class="text-gray-700 hover:text-blue-600">Đơn hàng</a>
            <a href="#" onclick="router.navigate('templates'); return false;" class="text-gray-700 hover:text-blue-600">Mẫu tem</a>
            <a href="#" onclick="router.navigate('materials'); return false;" class="text-gray-700 hover:text-blue-600">Chất liệu</a>
            <a href="#" onclick="router.navigate('paper-sizes'); return false;" class="text-gray-700 hover:text-blue-600">Khổ giấy</a>
            <a href="#" onclick="router.navigate('customers'); return false;" class="text-gray-700 hover:text-blue-600">Khách hàng</a>
            <span class="text-sm text-gray-600">${user.name} (${user.role})</span>
            <button id="logoutBtn" class="text-sm text-red-600 hover:text-red-700">Đăng xuất</button>
          </div>
        </div>
      </nav>
    `;
  },

  renderDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <h2 class="text-2xl font-bold mb-4">Dashboard</h2>
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-bold mb-4">Tiến độ dự án</h3>
            <div class="space-y-3">
              <div class="flex items-center">
                <span class="text-green-600 mr-2">✅</span>
                <span class="font-medium">Phase 0:</span>
                <span class="ml-2 text-gray-600">Foundation (DB, auth, login)</span>
              </div>
              <div class="flex items-center">
                <span class="text-green-600 mr-2">✅</span>
                <span class="font-medium">Phase 1:</span>
                <span class="ml-2 text-gray-600">Catalog (mẫu tem, khổ giấy, cấu hình)</span>
              </div>
              <div class="flex items-center">
                <span class="text-green-600 mr-2">✅</span>
                <span class="font-medium">Phase 2:</span>
                <span class="ml-2 text-gray-600">Orders (đơn hàng + dòng hàng)</span>
              </div>
              <div class="flex items-center">
                <span class="text-green-600 mr-2">✅</span>
                <span class="font-medium">Phase 2.1:</span>
                <span class="ml-2 text-gray-600">Complete UI Forms</span>
              </div>
              <div class="flex items-center">
                <span class="text-green-600 mr-2">✅</span>
                <span class="font-medium">Phase 3:</span>
                <span class="ml-2 text-gray-600">Production Update (in/bế/giao)</span>
              </div>
              <div class="flex items-center">
                <span class="text-gray-400 mr-2">⏳</span>
                <span class="font-medium">Phase 4:</span>
                <span class="ml-2 text-gray-600">Files (upload Corel/PDF)</span>
              </div>
              <div class="flex items-center">
                <span class="text-gray-400 mr-2">⏳</span>
                <span class="font-medium">Phase 5:</span>
                <span class="ml-2 text-gray-600">Dashboard + Reports</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });
  },

  async renderTemplates() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Mẫu tem</h2>
            <button id="addBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Thêm mẫu tem</button>
          </div>
          <div id="templatesList" class="bg-white rounded-lg shadow">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    document.getElementById('addBtn').addEventListener('click', () => {
      this.showTemplateForm();
    });

    try {
      const templates = await api.get('/label-templates');
      const listDiv = document.getElementById('templatesList');

      if (templates.length === 0) {
        listDiv.innerHTML = '<div class="p-4 text-center text-gray-500">Chưa có mẫu tem nào</div>';
        return;
      }

      listDiv.innerHTML = `
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Tên mẫu</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Sản phẩm</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Mã KiotViet</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Kích thước</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Chất liệu</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${templates.map(t => `
              <tr>
                <td class="px-4 py-3 text-sm">${t.template_name}</td>
                <td class="px-4 py-3 text-sm">${t.product_name || '-'}</td>
                <td class="px-4 py-3 text-sm">${t.kiotviet_item_code || '-'}</td>
                <td class="px-4 py-3 text-sm">${t.size_label || '-'}</td>
                <td class="px-4 py-3 text-sm">${t.material_type || '-'}</td>
                <td class="px-4 py-3 text-sm">
                  <button onclick="router.showTemplateForm(${t.id})" class="text-blue-600 hover:text-blue-700 mr-2">Sửa</button>
                  <button onclick="router.viewConfigs(${t.id})" class="text-green-600 hover:text-green-700">Cấu hình</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      document.getElementById('templatesList').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  showTemplateForm(id = null) {
    this.showTemplateFormModal(id);
  },

  async showTemplateFormModal(templateId = null) {
    let template = null;
    if (templateId) {
      template = await api.get(`/label-templates/${templateId}`);
    }

    // Load materials for dropdown
    const materials = await api.get('/materials');

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">${templateId ? 'Sửa mẫu tem' : 'Thêm mẫu tem mới'}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="templateForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Tên mẫu tem *</label>
            <input type="text" id="template_name" class="w-full px-3 py-2 border rounded" value="${template?.template_name || ''}" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Tên sản phẩm</label>
            <input type="text" id="product_name" class="w-full px-3 py-2 border rounded" value="${template?.product_name || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Mã KiotViet</label>
            <input type="text" id="kiotviet_item_code" class="w-full px-3 py-2 border rounded" value="${template?.kiotviet_item_code || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Kích thước nhãn</label>
            <input type="text" id="size_label" class="w-full px-3 py-2 border rounded" value="${template?.size_label || ''}" placeholder="Ví dụ: 50x30mm">
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Chiều rộng (mm)</label>
              <input type="number" id="width_mm" class="w-full px-3 py-2 border rounded" value="${template?.width_mm || ''}" step="0.01">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Chiều cao (mm)</label>
              <input type="number" id="height_mm" class="w-full px-3 py-2 border rounded" value="${template?.height_mm || ''}" step="0.01">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Chất liệu</label>
            <select id="material_id" class="w-full px-3 py-2 border rounded">
              <option value="">-- Chọn chất liệu --</option>
              ${materials.map(m => `
                <option value="${m.id}" ${template?.material_id === m.id ? 'selected' : ''}>${m.name}</option>
              `).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="note" class="w-full px-3 py-2 border rounded" rows="3">${template?.note || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">${templateId ? 'Cập nhật' : 'Tạo mẫu'}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('templateForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const materialId = document.getElementById('material_id').value;

      const data = {
        template_name: document.getElementById('template_name').value,
        product_name: document.getElementById('product_name').value || null,
        kiotviet_item_code: document.getElementById('kiotviet_item_code').value || null,
        size_label: document.getElementById('size_label').value || null,
        width_mm: parseFloat(document.getElementById('width_mm').value) || null,
        height_mm: parseFloat(document.getElementById('height_mm').value) || null,
        material_id: materialId ? parseInt(materialId) : null,
        note: document.getElementById('note').value || null
      };

      try {
        if (templateId) {
          await api.patch(`/label-templates/${templateId}`, data);
        } else {
          await api.post('/label-templates', data);
        }
        closeModal();
        this.navigate('templates');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  viewConfigs(templateId) {
    this.showConfigsModal(templateId);
  },

  async showConfigsModal(templateId) {
    const template = await api.get(`/label-templates/${templateId}`);
    const configs = await api.get(`/template-configs?template_id=${templateId}`);

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">Cấu hình: ${template.template_name}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <div class="p-6">
          <div class="mb-4 flex justify-between items-center">
            <p class="text-sm text-gray-600">Quản lý cấu hình khổ giấy cho mẫu tem này</p>
            <button id="addConfigBtn" class="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">+ Thêm cấu hình</button>
          </div>
          <div id="configsList">
            ${configs.length === 0 ? '<div class="text-center text-gray-500 py-4">Chưa có cấu hình nào</div>' : `
              <table class="w-full">
                <thead class="bg-gray-50 border-b">
                  <tr>
                    <th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Khổ giấy</th>
                    <th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Kích thước</th>
                    <th class="px-4 py-2 text-right text-sm font-medium text-gray-700">Số tem/tờ</th>
                    <th class="px-4 py-2 text-center text-sm font-medium text-gray-700">Active</th>
                    <th class="px-4 py-2 text-left text-sm font-medium text-gray-700">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  ${configs.map(c => `
                    <tr>
                      <td class="px-4 py-2 text-sm font-medium">${c.paper_size_name}</td>
                      <td class="px-4 py-2 text-sm">${c.width_mm} × ${c.height_mm} mm</td>
                      <td class="px-4 py-2 text-sm text-right">${c.labels_per_sheet}</td>
                      <td class="px-4 py-2 text-center text-sm">${c.is_active_version ? '✓' : ''}</td>
                      <td class="px-4 py-2 text-sm">
                        <button onclick="router.editConfig(${c.id}, ${templateId})" class="text-blue-600 hover:text-blue-700 mr-2">Sửa</button>
                        <button onclick="router.deleteConfig(${c.id}, ${templateId})" class="text-red-600 hover:text-red-700">Xóa</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('addConfigBtn').addEventListener('click', () => {
      closeModal();
      this.showConfigForm(templateId);
    });
  },

  async showConfigForm(templateId, configId = null) {
    const template = await api.get(`/label-templates/${templateId}`);
    const paperSizes = await api.get('/paper-sizes');

    let config = null;
    if (configId) {
      config = await api.get(`/template-configs/${configId}`);
    }

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">${configId ? 'Sửa cấu hình' : 'Thêm cấu hình mới'}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="configForm" class="p-6 space-y-4">
          <div class="bg-gray-50 p-3 rounded">
            <div class="text-sm font-medium">Mẫu tem: ${template.template_name}</div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Khổ giấy *</label>
            <select id="paper_size_id" class="w-full px-3 py-2 border rounded" required ${configId ? 'disabled' : ''}>
              <option value="">-- Chọn khổ giấy --</option>
              ${paperSizes.map(p => `
                <option value="${p.id}" ${config?.paper_size_id === p.id ? 'selected' : ''}>
                  ${p.name} (${p.width_mm} × ${p.height_mm} mm)
                </option>
              `).join('')}
            </select>
            ${configId ? '<div class="text-xs text-gray-500 mt-1">Không thể thay đổi khổ giấy khi sửa</div>' : ''}
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Số tem trên 1 tờ *</label>
            <input type="number" id="labels_per_sheet" class="w-full px-3 py-2 border rounded" value="${config?.labels_per_sheet || ''}" min="1" required>
          </div>
          <div>
            <label class="flex items-center">
              <input type="checkbox" id="is_active_version" class="mr-2" ${config?.is_active_version !== false ? 'checked' : ''}>
              <span class="text-sm">Đánh dấu là phiên bản đang dùng</span>
            </label>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="note" class="w-full px-3 py-2 border rounded" rows="2">${config?.note || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">${configId ? 'Cập nhật' : 'Tạo cấu hình'}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('configForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const data = {
        label_template_id: templateId,
        paper_size_id: parseInt(document.getElementById('paper_size_id').value),
        labels_per_sheet: parseInt(document.getElementById('labels_per_sheet').value),
        is_active_version: document.getElementById('is_active_version').checked,
        note: document.getElementById('note').value || null
      };

      try {
        if (configId) {
          await api.patch(`/template-configs/${configId}`, data);
        } else {
          await api.post('/template-configs', data);
        }
        closeModal();
        this.showConfigsModal(templateId);
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async editConfig(configId, templateId) {
    this.showConfigForm(templateId, configId);
  },

  async deleteConfig(configId, templateId) {
    if (!confirm('Xác nhận xóa cấu hình này?')) {
      return;
    }

    try {
      await api.delete(`/template-configs/${configId}`);
      this.showConfigsModal(templateId);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  },

  async renderPaperSizes() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Khổ giấy</h2>
            <button id="addBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Thêm khổ giấy</button>
          </div>
          <div id="paperSizesList" class="bg-white rounded-lg shadow">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    document.getElementById('addBtn').addEventListener('click', () => {
      this.showPaperSizeForm();
    });

    try {
      const paperSizes = await api.get('/paper-sizes');
      const listDiv = document.getElementById('paperSizesList');

      listDiv.innerHTML = `
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Tên</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Kích thước (mm)</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Phổ biến</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Ghi chú</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${paperSizes.map(p => `
              <tr>
                <td class="px-4 py-3 text-sm font-medium">${p.name}</td>
                <td class="px-4 py-3 text-sm">${p.width_mm} × ${p.height_mm}</td>
                <td class="px-4 py-3 text-sm">${p.is_common ? '✓' : ''}</td>
                <td class="px-4 py-3 text-sm">${p.note || '-'}</td>
                <td class="px-4 py-3 text-sm">
                  <button onclick="router.showPaperSizeForm(${p.id})" class="text-blue-600 hover:text-blue-700">Sửa</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      document.getElementById('paperSizesList').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  async showPaperSizeForm(paperId = null) {
    let paperSize = null;
    if (paperId) {
      paperSize = await api.get(`/paper-sizes/${paperId}`);
    }

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">${paperId ? 'Sửa khổ giấy' : 'Thêm khổ giấy mới'}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="paperSizeForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Tên khổ giấy *</label>
            <input type="text" id="name" class="w-full px-3 py-2 border rounded" value="${paperSize?.name || ''}" placeholder="Ví dụ: 32x45" required>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Chiều rộng (mm) *</label>
              <input type="number" id="width_mm" class="w-full px-3 py-2 border rounded" value="${paperSize?.width_mm || ''}" step="0.01" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Chiều cao (mm) *</label>
              <input type="number" id="height_mm" class="w-full px-3 py-2 border rounded" value="${paperSize?.height_mm || ''}" step="0.01" required>
            </div>
          </div>
          <div>
            <label class="flex items-center">
              <input type="checkbox" id="is_common" class="mr-2" ${paperSize?.is_common ? 'checked' : ''}>
              <span class="text-sm">Đánh dấu là khổ giấy phổ biến</span>
            </label>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="note" class="w-full px-3 py-2 border rounded" rows="2">${paperSize?.note || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">${paperId ? 'Cập nhật' : 'Tạo khổ giấy'}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('paperSizeForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const data = {
        name: document.getElementById('name').value,
        width_mm: parseFloat(document.getElementById('width_mm').value),
        height_mm: parseFloat(document.getElementById('height_mm').value),
        is_common: document.getElementById('is_common').checked,
        note: document.getElementById('note').value || null
      };

      try {
        if (paperId) {
          await api.patch(`/paper-sizes/${paperId}`, data);
        } else {
          await api.post('/paper-sizes', data);
        }
        closeModal();
        this.navigate('paper-sizes');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async renderOrders() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Đơn hàng</h2>
            <button id="createOrderBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Tạo đơn hàng</button>
          </div>
          <div id="ordersList" class="bg-white rounded-lg shadow">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    document.getElementById('createOrderBtn').addEventListener('click', () => {
      this.showCreateOrderForm();
    });

    try {
      const orders = await api.get('/orders');
      const listDiv = document.getElementById('ordersList');

      if (orders.length === 0) {
        listDiv.innerHTML = '<div class="p-4 text-center text-gray-500">Chưa có đơn hàng nào</div>';
        return;
      }

      listDiv.innerHTML = `
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Mã đơn</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Khách hàng</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Ngày đặt</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Ngày giao</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Trạng thái</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Số dòng</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${orders.map(o => `
              <tr>
                <td class="px-4 py-3 text-sm font-medium">${o.order_code}</td>
                <td class="px-4 py-3 text-sm">${o.customer_name}</td>
                <td class="px-4 py-3 text-sm">${new Date(o.order_date).toLocaleDateString('vi-VN')}</td>
                <td class="px-4 py-3 text-sm">${o.delivery_date ? new Date(o.delivery_date).toLocaleDateString('vi-VN') : '-'}</td>
                <td class="px-4 py-3 text-sm">
                  <span class="px-2 py-1 text-xs rounded ${o.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                    ${o.status}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">${o.items_count}</td>
                <td class="px-4 py-3 text-sm">
                  <button onclick="router.viewOrder(${o.id})" class="text-blue-600 hover:text-blue-700">Chi tiết</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      document.getElementById('ordersList').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  viewOrder(orderId) {
    this.currentOrderId = orderId;
    this.navigate('order-detail');
  },

  async renderOrderDetail() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="mb-4">
            <button onclick="router.navigate('orders')" class="text-blue-600 hover:text-blue-700">← Quay lại danh sách</button>
          </div>
          <div id="orderDetail">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    try {
      const order = await api.get(`/orders/${this.currentOrderId}`);
      const detailDiv = document.getElementById('orderDetail');

      detailDiv.innerHTML = `
        <div class="bg-white rounded-lg shadow p-6 mb-6">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-2xl font-bold">${order.order_code}</h2>
            ${order.status === 'draft' ? `
              <button id="deleteOrderBtn" class="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                Xóa đơn hàng
              </button>
            ` : ''}
          </div>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div><span class="font-medium">Khách hàng:</span> ${order.customer_name}</div>
            <div><span class="font-medium">Ngày đặt:</span> ${new Date(order.order_date).toLocaleDateString('vi-VN')}</div>
            <div><span class="font-medium">Ngày giao:</span> ${order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('vi-VN') : '-'}</div>
            <div><span class="font-medium">Trạng thái:</span> ${order.status}</div>
            <div class="col-span-2"><span class="font-medium">Ghi chú:</span> ${order.note || '-'}</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow">
          <div class="p-4 border-b flex justify-between items-center">
            <h3 class="text-lg font-bold">Dòng hàng</h3>
            <button id="addItemBtn" class="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">+ Thêm dòng</button>
          </div>
          ${order.items.length === 0 ? '<div class="p-4 text-center text-gray-500">Chưa có dòng hàng nào</div>' : `
            <table class="w-full">
              <thead class="bg-gray-50 border-b">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Mẫu tem</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Khổ giấy</th>
                  <th class="px-4 py-3 text-right text-sm font-medium text-gray-700">Số lượng</th>
                  <th class="px-4 py-3 text-right text-sm font-medium text-gray-700">Số tờ</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-700">Tiến độ</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-700">Trạng thái</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                ${order.items.map(item => {
                  const printPct = Math.round((item.printed_qty / item.ordered_qty) * 100);
                  const cutPct = Math.round((item.cut_qty / item.ordered_qty) * 100);
                  const deliverPct = Math.round((item.delivered_qty / item.ordered_qty) * 100);

                  let statusColor = 'bg-gray-100 text-gray-700';
                  let statusText = 'Chờ xử lý';
                  if (item.status === 'completed') {
                    statusColor = 'bg-green-100 text-green-700';
                    statusText = 'Hoàn thành';
                  } else if (item.status === 'delivering') {
                    statusColor = 'bg-blue-100 text-blue-700';
                    statusText = 'Đang giao';
                  } else if (item.status === 'cutting') {
                    statusColor = 'bg-yellow-100 text-yellow-700';
                    statusText = 'Đang bế';
                  } else if (item.status === 'printing') {
                    statusColor = 'bg-purple-100 text-purple-700';
                    statusText = 'Đang in';
                  }

                  return `
                  <tr>
                    <td class="px-4 py-3 text-sm">
                      <div class="font-medium">${item.template_name}</div>
                      <div class="text-xs text-gray-500">${item.size_label} - ${item.material_type}</div>
                    </td>
                    <td class="px-4 py-3 text-sm">${item.paper_size_name}<br><span class="text-xs text-gray-500">${item.labels_per_sheet} tem/tờ</span></td>
                    <td class="px-4 py-3 text-sm text-right font-medium">${item.ordered_qty.toLocaleString()}</td>
                    <td class="px-4 py-3 text-sm text-right text-gray-600">${item.sheets_needed} tờ</td>
                    <td class="px-4 py-3 text-sm">
                      <div class="space-y-1">
                        <div class="flex items-center justify-between text-xs">
                          <span class="text-purple-600">In:</span>
                          <span class="font-medium">${item.printed_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()} (${printPct}%)</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-1.5">
                          <div class="bg-purple-600 h-1.5 rounded-full" style="width: ${printPct}%"></div>
                        </div>
                        <div class="flex items-center justify-between text-xs">
                          <span class="text-yellow-600">Bế:</span>
                          <span class="font-medium">${item.cut_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()} (${cutPct}%)</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-1.5">
                          <div class="bg-yellow-600 h-1.5 rounded-full" style="width: ${cutPct}%"></div>
                        </div>
                        <div class="flex items-center justify-between text-xs">
                          <span class="text-blue-600">Giao:</span>
                          <span class="font-medium">${item.delivered_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()} (${deliverPct}%)</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-1.5">
                          <div class="bg-blue-600 h-1.5 rounded-full" style="width: ${deliverPct}%"></div>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <span class="px-2 py-1 text-xs rounded-full ${statusColor}">${statusText}</span>
                    </td>
                    <td class="px-4 py-3 text-sm">
                      <button onclick="router.showProductionUpdateForm(${item.id}, ${order.id})" class="text-green-600 hover:text-green-700 text-xs mr-2">Cập nhật</button>
                      <button onclick="router.showEditItemForm(${item.id}, ${order.id})" class="text-blue-600 hover:text-blue-700 text-xs mr-2">Sửa</button>
                      <button onclick="router.deleteItem(${item.id}, ${order.id})" class="text-red-600 hover:text-red-700 text-xs">Xóa</button>
                    </td>
                  </tr>
                `;
                }).join('')}
              </tbody>
            </table>
          `}
        </div>
      `;

      document.getElementById('addItemBtn').addEventListener('click', () => {
        this.showAddItemForm(order.id);
      });

      // Add delete order button event listener if exists
      const deleteBtn = document.getElementById('deleteOrderBtn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
          this.deleteOrder(order.id);
        });
      }
    } catch (err) {
      document.getElementById('orderDetail').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  async showCreateOrderForm() {
    const [customers, templates] = await Promise.all([
      api.get('/customers'),
      api.get('/label-templates')
    ]);

    // Generate order code: DH-YYYYMMDD-XXX
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    const orderCode = `DH-${dateStr}-001`; // Backend sẽ tự tăng số XXX

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl my-8 mx-4">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">Tạo đơn hàng mới</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="createOrderForm" class="p-6 space-y-6">
          <!-- Thông tin đơn hàng -->
          <div class="border-b pb-4">
            <h4 class="font-medium mb-3">Thông tin đơn hàng</h4>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Mã đơn (tự động)</label>
                <input type="text" id="order_code" class="w-full px-3 py-2 border rounded bg-gray-50" value="${orderCode}" readonly>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Khách hàng *</label>
                <select id="customer_id" class="w-full px-3 py-2 border rounded" required>
                  <option value="">-- Chọn khách hàng --</option>
                  ${customers.map(c => `<option value="${c.id}">${c.name} ${c.code ? '(' + c.code + ')' : ''}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Ngày đặt *</label>
                <input type="date" id="order_date" class="w-full px-3 py-2 border rounded" value="${today.toISOString().split('T')[0]}" required>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Ngày giao *</label>
                <input type="date" id="delivery_date" class="w-full px-3 py-2 border rounded" required>
              </div>
            </div>
            <div class="mt-4">
              <label class="block text-sm font-medium mb-1">Ghi chú</label>
              <textarea id="note" class="w-full px-3 py-2 border rounded" rows="2"></textarea>
            </div>
          </div>

          <!-- Dòng hàng -->
          <div>
            <h4 class="font-medium mb-3">Dòng hàng (bắt buộc ít nhất 1 dòng) *</h4>
            <div id="itemsContainer" class="space-y-4">
              <!-- Item 1 -->
              <div class="border rounded p-4 item-row">
                <div class="flex justify-between items-center mb-3">
                  <span class="font-medium text-sm">Dòng hàng #1</span>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-medium mb-1">Mẫu tem *</label>
                    <select class="template-select w-full px-2 py-1.5 border rounded text-sm" required>
                      <option value="">-- Chọn mẫu tem --</option>
                      ${templates.map(t => `<option value="${t.id}">${t.template_name}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-medium mb-1">Cấu hình (khổ giấy) *</label>
                    <select class="config-select w-full px-2 py-1.5 border rounded text-sm" required disabled>
                      <option value="">-- Chọn mẫu tem trước --</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-medium mb-1">Số lượng tem *</label>
                    <input type="number" class="qty-input w-full px-2 py-1.5 border rounded text-sm" min="1" required>
                  </div>
                  <div>
                    <label class="block text-xs font-medium mb-1">Số tờ cần in</label>
                    <input type="text" class="sheets-display w-full px-2 py-1.5 border rounded bg-gray-50 text-sm" readonly value="0">
                  </div>
                  <div class="col-span-2">
                    <label class="block text-xs font-medium mb-1">Ghi chú</label>
                    <input type="text" class="item-note w-full px-2 py-1.5 border rounded text-sm">
                  </div>
                </div>
              </div>
            </div>
            <button type="button" id="addMoreItemBtn" class="mt-3 text-sm text-blue-600 hover:text-blue-700">+ Thêm dòng hàng</button>
          </div>

          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end border-t pt-4">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Tạo đơn hàng</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    let itemCount = 1;
    const itemsContainer = document.getElementById('itemsContainer');

    // Setup first item
    setupItemRow(itemsContainer.querySelector('.item-row'));

    // Add more items
    document.getElementById('addMoreItemBtn').addEventListener('click', () => {
      itemCount++;
      const newItem = document.createElement('div');
      newItem.className = 'border rounded p-4 item-row';
      newItem.innerHTML = `
        <div class="flex justify-between items-center mb-3">
          <span class="font-medium text-sm">Dòng hàng #${itemCount}</span>
          <button type="button" class="remove-item text-red-600 hover:text-red-700 text-sm">Xóa</button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium mb-1">Mẫu tem *</label>
            <select class="template-select w-full px-2 py-1.5 border rounded text-sm" required>
              <option value="">-- Chọn mẫu tem --</option>
              ${templates.map(t => `<option value="${t.id}">${t.template_name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">Cấu hình (khổ giấy) *</label>
            <select class="config-select w-full px-2 py-1.5 border rounded text-sm" required disabled>
              <option value="">-- Chọn mẫu tem trước --</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">Số lượng tem *</label>
            <input type="number" class="qty-input w-full px-2 py-1.5 border rounded text-sm" min="1" required>
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">Số tờ cần in</label>
            <input type="text" class="sheets-display w-full px-2 py-1.5 border rounded bg-gray-50 text-sm" readonly value="0">
          </div>
          <div class="col-span-2">
            <label class="block text-xs font-medium mb-1">Ghi chú</label>
            <input type="text" class="item-note w-full px-2 py-1.5 border rounded text-sm">
          </div>
        </div>
      `;
      itemsContainer.appendChild(newItem);
      setupItemRow(newItem);

      newItem.querySelector('.remove-item').addEventListener('click', () => {
        newItem.remove();
      });
    });

    function setupItemRow(row) {
      const templateSelect = row.querySelector('.template-select');
      const configSelect = row.querySelector('.config-select');
      const qtyInput = row.querySelector('.qty-input');
      const sheetsDisplay = row.querySelector('.sheets-display');

      let configs = [];
      let selectedConfig = null;

      templateSelect.addEventListener('change', async (e) => {
        const templateId = e.target.value;
        if (!templateId) {
          configSelect.disabled = true;
          configSelect.innerHTML = '<option value="">-- Chọn mẫu tem trước --</option>';
          return;
        }

        try {
          configs = await api.get(`/template-configs/template/${templateId}`);
          if (configs.length === 0) {
            configSelect.innerHTML = '<option value="">-- Chưa có cấu hình --</option>';
            configSelect.disabled = true;
            return;
          }

          configSelect.disabled = false;
          configSelect.innerHTML = '<option value="">-- Chọn cấu hình --</option>' +
            configs.map(c => `<option value="${c.id}">${c.paper_size_name} (${c.labels_per_sheet} tem/tờ)</option>`).join('');
        } catch (err) {
          console.error('Load configs error:', err);
        }
      });

      configSelect.addEventListener('change', (e) => {
        const configId = parseInt(e.target.value);
        selectedConfig = configs.find(c => c.id === configId);
        calculateSheets();
      });

      qtyInput.addEventListener('input', calculateSheets);

      function calculateSheets() {
        const qty = parseInt(qtyInput.value) || 0;
        if (selectedConfig && qty > 0) {
          const sheets = Math.ceil(qty / selectedConfig.labels_per_sheet);
          sheetsDisplay.value = sheets.toLocaleString();
        } else {
          sheetsDisplay.value = '0';
        }
      }
    }

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('createOrderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      // Collect items
      const itemRows = document.querySelectorAll('.item-row');
      const items = [];

      for (const row of itemRows) {
        const configId = parseInt(row.querySelector('.config-select').value);
        const qty = parseInt(row.querySelector('.qty-input').value);
        const note = row.querySelector('.item-note').value;

        if (!configId || !qty) {
          errorDiv.textContent = 'Vui lòng điền đầy đủ thông tin cho tất cả dòng hàng';
          errorDiv.classList.remove('hidden');
          return;
        }

        items.push({
          label_template_paper_config_id: configId,
          ordered_qty: qty,
          note: note || null
        });
      }

      if (items.length === 0) {
        errorDiv.textContent = 'Phải có ít nhất 1 dòng hàng';
        errorDiv.classList.remove('hidden');
        return;
      }

      try {
        const order = await api.post('/orders', {
          order_code: document.getElementById('order_code').value,
          customer_id: parseInt(document.getElementById('customer_id').value),
          order_date: document.getElementById('order_date').value,
          delivery_date: document.getElementById('delivery_date').value,
          note: document.getElementById('note').value || null,
          items: items
        });

        closeModal();
        this.viewOrder(order.id);
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async showAddItemForm(orderId) {
    const [templates, paperSizes] = await Promise.all([
      api.get('/label-templates'),
      api.get('/paper-sizes')
    ]);

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">Thêm dòng hàng</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="addItemForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Mẫu tem *</label>
            <select id="template_id" class="w-full px-3 py-2 border rounded" required>
              <option value="">-- Chọn mẫu tem --</option>
              ${templates.map(t => `<option value="${t.id}">${t.template_name} (${t.size_label})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Khổ giấy *</label>
            <select id="paper_size_id" class="w-full px-3 py-2 border rounded" required disabled>
              <option value="">-- Chọn mẫu tem trước --</option>
            </select>
          </div>
          <div id="configInfo" class="text-sm text-gray-600 hidden">
            <span id="labelsPerSheet"></span>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Số lượng tem *</label>
            <input type="number" id="ordered_qty" class="w-full px-3 py-2 border rounded" min="1" required>
          </div>
          <div id="sheetsInfo" class="text-sm font-medium text-blue-600 hidden">
            Số tờ cần in: <span id="sheetsNeeded">0</span> tờ
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="item_note" class="w-full px-3 py-2 border rounded" rows="2"></textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Thêm</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    let configs = [];
    let selectedConfig = null;

    // Load configs khi chọn mẫu tem
    document.getElementById('template_id').addEventListener('change', async (e) => {
      const templateId = e.target.value;
      const paperSizeSelect = document.getElementById('paper_size_id');

      if (!templateId) {
        paperSizeSelect.disabled = true;
        paperSizeSelect.innerHTML = '<option value="">-- Chọn mẫu tem trước --</option>';
        return;
      }

      try {
        configs = await api.get(`/template-configs/template/${templateId}`);

        if (configs.length === 0) {
          paperSizeSelect.innerHTML = '<option value="">-- Chưa có cấu hình --</option>';
          paperSizeSelect.disabled = true;
          return;
        }

        paperSizeSelect.disabled = false;
        paperSizeSelect.innerHTML = '<option value="">-- Chọn khổ giấy --</option>' +
          configs.map(c => `<option value="${c.id}">${c.paper_size_name} (${c.labels_per_sheet} tem/tờ)</option>`).join('');
      } catch (err) {
        console.error('Load configs error:', err);
      }
    });

    // Hiển thị thông tin config khi chọn khổ giấy
    document.getElementById('paper_size_id').addEventListener('change', (e) => {
      const configId = e.target.value;
      selectedConfig = configs.find(c => c.id == configId);

      if (selectedConfig) {
        document.getElementById('configInfo').classList.remove('hidden');
        document.getElementById('labelsPerSheet').textContent = `${selectedConfig.labels_per_sheet} tem/tờ`;
        calculateSheets();
      } else {
        document.getElementById('configInfo').classList.add('hidden');
        document.getElementById('sheetsInfo').classList.add('hidden');
      }
    });

    // Tính số tờ khi nhập số lượng
    document.getElementById('ordered_qty').addEventListener('input', calculateSheets);

    function calculateSheets() {
      const qty = parseInt(document.getElementById('ordered_qty').value) || 0;
      if (selectedConfig && qty > 0) {
        const sheets = Math.ceil(qty / selectedConfig.labels_per_sheet);
        document.getElementById('sheetsNeeded').textContent = sheets.toLocaleString();
        document.getElementById('sheetsInfo').classList.remove('hidden');
      } else {
        document.getElementById('sheetsInfo').classList.add('hidden');
      }
    }

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('addItemForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const configId = document.getElementById('paper_size_id').value;
      const orderedQty = parseInt(document.getElementById('ordered_qty').value);

      if (!configId) {
        errorDiv.textContent = 'Vui lòng chọn khổ giấy';
        errorDiv.classList.remove('hidden');
        return;
      }

      if (orderedQty <= 0) {
        errorDiv.textContent = 'Số lượng phải lớn hơn 0';
        errorDiv.classList.remove('hidden');
        return;
      }

      try {
        await api.post('/order-items', {
          order_id: orderId,
          label_template_paper_config_id: parseInt(configId),
          ordered_qty: orderedQty,
          note: document.getElementById('item_note').value
        });

        closeModal();
        this.viewOrder(orderId);
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async showEditItemForm(itemId, orderId) {
    const item = await api.get(`/order-items/${itemId}`);

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">Sửa dòng hàng</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="editItemForm" class="p-6 space-y-4">
          <div class="text-sm text-gray-600 mb-4">
            <div class="font-medium">${item.template_name}</div>
            <div>${item.paper_size_name} (${item.labels_per_sheet} tem/tờ)</div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Số lượng tem *</label>
            <input type="number" id="ordered_qty" class="w-full px-3 py-2 border rounded" min="1" value="${item.ordered_qty}" required>
          </div>
          <div id="sheetsInfo" class="text-sm font-medium text-blue-600">
            Số tờ cần in: <span id="sheetsNeeded">${item.sheets_needed}</span> tờ
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="item_note" class="w-full px-3 py-2 border rounded" rows="2">${item.note || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Lưu</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    // Tính số tờ khi thay đổi số lượng
    document.getElementById('ordered_qty').addEventListener('input', (e) => {
      const qty = parseInt(e.target.value) || 0;
      if (qty > 0) {
        const sheets = Math.ceil(qty / item.labels_per_sheet);
        document.getElementById('sheetsNeeded').textContent = sheets.toLocaleString();
      }
    });

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('editItemForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const orderedQty = parseInt(document.getElementById('ordered_qty').value);

      if (orderedQty <= 0) {
        errorDiv.textContent = 'Số lượng phải lớn hơn 0';
        errorDiv.classList.remove('hidden');
        return;
      }

      try {
        await api.patch(`/order-items/${itemId}`, {
          ordered_qty: orderedQty,
          note: document.getElementById('item_note').value
        });

        closeModal();
        this.viewOrder(orderId);
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async deleteItem(itemId, orderId) {
    if (!confirm('Xác nhận xóa dòng hàng này?')) {
      return;
    }

    try {
      await api.delete(`/order-items/${itemId}`);
      this.viewOrder(orderId);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  },

  async deleteOrder(orderId) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6 border-b">
          <h3 class="text-xl font-bold text-red-600">Xóa đơn hàng</h3>
        </div>
        <div class="p-6">
          <p class="mb-4 text-gray-700">Bạn có chắc chắn muốn xóa đơn hàng này?</p>
          <label class="block mb-2 text-sm font-medium">Lý do xóa <span class="text-red-600">*</span></label>
          <textarea id="deleteReason" rows="3" class="w-full px-3 py-2 border rounded" placeholder="Nhập lý do xóa đơn hàng..." required></textarea>
          <p class="text-xs text-gray-500 mt-1">Lý do xóa là bắt buộc</p>
        </div>
        <div class="p-6 border-t flex justify-end gap-2">
          <button id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-100">Hủy</button>
          <button id="confirmDeleteBtn" class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Xóa đơn hàng</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const reasonInput = document.getElementById('deleteReason');
    const cancelBtn = document.getElementById('cancelBtn');
    const confirmBtn = document.getElementById('confirmDeleteBtn');

    cancelBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    confirmBtn.addEventListener('click', async () => {
      const reason = reasonInput.value.trim();

      if (!reason) {
        alert('Vui lòng nhập lý do xóa đơn hàng');
        reasonInput.focus();
        return;
      }

      try {
        await api.delete(`/orders/${orderId}`, { reason });
        document.body.removeChild(modal);
        alert('Đã xóa đơn hàng thành công');
        this.navigate('orders');
      } catch (err) {
        alert('Lỗi: ' + err.message);
      }
    });
  },

  async showProductionUpdateForm(itemId, orderId) {
    // Lấy thông tin item hiện tại
    const item = await api.get(`/order-items/${itemId}`);

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">Cập nhật tiến độ sản xuất</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <div class="p-6">
          <!-- Thông tin dòng hàng -->
          <div class="bg-gray-50 p-4 rounded mb-6">
            <div class="font-medium mb-2">${item.template_name}</div>
            <div class="text-sm text-gray-600 space-y-1">
              <div>Khổ giấy: ${item.paper_size_name} (${item.labels_per_sheet} tem/tờ)</div>
              <div>Số lượng đặt: <span class="font-medium">${item.ordered_qty.toLocaleString()}</span></div>
            </div>
          </div>

          <!-- Tiến độ hiện tại -->
          <div class="mb-6">
            <h4 class="font-medium mb-3">Tiến độ hiện tại:</h4>
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-sm text-purple-600">Đã in:</span>
                <span class="font-medium">${item.printed_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()}</span>
                <span class="text-xs text-gray-500">Còn lại: ${(item.ordered_qty - item.printed_qty).toLocaleString()}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-yellow-600">Đã bế:</span>
                <span class="font-medium">${item.cut_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()}</span>
                <span class="text-xs text-gray-500">Còn lại: ${(item.ordered_qty - item.cut_qty).toLocaleString()}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-blue-600">Đã giao:</span>
                <span class="font-medium">${item.delivered_qty.toLocaleString()} / ${item.ordered_qty.toLocaleString()}</span>
                <span class="text-xs text-gray-500">Còn lại: ${(item.ordered_qty - item.delivered_qty).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <!-- Form cập nhật -->
          <form id="productionUpdateForm" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Công đoạn *</label>
              <select id="action_type" class="w-full px-3 py-2 border rounded" required>
                <option value="">-- Chọn công đoạn --</option>
                <option value="print">In</option>
                <option value="cut">Bế</option>
                <option value="deliver">Giao hàng</option>
              </select>
            </div>

            <!-- Chọn cách nhập -->
            <div>
              <label class="block text-sm font-medium mb-2">Cách nhập *</label>
              <div class="flex gap-4">
                <label class="flex items-center">
                  <input type="radio" name="input_mode" value="quantity" class="mr-2" checked>
                  <span class="text-sm">Nhập theo số lượng tem</span>
                </label>
                <label class="flex items-center">
                  <input type="radio" name="input_mode" value="sheets" class="mr-2">
                  <span class="text-sm">Nhập theo số tờ</span>
                </label>
              </div>
            </div>

            <!-- Input số lượng tem -->
            <div id="quantityInput">
              <label class="block text-sm font-medium mb-1">Số lượng tem *</label>
              <input type="number" id="quantity" class="w-full px-3 py-2 border rounded" min="1" required>
              <div class="text-xs text-gray-500 mt-1">Nhập số lượng tem cần cộng thêm vào công đoạn</div>
            </div>

            <!-- Input số tờ -->
            <div id="sheetsInput" class="hidden">
              <label class="block text-sm font-medium mb-1">Số tờ *</label>
              <input type="number" id="sheets" class="w-full px-3 py-2 border rounded" min="1">
              <div class="text-xs text-gray-500 mt-1">
                Nhập số tờ (1 tờ = ${item.labels_per_sheet} tem)
              </div>
              <div id="convertedQty" class="text-sm text-blue-600 mt-2 hidden">
                Tương đương: <span id="convertedQtyValue" class="font-medium"></span> tem
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Ghi chú</label>
              <textarea id="update_note" class="w-full px-3 py-2 border rounded" rows="2"></textarea>
            </div>
            <div id="formError" class="text-red-600 text-sm hidden"></div>
            <div class="flex gap-2 justify-end">
              <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
              <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Cập nhật</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Toggle input mode
    const quantityInput = document.getElementById('quantityInput');
    const sheetsInput = document.getElementById('sheetsInput');
    const quantityField = document.getElementById('quantity');
    const sheetsField = document.getElementById('sheets');
    const convertedQtyDiv = document.getElementById('convertedQty');
    const convertedQtyValue = document.getElementById('convertedQtyValue');

    document.querySelectorAll('input[name="input_mode"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        if (e.target.value === 'quantity') {
          quantityInput.classList.remove('hidden');
          sheetsInput.classList.add('hidden');
          quantityField.required = true;
          sheetsField.required = false;
          sheetsField.value = '';
          convertedQtyDiv.classList.add('hidden');
        } else {
          quantityInput.classList.add('hidden');
          sheetsInput.classList.remove('hidden');
          quantityField.required = false;
          sheetsField.required = true;
          quantityField.value = '';
        }
      });
    });

    // Calculate converted quantity when sheets input changes
    sheetsField.addEventListener('input', (e) => {
      const sheets = parseInt(e.target.value) || 0;
      if (sheets > 0) {
        const qty = sheets * item.labels_per_sheet;
        convertedQtyValue.textContent = qty.toLocaleString();
        convertedQtyDiv.classList.remove('hidden');
      } else {
        convertedQtyDiv.classList.add('hidden');
      }
    });

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('productionUpdateForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const actionType = document.getElementById('action_type').value;
      const inputMode = document.querySelector('input[name="input_mode"]:checked').value;

      let quantity;
      if (inputMode === 'quantity') {
        quantity = parseInt(document.getElementById('quantity').value);
      } else {
        const sheets = parseInt(document.getElementById('sheets').value);
        if (!sheets || sheets <= 0) {
          errorDiv.textContent = 'Vui lòng nhập số tờ hợp lệ';
          errorDiv.classList.remove('hidden');
          return;
        }
        quantity = sheets * item.labels_per_sheet;
      }

      if (!actionType) {
        errorDiv.textContent = 'Vui lòng chọn công đoạn';
        errorDiv.classList.remove('hidden');
        return;
      }

      if (quantity <= 0) {
        errorDiv.textContent = 'Số lượng phải lớn hơn 0';
        errorDiv.classList.remove('hidden');
        return;
      }

      try {
        await api.post('/production-logs', {
          order_item_id: itemId,
          action_type: actionType,
          quantity: quantity,
          note: document.getElementById('update_note').value
        });

        closeModal();
        this.viewOrder(orderId);
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async renderMaterials() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Chất liệu</h2>
            <button id="addBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Thêm chất liệu</button>
          </div>
          <div id="materialsList" class="bg-white rounded-lg shadow">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    document.getElementById('addBtn').addEventListener('click', () => {
      this.showMaterialForm();
    });

    try {
      const materials = await api.get('/materials');
      const listDiv = document.getElementById('materialsList');

      if (materials.length === 0) {
        listDiv.innerHTML = '<div class="p-4 text-center text-gray-500">Chưa có chất liệu nào</div>';
        return;
      }

      listDiv.innerHTML = `
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Tên chất liệu</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Mô tả</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${materials.map(m => `
              <tr>
                <td class="px-4 py-3 text-sm font-medium">${m.name}</td>
                <td class="px-4 py-3 text-sm">${m.description || '-'}</td>
                <td class="px-4 py-3 text-sm">
                  <button onclick="router.showMaterialForm(${m.id})" class="text-blue-600 hover:text-blue-700 mr-2">Sửa</button>
                  <button onclick="router.deleteMaterial(${m.id})" class="text-red-600 hover:text-red-700">Xóa</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      document.getElementById('materialsList').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  async showMaterialForm(materialId = null) {
    let material = null;
    if (materialId) {
      material = await api.get(`/materials/${materialId}`);
    }

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">${materialId ? 'Sửa chất liệu' : 'Thêm chất liệu mới'}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="materialForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Tên chất liệu *</label>
            <input type="text" id="name" class="w-full px-3 py-2 border rounded" value="${material?.name || ''}" placeholder="Ví dụ: Decal bóng, Giấy kraft" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Mô tả</label>
            <textarea id="description" class="w-full px-3 py-2 border rounded" rows="3">${material?.description || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">${materialId ? 'Cập nhật' : 'Tạo'}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('materialForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const data = {
        name: document.getElementById('name').value,
        description: document.getElementById('description').value || null
      };

      try {
        if (materialId) {
          await api.patch(`/materials/${materialId}`, data);
        } else {
          await api.post('/materials', data);
        }
        closeModal();
        this.navigate('materials');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async deleteMaterial(materialId) {
    if (!confirm('Xác nhận xóa chất liệu này?')) {
      return;
    }

    try {
      await api.delete(`/materials/${materialId}`);
      this.navigate('materials');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  },

  async renderCustomers() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gray-100">
        ${this.renderNav()}
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Khách hàng</h2>
            <button id="addBtn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Thêm khách hàng</button>
          </div>
          <div id="customersList" class="bg-white rounded-lg shadow">
            <div class="p-4 text-center text-gray-500">Đang tải...</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await auth.logout();
      router.navigate('login');
    });

    document.getElementById('addBtn').addEventListener('click', () => {
      this.showCustomerForm();
    });

    try {
      const customers = await api.get('/customers');
      const listDiv = document.getElementById('customersList');

      if (customers.length === 0) {
        listDiv.innerHTML = '<div class="p-4 text-center text-gray-500">Chưa có khách hàng nào</div>';
        return;
      }

      listDiv.innerHTML = `
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Tên khách hàng</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Mã</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Ghi chú</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${customers.map(c => `
              <tr>
                <td class="px-4 py-3 text-sm font-medium">${c.name}</td>
                <td class="px-4 py-3 text-sm">${c.code || '-'}</td>
                <td class="px-4 py-3 text-sm">${c.note || '-'}</td>
                <td class="px-4 py-3 text-sm">
                  <button onclick="router.showCustomerForm(${c.id})" class="text-blue-600 hover:text-blue-700 mr-2">Sửa</button>
                  <button onclick="router.deleteCustomer(${c.id})" class="text-red-600 hover:text-red-700">Xóa</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      document.getElementById('customersList').innerHTML = `<div class="p-4 text-center text-red-600">${err.message}</div>`;
    }
  },

  async showCustomerForm(customerId = null) {
    let customer = null;
    if (customerId) {
      customer = await api.get(`/customers/${customerId}`);
    }

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b flex justify-between items-center">
          <h3 class="text-xl font-bold">${customerId ? 'Sửa khách hàng' : 'Thêm khách hàng mới'}</h3>
          <button id="closeModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>
        <form id="customerForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Tên khách hàng *</label>
            <input type="text" id="name" class="w-full px-3 py-2 border rounded" value="${customer?.name || ''}" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Mã khách hàng</label>
            <input type="text" id="code" class="w-full px-3 py-2 border rounded" value="${customer?.code || ''}" placeholder="Ví dụ: VIP001">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea id="note" class="w-full px-3 py-2 border rounded" rows="3">${customer?.note || ''}</textarea>
          </div>
          <div id="formError" class="text-red-600 text-sm hidden"></div>
          <div class="flex gap-2 justify-end">
            <button type="button" id="cancelBtn" class="px-4 py-2 border rounded hover:bg-gray-50">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">${customerId ? 'Cập nhật' : 'Tạo'}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    document.getElementById('customerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorDiv = document.getElementById('formError');

      const data = {
        name: document.getElementById('name').value,
        code: document.getElementById('code').value || null,
        note: document.getElementById('note').value || null
      };

      try {
        if (customerId) {
          await api.patch(`/customers/${customerId}`, data);
        } else {
          await api.post('/customers', data);
        }
        closeModal();
        this.navigate('customers');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      }
    });
  },

  async deleteCustomer(customerId) {
    if (!confirm('Xác nhận xóa khách hàng này?')) {
      return;
    }

    try {
      await api.delete(`/customers/${customerId}`);
      this.navigate('customers');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  }
};

// Init
document.addEventListener('DOMContentLoaded', () => {
  router.navigate(auth.isAuthenticated() ? 'dashboard' : 'login');
});

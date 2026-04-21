/**
 * Laser/CNC API Wrapper
 * Giao tiếp với backend API cho module tính giá laser/CNC
 */

const LaserCncAPI = {
  // Base URL
  baseUrl: '/api/laser-materials',

  // Helper function for API calls
  async _request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    };

    const mergedOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(url, mergedOptions);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  },

  // ===== MATERIALS MANAGEMENT =====

  /**
   * Lấy danh sách tất cả vật liệu
   */
  async getAllMaterials() {
    return this._request('/');
  },

  /**
   * Lấy thông tin vật liệu theo ID
   */
  async getMaterialById(id) {
    return this._request(`/${id}`);
  },

  /**
   * Tạo vật liệu mới
   */
  async createMaterial(data) {
    return this._request('/', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * Cập nhật vật liệu
   */
  async updateMaterial(id, data) {
    return this._request(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  /**
   * Xóa vật liệu
   */
  async deleteMaterial(id) {
    return this._request(`/${id}`, {
      method: 'DELETE'
    });
  },

  // ===== PRODUCTION OPTIONS =====

  /**
   * Lấy danh sách tất cả tùy chọn sản xuất
   */
  async getAllProductionOptions() {
    return this._request('/options');
  },

  /**
   * Lấy tùy chọn sản xuất theo loại
   */
  async getProductionOptionsByType(type) {
    return this._request(`/options/${type}`);
  },

  // ===== PRICE CALCULATION =====

  /**
   * Tính giá cơ bản (chỉ diện tích)
   */
  async calculatePrice(materialId, areaM2) {
    return this._request('/calculate', {
      method: 'POST',
      body: JSON.stringify({ material_id: materialId, area_m2: areaM2 })
    });
  },

  /**
   * Tính giá chi tiết với tùy chọn sản xuất
   */
  async calculateDetailedPrice(data) {
    return this._request('/calculate-detailed', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * Tính giá nhanh từ menu
   */
  async quickCalculate(data) {
    return this._request('/quick-calc', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // ===== HISTORY =====

  /**
   * Lấy lịch sử tính giá
   */
  async getPriceHistory(limit = 50) {
    return this._request(`/history?limit=${limit}`);
  },

  // ===== UTILITIES =====

  /**
   * Format số tiền VND
   */
  formatCurrency(amount) {
    if (amount === null || amount === undefined) return '0';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  },

  /**
   * Format số với 2 chữ số thập phân
   */
  formatNumber(num) {
    if (num === null || num === undefined) return '0';
    return new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  },

  /**
   * Format diện tích m²
   */
  formatArea(areaM2) {
    if (areaM2 === null || areaM2 === undefined) return '0';
    return `${this.formatNumber(areaM2)} m²`;
  },

  /**
   * Hiển thị thông báo lỗi
   */
  showError(message) {
    alert(`Lỗi: ${message}`);
  },

  /**
   * Hiển thị thông báo thành công
   */
  showSuccess(message) {
    alert(`Thành công: ${message}`);
  },

  /**
   * Kiểm tra xem user có phải admin không
   */
  isAdmin() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.role === 'admin';
  }
};

// Export for use in other files
window.LaserCncAPI = LaserCncAPI;
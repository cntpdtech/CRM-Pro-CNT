// API Configuration
const API_BASE = '/api';
const token = localStorage.getItem('token');

if (!token) {
  window.location.href = '/login.html';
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
let pricingMaterials = [];
let pricingProducts = [];
let fixedPrices = [];
let currentView = 'materials'; // materials, products, services, recipes, calculator, fixed-prices

// Load all data
async function loadAllData() {
  try {
    const [materialsRes, productsRes, pricesRes, servicesRes, recipesRes] = await Promise.all([
      apiCall(`${API_BASE}/pricing-materials`),
      apiCall(`${API_BASE}/pricing-products`),
      apiCall(`${API_BASE}/pricing-fixed-prices`),
      apiCall(`${API_BASE}/pricing-services`),
      apiCall(`${API_BASE}/pricing-recipes`)
    ]);

    pricingMaterials = Array.isArray(materialsRes) ? materialsRes : [];
    pricingProducts = Array.isArray(productsRes) ? productsRes : [];
    fixedPrices = Array.isArray(pricesRes) ? pricesRes : [];
    pricingServices = Array.isArray(servicesRes) ? servicesRes : [];
    pricingRecipes = Array.isArray(recipesRes) ? recipesRes : [];

    return true;
  } catch (error) {
    console.error('Load data error:', error);
    alert('Không thể tải dữ liệu');
    return false;
  }
}

// Pricing Materials API
async function createPricingMaterial(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-materials`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Create material error:', error);
    alert('Không thể tạo vật tư');
    return null;
  }
}

async function updatePricingMaterial(id, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-materials/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update material error:', error);
    alert('Không thể cập nhật vật tư');
    return null;
  }
}

async function deletePricingMaterial(id) {
  try {
    await apiCall(`${API_BASE}/pricing-materials/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete material error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa vật tư';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

// Pricing Products API
async function createPricingProduct(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-products`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Create product error:', error);
    alert('Không thể tạo sản phẩm');
    return null;
  }
}

async function updatePricingProduct(id, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update product error:', error);
    alert('Không thể cập nhật sản phẩm');
    return null;
  }
}

async function deletePricingProduct(id) {
  try {
    await apiCall(`${API_BASE}/pricing-products/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete product error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa sản phẩm';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

async function getProductMaterials(productId) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-products/${productId}/materials`);
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Get product materials error:', error);
    return [];
  }
}

async function linkProductMaterial(productId, materialId) {
  try {
    await apiCall(`${API_BASE}/pricing-products/${productId}/materials`, {
      method: 'POST',
      body: JSON.stringify({ material_id: materialId })
    });
    return true;
  } catch (error) {
    console.error('Link material error:', error);
    alert('Không thể liên kết vật tư');
    return false;
  }
}

async function unlinkProductMaterial(productId, materialId) {
  try {
    await apiCall(`${API_BASE}/pricing-products/${productId}/materials`, {
      method: 'DELETE',
      body: JSON.stringify({ material_id: materialId })
    });
    return true;
  } catch (error) {
    console.error('Unlink material error:', error);
    alert('Không thể hủy liên kết vật tư');
    return false;
  }
}

async function getProductsByMaterial(materialId) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-products/by-material/${materialId}`);
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Get products by material error:', error);
    return [];
  }
}

// Pricing Calculator API
async function calculatePricing(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-calculator/calculate`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Calculate pricing error:', error);
    alert(error.message || 'Không thể tính giá');
    return null;
  }
}

// Fixed Prices API
async function createFixedPrice(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-fixed-prices`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Create fixed price error:', error);
    alert('Không thể lưu giá cố định');
    return null;
  }
}

async function updateFixedPrice(id, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-fixed-prices/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update fixed price error:', error);
    alert('Không thể cập nhật giá cố định');
    return null;
  }
}

async function deleteFixedPrice(id) {
  try {
    await apiCall(`${API_BASE}/pricing-fixed-prices/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete fixed price error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa giá cố định';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

async function lookupFixedPrice(productId, materialId, widthCm, heightCm, quantity) {
  try {
    const params = new URLSearchParams({
      product_id: productId,
      material_id: materialId,
      width_cm: widthCm,
      height_cm: heightCm,
      quantity: quantity || 1
    });
    const result = await apiCall(`${API_BASE}/pricing-fixed-prices/lookup?${params}`);
    return result;
  } catch (error) {
    // 404 is expected when no fixed price exists
    if (error.message.includes('No fixed price found')) {
      return null;
    }
    console.error('Lookup fixed price error:', error);
    return null;
  }
}

// Format number with thousand separator
function formatNumber(num) {
  return num.toLocaleString('vi-VN');
}

// Format currency
function formatCurrency(num) {
  return num.toLocaleString('vi-VN') + ' đ';
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN');
}

// Global state for new entities
let pricingServices = [];
let pricingRecipes = [];

// Pricing Services API
async function loadPricingServices() {
  try {
    const result = await apiCall(`${API_BASE}/pricing-services`);
    pricingServices = Array.isArray(result) ? result : [];
    return pricingServices;
  } catch (error) {
    console.error('Load services error:', error);
    return [];
  }
}

async function createPricingService(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-services`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Create service error:', error);
    alert('Không thể tạo dịch vụ');
    return null;
  }
}

async function updatePricingService(id, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update service error:', error);
    alert('Không thể cập nhật dịch vụ');
    return null;
  }
}

async function deletePricingService(id) {
  try {
    await apiCall(`${API_BASE}/pricing-services/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete service error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa dịch vụ';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

// Pricing Recipes API
async function loadPricingRecipes() {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes`);
    pricingRecipes = Array.isArray(result) ? result : [];
    return pricingRecipes;
  } catch (error) {
    console.error('Load recipes error:', error);
    return [];
  }
}

async function getPricingRecipe(id) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes/${id}`);
    return result;
  } catch (error) {
    console.error('Get recipe error:', error);
    return null;
  }
}

async function createPricingRecipe(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Create recipe error:', error);
    alert('Không thể tạo công thức');
    return null;
  }
}

async function updatePricingRecipe(id, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update recipe error:', error);
    alert('Không thể cập nhật công thức');
    return null;
  }
}

async function deletePricingRecipe(id) {
  try {
    await apiCall(`${API_BASE}/pricing-recipes/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete recipe error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa công thức';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

// Recipe Steps API
async function getRecipeSteps(recipeId) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes/${recipeId}/steps`);
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Get recipe steps error:', error);
    return [];
  }
}

async function addRecipeStep(recipeId, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes/${recipeId}/steps`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Add recipe step error:', error);
    alert('Không thể thêm bước');
    return null;
  }
}

async function updateRecipeStep(recipeId, stepId, data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-recipes/${recipeId}/steps/${stepId}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Update recipe step error:', error);
    alert('Không thể cập nhật bước');
    return null;
  }
}

async function deleteRecipeStep(recipeId, stepId) {
  try {
    await apiCall(`${API_BASE}/pricing-recipes/${recipeId}/steps/${stepId}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete recipe step error:', error);
    // Hiển thị thông báo lỗi cụ thể từ server
    const errorMessage = error.message || 'Không thể xóa bước';
    alert(`Lỗi: ${errorMessage}`);
    return false;
  }
}

// BOM Calculator API
async function calculateBOMPricing(data) {
  try {
    const result = await apiCall(`${API_BASE}/pricing-bom-calculator/calculate`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (error) {
    console.error('Calculate BOM pricing error:', error);
    alert(error.message || 'Không thể tính giá');
    return null;
  }
}

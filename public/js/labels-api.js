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

  // Auto redirect to login if unauthorized
  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return;
  }

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'API request failed');
    error.code = data.code;
    error.linked_templates = data.linked_templates;
    throw error;
  }
  return data;
}

// Global state
let orders = [];
let customers = [];
let labelTemplates = [];
let paperSizes = [];
let materialsMaster = [];
let productsMaster = [];
let orderItems = [];
let currentView = 'orders'; // orders, templates, papers, production

// Load all data
async function loadAllData() {
  try {
    const [ordersRes, customersRes, templatesRes, papersRes, materialsRes, productsRes] = await Promise.all([
      apiCall(`${API_BASE}/orders`),
      apiCall(`${API_BASE}/customers`),
      apiCall(`${API_BASE}/label-templates`),
      apiCall(`${API_BASE}/paper-sizes`),
      apiCall(`${API_BASE}/materials`),
      apiCall(`${API_BASE}/pricing-products`)
    ]);

    // API returns data directly, not wrapped in { data: ... }
    orders = Array.isArray(ordersRes) ? ordersRes : [];
    customers = Array.isArray(customersRes) ? customersRes : [];
    labelTemplates = Array.isArray(templatesRes) ? templatesRes : [];
    paperSizes = Array.isArray(papersRes) ? papersRes : [];
    materialsMaster = Array.isArray(materialsRes) ? materialsRes : [];
    productsMaster = Array.isArray(productsRes) ? productsRes : [];

    // Auto-sync Product master from existing templates (legacy text data)
    const existingNames = new Set(productsMaster.map(p => (p.name || '').trim().toLowerCase()).filter(Boolean));
    const missingProducts = labelTemplates
      .filter(t => !t.product_id && (t.product_name || '').trim())
      .map(t => ({
        name: t.product_name.trim(),
        kiotviet_item_code: (t.kiotviet_item_code || '').trim() || null,
        size_label: (t.size_label || '').trim() || null,
        width_mm: t.width_mm ?? null,
        height_mm: t.height_mm ?? null,
        category: 'label',
        description: null
      }))
      .filter(p => {
        const key = p.name.toLowerCase();
        if (existingNames.has(key)) return false;
        existingNames.add(key);
        return true;
      });

    if (missingProducts.length > 0) {
      await Promise.all(missingProducts.map(p => createProductMaster(p).catch(() => null)));
      const refreshedProducts = await apiCall(`${API_BASE}/pricing-products`);
      productsMaster = Array.isArray(refreshedProducts) ? refreshedProducts : productsMaster;
    }

    return true;
  } catch (error) {
    console.error('Load data error:', error);
    alert('Không thể tải dữ liệu');
    return false;
  }
}

// Orders API
async function createOrder(orderData) {
  try {
    const result = await apiCall(`${API_BASE}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Create order error:', error);
    alert('Không thể tạo đơn hàng');
    return null;
  }
}

async function updateOrder(id, orderData) {
  try {
    const result = await apiCall(`${API_BASE}/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(orderData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Update order error:', error);
    alert('Không thể cập nhật đơn hàng');
    return null;
  }
}

async function deleteOrder(id) {
  try {
    await apiCall(`${API_BASE}/orders/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete order error:', error);
    alert('Không thể xóa đơn hàng');
    return false;
  }
}

// Order Items API
async function getOrderItems(orderId) {
  try {
    const result = await apiCall(`${API_BASE}/order-items/order/${orderId}`);
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Get order items error:', error);
    return [];
  }
}

async function addOrderItem(itemData) {
  try {
    const result = await apiCall(`${API_BASE}/order-items`, {
      method: 'POST',
      body: JSON.stringify(itemData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Add order item error:', error);
    alert('Không thể thêm hạng mục');
    return null;
  }
}

async function updateOrderItem(id, itemData) {
  try {
    const result = await apiCall(`${API_BASE}/order-items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(itemData)
    });
    return result;
  } catch (error) {
    console.error('Update order item error:', error);
    throw error;
  }
}

async function deleteOrderItem(id) {
  try {
    await apiCall(`${API_BASE}/order-items/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete order item error:', error);
    alert('Không thể xóa hạng mục');
    return false;
  }
}

// Customers API
async function createCustomer(customerData) {
  try {
    const result = await apiCall(`${API_BASE}/customers`, {
      method: 'POST',
      body: JSON.stringify(customerData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Create customer error:', error);
    alert('Không thể tạo khách hàng');
    return null;
  }
}

// Label Templates API
async function createLabelTemplate(templateData) {
  try {
    const result = await apiCall(`${API_BASE}/label-templates`, {
      method: 'POST',
      body: JSON.stringify(templateData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Create template error:', error);
    alert('Không thể tạo mẫu tem');
    return null;
  }
}

async function updateLabelTemplate(id, templateData) {
  try {
    const result = await apiCall(`${API_BASE}/label-templates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(templateData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Update template error:', error);
    alert('Không thể cập nhật mẫu tem');
    return null;
  }
}

async function deleteLabelTemplate(id) {
  try {
    await apiCall(`${API_BASE}/label-templates/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete template error:', error);
    alert('Không thể xóa mẫu tem');
    return false;
  }
}

// Paper Sizes API
async function createPaperSize(paperData) {
  try {
    const result = await apiCall(`${API_BASE}/paper-sizes`, {
      method: 'POST',
      body: JSON.stringify(paperData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Create paper size error:', error);
    alert('Không thể tạo khổ giấy');
    return null;
  }
}

async function updatePaperSize(id, paperData) {
  try {
    const result = await apiCall(`${API_BASE}/paper-sizes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(paperData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Update paper size error:', error);
    alert('Không thể cập nhật khổ giấy');
    return null;
  }
}

async function deletePaperSize(id) {
  try {
    await apiCall(`${API_BASE}/paper-sizes/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.error('Delete paper size error:', error);
    alert('Không thể xóa khổ giấy');
    return false;
  }
}

// Template Paper Configs API
async function getTemplateConfigs(templateId) {
  try {
    const result = await apiCall(`${API_BASE}/label-templates/${templateId}/configs`);
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Get template configs error:', error);
    return [];
  }
}

async function createTemplateConfig(configData) {
  try {
    const result = await apiCall(`${API_BASE}/label-template-paper-configs`, {
      method: 'POST',
      body: JSON.stringify(configData)
    });
    return result; // API returns data directly
  } catch (error) {
    console.error('Create config error:', error);
    alert('Không thể tạo cấu hình');
    return null;
  }
}

// Format number with thousand separator
function formatNumber(num) {
  return num.toLocaleString('en-US');
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN');
}

// ===== PRODUCTION LOGS API =====
async function getAllProductionLogs() {
  return apiCall(`${API_BASE}/production-logs`);
}

async function createProductionLog(data) {
  return apiCall(`${API_BASE}/production-logs`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

// ===== MATERIALS MASTER API =====
async function getAllMaterialsMaster() {
  return apiCall(`${API_BASE}/materials`);
}

async function createMaterialMaster(data) {
  return apiCall(`${API_BASE}/materials`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updateMaterialMaster(id, data) {
  return apiCall(`${API_BASE}/materials/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deleteMaterialMaster(id) {
  return apiCall(`${API_BASE}/materials/${id}`, {
    method: 'DELETE'
  });
}

// ===== PRODUCTS MASTER API =====
async function getAllProductsMaster() {
  return apiCall(`${API_BASE}/pricing-products`);
}

async function createProductMaster(data) {
  return apiCall(`${API_BASE}/pricing-products`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updateProductMaster(id, data) {
  return apiCall(`${API_BASE}/pricing-products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deleteProductMaster(id) {
  return apiCall(`${API_BASE}/pricing-products/${id}`, {
    method: 'DELETE'
  });
}

// ===== LABEL FILES API =====
async function uploadLabelFile(formData) {
  const response = await fetch(`${API_BASE}/label-files/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Upload failed');
  }
  return data;
}

async function getLabelFile(templateId, fileType) {
  return apiCall(`${API_BASE}/label-files/template/${templateId}/${fileType}`);
}

async function downloadLabelFile(fileId) {
  const response = await fetch(`${API_BASE}/label-files/download/${fileId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Download failed');
  }

  // Get filename from Content-Disposition header
  const contentDisposition = response.headers.get('Content-Disposition');
  let filename = 'download';
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    if (filenameMatch && filenameMatch[1]) {
      filename = filenameMatch[1].replace(/['"]/g, '');
    }
  }

  // Download file
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// ===== PRINT ORDERS API =====
async function createPrintOrder(data) {
  return apiCall(`${API_BASE}/print-orders`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function getPendingPrintOrders() {
  return apiCall(`${API_BASE}/print-orders/pending`);
}

async function getPrintOrdersByItem(itemId) {
  return apiCall(`${API_BASE}/print-orders/item/${itemId}`);
}

async function startPrinting(printOrderId) {
  return apiCall(`${API_BASE}/print-orders/${printOrderId}/start`, {
    method: 'POST'
  });
}

async function completePrintOrder(printOrderId, data) {
  return apiCall(`${API_BASE}/print-orders/${printOrderId}/complete`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function cancelPrintOrder(printOrderId, data) {
  return apiCall(`${API_BASE}/print-orders/${printOrderId}/cancel`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updatePrintOrder(printOrderId, data) {
  return apiCall(`${API_BASE}/print-orders/${printOrderId}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deletePrintOrder(printOrderId) {
  return apiCall(`${API_BASE}/print-orders/${printOrderId}`, {
    method: 'DELETE'
  });
}

// ===== TEMPLATE FILES API =====
async function getTemplateFiles(templateId) {
  return apiCall(`${API_BASE}/label-templates/${templateId}/files`);
}

async function uploadTemplateFile(templateId, fileType, file) {
  const formData = new FormData();
  formData.append('file_type', fileType);
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/label-templates/${templateId}/files`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Upload failed');
  }
  return data;
}

function getTemplateFileDownloadUrl(templateId, fileId) {
  return `${API_BASE}/label-templates/${templateId}/files/${fileId}/download`;
}

async function downloadTemplateFile(templateId, file) {
  const response = await fetch(getTemplateFileDownloadUrl(templateId, file.id), {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const disposition = response.headers.get('content-disposition') || '';
  const fallbackName = file?.original_name || `template-file-${file?.id || Date.now()}`;
  const match = disposition.match(/filename\*?=(?:UTF-8''|\")?([^\";]+)/i);
  const fileName = match ? decodeURIComponent(match[1]) : fallbackName;

  if (!response.ok) {
    let message = 'Download failed';
    try {
      const data = await response.json();
      message = data.error || message;
    } catch (_) {
      // keep default message
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}

async function renameTemplateFile(templateId, fileId, newName) {
  return apiCall(`${API_BASE}/label-templates/${templateId}/files/${fileId}/rename`, {
    method: 'PATCH',
    body: JSON.stringify({ new_name: newName })
  });
}

// ===== DELIVERY RECORDS API =====
async function getAllDeliveryRecords() {
  return apiCall(`${API_BASE}/delivery-records`);
}

async function createDeliveryRecord(data) {
  return apiCall(`${API_BASE}/delivery-records`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function getDeliveryByCode(deliveryCode) {
  return apiCall(`${API_BASE}/delivery-records/${deliveryCode}`);
}

// ===== PRODUCT PRICE TIERS API =====
async function getPriceTiersByProduct(productId) {
  return apiCall(`${API_BASE}/product-price-tiers/product/${productId}`);
}

async function findPriceForQuantity(productId, quantity) {
  return apiCall(`${API_BASE}/product-price-tiers/product/${productId}/quantity/${quantity}`);
}

async function createPriceTier(data) {
  return apiCall(`${API_BASE}/product-price-tiers`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updatePriceTier(id, data) {
  return apiCall(`${API_BASE}/product-price-tiers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deletePriceTier(id) {
  return apiCall(`${API_BASE}/product-price-tiers/${id}`, {
    method: 'DELETE'
  });
}

// ===== LABEL TEMPLATE PRICE TIERS API =====
async function getTemplatePriceTiers(templateId) {
  return apiCall(`${API_BASE}/label-template-price-tiers/template/${templateId}`);
}

async function findTemplatePriceForQuantity(templateId, quantity) {
  return apiCall(`${API_BASE}/label-template-price-tiers/template/${templateId}/quantity/${quantity}`);
}

async function createTemplatePriceTier(data) {
  return apiCall(`${API_BASE}/label-template-price-tiers`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updateTemplatePriceTier(id, data) {
  return apiCall(`${API_BASE}/label-template-price-tiers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deleteTemplatePriceTier(id) {
  return apiCall(`${API_BASE}/label-template-price-tiers/${id}`, {
    method: 'DELETE'
  });
}

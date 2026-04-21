/**
 * Production API Client
 */

const API_BASE = '/api';

// Get auth token
function getAuthToken() {
  return localStorage.getItem('token');
}

// API request helper
async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ===== ORDERS =====

async function getAllOrders() {
  return apiRequest('/orders');
}

async function getOrderById(id) {
  return apiRequest(`/orders/${id}`);
}

// ===== ORDER ITEMS =====

async function getOrderItems(orderId) {
  return apiRequest(`/order-items/order/${orderId}`);
}

async function getOrderItemById(id) {
  return apiRequest(`/order-items/${id}`);
}

// ===== PRODUCTION LOGS =====

async function createProductionLog(data) {
  return apiRequest('/production-logs', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function getProductionLogs(orderItemId) {
  return apiRequest(`/production-logs?order_item_id=${orderItemId}`);
}

async function getAllProductionLogs() {
  return apiRequest('/production-logs');
}

// ===== DELIVERY =====

async function createDeliveryRecord(data) {
  return apiRequest('/delivery-records', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function getDeliveryRecords(orderId) {
  return apiRequest(`/delivery-records/order/${orderId}`);
}

async function getAllDeliveryRecords() {
  return apiRequest('/delivery-records');
}

// ===== CUSTOMERS =====

async function getAllCustomers() {
  return apiRequest('/customers');
}

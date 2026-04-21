/**
 * Product Recipes API Client
 */

const API_BASE = '/api/product-recipes';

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

// ===== PRINTING SERVICES =====

async function getAllPrintingServices() {
  return apiRequest('/printing');
}

async function getPrintingServiceById(id) {
  return apiRequest(`/printing/${id}`);
}

async function createPrintingService(data) {
  return apiRequest('/printing', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updatePrintingService(id, data) {
  return apiRequest(`/printing/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deletePrintingService(id) {
  return apiRequest(`/printing/${id}`, {
    method: 'DELETE'
  });
}

// ===== PROCESSING SERVICES =====

async function getAllProcessingServices() {
  return apiRequest('/processing');
}

async function getProcessingServiceById(id) {
  return apiRequest(`/processing/${id}`);
}

async function createProcessingService(data) {
  return apiRequest('/processing', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updateProcessingService(id, data) {
  return apiRequest(`/processing/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deleteProcessingService(id) {
  return apiRequest(`/processing/${id}`, {
    method: 'DELETE'
  });
}

// ===== PRODUCT RECIPES =====

async function getAllRecipes() {
  return apiRequest('/');
}

async function getRecipeById(id) {
  return apiRequest(`/${id}`);
}

async function createRecipe(data) {
  return apiRequest('/', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function updateRecipe(id, data) {
  return apiRequest(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

async function deleteRecipe(id) {
  return apiRequest(`/${id}`, {
    method: 'DELETE'
  });
}

// ===== RECIPE ITEMS =====

async function addRecipeItem(recipeId, data) {
  return apiRequest(`/${recipeId}/items`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function deleteRecipeItem(itemId) {
  return apiRequest(`/items/${itemId}`, {
    method: 'DELETE'
  });
}

// ===== CALCULATE PRICE =====

async function calculateRecipePrice(recipeId, width_m, height_m) {
  return apiRequest(`/${recipeId}/calculate`, {
    method: 'POST',
    body: JSON.stringify({ width_m, height_m })
  });
}

// ===== LASER MATERIALS (for recipe items) =====

async function getAllLaserMaterials() {
  return fetch('/api/laser-materials', {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`
    }
  }).then(r => r.json());
}

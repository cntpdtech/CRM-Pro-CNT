/**
 * Mindmap App - Interactive Tree Builder
 */

let currentUser = null;
let mindmapData = {
  nodes: [],
  nextId: 1
};
let selectedNodeId = null;
let selectedColor = '#1D9E75';
let zoomLevel = 1;

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setupColorPalette();
  loadFromLocalStorage();
  render();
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

// ===== COLOR PALETTE =====

function setupColorPalette() {
  // Main palette
  document.querySelectorAll('.color-palette .color-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.color-palette .color-item').forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');
      selectedColor = item.dataset.color;
    });
  });

  // Editor palette
  document.querySelectorAll('.color-palette-small .color-item-small').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.color-palette-small .color-item-small').forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');

      if (selectedNodeId) {
        const node = findNodeById(selectedNodeId);
        if (node) {
          node.color = item.dataset.color;
          render();
          saveToLocalStorage();
        }
      }
    });
  });

  // Select first color by default
  document.querySelector('.color-palette .color-item').classList.add('selected');
}

// ===== NODE OPERATIONS =====

function addRootNode() {
  const node = {
    id: mindmapData.nextId++,
    name: 'Node mới',
    description: '',
    notes: '',
    color: selectedColor,
    parentId: null,
    children: [],
    collapsed: false
  };

  mindmapData.nodes.push(node);
  render();
  saveToLocalStorage();
  selectNode(node.id);
}

function addChildNode() {
  if (!selectedNodeId) {
    alert('Vui lòng chọn node cha trước');
    return;
  }

  const parentNode = findNodeById(selectedNodeId);
  if (!parentNode) return;

  const node = {
    id: mindmapData.nextId++,
    name: 'Node con mới',
    description: '',
    notes: '',
    color: selectedColor,
    parentId: selectedNodeId,
    children: [],
    collapsed: false
  };

  mindmapData.nodes.push(node);
  parentNode.children.push(node.id);
  render();
  saveToLocalStorage();
  selectNode(node.id);
}

function deleteNode() {
  if (!selectedNodeId) return;

  if (!confirm('Xác nhận xóa node này và tất cả node con?')) return;

  // Find all descendants
  const toDelete = [selectedNodeId];
  const findDescendants = (nodeId) => {
    const node = findNodeById(nodeId);
    if (node && node.children) {
      node.children.forEach(childId => {
        toDelete.push(childId);
        findDescendants(childId);
      });
    }
  };
  findDescendants(selectedNodeId);

  // Remove from parent's children array
  const node = findNodeById(selectedNodeId);
  if (node && node.parentId) {
    const parent = findNodeById(node.parentId);
    if (parent) {
      parent.children = parent.children.filter(id => id !== selectedNodeId);
    }
  }

  // Delete all nodes
  mindmapData.nodes = mindmapData.nodes.filter(n => !toDelete.includes(n.id));

  selectedNodeId = null;
  render();
  saveToLocalStorage();
  hideNodeEditor();
}

function selectNode(nodeId) {
  selectedNodeId = nodeId;
  const node = findNodeById(nodeId);

  if (!node) return;

  // Update editor
  document.getElementById('edit-node-id').value = nodeId;
  document.getElementById('edit-node-name').value = node.name;
  document.getElementById('edit-node-desc').value = node.description || '';
  document.getElementById('edit-node-notes').value = node.notes || '';

  // Select color in editor palette
  document.querySelectorAll('.color-palette-small .color-item-small').forEach(item => {
    item.classList.toggle('selected', item.dataset.color === node.color);
  });

  // Show editor
  document.getElementById('node-editor').style.display = 'block';
  document.getElementById('node-empty').style.display = 'none';

  render();
}

function saveNodeEdit() {
  if (!selectedNodeId) return;

  const node = findNodeById(selectedNodeId);
  if (!node) return;

  node.name = document.getElementById('edit-node-name').value.trim() || 'Node mới';
  node.description = document.getElementById('edit-node-desc').value.trim();
  node.notes = document.getElementById('edit-node-notes').value.trim();

  render();
  saveToLocalStorage();
}

function hideNodeEditor() {
  document.getElementById('node-editor').style.display = 'none';
  document.getElementById('node-empty').style.display = 'block';
}

function toggleNode(nodeId) {
  const node = findNodeById(nodeId);
  if (node) {
    node.collapsed = !node.collapsed;
    render();
    saveToLocalStorage();
  }
}

// ===== HELPER FUNCTIONS =====

function findNodeById(id) {
  return mindmapData.nodes.find(n => n.id === id);
}

function getRootNodes() {
  return mindmapData.nodes.filter(n => n.parentId === null);
}

function getNodeChildren(nodeId) {
  const node = findNodeById(nodeId);
  if (!node || !node.children) return [];
  return node.children.map(id => findNodeById(id)).filter(n => n);
}

function calculateDepth(nodeId, currentDepth = 0) {
  const children = getNodeChildren(nodeId);
  if (children.length === 0) return currentDepth;

  return Math.max(...children.map(child => calculateDepth(child.id, currentDepth + 1)));
}

// ===== RENDERING =====

function render() {
  const canvas = document.getElementById('mindmap-canvas');
  const rootNodes = getRootNodes();

  if (rootNodes.length === 0) {
    canvas.innerHTML = `
      <div class="canvas-empty">
        <div class="empty-icon">🌳</div>
        <p>Chưa có node nào</p>
        <p class="text-muted">Nhấn "Thêm Node Gốc" để bắt đầu</p>
      </div>
    `;
    updateStats();
    return;
  }

  canvas.innerHTML = '<div class="mindmap-tree"></div>';
  const tree = canvas.querySelector('.mindmap-tree');

  rootNodes.forEach(node => {
    tree.appendChild(renderNode(node));
  });

  updateStats();
}

function renderNode(node) {
  const nodeEl = document.createElement('div');
  nodeEl.className = 'mindmap-node';
  nodeEl.dataset.nodeId = node.id;

  const hasChildren = node.children && node.children.length > 0;
  const isSelected = node.id === selectedNodeId;

  nodeEl.innerHTML = `
    <div class="node-content ${isSelected ? 'selected' : ''}" onclick="selectNode(${node.id})">
      <div class="node-dot" style="background: ${node.color}"></div>
      <div class="node-info">
        <div class="node-name">${node.name}</div>
        ${node.notes ? `<div class="node-meta">${node.notes}</div>` : ''}
      </div>
      ${hasChildren ? `
        <div class="node-toggle" onclick="event.stopPropagation(); toggleNode(${node.id})">
          ${node.collapsed ? '▶' : '▼'}
        </div>
      ` : ''}
    </div>
  `;

  if (hasChildren && !node.collapsed) {
    const childrenContainer = document.createElement('div');
    childrenContainer.className = 'node-children';

    getNodeChildren(node.id).forEach(child => {
      childrenContainer.appendChild(renderNode(child));
    });

    nodeEl.appendChild(childrenContainer);
  }

  return nodeEl;
}

function updateStats() {
  const totalNodes = mindmapData.nodes.length;
  const rootNodes = getRootNodes().length;
  const maxDepth = rootNodes.length > 0
    ? Math.max(...getRootNodes().map(n => calculateDepth(n.id))) + 1
    : 0;

  document.getElementById('stat-total').textContent = totalNodes;
  document.getElementById('stat-roots').textContent = rootNodes;
  document.getElementById('stat-depth').textContent = maxDepth;
}

// ===== EXPAND/COLLAPSE =====

function expandAll() {
  mindmapData.nodes.forEach(node => {
    node.collapsed = false;
  });
  render();
  saveToLocalStorage();
}

function collapseAll() {
  mindmapData.nodes.forEach(node => {
    if (node.children && node.children.length > 0) {
      node.collapsed = true;
    }
  });
  render();
  saveToLocalStorage();
}

function clearAll() {
  if (!confirm('Xác nhận xóa toàn bộ mindmap?')) return;

  mindmapData = {
    nodes: [],
    nextId: 1
  };
  selectedNodeId = null;
  render();
  saveToLocalStorage();
  hideNodeEditor();
}

// ===== ZOOM =====

function zoomIn() {
  zoomLevel = Math.min(zoomLevel + 0.1, 2);
  applyZoom();
}

function zoomOut() {
  zoomLevel = Math.max(zoomLevel - 0.1, 0.5);
  applyZoom();
}

function resetZoom() {
  zoomLevel = 1;
  applyZoom();
}

function applyZoom() {
  const tree = document.querySelector('.mindmap-tree');
  if (tree) {
    tree.style.transform = `scale(${zoomLevel})`;
    tree.style.transformOrigin = 'top left';
  }
  document.getElementById('zoom-level').textContent = Math.round(zoomLevel * 100) + '%';
}

// ===== STORAGE =====

function saveToLocalStorage() {
  localStorage.setItem('mindmap-data', JSON.stringify(mindmapData));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem('mindmap-data');
  if (saved) {
    try {
      mindmapData = JSON.parse(saved);
    } catch (e) {
      console.error('Load mindmap error:', e);
    }
  }
}

// ===== EXPORT/IMPORT =====

function exportJSON() {
  const json = JSON.stringify(mindmapData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mindmap-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function showImportModal() {
  openModal('modal-import');
}

function importJSON() {
  const json = document.getElementById('import-json').value.trim();

  if (!json) {
    alert('Vui lòng dán JSON vào');
    return;
  }

  try {
    const data = JSON.parse(json);

    if (!data.nodes || !Array.isArray(data.nodes)) {
      throw new Error('Invalid format');
    }

    mindmapData = data;
    render();
    saveToLocalStorage();
    closeModal('modal-import');
    document.getElementById('import-json').value = '';
    alert('Import thành công!');
  } catch (e) {
    alert('Lỗi import: ' + e.message);
  }
}

// ===== SAVE TO DATABASE =====

async function saveToDatabase() {
  if (mindmapData.nodes.length === 0) {
    alert('Chưa có dữ liệu để lưu');
    return;
  }

  const name = prompt('Nhập tên cho mindmap này:', 'Mindmap ' + new Date().toLocaleDateString('vi-VN'));
  if (!name) return;

  try {
    // Convert mindmap to recipe format
    const recipeData = {
      name: name,
      category: 'Mindmap',
      description: `Mindmap với ${mindmapData.nodes.length} nodes`,
      menu_size: ''
    };

    // For now, just save to localStorage with a key
    const savedMindmaps = JSON.parse(localStorage.getItem('saved-mindmaps') || '[]');
    savedMindmaps.push({
      id: Date.now(),
      name: name,
      data: mindmapData,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('saved-mindmaps', JSON.stringify(savedMindmaps));

    alert('✅ Đã lưu mindmap: ' + name);
  } catch (error) {
    console.error('Save error:', error);
    alert('Lỗi lưu: ' + error.message);
  }
}

// ===== MODAL HELPERS =====

function openModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

const express = require('express');
const cors = require('cors');
const config = require('./config/env');

const authRoutes = require('./routes/auth.routes');
const labelTemplatesRoutes = require('./routes/label-templates.routes');
const paperSizesRoutes = require('./routes/paper-sizes.routes');
const templateConfigsRoutes = require('./routes/template-configs.routes');
const customersRoutes = require('./routes/customers.routes');
const ordersRoutes = require('./routes/orders.routes');
const orderItemsRoutes = require('./routes/order-items.routes');
const productionLogsRoutes = require('./routes/production-logs.routes');
const materialsRoutes = require('./routes/materials.routes');
const projectsRoutes = require('./routes/projects.routes');
const pricingMaterialsRoutes = require('./routes/pricing-materials.routes');
const pricingProductsRoutes = require('./routes/pricing-products.routes');
const pricingFixedPricesRoutes = require('./routes/pricing-fixed-prices.routes');
const pricingCalculatorRoutes = require('./routes/pricing-calculator.routes');
const pricingBOMCalculatorRoutes = require('./routes/pricing-bom-calculator.routes');
const pricingServicesRoutes = require('./routes/pricing-services.routes');
const pricingRecipesRoutes = require('./routes/pricing-recipes.routes');
const laserMaterialsRoutes = require('./routes/laser-materials.routes');
const productRecipesRoutes = require('./routes/product-recipes.routes');
const deliveryRecordsRoutes = require('./routes/delivery-records.routes');
const labelFilesRoutes = require('./routes/label-files.routes');
const printOrdersRoutes = require('./routes/print-orders.routes');
const productPriceTiersRoutes = require('./routes/product-price-tiers.routes');
const labelTemplatePriceTiersRoutes = require('./routes/label-template-price-tiers.routes');
const settingsRoutes = require('./routes/settings.routes');

const app = express();

const blockedProductionPages = new Set([
  '/quick-login.html',
  '/debug-labels.html',
  '/force-admin.html'
]);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv === 'production') {
  app.use((req, res, next) => {
    if (blockedProductionPages.has(req.path)) {
      return res.status(404).send('Not found');
    }
    next();
  });
}

// Static files
app.use(express.static('public'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/label-templates', labelTemplatesRoutes);
app.use('/api/paper-sizes', paperSizesRoutes);
app.use('/api/template-configs', templateConfigsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/order-items', orderItemsRoutes);
app.use('/api/production-logs', productionLogsRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/pricing-materials', pricingMaterialsRoutes);
app.use('/api/pricing-products', pricingProductsRoutes);
app.use('/api/pricing-fixed-prices', pricingFixedPricesRoutes);
app.use('/api/pricing-calculator', pricingCalculatorRoutes);
app.use('/api/pricing-bom-calculator', pricingBOMCalculatorRoutes);
app.use('/api/pricing-services', pricingServicesRoutes);
app.use('/api/pricing-recipes', pricingRecipesRoutes);
app.use('/api/laser-materials', laserMaterialsRoutes);
app.use('/api/product-recipes', productRecipesRoutes);
app.use('/api/delivery-records', deliveryRecordsRoutes);
app.use('/api/label-files', labelFilesRoutes);
app.use('/api/print-orders', printOrdersRoutes);
app.use('/api/product-price-tiers', productPriceTiersRoutes);
app.use('/api/label-template-price-tiers', labelTemplatePriceTiersRoutes);
app.use('/api/settings', settingsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(config.port, () => {
  console.log(`🚀 CNT Label System running on port ${config.port}`);
  console.log(`📍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 API: http://localhost:${config.port}/api`);
});

module.exports = app;

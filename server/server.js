const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const { seedIfEmpty } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const siteRoutes = require('./routes/siteRoutes');
const productRoutes = require('./routes/productRoutes');
const staffRoutes = require('./routes/staffRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static assets: client website (media uploads are stored on Cloudinary)
app.use(express.static(path.join(__dirname, '..', 'client')));

// API Routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'JP Rocks International CMS API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/site', siteRoutes);
app.use('/api/products', productRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/upload', uploadRoutes);

// Convenience route for /admin
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'admin.html'));
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({
    message: err.message || 'An unexpected server error occurred.',
  });
});

async function startServer() {
  try {
    await connectDB();
    await seedIfEmpty();
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] JP Rocks International running on port ${PORT}`);
      console.log(`[Server] Admin CMS Portal available at /admin.html`);
    });

    process.on('SIGTERM', () => {
      console.log('[Server] SIGTERM received, shutting down gracefully...');
      server.close(() => process.exit(0));
    });
  } catch (err) {
    console.error('[Startup Failed]', err.message);
    process.exit(1);
  }
}

startServer();

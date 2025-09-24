// src/server.js

// Dependencies
const app = require('./app');               // Express app
const connectDB = require('./config/db');   // MongoDB connection

// PORT
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    // 🔹 Connect DB
    await connectDB();
    console.log('✅ MongoDB Connected Successfully');

    // 🔹 Start server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });

    // 🔹 Graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n⛔ Shutting down server...');
      server.close(() => {
        console.log('🛑 Server closed');
        process.exit(0);
      });
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1); // stop app if DB not connected
  }
})();

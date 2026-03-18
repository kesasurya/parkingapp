const mongoose = require('mongoose');

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const directUri = process.env.MONGO_URI_DIRECT;

  try {
    // Try SRV URI first (mongodb+srv).
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 15000,
    });
    
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    const shouldTryDirectFallback =
      directUri &&
      (error.message.includes('querySrv') || error.message.includes('ECONNREFUSED'));

    if (shouldTryDirectFallback) {
      try {
        console.warn('Primary SRV connection failed, trying direct MongoDB URI fallback...');
        const fallbackConn = await mongoose.connect(directUri, {
          serverSelectionTimeoutMS: 15000,
        });
        console.log(`MongoDB Connected successfully (fallback): ${fallbackConn.connection.host}`);
        return;
      } catch (fallbackError) {
        console.error(`Database fallback connection failed: ${fallbackError.message}`);
        process.exit(1);
      }
    }

    console.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
/**
 * Vercel serverless catch-all for /api/* routes.
 * Routes all API requests to the Express backend.
 */
import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';

// Connect to MongoDB on cold start (cached for subsequent requests)
connectDB().catch((err) => console.error('MongoDB connection error:', err.message));

export default app;

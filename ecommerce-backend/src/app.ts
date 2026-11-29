import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import { apiLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import path from 'path';

const app: Application = express();

const allowedOrigins = [
  'http://localhost:3000',
  'https://ecommerce-fullstack-one-sage.vercel.app'
];

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

// 1. تفعيل CORS و Preflight كأول خطوة نهائياً
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 2. إعدادات Helmet بعد الـ CORS
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// 3. Parsers & Rate Limiters
app.use(express.json());
app.use('/api', apiLimiter);

// 4. Static files 
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// 5. API Routes 
app.use('/api', routes);

// 6. Global error handler
app.use(errorHandler);

export default app;
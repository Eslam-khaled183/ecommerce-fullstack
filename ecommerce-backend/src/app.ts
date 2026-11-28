import express,{ Application,Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import { apiLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import path from 'path';

const app :Application = express();

//1.seecurity & cors
// تعديل إعدادات helmet للسماح للمتصفح بعرض الصور والملفات الثابتة
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(cors({
  origin: ['http://localhost:3000', 'https://ecommerce-fullstack-mz090ywle-a-e4.vercel.app'], 
  credentials: true
}));

//5.static files 
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
export default app;

//2. parsers & rate limiters
app.use(express.json());
app.use('/api',apiLimiter);


//3.api Routes 
app.use('/api', routes);


//4. global error handler
app.use(errorHandler);


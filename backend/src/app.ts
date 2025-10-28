import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import env from './config/env';
// ...existing code...
import swaggerSpec from './utils/swagger';
import authRoutes from './routes/authRoutes';
import companyRoutes from './routes/companyRoutes';
import invoiceRoutes from './routes/invoiceRoutes';
import fileRoutes from './routes/fileRoutes';
import etaRoutes from './routes/etaRoutes';
import { errorHandler, notFound } from './middlewares/errorHandler';

// Initialize express app
export const app = express();

// Middleware
app.use(helmet()); // Security headers

// Health Check Endpoint
app.get('/', (_req, res) => {
  res.json({ 
    status: 'ok',
    service: 'Egyptian E-Invoice API',
    timestamp: new Date().toISOString()
  });
});

// Configure CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('combined')); // HTTP request logging

// Swagger documentation
if (env.NODE_ENV === 'development') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
}

// Health Check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/eta', etaRoutes);

// Error handling middleware
app.use(errorHandler);
app.use(notFound);

export default app;
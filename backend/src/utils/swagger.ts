import swaggerJsdoc from 'swagger-jsdoc';
import env from '../config/env';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Egyptian E-Invoice API',
      version: '1.0.0',
      description: 'API documentation for Egyptian E-Invoice System',
      license: {
        name: 'Private',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API routes
};

export default swaggerJsdoc(options);
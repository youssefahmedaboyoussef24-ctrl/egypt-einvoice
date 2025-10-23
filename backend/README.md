# 🌟 Egyptian E-Invoice System

## Overview
An integrated e-invoicing system compliant with Egyptian Tax Authority (ETA) requirements. Supports multiple companies with separate databases for each.

## Technical Requirements
- Node.js v14 or later
- PostgreSQL 12 or later
- Docker (optional)

## Getting Started

### Installation
```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Initialize database
npm run prisma:generate
npm run prisma:migrate
```

### Running the Application
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

### Running with Docker
```bash
docker-compose up -d
```

## Documentation
- API Documentation: http://localhost:5000/api-docs
- User Guide: /docs/user-guide.md

## Key Features
1. **User Management**
   - Authentication
   - Role-based access control

2. **Company Management**
   - Create new companies
   - Separate database per company

3. **Invoice Management**
   - Create and edit invoices
   - Submit to ETA
   - Track invoice status

4. **Document Archive**
   - Store documents
   - Search and retrieve

5. **Trial Mode**
   - 50 free invoices
   - Full version activation

## Configuration
Edit settings in `.env` file:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/einvoice"

# Server
PORT=5000
NODE_ENV=development

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# Trial Mode
TRIAL_LIMIT=50

# ETA Integration
ETA_API_URL=https://api.eta.gov.eg
ETA_CLIENT_ID=your-client-id
ETA_CLIENT_SECRET=your-client-secret
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Companies
- POST `/api/companies` - Create new company
- GET `/api/companies` - Get company details
- PUT `/api/companies` - Update company details

### Invoices
- POST `/api/invoices` - Create new invoice
- GET `/api/invoices` - List invoices
- GET `/api/invoices/:id` - Get invoice details
- POST `/api/invoices/:id/submit` - Submit to ETA

### Documents
- POST `/api/files/upload` - Upload document
- GET `/api/files/:id` - Download document
- GET `/api/files` - List documents

## Contributing
Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md).

## License
This project is licensed under the MIT License.
$ErrorActionPreference = "Stop"

# Create databases directory if it doesn't exist
New-Item -ItemType Directory -Force -Path ".\databases"

# Generate Prisma Client
Write-Host "Generating Prisma Client..."
cd backend
$env:NODE_ENV = "production"
npx prisma generate

# Create production database
Write-Host "Creating production database..."
Copy-Item ".\prisma\schema.prisma" -Destination ".\prisma\schema.production.prisma"
npx prisma db push --schema=".\prisma\schema.production.prisma"

Write-Host "Database setup completed successfully!"
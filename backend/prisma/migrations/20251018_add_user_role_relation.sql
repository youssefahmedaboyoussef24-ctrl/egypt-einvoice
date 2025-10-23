-- AlterTable
ALTER TABLE "User" ADD COLUMN "userRoleId" INTEGER REFERENCES "UserRole"("id");

-- CreateIndex
CREATE INDEX "idx_user_roles" ON "UserRole"("userId");
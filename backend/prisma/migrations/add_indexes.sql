-- CreateIndex
CREATE INDEX "User_email_idx" ON "users"("email");
CREATE INDEX "User_companyId_idx" ON "users"("companyId");
CREATE INDEX "User_isActive_idx" ON "users"("isActive");
CREATE INDEX "User_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "Role_name_idx" ON "roles"("name");

-- CreateIndex
CREATE INDEX "UserGroup_name_idx" ON "userGroups"("name");

-- CreateIndex
CREATE INDEX "Company_taxNumber_idx" ON "Company"("taxNumber");
CREATE INDEX "Company_isActive_idx" ON "Company"("isActive");
CREATE INDEX "Company_name_idx" ON "Company"("name");

-- CreateIndex
CREATE INDEX "Document_status_idx" ON "Document"("status");
CREATE INDEX "Document_companyId_idx" ON "Document"("companyId");
CREATE INDEX "Document_status_companyId_idx" ON "Document"("status", "companyId");
CREATE INDEX "Document_submissionId_idx" ON "Document"("submissionId");
CREATE INDEX "Document_internalId_idx" ON "Document"("internalId");
CREATE INDEX "Document_type_idx" ON "Document"("type");
CREATE INDEX "Document_dateTimeIssued_idx" ON "Document"("dateTimeIssued");
CREATE INDEX "Document_createdAt_idx" ON "Document"("createdAt");

-- CreateIndex
CREATE INDEX "Account_companyId_idx" ON "Account"("companyId");
CREATE INDEX "Account_type_idx" ON "Account"("type");
CREATE INDEX "Account_companyId_type_idx" ON "Account"("companyId", "type");

-- CreateIndex
CREATE INDEX "Product_code_idx" ON "Product"("code");
CREATE INDEX "Product_companyId_idx" ON "Product"("companyId");
CREATE INDEX "Product_name_idx" ON "Product"("name");

-- CreateIndex
CREATE INDEX "Customer_taxNumber_idx" ON "Customer"("taxNumber");
CREATE INDEX "Customer_companyId_idx" ON "Customer"("companyId");
CREATE INDEX "Customer_name_idx" ON "Customer"("name");

-- CreateIndex
CREATE INDEX "Supplier_taxNumber_idx" ON "Supplier"("taxNumber");
CREATE INDEX "Supplier_companyId_idx" ON "Supplier"("companyId");
CREATE INDEX "Supplier_name_idx" ON "Supplier"("name");

-- CreateIndex
CREATE INDEX "Transaction_accountId_idx" ON "Transaction"("accountId");
CREATE INDEX "Transaction_companyId_idx" ON "Transaction"("companyId");
CREATE INDEX "Transaction_date_idx" ON "Transaction"("date");
CREATE INDEX "Transaction_type_idx" ON "Transaction"("type");
CREATE INDEX "Transaction_companyId_date_idx" ON "Transaction"("companyId", "date");

-- CreateIndex
CREATE INDEX "Journal_companyId_idx" ON "Journal"("companyId");
CREATE INDEX "Journal_date_idx" ON "Journal"("date");
CREATE INDEX "Journal_companyId_date_idx" ON "Journal"("companyId", "date");

-- CreateIndex
CREATE INDEX "Settings_companyId_idx" ON "Settings"("companyId");

-- CreateIndex
CREATE INDEX "InvoiceItem_invoiceId_idx" ON "InvoiceItem"("invoiceId");

-- CreateIndex
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");
CREATE INDEX "Invoice_companyId_idx" ON "Invoice"("companyId");
CREATE INDEX "Invoice_status_companyId_idx" ON "Invoice"("status", "companyId");
CREATE INDEX "Invoice_issueDate_idx" ON "Invoice"("issueDate");
CREATE INDEX "Invoice_internalId_idx" ON "Invoice"("internalId");
CREATE INDEX "Invoice_etaId_idx" ON "Invoice"("etaId");

-- CreateIndex
CREATE INDEX "DocumentResponse_documentId_idx" ON "DocumentResponse"("documentId");
CREATE INDEX "DocumentResponse_status_idx" ON "DocumentResponse"("status");
CREATE INDEX "DocumentResponse_responseId_idx" ON "DocumentResponse"("responseId");

-- CreateIndex
CREATE INDEX "InvoiceBatch_status_idx" ON "InvoiceBatch"("status");
CREATE INDEX "InvoiceBatch_createdAt_idx" ON "InvoiceBatch"("createdAt");

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.API_DOCUMENTATION = void 0;
/**
 * توثيق تفصيلي لجميع نقاط النهاية
 */
exports.API_DOCUMENTATION = {
    auth: {
        token: {
            description: "Generate authentication token",
            arabicDescription: "إنشاء رمز مميز للمصادقة",
            requestBody: {
                type: "object",
                required: true,
                schema: {
                    client_id: "string",
                    client_secret: "string",
                    grant_type: "string"
                },
                description: "Authentication credentials"
            },
            responseBody: {
                type: "object",
                schema: {
                    access_token: "string",
                    expires_in: "number",
                    token_type: "string"
                },
                description: "Authentication token response"
            },
            errors: [
                {
                    code: "AUTH001",
                    message: "Invalid credentials",
                    description: "The provided client_id or client_secret is incorrect",
                    solution: "Verify your credentials in the settings"
                }
            ],
            example: {
                request: {
                    client_id: "your-client-id",
                    client_secret: "your-client-secret",
                    grant_type: "client_credentials"
                },
                response: {
                    access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                    expires_in: 3600,
                    token_type: "Bearer"
                }
            }
        }
    },
    documents: {
        submit: {
            description: "Submit new document",
            arabicDescription: "إرسال مستند جديد",
            requestBody: {
                type: "object",
                required: true,
                schema: {
                    documents: [{
                            issuer: "object",
                            receiver: "object",
                            documentType: "string",
                            documentTypeVersion: "string",
                            dateTimeIssued: "string",
                            taxpayerActivityCode: "string",
                            internalId: "string",
                            invoiceLines: "array"
                        }]
                },
                description: "Document submission request"
            },
            responseBody: {
                type: "object",
                schema: {
                    acceptedDocuments: "array",
                    rejectedDocuments: "array",
                    submissionId: "string"
                },
                description: "Submission response with acceptance status"
            },
            errors: [
                {
                    code: "DOC001",
                    message: "Invalid document format",
                    description: "The submitted document does not match the required schema",
                    solution: "Review the document structure and ensure all required fields are present"
                },
                {
                    code: "DOC002",
                    message: "Business validation failed",
                    description: "The document failed business validation rules",
                    solution: "Check the validation errors in the response and correct the document data"
                }
            ],
            example: {
                request: {
                    documents: [{
                            issuer: {
                                address: {
                                    branchID: "0",
                                    country: "EG",
                                    governate: "Cairo",
                                    regionCity: "Nasr City",
                                    street: "580 Clementina Key",
                                    buildingNumber: "Bldg. 123"
                                },
                                type: "B",
                                id: "123456789",
                                name: "Company Name"
                            },
                            receiver: {
                                address: {
                                    country: "EG",
                                    governate: "Cairo",
                                    regionCity: "Nasr City",
                                    street: "580 Clementina Key",
                                    buildingNumber: "Bldg. 123"
                                },
                                type: "B",
                                id: "987654321",
                                name: "Receiver Company"
                            },
                            documentType: "I",
                            documentTypeVersion: "1.0",
                            dateTimeIssued: "2023-10-15T10:00:00Z",
                            taxpayerActivityCode: "1234",
                            internalId: "INV-123",
                            invoiceLines: []
                        }]
                },
                response: {
                    acceptedDocuments: ["INV-123"],
                    rejectedDocuments: [],
                    submissionId: "sub-123-456"
                }
            }
        }
    },
    // ... المزيد من التوثيق لباقي النقاط النهائية
};

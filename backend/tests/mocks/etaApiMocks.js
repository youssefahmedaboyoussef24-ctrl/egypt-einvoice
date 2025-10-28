"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockEtaResponses = void 0;
/**
 * محاكاة استجابات API من ETA
 */
exports.mockEtaResponses = {
    auth: {
        validToken: {
            access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            expires_in: 3600,
            token_type: 'Bearer'
        },
        invalidCredentials: {
            error: 'invalid_client',
            error_description: 'Invalid client credentials'
        }
    },
    documents: {
        validSubmission: {
            submissionId: 'sub-123-456',
            acceptedDocuments: ['TEST-001'],
            rejectedDocuments: []
        },
        validStatus: {
            status: 'Valid',
            documentUUID: 'test-uuid',
            submissionUUID: 'sub-123-456',
            dateTimeReceived: '2023-10-15T10:00:00Z',
            validationResults: []
        },
        validationError: {
            error: 'ValidationError',
            validationSteps: [
                {
                    name: 'Schema Validation',
                    status: 'Invalid',
                    errors: [
                        'Required field "issuer.address" is missing'
                    ]
                }
            ]
        }
    },
    codes: {
        activityCodes: [
            {
                code: '1234',
                description: 'Test Activity',
                descriptionAr: 'نشاط اختباري'
            }
        ]
    },
    errors: {
        rateLimitExceeded: {
            error: 'RateLimitExceeded',
            message: 'Too many requests',
            retryAfter: 60
        },
        serverError: {
            error: 'InternalServerError',
            message: 'An unexpected error occurred'
        }
    }
};

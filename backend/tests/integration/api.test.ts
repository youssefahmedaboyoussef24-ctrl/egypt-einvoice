import { APIService } from '../../src/services/apiService';
import { API_ENDPOINTS } from '../../src/config/apiEndpoints';
import { setupTestDatabase, cleanupTestDatabase } from '../helpers/databaseHelper';
import { mockEtaResponses } from '../mocks/etaApiMocks';
import nock from 'nock';
import { expect } from 'chai';

import { describe, before, after, beforeEach, it } from 'mocha';

describe('API Integration Tests', () => {
  let apiService: APIService;
  const baseUrl = 'https://api.invoicing.eta.gov.eg';

  before(async () => {
    // Setup test database
    await setupTestDatabase();
    apiService = APIService.getInstance();
  });

  after(async () => {
    // Clean up test database
    await cleanupTestDatabase();
  });

  beforeEach(() => {
    // Reset mocks before each test
    nock.cleanAll();
  });

  describe('Authentication Endpoints', () => {
    it('should successfully generate authentication token', async () => {
      // تجهيز المحاكاة للاستجابة
      nock(baseUrl)
        .post('/connect/token')
        .reply(200, mockEtaResponses.auth.validToken);

      const result = await apiService.executeRequest('auth', 'token', {}, {
        client_id: 'test-client',
        client_secret: 'test-secret',
        grant_type: 'client_credentials'
      });

      expect(result).to.have.property('access_token');
      expect(result).to.have.property('expires_in');
      expect(result.token_type).to.equal('Bearer');
    });

    it('should handle invalid credentials', async () => {
      nock(baseUrl)
        .post('/connect/token')
        .reply(401, mockEtaResponses.auth.invalidCredentials);

      try {
        await apiService.executeRequest('auth', 'token', {}, {
          client_id: 'invalid',
          client_secret: 'invalid',
          grant_type: 'client_credentials'
        });
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).to.include('Invalid credentials');
      }
    });
  });

  describe('Document Submission Endpoints', () => {
    it('should successfully submit a valid document', async () => {
      // تجهيز المحاكاة للمصادقة
      nock(baseUrl)
        .post('/connect/token')
        .reply(200, mockEtaResponses.auth.validToken);

      // تجهيز المحاكاة لتقديم المستند
      nock(baseUrl)
        .post('/api/v1.0/documentsubmissions')
        .reply(200, mockEtaResponses.documents.validSubmission);

      const result = await apiService.executeRequest('documents', 'submit', {}, {
        documents: [{
          // بيانات المستند للاختبار
          issuer: {
            address: {
              branchID: "0",
              country: "EG",
              governate: "Cairo",
              regionCity: "Nasr City",
              street: "Test Street",
              buildingNumber: "123"
            },
            type: "B",
            id: "123456789",
            name: "Test Company"
          },
          documentType: "I",
          documentTypeVersion: "1.0",
          dateTimeIssued: new Date().toISOString(),
          taxpayerActivityCode: "1234",
          internalID: "TEST-001",
          invoiceLines: []
        }]
      });

      expect(result).to.have.property('submissionId');
      expect(result.acceptedDocuments).to.be.an('array');
      expect(result.rejectedDocuments).to.be.an('array');
    });

    it('should handle validation errors in document submission', async () => {
      nock(baseUrl)
        .post('/api/v1.0/documentsubmissions')
        .reply(400, mockEtaResponses.documents.validationError);

      try {
        await apiService.executeRequest('documents', 'submit', {}, {
          documents: [{
            // مستند غير صالح للاختبار
            issuer: {},
            documentType: "I"
          }]
        });
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).to.include('validation failed');
      }
    });
  });

  describe('Document Status Endpoints', () => {
    it('should successfully retrieve document status', async () => {
      const documentUUID = 'test-uuid';
      
      nock(baseUrl)
        .get(`/api/v1.0/documents/${documentUUID}/status`)
        .reply(200, mockEtaResponses.documents.validStatus);

      const result = await apiService.executeRequest('status', 'document', {
        documentUUID
      });

      expect(result).to.have.property('status');
      expect(result).to.have.property('documentUUID').equal(documentUUID);
    });
  });

  describe('Code Types Endpoints', () => {
    it('should successfully retrieve activity codes', async () => {
      nock(baseUrl)
        .get('/api/v1.0/codetypes/activitycodes')
        .reply(200, mockEtaResponses.codes.activityCodes);

      const result = await apiService.executeRequest('codes', 'activityCodes');
      expect(result).to.be.an('array');
      expect(result[0]).to.have.property('code');
      expect(result[0]).to.have.property('description');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      nock(baseUrl)
        .get('/api/v1.0/documents/search')
        .replyWithError('Network error');

      try {
        await apiService.executeRequest('documents', 'search');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).to.include('Network error');
      }
    });

    it('should handle rate limiting', async () => {
      nock(baseUrl)
        .get('/api/v1.0/documents/search')
        .reply(429, mockEtaResponses.errors.rateLimitExceeded);

      try {
        await apiService.executeRequest('documents', 'search');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).to.include('Rate limit exceeded');
      }
    });
  });
});
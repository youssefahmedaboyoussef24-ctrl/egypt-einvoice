import ETAService from '../../src/services/etaService';
import config from '../../src/config';
import axios from 'axios';

export class TestableETAService extends ETAService {
    public async downloadInvoicePDF(submissionId: string): Promise<Buffer> {
        return super.downloadInvoicePDF(submissionId);
    }

    public async validateCompany(clientId: string, clientSecret: string): Promise<any> {
        return super.validateCompany(clientId, clientSecret);
    }

    public async submitDocument(document: any): Promise<any> {
        return super.submitDocument(document);
    }

    public async downloadMultipleInvoices(submissionIds: string[]): Promise<Buffer> {
        return super.downloadMultipleInvoices(submissionIds);
    }

    public async getDocumentStatus(submissionId: string): Promise<any> {
        return super.getDocumentStatus(submissionId);
    }

    public async cancelDocument(submissionId: string, reason: string): Promise<any> {
        return super.cancelDocument(submissionId, reason);
    }
    public constructor() {
        super();
    }

    public async testGetValidToken(): Promise<string> {
        return this['getValidToken']();
    }


    // Expose protected members for testing
    public getAuthenticationInProgress(): boolean {
        return (this as any)['authenticationInProgress'];
    }

    public getAuthenticationPromise(): Promise<void> | null {
        return (this as any)['authenticationPromise'];
    }
}
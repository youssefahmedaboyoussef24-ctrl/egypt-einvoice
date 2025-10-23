// interfaces.ts
export interface Role {
    id: string;
    name: string;
    permissions: string[];
}

export interface UserGroup {
    id: string;
    name: string;
    roles: Role[];
    users: string[]; // User IDs
}

export interface SyncTarget {
    id: string;
    type: 'local' | 'remote';
    url?: string;
    credentials?: {
        username: string;
        password: string;
    };
    lastSync?: Date;
}

export interface DocumentStatus {
    documentId: string;
    status: 'PENDING' | 'SUBMITTED' | 'PROCESSED' | 'ERROR' | 'CANCELLED';
    message?: string;
    error?: string;
    timestamp: Date;
}

export interface DocumentResponse {
    documentId: string;
    responseId: string;
    status: string;
    message?: string;
    error?: string;
    createdAt: Date;
    updatedAt: Date;
}
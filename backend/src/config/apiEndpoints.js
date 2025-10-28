"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.API_ENDPOINTS = void 0;
/**
 * تعريف جميع نقاط النهاية المتاحة في API
 */
exports.API_ENDPOINTS = {
    // نقاط نهاية المصادقة
    auth: {
        token: {
            method: 'POST',
            path: '/connect/token',
            version: 'v1.0',
            requiresAuth: false
        },
        logout: {
            method: 'POST',
            path: '/logout',
            version: 'v1.0',
            requiresAuth: true
        }
    },
    // نقاط نهاية الفواتير
    documents: {
        submit: {
            method: 'POST',
            path: '/api/v1.0/documentsubmissions',
            version: 'v1.0',
            requiresAuth: true,
            rateLimit: 60 // عدد الطلبات في الدقيقة
        },
        cancel: {
            method: 'PUT',
            path: '/api/v1.0/documents/state/{documentUUID}/state',
            version: 'v1.0',
            requiresAuth: true
        },
        reject: {
            method: 'PUT',
            path: '/api/v1.0/documents/{documentUUID}/rejection',
            version: 'v1.0',
            requiresAuth: true
        },
        search: {
            method: 'GET',
            path: '/api/v1.0/documents/search',
            version: 'v1.0',
            requiresAuth: true
        },
        print: {
            method: 'GET',
            path: '/api/v1.0/documents/printout/{documentUUID}',
            version: 'v1.0',
            requiresAuth: true
        },
        pdf: {
            method: 'GET',
            path: '/api/v1.0/documents/pdf/{documentUUID}',
            version: 'v1.0',
            requiresAuth: true
        }
    },
    // نقاط نهاية المتابعة والحالة
    status: {
        submission: {
            method: 'GET',
            path: '/api/v1.0/documentsubmissions/{submissionId}/status',
            version: 'v1.0',
            requiresAuth: true
        },
        document: {
            method: 'GET',
            path: '/api/v1.0/documents/{documentUUID}/status',
            version: 'v1.0',
            requiresAuth: true
        }
    },
    // نقاط نهاية الكودات والتصنيفات
    codes: {
        activityCodes: {
            method: 'GET',
            path: '/api/v1.0/codetypes/activitycodes',
            version: 'v1.0',
            requiresAuth: true
        },
        taxTypes: {
            method: 'GET',
            path: '/api/v1.0/codetypes/taxtypes',
            version: 'v1.0',
            requiresAuth: true
        },
        unitTypes: {
            method: 'GET',
            path: '/api/v1.0/codetypes/unittypes',
            version: 'v1.0',
            requiresAuth: true
        },
        countries: {
            method: 'GET',
            path: '/api/v1.0/codetypes/countries',
            version: 'v1.0',
            requiresAuth: true
        }
    },
    // نقاط نهاية إدارة النظام
    system: {
        health: {
            method: 'GET',
            path: '/health',
            version: 'v1.0',
            requiresAuth: false
        },
        settings: {
            method: 'GET',
            path: '/api/v1.0/settings',
            version: 'v1.0',
            requiresAuth: true
        }
    }
};

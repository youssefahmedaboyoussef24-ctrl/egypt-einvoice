"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDocumentStatus = exports.isInvoiceStatus = exports.isRole = exports.DocumentStatus = exports.InvoiceStatus = exports.Role = void 0;
var Role;
(function (Role) {
    Role["ADMIN"] = "ADMIN";
    Role["USER"] = "USER";
})(Role || (exports.Role = Role = {}));
var InvoiceStatus;
(function (InvoiceStatus) {
    InvoiceStatus["DRAFT"] = "DRAFT";
    InvoiceStatus["SUBMITTED"] = "SUBMITTED";
    InvoiceStatus["APPROVED"] = "APPROVED";
    InvoiceStatus["REJECTED"] = "REJECTED";
    InvoiceStatus["CANCELLED"] = "CANCELLED";
})(InvoiceStatus || (exports.InvoiceStatus = InvoiceStatus = {}));
var DocumentStatus;
(function (DocumentStatus) {
    DocumentStatus["PENDING"] = "PENDING";
    DocumentStatus["SUBMITTED"] = "SUBMITTED";
    DocumentStatus["ACCEPTED"] = "ACCEPTED";
    DocumentStatus["REJECTED"] = "REJECTED";
    DocumentStatus["INVALID"] = "INVALID";
    DocumentStatus["CANCELLED"] = "CANCELLED";
})(DocumentStatus || (exports.DocumentStatus = DocumentStatus = {}));
// Type guards
var isRole = function (value) {
    return Object.values(Role).includes(value);
};
exports.isRole = isRole;
var isInvoiceStatus = function (value) {
    return Object.values(InvoiceStatus).includes(value);
};
exports.isInvoiceStatus = isInvoiceStatus;
var isDocumentStatus = function (value) {
    return Object.values(DocumentStatus).includes(value);
};
exports.isDocumentStatus = isDocumentStatus;

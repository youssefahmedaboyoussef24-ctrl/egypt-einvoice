"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentType = exports.InvoiceStatus = exports.Language = void 0;
var Language;
(function (Language) {
    Language["EN"] = "en";
    Language["AR"] = "ar";
})(Language || (exports.Language = Language = {}));
var InvoiceStatus;
(function (InvoiceStatus) {
    InvoiceStatus["DRAFT"] = "draft";
    InvoiceStatus["SENT"] = "sent";
    InvoiceStatus["VALID"] = "valid";
    InvoiceStatus["INVALID"] = "invalid";
    InvoiceStatus["CANCELED"] = "canceled";
})(InvoiceStatus || (exports.InvoiceStatus = InvoiceStatus = {}));
var DocumentType;
(function (DocumentType) {
    DocumentType["PDF"] = "pdf";
    DocumentType["XML"] = "xml";
    DocumentType["JPG"] = "jpg";
})(DocumentType || (exports.DocumentType = DocumentType = {}));

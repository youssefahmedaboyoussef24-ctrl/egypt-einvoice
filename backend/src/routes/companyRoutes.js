"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var companyController = require("../controllers/companyController");
var authMiddleware_1 = require("../middlewares/authMiddleware");
var router = (0, express_1.Router)();
/**
 * @route   POST /api/companies
 * @desc    Create a new company
 * @access  Private
 */
router.post('/', authMiddleware_1.authenticate, companyController.createCompany);
/**
 * @route   GET /api/companies
 * @desc    Get company details
 * @access  Private
 */
router.get('/', authMiddleware_1.authenticate, companyController.getCompanyDetails);
/**
 * @route   PUT /api/companies
 * @desc    Update company details
 * @access  Private
 */
router.put('/', authMiddleware_1.authenticate, companyController.updateCompany);
/**
 * @route   POST /api/companies/activate
 * @desc    Activate company (disable trial mode)
 * @access  Private
 */
router.post('/activate', authMiddleware_1.authenticate, companyController.activateCompany);
exports.default = router;

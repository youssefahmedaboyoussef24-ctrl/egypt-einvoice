import { Router } from 'express';
import * as companyController from '../controllers/companyController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

/**
 * @route   POST /api/companies
 * @desc    Create a new company
 * @access  Private
 */
router.post('/', authenticate, companyController.createCompany);

/**
 * @route   GET /api/companies
 * @desc    Get company details
 * @access  Private
 */
router.get('/', authenticate, companyController.getCompanyDetails);

/**
 * @route   PUT /api/companies
 * @desc    Update company details
 * @access  Private
 */
router.put('/', authenticate, companyController.updateCompany);

/**
 * @route   POST /api/companies/activate
 * @desc    Activate company (disable trial mode)
 * @access  Private
 */
router.post('/activate', authenticate, companyController.activateCompany);

export default router;

import { Router } from 'express'
import { RoleEnum } from '../../common/enum/user.enum.js'
import { successResponse } from '../../common/utils/index.js'
import { authentication, authorization, validation } from '../../middleware/index.js'
import * as s from './invoice.servise.js'
import * as v from './invoice.validation.js'

const router = Router()

// Create invoice
router.post(
    '/',
    authentication,
    authorization(RoleEnum.ADMIN, RoleEnum.RECEPTIONIST),
    validation(v.create),
    async (req, res) =>
        successResponse(
            res,
            await s.createInvoice(req.validate.body),
            'Invoice created'
        )
)

// Get patient's invoices
router.get(
    '/mine',
    authentication,
    authorization(RoleEnum.PATIENT),
    async (req, res) =>
        successResponse(
            res,
            await s.myInvoices(req.user._id),
            'Invoices retrieved'
        )
)

// Get all invoices
router.get(
    '/',
    authentication,
    authorization(RoleEnum.ADMIN, RoleEnum.RECEPTIONIST),
    async (req, res) =>
        successResponse(res, await s.allInvoices(), 'Invoices retrieved')
)

// Update invoice amount
router.patch(
    '/:id',
    authentication,
    authorization(RoleEnum.ADMIN, RoleEnum.RECEPTIONIST),
    validation(v.updateAmount),
    async (req, res) =>
        successResponse(
            res,
            await s.updateInvoiceAmount(
                req.validate.params.id,
                req.validate.body.amount
            ),
            'Invoice amount updated'
        )
)

// Mark invoice as paid
router.patch(
    '/:id/pay',
    authentication,
    authorization(RoleEnum.ADMIN, RoleEnum.RECEPTIONIST),
    validation(v.id),
    async (req, res) =>
        successResponse(
            res,
            await s.markPaid(req.validate.params.id),
            'Invoice marked as paid'
        )
)

export default router

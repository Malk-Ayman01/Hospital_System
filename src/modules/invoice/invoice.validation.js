import { z } from 'zod'

export const id = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/)
    })
})

export const create = z.object({
    body: z.object({
        appointmentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
        amount: z.number().min(0)
    })
})


export const updateAmount = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/)
    }),
    body: z.object({
        amount: z.number().min(0)
    })
})

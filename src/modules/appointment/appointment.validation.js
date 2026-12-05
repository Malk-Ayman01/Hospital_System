import { z } from 'zod'
export const book = z.object({ body: z.object({ doctorId: z.string().regex(/^[0-9a-fA-F]{24}$/), startAt: z.string().datetime(), reason: z.string().trim().max(500).optional(), patientId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional() }) })
export const id = z.object({ params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }) })

export const status = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/)
    }),
    body: z.object({
        status: z.enum([
            'confirmed',
            'called',
            'in_progress',
            'completed',
            'no_show',
            'cancelled'
        ])
    })
})

export const list = z.object({
    query: z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
            const parsed = new Date(`${value}T00:00:00.000Z`)
            return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
        }, 'Invalid date')
    }).partial()
})



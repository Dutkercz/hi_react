import z from "zod";

const priceInCentsSchema = z.preprocess(
    (value) => {
        const valString = typeof value === "string" ? value.replace(/\D/g, "") : value
        return Number(valString) / 100
    },
    z.coerce.number("O valor deve ser um número válido")
)

export const productRequestSchema = z.object({
    productName: z.string().trim().nonempty().regex(/^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s]+$/),
    price: priceInCentsSchema,
    stockQuantity: z.string().trim().transform((val) => Number(val)).nonoptional()
})

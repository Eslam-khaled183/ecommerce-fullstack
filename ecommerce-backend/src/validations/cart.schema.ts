import { z } from 'zod';

export const addToCartSchema = z.object({
  productId : z.string().uuid("product id must be a valid uuid"),
  quantity : z.number().positive("quantity must be a positive number").default(1)
})

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('Quantity must be at least 1'),
});
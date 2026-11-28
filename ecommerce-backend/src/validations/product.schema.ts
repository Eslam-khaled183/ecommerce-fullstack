import { z } from 'zod';

export const createProductSchema = z.object({
  title: z.string().min(3, "name must be at least 3 characters long"),
  description: z.string().min(6, "description must be at least 6 characters long"),
  price: z.coerce.number().positive("price must be a positive number"),
  stock: z.coerce.number().nonnegative("stock must be a non-negative number").default(0),
  images: z.any().optional(),
  categoryId: z.string().uuid("category id must be a valid uuid"),
});

export const updateProductSchema = createProductSchema.partial();
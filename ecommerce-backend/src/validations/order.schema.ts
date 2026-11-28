import {z} from "zod";

export const checkoutSchema = z.object({
  address: z.string().min(3, { message: "Address must be at least 3 characters long" }),
  phone: z.string().min(11, { message: "Phone must be at least 11 characters long" })
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'], { message: "Invalid order status" })
})
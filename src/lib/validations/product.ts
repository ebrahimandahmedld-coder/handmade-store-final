import { z } from "zod";
export const productSchema = z.object({
  id: z.uuid().optional(), title_ar: z.string().trim().min(3), title_en: z.string(), slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  description_ar: z.string(), description_en: z.string(), region: z.string(), materials: z.string(),
  category_id: z.coerce.number().int().positive(), artisan_id: z.uuid().nullable(),
  is_made_to_order: z.boolean(), is_gift_ready: z.boolean(), is_active: z.boolean(),
  lead_time_days: z.coerce.number().int().positive().nullable(), images: z.array(z.url()).max(8),
  variants: z.array(z.object({ id: z.uuid().optional(), name_ar: z.string().trim().min(1),
    price_egp: z.coerce.number().positive(), stock: z.coerce.number().int().min(0), oldStock: z.number().optional() })).min(1),
});

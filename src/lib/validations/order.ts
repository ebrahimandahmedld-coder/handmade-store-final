import { z } from "zod";
/** يحول الأرقام العربية لإنجليزية قبل التحقق من التليفون */
export const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\s/g, "");
const phone = z.string().transform(digits).pipe(z.string().regex(/^01[0125]\d{8}$/));
export const orderSchema = z.object({
  requestId: z.uuid(),
  customer: z.object({ name: z.string().trim().min(3).max(80), phone, governorate: z.string().min(1),
    address: z.string().trim().min(10).max(300), notes: z.string().max(500) }),
  items: z.array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(20) })).min(1).max(30),
});
export const trackSchema = z.object({ orderNo: z.string().trim().regex(/^[0-9a-fA-F]{10}$/), phone });
export const reviewSchema = trackSchema.extend({ itemId: z.uuid(), rating: z.coerce.number().int().min(1).max(5), comment: z.string().max(1000) });

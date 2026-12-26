import test from "node:test";
import assert from "node:assert";
import { orderSchema } from "../src/lib/validations/order.ts";
const id = "11111111-1111-4111-8111-111111111111";
const ok = { requestId: id, items: [{ variant_id: id, quantity: 1 }],
  customer: { name: "عميل تجريبي", phone: "٠١٠١٢٣٤٥٦٧٨", governorate: "القاهرة", address: "شارع تجريبي رقم 1", notes: "" } };
test("الأرقام العربية مقبولة", () => assert.equal(orderSchema.parse(ok).customer.phone, "01012345678"));
test("كمية سالبة مرفوضة", () => assert.equal(orderSchema.safeParse({ ...ok, items: [{ variant_id: id, quantity: -1 }] }).success, false));

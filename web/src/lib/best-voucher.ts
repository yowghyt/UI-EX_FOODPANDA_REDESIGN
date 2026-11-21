import { previewVoucher, type OrderInput } from "./order";
import { VOUCHERS } from "./vouchers";

/** The voucher that saves the most on this order right now, if any. */
export function bestVoucher(input: OrderInput) {
  let best: { code: string; saving: number; left: number | null; total: number } | null = null;
  for (const v of VOUCHERS) {
    const { withVoucher } = previewVoucher(input, v);
    if (!withVoucher?.voucher) continue;
    if (!best || withVoucher.voucher.amount > best.saving) {
      best = { code: v.code, saving: withVoucher.voucher.amount, left: withVoucher.left, total: withVoucher.total };
    }
  }
  return best;
}

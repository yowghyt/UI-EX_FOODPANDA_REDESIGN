import type { Metadata } from "next";
import { VoucherPicker } from "./voucher-picker";

export const metadata: Metadata = { title: "Vouchers" };

export default function VouchersPage() {
  return <VoucherPicker />;
}

import type { LedgerEntryRecord } from "@dukaandev/shared";
import { calculateBalance } from "@dukaandev/shared";

export { calculateBalance };

export function amountToPaise(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(text)) return null;
  const [rupees, paise = ""] = text.split(".");
  return Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
}

export function balanceOf(entries: ReadonlyArray<Pick<LedgerEntryRecord, "entryType" | "amountPaise">>): number {
  return calculateBalance(entries);
}

export type Locale = "hi" | "mr" | "en";
export type TemplateKey = "khata" | "appointments" | "inventory";
export type LedgerEntryType = "credit" | "repayment";

export interface AppConfiguration {
  schemaVersion: 1;
  templateKey: TemplateKey;
  locale: Locale;
  features: { gstField: boolean; weeklyReminder: boolean };
  reminder: { enabled: boolean; weekday: number; channel: "mock_whatsapp" };
  labels: Record<string, string>;
  fields: Array<{ key: string; enabled: boolean; type: "text" }>;
}

export interface AppRecord {
  id: string;
  name: string;
  templateKey: TemplateKey;
  locale: Locale;
  config: AppConfiguration;
}

export interface CustomerRecord {
  id: string;
  appId: string;
  displayName: string;
  gstNumber?: string | null;
  balancePaise: number;
  createdAt: string;
}

export interface LedgerEntryRecord {
  id: string;
  customerId: string;
  entryType: LedgerEntryType;
  amountPaise: number;
  note: string | null;
  occurredAt: string;
}

export function calculateBalance(entries: ReadonlyArray<Pick<LedgerEntryRecord, "entryType" | "amountPaise">>): number {
  return entries.reduce((balance, entry) => balance + (entry.entryType === "credit" ? entry.amountPaise : -entry.amountPaise), 0);
}

import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { AppConfiguration, Locale } from "@dukaandev/shared";

const dbPath = process.env.DUKAANDEV_DB_PATH ?? path.resolve(".data/dukaandev.sqlite");
mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS apps (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    template_key TEXT NOT NULL CHECK(template_key IN ('khata','appointments','inventory')),
    locale TEXT NOT NULL CHECK(locale IN ('hi','mr','en')),
    config_json TEXT NOT NULL,
    config_version INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    app_id TEXT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 100),
    phone_e164 TEXT,
    gst_number TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ledger_entries (
    id TEXT PRIMARY KEY,
    app_id TEXT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    entry_type TEXT NOT NULL CHECK(entry_type IN ('credit','repayment')),
    amount_paise INTEGER NOT NULL CHECK(amount_paise > 0),
    note TEXT,
    occurred_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reminder_logs (
    id TEXT PRIMARY KEY,
    app_id TEXT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    sunday_key TEXT NOT NULL,
    balance_paise INTEGER NOT NULL,
    status TEXT NOT NULL CHECK(status = 'mock_sent'),
    created_at TEXT NOT NULL,
    UNIQUE(app_id, customer_id, sunday_key)
  );
  CREATE INDEX IF NOT EXISTS customers_app_name ON customers(app_id, display_name);
  CREATE INDEX IF NOT EXISTS ledger_app_customer_time ON ledger_entries(app_id, customer_id, occurred_at);
  CREATE INDEX IF NOT EXISTS reminders_app_sunday ON reminder_logs(app_id, sunday_key);
`);

const customerColumns = db.prepare("PRAGMA table_info(customers)").all() as Array<{ name: string }>;
if (!customerColumns.some((column) => column.name === "gst_number")) db.exec("ALTER TABLE customers ADD COLUMN gst_number TEXT");

const labels: Record<Locale, Record<string, string>> = {
  hi: { customer: "ग्राहक", credit: "उधार", repayment: "जमा", balance: "बाकी", addCustomer: "ग्राहक जोड़ें", addEntry: "लेन-देन जोड़ें", reminder: "रविवार रिमाइंडर" },
  mr: { customer: "ग्राहक", credit: "उधारी", repayment: "जमा", balance: "बाकी", addCustomer: "ग्राहक जोडा", addEntry: "नोंद जोडा", reminder: "रविवारची आठवण" },
  en: { customer: "Customer", credit: "Credit", repayment: "Payment", balance: "Balance", addCustomer: "Add customer", addEntry: "Add entry", reminder: "Sunday reminder" }
};
const demoConfig: AppConfiguration = {
  schemaVersion: 1, templateKey: "khata", locale: "hi",
  features: { gstField: false, weeklyReminder: true },
  reminder: { enabled: true, weekday: 0, channel: "mock_whatsapp" },
  labels: labels.hi,
  fields: [{ key: "gstNumber", enabled: false, type: "text" }]
};
const now = new Date().toISOString();
db.prepare(`INSERT OR IGNORE INTO apps (id,name,template_key,locale,config_json,created_at,updated_at)
  VALUES (?,?,?,?,?,?,?)`).run("demo-khata", "माझे दुकान", "khata", "hi", JSON.stringify(demoConfig), now, now);

export function parseConfig(json: string): AppConfiguration {
  return JSON.parse(json) as AppConfiguration;
}

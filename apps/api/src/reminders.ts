import { randomUUID } from "node:crypto";
import type { Database } from "better-sqlite3";
import { parseConfig } from "./db.js";
import { sendMockWhatsApp } from "./mockWhatsAppSender.js";

export function sundayKeyInIndia(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const sunday = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)));
  sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay());
  return `${sunday.getUTCFullYear()}-${String(sunday.getUTCMonth() + 1).padStart(2, "0")}-${String(sunday.getUTCDate()).padStart(2, "0")}`;
}

export function sendAppReminders(database: Database, appId: string, now = new Date()) {
  const app = database.prepare("SELECT id, config_json FROM apps WHERE id = ?").get(appId) as { id: string; config_json: string } | undefined;
  if (!app) return null;
  const config = parseConfig(app.config_json);
  if (!config.reminder.enabled || config.reminder.channel !== "mock_whatsapp") return [];
  const customers = database.prepare(`SELECT c.id, c.display_name, COALESCE(SUM(CASE e.entry_type WHEN 'credit' THEN e.amount_paise ELSE -e.amount_paise END),0) AS balance_paise
    FROM customers c LEFT JOIN ledger_entries e ON e.customer_id = c.id AND e.app_id = c.app_id
    WHERE c.app_id = ? GROUP BY c.id, c.display_name HAVING balance_paise > 0`).all(appId) as Array<{ id: string; display_name: string; balance_paise: number }>;
  const sundayKey = sundayKeyInIndia(now);
  const messages = [];
  const insert = database.prepare(`INSERT OR IGNORE INTO reminder_logs (id,app_id,customer_id,sunday_key,balance_paise,status,created_at) VALUES (?,?,?,?,?,'mock_sent',?)`);
  for (const customer of customers) {
    const result = insert.run(randomUUID(), appId, customer.id, sundayKey, customer.balance_paise, now.toISOString());
    if (result.changes === 0) continue;
    messages.push(sendMockWhatsApp({ appId, customerId: customer.id, customerName: customer.display_name, balancePaise: customer.balance_paise, message: `Namaste ${customer.display_name}, your shop khata balance is ₹${(customer.balance_paise / 100).toFixed(2)}. This is a demo reminder.` }));
  }
  return messages;
}

export function runSundayReminderJob(database: Database, now = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).format(now);
  if (weekday !== "Sun") return { skipped: true, sent: 0 };
  const apps = database.prepare("SELECT id FROM apps").all() as Array<{ id: string }>;
  const sent = apps.flatMap((app) => sendAppReminders(database, app.id, now) ?? []);
  return { skipped: false, sent: sent.length };
}

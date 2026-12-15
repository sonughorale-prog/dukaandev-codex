import express from "express";
import { randomUUID } from "node:crypto";
import type { Database } from "better-sqlite3";
import type { AppConfiguration, LedgerEntryType } from "@dukaandev/shared";
import { amountToPaise } from "./balance.js";
import { parseConfig } from "./db.js";
import { sendAppReminders, sundayKeyInIndia } from "./reminders.js";
import { buildProposal, isAppConfiguration, repairConfiguration, validateWithRepair } from "./generator.js";

export function createApp(database: Database) {
  const app = express();
  app.use(express.json({ limit: "20kb" }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/api/requests/interpret", (req, res) => {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (text.length < 3 || text.length > 1000) return res.status(400).json({ error: "Request must be 3–1000 characters" });
    const proposal = buildProposal(text, req.body?.localeHint);
    const validated = validateWithRepair(proposal, isAppConfiguration, repairConfiguration, 3);
    if (!validated.ok || !validated.value) return res.status(422).json({ error: "Could not create a valid app configuration", repairAttempts: validated.attempts });
    return res.json({ proposal: validated.value, explanation: `Suggested ${validated.value.templateKey} template in ${validated.value.locale}`, repairAttempts: validated.attempts });
  });

  app.post("/api/apps", (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 80) : "My shop";
    const validated = validateWithRepair(req.body?.config, isAppConfiguration, repairConfiguration, 3);
    if (!validated.ok || !validated.value) return res.status(400).json({ error: "Invalid app configuration", repairAttempts: validated.attempts });
    const id = randomUUID(); const now = new Date().toISOString(); const config = validated.value;
    database.prepare("INSERT INTO apps(id,name,template_key,locale,config_json,config_version,created_at,updated_at) VALUES(?,?,?,?,?,1,?,?)").run(id, name || "My shop", config.templateKey, config.locale, JSON.stringify(config), now, now);
    return res.status(201).json({ id, name: name || "My shop", templateKey: config.templateKey, locale: config.locale, config, repairAttempts: validated.attempts });
  });

  app.get("/api/apps/:appId", (req, res) => {
    const row = database.prepare("SELECT id,name,template_key,locale,config_json FROM apps WHERE id = ?").get(req.params.appId) as { id: string; name: string; template_key: AppConfiguration["templateKey"]; locale: AppConfiguration["locale"]; config_json: string } | undefined;
    if (!row) return res.status(404).json({ error: "App not found" });
    return res.json({ id: row.id, name: row.name, templateKey: row.template_key, locale: row.locale, config: parseConfig(row.config_json) });
  });

  app.post("/api/apps/:appId/edits", (req, res) => {
    const instruction = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (instruction.length < 2 || instruction.length > 500) return res.status(400).json({ error: "Edit must be 2–500 characters" });
    const appRow = database.prepare("SELECT config_json FROM apps WHERE id=?").get(req.params.appId) as { config_json: string } | undefined;
    if (!appRow) return res.status(404).json({ error: "App not found" });
    if (!/\b(gst|gstin)\b|जीएसटी/i.test(instruction)) return res.status(422).json({ error: "This demo currently supports the GST field edit" });
    const current = parseConfig(appRow.config_json);
    const candidate = { ...current, features: { ...current.features, gstField: true }, fields: current.fields.map((field) => field.key === "gstin" ? { ...field, enabled: true } : field) };
    if (!candidate.fields.some((field) => field.key === "gstin")) candidate.fields.push({ key: "gstin", enabled: true, type: "text" });
    const validated = validateWithRepair(candidate, isAppConfiguration, repairConfiguration, 3);
    if (!validated.ok || !validated.value) return res.status(422).json({ error: "Edit could not be validated", repairAttempts: validated.attempts });
    database.prepare("UPDATE apps SET config_json=?,config_version=config_version+1,updated_at=? WHERE id=?").run(JSON.stringify(validated.value), new Date().toISOString(), req.params.appId);
    return res.json({ appId: req.params.appId, config: validated.value, repairAttempts: validated.attempts });
  });

  app.get("/api/apps/:appId/customers", (req, res) => {
    const rows = database.prepare(`SELECT c.id,c.app_id,c.display_name,c.gst_number,c.created_at,
      COALESCE(SUM(CASE e.entry_type WHEN 'credit' THEN e.amount_paise ELSE -e.amount_paise END),0) AS balance_paise
      FROM customers c LEFT JOIN ledger_entries e ON e.customer_id=c.id AND e.app_id=c.app_id
      WHERE c.app_id=? GROUP BY c.id ORDER BY c.display_name COLLATE NOCASE`).all(req.params.appId) as Array<{ id: string; app_id: string; display_name: string; gst_number: string | null; created_at: string; balance_paise: number }>;
    return res.json(rows.map((r) => ({ id: r.id, appId: r.app_id, displayName: r.display_name, gstNumber: r.gst_number, createdAt: r.created_at, balancePaise: r.balance_paise })));
  });

  app.post("/api/apps/:appId/customers", (req, res) => {
    const name = typeof req.body?.displayName === "string" ? req.body.displayName.trim() : "";
    if (name.length < 1 || name.length > 100) return res.status(400).json({ error: "Customer name must be 1–100 characters" });
    const appRow = database.prepare("SELECT config_json FROM apps WHERE id=?").get(req.params.appId) as { config_json: string } | undefined;
    if (!appRow) return res.status(404).json({ error: "App not found" });
    const config = parseConfig(appRow.config_json);
    const gstInput = typeof req.body?.gstNumber === "string" ? req.body.gstNumber.trim().toUpperCase() : "";
    if (gstInput && !config.features.gstField) return res.status(400).json({ error: "Enable the GST field before adding a GSTIN" });
    if (gstInput && !/^[0-9A-Z]{15}$/.test(gstInput)) return res.status(400).json({ error: "GSTIN must contain 15 letters or numbers" });
    const id = randomUUID(); const now = new Date().toISOString();
    database.prepare("INSERT INTO customers(id,app_id,display_name,gst_number,created_at) VALUES(?,?,?,?,?)").run(id, req.params.appId, name, gstInput || null, now);
    return res.status(201).json({ id, appId: req.params.appId, displayName: name, gstNumber: gstInput || null, balancePaise: 0, createdAt: now });
  });

  app.get("/api/apps/:appId/customers/:customerId/entries", (req, res) => {
    if (!database.prepare("SELECT 1 FROM customers WHERE id=? AND app_id=?").get(req.params.customerId, req.params.appId)) return res.status(404).json({ error: "Customer not found" });
    const rows = database.prepare("SELECT id,customer_id,entry_type,amount_paise,note,occurred_at FROM ledger_entries WHERE app_id=? AND customer_id=? ORDER BY occurred_at DESC,created_at DESC LIMIT 200").all(req.params.appId, req.params.customerId) as Array<{ id: string; customer_id: string; entry_type: LedgerEntryType; amount_paise: number; note: string | null; occurred_at: string }>;
    return res.json(rows.map((r) => ({ id: r.id, customerId: r.customer_id, entryType: r.entry_type, amountPaise: r.amount_paise, note: r.note, occurredAt: r.occurred_at })));
  });

  app.post("/api/apps/:appId/customers/:customerId/entries", (req, res) => {
    if (!database.prepare("SELECT 1 FROM customers WHERE id=? AND app_id=?").get(req.params.customerId, req.params.appId)) return res.status(404).json({ error: "Customer not found" });
    const type = req.body?.entryType as LedgerEntryType;
    if (type !== "credit" && type !== "repayment") return res.status(400).json({ error: "Entry type must be credit or repayment" });
    const amountPaise = amountToPaise(req.body?.amount);
    if (amountPaise === null || amountPaise <= 0 || amountPaise > 1000000000) return res.status(400).json({ error: "Enter a positive amount up to ₹10,000,000" });
    const note = typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 160) : null;
    const occurredAt = new Date().toISOString(); const id = randomUUID();
    database.prepare("INSERT INTO ledger_entries(id,app_id,customer_id,entry_type,amount_paise,note,occurred_at,created_at) VALUES(?,?,?,?,?,?,?,?)").run(id, req.params.appId, req.params.customerId, type, amountPaise, note, occurredAt, occurredAt);
    return res.status(201).json({ id, customerId: req.params.customerId, entryType: type, amountPaise, note, occurredAt });
  });

  app.get("/api/apps/:appId/reminders/preview", (req, res) => {
    const appRow = database.prepare("SELECT config_json FROM apps WHERE id=?").get(req.params.appId) as { config_json: string } | undefined;
    if (!appRow) return res.status(404).json({ error: "App not found" });
    const config = parseConfig(appRow.config_json);
    const due = database.prepare(`SELECT c.id AS customer_id,c.display_name,COALESCE(SUM(CASE e.entry_type WHEN 'credit' THEN e.amount_paise ELSE -e.amount_paise END),0) AS balance_paise,
      (SELECT status FROM reminder_logs r WHERE r.app_id=c.app_id AND r.customer_id=c.id AND r.sunday_key=? LIMIT 1) AS sent_status
      FROM customers c LEFT JOIN ledger_entries e ON e.customer_id=c.id AND e.app_id=c.app_id WHERE c.app_id=? GROUP BY c.id HAVING balance_paise>0 ORDER BY c.display_name`).all(new Date().toISOString().slice(0,10), req.params.appId) as Array<{ customer_id: string; display_name: string; balance_paise: number; sent_status: string | null }>;
    return res.json({ enabled: config.reminder.enabled, channel: config.reminder.channel, weekday: config.reminder.weekday, reminders: due.map((r) => ({ customerId: r.customer_id, customerName: r.display_name, balancePaise: r.balance_paise, sent: Boolean(r.sent_status) })) });
  });

  app.post("/api/apps/:appId/reminders/mock-send", (req, res) => {
    const sent = sendAppReminders(database, req.params.appId) ;
    if (sent === null) return res.status(404).json({ error: "App not found" });
    return res.json({ provider: "mock-whatsapp", sent: sent.length, messages: sent });
  });

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (error instanceof SyntaxError) return res.status(400).json({ error: "Invalid JSON body" });
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  });
  return app;
}

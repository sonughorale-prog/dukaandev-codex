import Database from "better-sqlite3";

export function testDatabase() {
  const database = new Database(":memory:");
  database.pragma("foreign_keys = ON");
  database.exec(`CREATE TABLE apps(id TEXT PRIMARY KEY,name TEXT NOT NULL,template_key TEXT NOT NULL,locale TEXT NOT NULL,config_json TEXT NOT NULL,config_version INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
    CREATE TABLE customers(id TEXT PRIMARY KEY,app_id TEXT NOT NULL REFERENCES apps(id),display_name TEXT NOT NULL,phone_e164 TEXT,gst_number TEXT,created_at TEXT NOT NULL);
    CREATE TABLE ledger_entries(id TEXT PRIMARY KEY,app_id TEXT NOT NULL REFERENCES apps(id),customer_id TEXT NOT NULL REFERENCES customers(id),entry_type TEXT NOT NULL,amount_paise INTEGER NOT NULL,note TEXT,occurred_at TEXT NOT NULL,created_at TEXT NOT NULL);
    CREATE TABLE reminder_logs(id TEXT PRIMARY KEY,app_id TEXT NOT NULL REFERENCES apps(id),customer_id TEXT NOT NULL REFERENCES customers(id),sunday_key TEXT NOT NULL,balance_paise INTEGER NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(app_id,customer_id,sunday_key));`);
  return database;
}

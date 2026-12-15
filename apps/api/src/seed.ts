import { db } from "./db.js";

const createdAt = "2026-01-04T06:00:00.000Z";
const seed = db.transaction(() => {
  const addCustomer = db.prepare("INSERT OR IGNORE INTO customers(id,app_id,display_name,created_at) VALUES(?,?,?,?)");
  addCustomer.run("demo-customer-asha", "demo-khata", "Demo Customer Asha", createdAt);
  addCustomer.run("demo-customer-ravi", "demo-khata", "Demo Customer Ravi", createdAt);
  const addEntry = db.prepare("INSERT OR IGNORE INTO ledger_entries(id,app_id,customer_id,entry_type,amount_paise,note,occurred_at,created_at) VALUES(?,?,?,?,?,?,?,?)");
  addEntry.run("demo-entry-asha-credit", "demo-khata", "demo-customer-asha", "credit", 250000, "Demo grocery balance", createdAt, createdAt);
  addEntry.run("demo-entry-asha-payment", "demo-khata", "demo-customer-asha", "repayment", 50000, "Demo partial payment", "2026-01-05T06:00:00.000Z", "2026-01-05T06:00:00.000Z");
  addEntry.run("demo-entry-ravi-credit", "demo-khata", "demo-customer-ravi", "credit", 119900, "Demo monthly balance", createdAt, createdAt);
});

seed();
console.info("Inserted synthetic DukaanDev demo customers and ledger entries.");
db.close();

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { sendAppReminders, sundayKeyInIndia } from "./reminders.js";
import { testDatabase } from "./testHelpers.js";

describe("Sunday reminder scheduling", () => {
  let db: ReturnType<typeof testDatabase>; beforeEach(() => { db = testDatabase(); }); afterEach(() => db.close());
  it("uses the India calendar date around UTC Sunday rollover", () => {
    expect(sundayKeyInIndia(new Date("2026-12-19T18:00:00.000Z"))).toBe("2026-12-13");
    expect(sundayKeyInIndia(new Date("2026-12-20T20:00:00.000Z"))).toBe("2026-12-20");
  });
  it("sends once per customer and India Sunday, only for positive balances", () => {
    const appId = "app1", customerId = "customer1", now = new Date("2026-12-20T06:00:00.000Z");
    const config = { schemaVersion: 1, templateKey: "khata", locale: "hi", features: { gstField: false, weeklyReminder: true }, reminder: { enabled: true, weekday: 0, channel: "mock_whatsapp" }, labels: {}, fields: [] };
    db.prepare("INSERT INTO apps VALUES(?,?,?,?,?,1,?,?)").run(appId, "Demo", "khata", "hi", JSON.stringify(config), now.toISOString(), now.toISOString());
    db.prepare("INSERT INTO customers VALUES(?,?,?,NULL,NULL,?)").run(customerId, appId, "Asha", now.toISOString());
    db.prepare("INSERT INTO ledger_entries VALUES(?,?,?,?,?,NULL,?,?)").run("entry1", appId, customerId, "credit", 2500, now.toISOString(), now.toISOString());
    expect(sendAppReminders(db, appId, now)).toHaveLength(1);
    expect(sendAppReminders(db, appId, now)).toHaveLength(0);
    expect(db.prepare("SELECT sunday_key FROM reminder_logs").get()).toEqual({ sunday_key: "2026-12-20" });
  });
});


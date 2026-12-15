import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Server } from "node:http";
import { createApp } from "./app.js";
import { testDatabase } from "./testHelpers.js";

describe("DukaanDev API end-to-end flow", () => {
  let db: ReturnType<typeof testDatabase>; let server: Server; let base = "";
  beforeEach(() => { db = testDatabase(); });
  afterEach(async () => { if (server?.listening) await new Promise<void>((resolve) => server.close(() => resolve())); db.close(); });
  it("creates a Khata, records credit and payment, applies GST edit, and reports balance/reminder", async () => {
    server = createApp(db).listen(0);
    await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    const address = server.address(); if (!address || typeof address === "string") throw new Error("No test server address"); base = `http://127.0.0.1:${address.port}`;
    const post = async (path: string, body: unknown) => fetch(`${base}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const proposalResponse = await post("/api/requests/interpret", { text: "Mujhe udhaar app chahiye, Sunday reminder with GST", localeHint: "hi" });
    expect(proposalResponse.status).toBe(200); const { proposal } = await proposalResponse.json() as { proposal: { templateKey: string; features: { gstField: boolean } } };
    expect(proposal.templateKey).toBe("khata"); expect(proposal.features.gstField).toBe(true);
    const createResponse = await post("/api/apps", { name: "Demo shop", config: proposal }); expect(createResponse.status).toBe(201);
    const app = await createResponse.json() as { id: string };
    const customerResponse = await post(`/api/apps/${app.id}/customers`, { displayName: "Asha", gstNumber: "27ABCDE1234F1Z5" }); expect(customerResponse.status).toBe(201);
    const customer = await customerResponse.json() as { id: string };
    expect((await post(`/api/apps/${app.id}/customers/${customer.id}/entries`, { entryType: "credit", amount: "150.50" })).status).toBe(201);
    expect((await post(`/api/apps/${app.id}/customers/${customer.id}/entries`, { entryType: "repayment", amount: "50.25" })).status).toBe(201);
    expect((await post(`/api/apps/${app.id}/edits`, { text: "GST bhi add karo" })).status).toBe(200);
    const customers = await (await fetch(`${base}/api/apps/${app.id}/customers`)).json() as Array<{ balancePaise: number; gstNumber: string }>;
    expect(customers[0]).toMatchObject({ balancePaise: 10025, gstNumber: "27ABCDE1234F1Z5" });
    const preview = await (await fetch(`${base}/api/apps/${app.id}/reminders/preview`)).json() as { reminders: Array<{ balancePaise: number }> };
    expect(preview.reminders[0].balancePaise).toBe(10025);
  });
  it("rejects SQL-like customer input safely and validates amount input", async () => {
    server = createApp(db).listen(0); await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address(); if (!address || typeof address === "string") throw new Error("No test server address"); base = `http://127.0.0.1:${address.port}`;
    const config = { schemaVersion: 1, templateKey: "khata", locale: "en", features: { gstField: false, weeklyReminder: true }, reminder: { enabled: true, weekday: 0, channel: "mock_whatsapp" }, labels: {}, fields: [] };
    const created = await (await fetch(`${base}/api/apps`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Demo", config }) })).json() as { id: string };
    const response = await fetch(`${base}/api/apps/${created.id}/customers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: "x'; DROP TABLE apps;--" }) });
    expect(response.status).toBe(201); expect(db.prepare("SELECT name FROM sqlite_master WHERE name='apps'").get()).toBeTruthy();
    const customer = await response.json() as { id: string };
    const invalidAmount = await fetch(`${base}/api/apps/${created.id}/customers/${customer.id}/entries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entryType: "credit", amount: "0" }) });
    expect(invalidAmount.status).toBe(400);
  });
});

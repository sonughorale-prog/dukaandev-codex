import { describe, expect, it } from "vitest";
import { isAppConfiguration, repairConfiguration, validateWithRepair } from "./generator.js";

describe("configuration validation and repair", () => {
  it("rejects malformed field values without throwing and repairs at most once", () => {
    const result = validateWithRepair({ schemaVersion: 1, fields: [null] }, isAppConfiguration, repairConfiguration, 3);
    expect(result.ok).toBe(true);
    expect(result.attempts).toBe(1);
  });
  it("keeps reminder and GST flags consistent with their configured fields", () => {
    const candidate = { schemaVersion: 1, templateKey: "khata", locale: "en", features: { gstField: true, weeklyReminder: false }, reminder: { enabled: true, weekday: 0, channel: "mock_whatsapp" }, labels: {}, fields: [] };
    const repaired = repairConfiguration(candidate);
    expect(isAppConfiguration(repaired)).toBe(true);
    expect(repaired).toMatchObject({ features: { gstField: true, weeklyReminder: false }, reminder: { enabled: false }, fields: [{ key: "gstin", enabled: true }] });
  });
});

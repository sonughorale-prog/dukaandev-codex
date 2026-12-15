import type { AppConfiguration, Locale, TemplateKey } from "@dukaandev/shared";

export function buildProposal(text: string, localeHint?: unknown): AppConfiguration {
  const source = text.toLocaleLowerCase();
  const templateKey: TemplateKey = /appointment|booking|भेट|अपॉइंटमेंट|बुकिंग/.test(source) ? "appointments" : /stock|inventory|सamaan|सामान|माल/.test(source) ? "inventory" : "khata";
  const locale: Locale = localeHint === "mr" || (typeof localeHint === "string" && /मराठी|majha|karaycha|paise/.test(source)) ? "mr" : localeHint === "hi" || /[\u0900-\u097f]/.test(text) ? (/[ळऴ]/.test(text) ? "mr" : "hi") : "en";
  const gstField = /gst|जीएसटी/i.test(source);
  const weeklyReminder = /sunday|रविवार|रविवारी|आठवड|weekly/i.test(source);
  const labels: Record<string, string> = locale === "hi" ? { customers: "ग्राहक", balance: "बाकी रकम", credit: "उधार", payment: "जमा" } : locale === "mr" ? { customers: "ग्राहक", balance: "बाकी रक्कम", credit: "उधारी", payment: "जमा" } : { customers: "Customers", balance: "Outstanding", credit: "Credit", payment: "Payment" };
  return { schemaVersion: 1, templateKey, locale, features: { gstField, weeklyReminder }, reminder: { enabled: weeklyReminder, weekday: 0, channel: "mock_whatsapp" }, labels, fields: gstField ? [{ key: "gstin", enabled: true, type: "text" }] : [] };
}

export function isAppConfiguration(value: unknown): value is AppConfiguration {
  if (!value || typeof value !== "object") return false;
  const config = value as Partial<AppConfiguration>;
  return config.schemaVersion === 1 && ["khata", "appointments", "inventory"].includes(String(config.templateKey)) && ["hi", "mr", "en"].includes(String(config.locale)) && typeof config.features?.gstField === "boolean" && typeof config.features?.weeklyReminder === "boolean" && config.reminder?.weekday === 0 && config.reminder?.channel === "mock_whatsapp" && typeof config.reminder.enabled === "boolean" && !!config.labels && typeof config.labels === "object" && Array.isArray(config.fields) && config.fields.every((field) => typeof field.key === "string" && typeof field.enabled === "boolean" && field.type === "text");
}

export function repairConfiguration(value: unknown): unknown {
  if (!value || typeof value !== "object") return buildProposal("khata", "en");
  const candidate = value as Partial<AppConfiguration>;
  const base = buildProposal("shop khata", candidate.locale);
  return { ...base, ...candidate, schemaVersion: 1, templateKey: ["khata", "appointments", "inventory"].includes(String(candidate.templateKey)) ? candidate.templateKey : "khata", features: { ...base.features, ...candidate.features }, reminder: { ...base.reminder, ...candidate.reminder, weekday: 0, channel: "mock_whatsapp" }, labels: candidate.labels && typeof candidate.labels === "object" ? candidate.labels : base.labels, fields: Array.isArray(candidate.fields) ? candidate.fields : base.fields };
}

export function validateWithRepair<T>(value: unknown, validate: (candidate: unknown) => candidate is T, repair: (candidate: unknown) => unknown, maxRetries = 3): { ok: boolean; value?: T; attempts: number } {
  let candidate = value;
  for (let attempts = 0; attempts <= maxRetries; attempts++) {
    if (validate(candidate)) return { ok: true, value: candidate, attempts };
    if (attempts < maxRetries) candidate = repair(candidate);
  }
  return { ok: false, attempts: maxRetries };
}

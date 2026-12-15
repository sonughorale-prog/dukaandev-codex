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
  if (config.schemaVersion !== 1 || !["khata", "appointments", "inventory"].includes(String(config.templateKey)) || !["hi", "mr", "en"].includes(String(config.locale))) return false;
  if (typeof config.features?.gstField !== "boolean" || typeof config.features.weeklyReminder !== "boolean") return false;
  if (config.reminder?.weekday !== 0 || config.reminder.channel !== "mock_whatsapp" || typeof config.reminder.enabled !== "boolean") return false;
  if (!config.labels || typeof config.labels !== "object" || Array.isArray(config.labels) || !Array.isArray(config.fields)) return false;
  if (!config.fields.every((field) => Boolean(field && typeof field === "object" && typeof field.key === "string" && typeof field.enabled === "boolean" && field.type === "text"))) return false;
  const gstFieldEnabled = config.fields.some((field) => field.key === "gstin" && field.enabled);
  return config.features.weeklyReminder === config.reminder.enabled && config.features.gstField === gstFieldEnabled;
}

export function repairConfiguration(value: unknown): unknown {
  if (!value || typeof value !== "object") return buildProposal("khata", "en");
  const candidate = value as Partial<AppConfiguration>;
  const base = buildProposal("shop khata", candidate.locale);
  const features = { ...base.features, ...candidate.features };
  const fields = Array.isArray(candidate.fields) && candidate.fields.every((field) => Boolean(field && typeof field === "object" && typeof field.key === "string" && typeof field.enabled === "boolean" && field.type === "text")) ? candidate.fields.map((field) => field.key === "gstin" ? { ...field, enabled: features.gstField } : field) : base.fields;
  if (features.gstField && !fields.some((field) => field.key === "gstin")) fields.push({ key: "gstin", enabled: true, type: "text" });
  return { ...base, ...candidate, schemaVersion: 1, templateKey: ["khata", "appointments", "inventory"].includes(String(candidate.templateKey)) ? candidate.templateKey : "khata", features, reminder: { ...base.reminder, ...candidate.reminder, enabled: features.weeklyReminder, weekday: 0, channel: "mock_whatsapp" }, labels: candidate.labels && typeof candidate.labels === "object" && !Array.isArray(candidate.labels) ? candidate.labels : base.labels, fields };
}

export function validateWithRepair<T>(value: unknown, validate: (candidate: unknown) => candidate is T, repair: (candidate: unknown) => unknown, maxRetries = 3): { ok: boolean; value?: T; attempts: number } {
  let candidate = value;
  for (let attempts = 0; attempts <= maxRetries; attempts++) {
    if (validate(candidate)) return { ok: true, value: candidate, attempts };
    if (attempts < maxRetries) candidate = repair(candidate);
  }
  return { ok: false, attempts: maxRetries };
}

# DukaanDev — Product Requirements Document

**Status:** Stage 2 planning draft  
**Audience:** Solo hackathon build and reviewers  
**Primary demo:** A shopkeeper requests a Khata app in Hindi and gets a configurable, shareable demo app.

## 1. Product summary

DukaanDev turns a short Hindi, Marathi, or English text/voice request into a small, usable business web app. It selects one of three bounded starter templates (Khata, Appointments, Inventory), proposes localized labels and features for review, creates an app instance, validates the configuration, and provides a shareable route. Follow-up edits update the existing app configuration with minimal changes and preserve its records.

The hackathon build demonstrates this flow with deterministic rules and fake data. It is not a general-purpose code generator and does not send real reminders.

## 2. Problem and users

Neighborhood retailers often use customer-wise handwritten ledgers for udhaar. Finding an account and reconciling a balance can be slow, while switching tools can introduce language, device, connectivity, and trust barriers. The underlying desk research and its limitations are documented in [`problem.md`](problem.md).

### Primary user

A small owner-operated shopkeeper who needs to record customer credit and repayments quickly on a phone, in a familiar language, without learning accounting software.

### Secondary actors

- A family member or staff member who may help configure the shop's app.
- A customer who may review a balance with the shopkeeper. No customer account is required for the demo.

## 3. Goals and non-goals

### Goals

- Convert the supplied sample request into a Khata configuration with a mock Sunday WhatsApp reminder.
- Support Hindi, Marathi, and English text requests and localized UI labels, with user review/correction before creation.
- Let a shopkeeper add a fake customer, record credit/repayment, and see the correct balance.
- Keep a stable app route so a configured app can be reopened and shared on the same running deployment.
- Apply a supported follow-up such as “GST bhi add karo” to the existing configuration while preserving records.
- Validate generated configuration and retry repair no more than three times.
- Provide a mobile-first, low-overhead PWA shell and clear local setup instructions.

### Non-goals

- Arbitrary app/code generation or unbounded autonomous code changes.
- Sending real WhatsApp/SMS/email/push reminders or processing payments.
- Real shop/customer data, customer-facing login, identity verification, production multi-tenant security, or real public-shop deployment.
- Tax filing/advice, GST compliance, lending/credit scoring, collections, payroll, full accounting, or full ERP/POS.
- Guaranteed voice recognition across all devices, accents, dialects, or noisy shop environments.
- Full offline multi-device synchronization. The UI must communicate connectivity/save state clearly; offline writes require explicit implementation and tests before being claimed.

## 4. User stories and acceptance criteria

### Request and template selection

- As a shopkeeper, I can type a request in Hindi, Marathi, or English so I do not need to know software terminology.
- As a shopkeeper, I can optionally dictate a request on supported browsers and edit the transcript before creating an app.
- As a shopkeeper, I can review and correct the selected template, language, labels, and features before creation.

**Acceptance:** The supplied “Mujhe ek app chahiye jisme udhaar likh sakun aur har Sunday customer ko reminder jaye.” request selects Khata, Hindi, and the Sunday reminder preview. Representative requests can select Appointments and Inventory. Text works when speech recognition is unavailable.

### Configured app and Khata

- As a shopkeeper, I can create and reopen an app at a stable share route.
- As a shopkeeper, I can add a customer and a credit or repayment entry using large, clear controls.
- As a shopkeeper, I can see the customer's running balance and dated entry history.
- As a shopkeeper, I can review and trigger a Sunday reminder through a mock WhatsApp sender.

**Acceptance:** App config and fake Khata records persist in SQLite. Balance equals total credit minus total repayments. Mock reminders are logged locally; no external message is sent.

### Follow-up customization

- As a shopkeeper, I can request a supported change such as adding a GST field without rebuilding the app or losing existing entries.

**Acceptance:** “GST bhi add karo” toggles the supported GST configuration on the existing app ID; existing customer and ledger rows remain unchanged; config validation/tests rerun.

### Safety and reliability

- As a reviewer, I can see a useful validation error if a request cannot be configured.
- As a reviewer, I can verify self-repair never loops more than three times.
- As a shopkeeper, I can tell whether an action saved or needs retrying.

**Acceptance:** Repair is bounded to three retries after the initial validation attempt; invalid configuration returns a clear error and attempt count. No secret or real customer data is committed.

## 5. UX and accessibility requirements

- Design for narrow Android phone screens first; keep primary actions in thumb reach.
- Use large touch targets, plain language, high contrast, visible labels, and a clear back path.
- Allow user correction of template, transcript, and labels before app creation.
- Show localized Hindi, Marathi, and English UI strings with a predictable fallback.
- Provide a text path for every voice path; ask for microphone permission only after the user chooses voice input.
- Give save/error/offline states in words and avoid duplicate submissions on retry.
- Do not expose a customer's debt amount in a notification preview.

## 6. Functional requirements

1. Normalize supported request text and infer one of three templates and a UI language using explicit deterministic rules.
2. Return a structured, versioned app configuration, validate it, and allow manual correction.
3. Create/read an app configuration by stable ID.
4. Support Khata customer and ledger actions with positive INR amounts and an auditable dated entry history.
5. Represent reminder day/channel as a mock WhatsApp preference and show the scheduled queue.
6. Apply a small allowlisted follow-up patch to an existing app configuration; do not replace its records.
7. Validate patch results and enforce a maximum of three repair retries.
8. Offer installable PWA metadata and a responsive shell; clearly communicate any offline limitations.

## 7. Quality attributes

- **Performance:** Small initial bundle, responsive interactions on an entry-level Android test device, no heavy media required for the core flow.
- **Resilience:** Friendly loading/error states; safe retries; persistence across refresh while connected.
- **Privacy:** Synthetic demo data only; no secrets in source; no real reminders or third-party data transfer.
- **Maintainability:** Template rules, locale dictionaries, API contracts, and app configuration are separated and tested.
- **Testability:** Unit and API tests plus an end-to-end happy path; CI runs the automated suite.

## 8. Success measures for the demo

- A reviewer can complete the Hindi request → Khata preview → create → add credit → review reminder → GST follow-up path from setup instructions.
- The same app route reopens the same configuration and ledger data.
- Test suite proves balance math, config patch preservation, template/language selection, and the three-retry ceiling.
- The core flow is usable at a 360px viewport and with speech unavailable.

## 9. Assumptions and open decisions

- Sunday reminders use a mock WhatsApp adapter only; real delivery needs separate product, consent, provider, and credentials decisions.
- A share URL is available to anyone who has it on the same deployment. Authentication and tenant isolation are not part of fake-data demo scope.
- “GST bhi add karo” means a simple optional GST field/feature flag, not tax calculation or compliance.
- Deterministic request matching is deliberately limited; users can correct the result.
- Shopkeeper interviews and target-device testing remain necessary to validate personas, terminology, language preferences, and offline expectations.


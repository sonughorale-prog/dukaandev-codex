# DukaanDev — Architecture and data model

## System diagram

```mermaid
flowchart TD
  Shopkeeper[Shopkeeper: phone browser]
  PWA[React + Vite PWA<br/>Request composer / review / app route]
  I18N[Locale dictionaries<br/>Hindi / Marathi / English]
  Speech[Optional browser speech recognition]
  API[Express JSON API]
  Parser[Deterministic request parser<br/>template + language + features]
  Validator[Config validator<br/>max 3 repair retries]
  Services[App / Khata services]
  DB[(SQLite<br/>apps / customers / ledger entries)]

  Shopkeeper --> PWA
  PWA --> I18N
  PWA -. user-selected voice .-> Speech
  Speech --> PWA
  PWA -->|create / patch / read / ledger actions| API
  API --> Parser
  Parser --> Validator
  Validator -->|valid config| Services
  API --> Services
  Services --> DB
  DB --> Services
  Services --> API
  API --> PWA
```

## Runtime boundaries

- **Web client:** Responsive UI, request text/optional speech, review/edit step, localized template rendering, save states, and PWA metadata. It never executes arbitrary model-generated source.
- **API:** Validates API input, applies deterministic template selection/configuration, runs bounded configuration validation/repair, persists app/config and demo Khata entities, and returns share-route data.
- **Shared contract package:** Versioned request/config/API types and validation schemas, shared by client and server.
- **SQLite:** Single-instance demo persistence. Foreign keys are enabled. Amounts are integer paise; UI formats INR. Demo records must be synthetic.
- **Reminder sender:** Sunday scheduling writes an auditable local reminder log and calls a mock WhatsApp adapter. The adapter logs a synthetic message and never contacts an external provider.
- **Speech:** Progressive enhancement only. Browser transcript is editable and sent as text through the same request path.

## Main request flows

### Create an app

1. Client submits text and optional user-selected locale hint.
2. API parser returns proposed template, locale, labels, features, and confidence/reason metadata.
3. Client shows the proposal for correction.
4. On confirmation, API validates the configuration. It may attempt repair at most three times after the initial validation.
5. API creates a stable app ID and persists the configuration; client navigates to `/app/:id`.

### Apply a follow-up

1. Client submits app ID and follow-up text.
2. API maps the supported request to an allowlisted minimal patch (initial demo: enable GST field/flag).
3. API merges the patch into the existing config, validates it with the same bounded retry rule, and persists only the config/version fields.
4. Existing customers and ledger entries remain unchanged.

### Add a ledger entry

1. Client posts customer ID, entry type (`credit` or `repayment`), amount in paise, and optional note/time.
2. API validates positive amount and app/customer ownership, writes one append-only entry, and returns the refreshed balance/history.
3. Balance is derived as sum(credit) − sum(repayment), not stored as a separately mutable total.

## Data model

```mermaid
erDiagram
  GENERATED_APP ||--o{ CUSTOMER : has
  GENERATED_APP ||--o{ LEDGER_ENTRY : contains
  CUSTOMER ||--o{ LEDGER_ENTRY : owns

  GENERATED_APP {
    text id PK
    text name
    text template_key
    text locale
    text config_json
    integer config_version
    text created_at
    text updated_at
  }
  CUSTOMER {
    text id PK
    text app_id FK
    text display_name
    text phone_e164_nullable
    text created_at
    text archived_at_nullable
  }
  LEDGER_ENTRY {
    text id PK
    text app_id FK
    text customer_id FK
    text entry_type
    integer amount_paise
    text note_nullable
    text occurred_at
    text created_at
  }
```

### Table and invariant notes

- `apps.config_json` contains versioned template-specific configuration: localized labels, enabled features, reminder `{ enabled, weekday, channel }`, and selected field descriptors. The demo permits `channel = "mock_whatsapp"` only; the adapter never sends externally.
- `customer.phone_e164_nullable` is schema-ready but must only contain synthetic values in development/demo. The primary demo should not need a phone number.
- `ledger_entry.entry_type` is constrained to `credit | repayment`; `amount_paise` is a positive integer. Corrections are represented as an explicit reversal/correcting entry in a later scope, not silent destructive edits.
- App-owned reads/writes must always scope by `app_id`. The current public share route is not an authentication boundary; deploy only with fake data until auth and tenant isolation are designed.
- Use SQLite foreign keys and indexes on `(app_id, display_name)`, `(app_id, occurred_at)`, and `(customer_id, occurred_at)`.
- Add schema migrations; do not rely on editing an existing database manually.

## Proposed API surface

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/requests/interpret` | Return a proposed template/config from text |
| `POST` | `/api/apps` | Validate and create a configured app |
| `GET` | `/api/apps/:appId` | Read config for share route |
| `POST` | `/api/apps/:appId/edits` | Apply allowlisted minimal follow-up patch |
| `GET` | `/api/apps/:appId/customers` | List customers and derived balances |
| `POST` | `/api/apps/:appId/customers` | Add a customer |
| `GET` | `/api/apps/:appId/customers/:customerId/entries` | Read ledger history |
| `POST` | `/api/apps/:appId/customers/:customerId/entries` | Add credit or repayment |
| `GET` | `/api/apps/:appId/reminders/preview` | Return in-app reminder queue/preview |
| `GET` | `/api/health` | Health check |

## Configuration shape (conceptual)

```json
{
  "schemaVersion": 1,
  "templateKey": "khata",
  "locale": "hi",
  "features": { "gstField": false, "weeklyReminder": true },
  "labels": { "customer": "ग्राहक", "credit": "उधार", "repayment": "जमा" },
  "reminder": { "enabled": true, "weekday": 0, "channel": "mock_whatsapp" },
  "fields": [{ "key": "gstNumber", "enabled": false, "type": "text" }]
}
```

All user-provided text is treated as data. Never evaluate it as code, SQL, HTML, or a shell command.


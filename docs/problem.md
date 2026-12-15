# DukaanDev problem research

**Research status:** desk research for a hackathon prototype, not primary field research. The personas and scenarios below are representative design hypotheses synthesized from the cited sources and the product brief. They are not named interviewees or claims that every Indian shopkeeper has the same needs. Validate them with shopkeepers before treating them as universal.

## Problem statement

Small neighborhood retailers build customer relationships through proximity, flexible credit, and personal service. For a shop that offers udhaar, the owner needs a trustworthy customer-wise record of credit and repayments that can be updated quickly during a busy day and checked later. A handwritten bahi/khata is familiar and works without a device or network, but searching entries, reconciling a disputed balance, and remembering who is due can take time and strain trust. A digital tool only helps if it fits the shopkeeper's language, device, connectivity, and existing way of working.

## How udhaar / khata is handled today

- **Paper ledger or notebook:** A customer is associated with a page or account; purchases and later repayments are recorded by hand. Reporting on Indian merchant credit-book apps describes this as a common pattern and notes that finding one name in a book containing hundreds of customers can take time. Customers may also dispute a balance when the record is handwritten and only visible to the seller.[^krasia]
- **Relationship-based credit:** Credit is often extended to known local customers and cleared monthly or twice monthly according to the relationship, rather than through a standardized schedule.[^krasia] The arrangement is part of the local shop's service model, not simply an accounting defect.[^orf]
- **Memory and informal notes:** Some entries may be held in memory or on loose notes before being copied into a ledger. The reviewed sources do not quantify how often this happens, so DukaanDev treats it as a discovery question, not a prevalence claim.
- **Digital records coexist with paper:** Merchant ledger apps have been built to record credit and send customers transaction notifications, while operators have added language support after finding that users preferred their own language.[^krasia] Existing digital payment use therefore does not imply that a shop has digitized its credit book, stock, or accounts.[^govretail]

## Pain points to design around

1. **Fast entry at the counter:** Each credit or repayment entry competes with serving the next customer. Keep the action short, forgiving, and easy to correct. Merchant reporting specifically identifies time spent searching and recording as a friction.[^krasia]
2. **Finding the right customer and current balance:** Similar names, many accounts, and a long paper list make lookup and reconciliation cumbersome.[^krasia]
3. **Trust and shared understanding:** A customer may remember a different total from the shopkeeper; a clear dated transaction history can make the balance easier to review. Any customer-facing reminder should be respectful and must not expose debt details to other people.[^krasia]
4. **Language and confidence:** Local-language interfaces matter. IAMAI/Kantar reports that 870 million internet users accessed content in Indic languages in 2024, and 57% of urban internet users preferred Indic-language content. A merchant-app case study reports that adding more interface languages followed requests from semi-literate merchants.[^iamai][^krasia]
5. **Cost, usefulness, and skills:** A 2024 study of unorganized neighborhood retail in India identifies cost, compatibility, ease of use, usefulness, limited technology expertise, training, and infrastructure as adoption considerations.[^mdpi] A government retail-sector report similarly describes limited capital, technology capabilities, and awareness as constraints on adoption of broader digital retail tools.[^govretail]
6. **Connectivity and device access:** The product must not assume a stable connection or a dedicated, modern phone. IAMAI/Kantar's 2024 report records device and home-internet access barriers among non-active internet users and says shared-device use is more common in rural areas.[^iamai] ORF's retail analysis also discusses poor internet connectivity as an ecosystem challenge.[^orf]

### Low-end phone and network implications

The brief specifically requires a low-end Android experience. Desk research does not establish a single representative handset, so treat performance targets as engineering constraints to validate on real devices: fast first render, small download, minimal animation, legible type, large touch targets, no camera or location permission requirement, and graceful behavior after a temporary connection loss. Do not claim that a full offline multi-device sync system exists until it is built and tested. Shared phones also make a simple app lock, explicit account context, and careful notification wording important product questions before handling real balances.

## Research-grounded personas (hypotheses)

### 1. Sunita — owner-operator of a neighborhood kirana

- **Context:** Runs most counter tasks herself, serves familiar households, and gives small amounts of credit to repeat customers.
- **Current workaround:** Customer-wise handwritten pages; she remembers who is a regular and reviews entries when asked.
- **Need:** Add a credit or repayment in a few taps and see a dated balance without interrupting the queue.
- **Constraints to validate:** Language preference, comfort with entering names in Devanagari, phone availability during shop hours, and whether a reminder is appropriate.
- **Evidence basis:** ORF describes local kiranas as offering flexible credit and personalized service; merchant interviews reported by KrASIA describe handwritten credit ledgers and lookup friction.[^orf][^krasia]

### 2. Imran — mobile-accessory shopkeeper with mixed cash and UPI activity

- **Context:** Serves repeat customers who sometimes take a small item on credit and repay later; digital payments are part of daily life but do not capture every udhaar agreement.
- **Current workaround:** A notebook plus payment notifications or memory; he must distinguish a digital payment from a settlement of a specific credit entry.
- **Need:** Record credit and repayment separately, with a clear running balance and correction trail.
- **Constraints to validate:** He may share a phone with family or staff; payment integrations and automatic reconciliation are not assumed.
- **Evidence basis:** ORF notes that cash remains familiar and that digital payment adoption is distinct from digitizing store operations; this specific mixed-payment workflow is a design hypothesis.[^orf]

### 3. Prakash — shopkeeper serving Marathi-speaking customers in a small town

- **Context:** Uses Marathi for everyday customer interactions and may know common app/payment icons but find English accounting terminology difficult.
- **Current workaround:** Familiar paper notation or help from a younger family member for unfamiliar app flows.
- **Need:** Marathi labels, recognizable words for credit/repayment, and voice or text input that can be reviewed before saving.
- **Constraints to validate:** Script literacy, dialect and code-mixing, speech recognition quality in a noisy shop, and preference for Marathi versus Hindi/English.
- **Evidence basis:** IAMAI/Kantar documents broad Indic-language use and preference; KrASIA reports a merchant app's language expansion after observing user preferences. This persona's exact behavior needs field validation.[^iamai][^krasia]

### 4. Asha — owner of a small provisions counter with intermittent network

- **Context:** Uses an entry-level Android phone; mobile data may be slow or unavailable at moments during the day.
- **Current workaround:** Paper remains the dependable record when an online service is slow.
- **Need:** A small, responsive interface that makes local actions clear and does not lose a just-entered transaction during a brief connection drop.
- **Constraints to validate:** Actual device model, storage, data plan, power availability, and whether offline use is a daily need or only an edge case.
- **Evidence basis:** Connectivity and device access appear as barriers in IAMAI/Kantar and ORF sources. The specific entry-level phone scenario comes from the challenge brief, not a measured prevalence estimate.[^iamai][^orf]

### 5. Ramesh — family-shop operator who follows up on weekly dues

- **Context:** Serves customers who settle on a familiar weekly rhythm; he wants to remember whom to speak with, while maintaining a personal relationship.
- **Current workaround:** Recall, marks in the ledger, or a personal conversation during the next visit.
- **Need:** A private list of accounts to review on a chosen day and a respectful reminder draft he can approve.
- **Constraints to validate:** Customers' consent and preferred channel, shared phone privacy, phone-number accuracy, and whether reminders are welcome at all.
- **Evidence basis:** Merchant accounts may clear monthly or twice monthly according to customer relationship.[^krasia] A Sunday reminder is specifically in the DukaanDev brief; a universal Sunday payment norm is not supported by these sources.

## Five realistic scenarios

These are synthesized, realistic walkthroughs for product design. They are not direct quotations or observed user studies.

1. **Counter queue, quick credit:** A regular customer asks for groceries on credit while two other customers are waiting. Sunita searches by a familiar name, records the amount, and checks that the balance changed once. If the network is unavailable, the interface must clearly say whether it saved locally or needs a retry.
2. **Repayment and disagreement:** A customer pays part of an outstanding balance in cash. The shopkeeper records a repayment, then opens the dated history with the customer to reconcile the remaining amount. The app must distinguish a repayment from a new credit entry and allow correction without silently rewriting history.
3. **Marathi voice request before setup:** Prakash says or types a mixed Marathi/English request for a customer ledger. DukaanDev proposes Khata, Marathi labels, and a simple customer/amount flow; he reviews the proposal before the app is created. If speech recognition is unavailable or wrong, text entry and editing remain available.
4. **Sunday review, not automatic debt disclosure:** Ramesh opens a Sunday due list, reviews which accounts need attention, and chooses whether to prepare a reminder. The app never sends a debt message without explicit setup and confirmation; a lock-screen preview must avoid revealing the amount.
5. **Phone/network interruption:** Asha starts adding an entry, loses connectivity, and returns to the screen. The app should show a clear pending/saved state and prevent a duplicate if she retries. This scenario is an acceptance hypothesis; true offline writes and conflict handling require implementation and testing.

## What is out of scope for the hackathon MVP

- Sending real WhatsApp, SMS, email, or push debt reminders; provider integration, consent handling, delivery status, and costs require separate design.
- Handling actual customer data, phone numbers, or real credit records. Demo data must be synthetic.
- Loan underwriting, credit scoring, collections, interest calculations, legal debt notices, or guarantees about repayment.
- GST filing, tax advice, bookkeeping compliance, invoices, or financial statements. “GST bhi add karo” is only a follow-up customization example until a precise GST feature is defined.
- Automatic UPI/bank reconciliation, payment processing, or holding funds.
- Full ERP/POS, supplier procurement, accounting, payroll, or inventory forecasting.
- General-purpose code generation that can safely create any arbitrary business application. The hackathon build uses bounded templates and supported configuration edits.
- Full offline multi-device synchronization, user accounts/roles, shop tenancy isolation, backups, encryption-key management, or production security certification.
- Speech recognition guarantees across dialects, noisy environments, browsers, or all Indian languages. Voice is optional; the user must be able to review and correct transcribed text.
- Assuming all Indian shopkeepers are kirana owners, semi-literate, rural, offline, or unfamiliar with smartphones. The market and workflows vary; the personas above require interviews.

## Open discovery questions for future validation

- What notation do nearby merchants use for udhaar, repayments, and balances? Do they separate a business ledger from household credit?
- What is the fastest acceptable entry flow at peak hours, and who else can access the phone?
- Which exact Hindi, Marathi, or mixed-language terms feel natural in the target locality?
- Do customers want messages, and which channel and wording feel respectful rather than coercive?
- What Android models and network conditions should define the performance test set?
- When offline, should new entries queue locally, or should the product clearly require a connection before saving?

## Sources

[^krasia]: KrASIA, [Indian mom-and-pop stores use OkCredit to digitize sales records](https://kr-asia.com/indian-mom-and-pop-stores-use-okcredit-to-digitize-sales-records). Journalistic report with merchant/founder interviews; useful for concrete examples, not a representative prevalence study.
[^orf]: Observer Research Foundation, [Digitising Indian Retail: Analysing Challenges and Exploring Growth Models](https://www.orfonline.org/wp-content/uploads/2021/03/ORF_OccasionalPaper_304_DigitisingIndianRetail.pdf). Background on kirana operations, credit, manual records, cash preference, digitization, and connectivity challenges. Its market statistics are dated and are not repeated here as current counts.
[^iamai]: IAMAI and Kantar, [Internet in India Report 2024](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf). National internet-use survey/report; the cited language and access data are population-wide, not shopkeeper-specific.
[^mdpi]: S. Sharma et al., [Determinants of Digitalization in Unorganized Localized Neighborhood Retail Outlets in India](https://www.mdpi.com/0718-1876/19/3/83), *Journal of Theoretical and Applied Electronic Commerce Research* (2024). Peer-reviewed study on technology-adoption determinants among Indian neighborhood retailers.
[^govretail]: Government of India, [Trade and Retail sector report](https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2024/02/202402211244222845.pdf#page=98), section on technology adoption. It summarizes constraints on digital-tool adoption among traditional traders and kiranas.


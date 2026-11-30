# Commercial Readiness Review

Historical review. Current schema, benchmark evidence, and release disposition are documented in [docs/release/production-readiness.md](./docs/release/production-readiness.md), which supersedes this review's implementation and test status.

Review date: 26 October 2026  
Recommended decision: **Not ready for commercial sale; continue as a controlled pilot.**

This review covers the current React/Vite + Dexie + Capacitor application and the debtor-account increment in this branch. It does not certify legal, tax, payment-provider, or Android-device compliance.

For the later M-Pesa/receipt/customer-display changes and current build evidence, see [PRODUCTION-READINESS.md](./PRODUCTION-READINESS.md); its dated verification matrix supersedes this review's build artifact details.

## 1. Architecture recommendation

**Recommendation: Option B — hybrid architecture. Keep the current React/Vite application and add narrow native Kotlin/Capacitor plugins only where device APIs require them. Do not rewrite the POS in Kotlin.**

The React interface is appropriate for the existing sales, products, customers, settings, and reporting workflows. Capacitor bundles the built frontend into an Android WebView, so the Android package can launch without a web host. IndexedDB/Dexie is suitable for local transactional POS data at the current scale, provided the application validates recovery, storage, and performance on target devices.

The current Android activity is a minimal `BridgeActivity`. There are no custom Kotlin plugins today. Native code should be introduced for camera scanning, Bluetooth/USB scanner integration, receipt printer discovery/printing, Android secure credential storage, and controlled SMS permission integrations if those become approved product requirements. Keep business rules and the majority of the UI shared in TypeScript. A full native rewrite would duplicate the existing application, delay delivery, and introduce a second data/UI implementation without fixing the current data-at-rest and recovery risks by itself.

| Option | Assessment |
| --- | --- |
| A. Fully Capacitor | Sufficient for the current offline register, local database, settings, and basic reports. It is the simplest path, but hardware access and Android-specific secure storage need native plugins. |
| B. Hybrid (recommended) | Preserves the current web product and adds native capabilities behind typed plugin interfaces. Keeps retail workflows shared while enabling hardware and Android APIs. |
| C. Fully native Kotlin | Not recommended now. It would require rewriting screens, migrations, business rules, reports, and tests, and would create a second implementation to maintain. Consider only if measured WebView limitations cannot be addressed in the hybrid design. |

### Current runtime topology

```text
Android APK
└── Capacitor BridgeActivity (Java; no custom plugins)
    └── Android WebView / bundled Vite assets
        └── React + TypeScript screens
            ├── Zustand: screen/session/message state
            ├── POS services: sales, security, credit, backup, integrations
            └── Dexie → IndexedDB (local device)

Browser PWA (separate deployment)
└── HTTPS host → Vite assets + service-worker app-shell cache
    └── same React/Dexie UI; browser storage is device/profile-specific
```

The Android WebView uses bundled local assets; the PWA service worker is not the Android offline mechanism. The Android manifest currently declares `INTERNET`, but the application code has no configured cloud or payment endpoint. Network access is not required for normal sales in the bundled app.

## 2. Credit-management changes in this increment

- Customer accounts now include active/suspended state; account status is calculated from the balance, limit, and open-invoice age (30 days is the current overdue rule).
- Account summaries calculate total purchases, recorded payments, outstanding balance, and last payment date from local sales and debt-payment records.
- The Sell flow supports a partial tender plus a credit balance. It can allocate one payment to the current purchase, old debt, or both. “Both” applies the current invoice first, then allocates the remainder to the oldest open invoices.
- Credit limits and suspended-account checks are enforced again inside the sale transaction.
- A dedicated Repayments view searches by customer ID, name prefix, or phone prefix; displays balances, open invoices, and repayment history; and records full or partial cash/card/M-Pesa/bank/other repayments transactionally.
- M-Pesa repayments remain clerk-verified only; no Safaricom API or SMS reader is connected.
- Sale M-Pesa entry now additionally validates local Kenyan phone format, amount allocation, date window and duplicate codes, and stores the cashier-entered transaction time. These checks do not verify settlement.
- Statements can be downloaded as CSV for spreadsheet software or printed/saved as PDF through the browser print dialog. A native Excel workbook export is not implemented.
- Dexie schema version 8 adds the customer-payment ledger. Prior stores are retained through migration; existing customer/sale data is not intentionally reset.

Important accounting behavior: payments in a purchase-and-debt transaction settle the current invoice first when “both” is selected, then older invoices in chronological order. CSV/PDF statements are local exports. The 30-day overdue status is a default age rule, not a configurable contractual due date.

## 3. Architecture and data diagrams

### Logical data model (selected stores)

```text
Category 1 ─── * Product
Product  1 ─── * SaleItem
Sale     1 ─── * SaleItem
Customer 1 ─── * Sale
Customer 1 ─── * CustomerPayment
Sale     0 ─── * CustomerPayment (optional sale reference for combined tender)
StockTake 1 ── * StockTakeLine
Product  1 ─── * StockTakeLine
Product  1 ─── * StockAdjustment
PosUser  1 ─── * AuditEvent (actor snapshot is also stored)

Settings (singleton)
SecurityState (administrator-PIN lockout state)
```

Dexie/IndexedDB stores currently include `categories`, `products`, `sales`, `saleItems`, `settings`, `stockAdjustments`, `customers`, `users`, `auditLog`, `securityState`, `stockTakes`, `stockTakeLines`, and `customerPayments`. See [database.ts](./src/db/database.ts) and [types.ts](./src/db/types.ts) for the concrete schema and migration chain.

### Sale and repayment data flow

```text
Sell screen
  → validate tender, customer, stock, M-Pesa code, and credit limit
  → one Dexie read/write transaction
      → add sale + sale items
      → decrement product stock
      → update customer outstanding balance/loyalty points
      → add debt-payment ledger row when prior debt is paid
      → allocate repayment to oldest open invoices
      → add audit event
  → show local receipt

Repayments screen
  → search account → validate tender and outstanding amount
  → one Dexie read/write transaction
      → add customer payment
      → reduce customer balance
      → reduce oldest open invoice balances
      → add audit event
```

The credit code has type-check/build validation, but the entire flow still needs repeatable automated integration tests, including concurrent tills, reversal interactions, M-Pesa duplicate codes, and reconciliation of pre-migration customer balances.

## 4. Live verification report

**No Android device or emulator was attached during this review (`adb devices` returned no devices).** Therefore an APK install, airplane-mode launch, Android process restart, and Android WebView persistence cannot be truthfully marked as passed.

| Check | Result | Evidence / limitation |
| --- | --- | --- |
| APK installs correctly | **NOT VERIFIED** | No connected Android device/emulator. A successful Gradle build is not an install test. |
| Launches in airplane mode | **NOT VERIFIED on Android** | App assets are bundled locally and no runtime API is configured; airplane-mode launch still requires device testing. |
| IndexedDB persistence | **PARTIAL** | Previous isolated browser checks confirmed account/schema persistence across page reload. Not a current Android persistence test. |
| Sales survive app restart | **NOT VERIFIED** | No Android process-restart test performed. |
| Products survive app restart | **NOT VERIFIED** | No Android process-restart test performed. |
| Customers survive app restart | **NOT VERIFIED** | No Android process-restart test performed. |
| Reports calculate accurately | **NOT VERIFIED end-to-end** | Existing code uses date-indexed sales queries, but no controlled expected-vs-actual report fixture was run in this review. |
| Product search | **PARTIAL** | Existing indexed search is capped and relevance-ranked; no 10,000-product target-device measurement was performed here. |
| M-Pesa records save correctly | **NOT VERIFIED end-to-end in this review** | The app has clerk-entered code/phone/reference and duplicate checks; provider verification is not implemented. |
| Backup restore | **PARTIAL** | Invalid-backup rejection and export were browser-checked previously. A successful restore round-trip was not verified in this review. |
| TypeScript typecheck | **PASS** | `npm run typecheck` passed for the current credit/schema changes. |
| Production web build | **PASS** | The latest `npm run build` passed after receipt, M-Pesa validation and customer-display changes. |
| Android debug APK | **PASS (BUILD ONLY)** | The latest `npm run android:apk` passed; current artifact checksum/size and device limitations are listed in [PRODUCTION-READINESS.md](./PRODUCTION-READINESS.md). It is a debug build, not production-signed; installation remains unverified without a connected device. |

### Required device smoke-test protocol

1. Install the newly built APK on a clean supported Android device; record Android version, device model, and APK SHA-256.
2. Complete first-launch setup; create a category, product, customer, and sale.
3. Force-stop and relaunch; confirm all records and receipt details remain.
4. Repeat with airplane mode enabled before launch and through sale completion.
5. Test low storage, app upgrade/migration from the previous released schema, Android backup/restore behavior, and a device reboot.
6. Export a backup, restore it on a clean profile/device, verify record counts and sign-in, then test a corrupt/foreign-version backup is rejected without changing existing records.
7. Run sale/credit/repayment/report expected-value fixtures and retain the test evidence with the release.

## 5. Security review

### Controls present

- Passwords and PINs use salted PBKDF2-SHA-256 hashes; plaintext credentials are not persisted by the authentication service.
- PIN and password sign-in, cashier/admin roles, per-user failed-login lockout, inactivity locking, and administrator-PIN approval exist.
- Administrator-PIN throttling is persisted in IndexedDB.
- Sensitive existing operations and credit sales/repayments use transactional writes and audit events.
- Backup restore validates shape, references, and duplicate identifiers before atomically replacing data.

### Material residual risks

- IndexedDB is **not encrypted at rest**. Authentication does not prevent a user with control of an unlocked/rooted device or app profile from inspecting local records.
- JSON backups contain credential hashes, sales, customer PII, and audit history; backups are **not encrypted or signed**.
- Admin-PIN security state is stored in the same modifiable local database and is not a hardware-backed security boundary.
- M-Pesa “verification” is a local manual confirmation/format check, not proof of settlement.
- Unknown-user login failures, refund execution, and audit-log review/export/retention controls are incomplete.
- Customer status/credit control does not replace a formal receivables policy, due-date engine, or accounting reconciliation.
- No independent penetration test or rooted-device assessment has been completed.

Do not market the present login as protection against a device owner or as encrypted financial storage.

## 6. Database and reliability review

### Strengths

- Dexie indexes support product prefix/token search, sale date/customer/payment lookups, SKU/barcode uniqueness, and repayment history.
- Sale, stock, customer-credit, and audit mutations are designed to run in Dexie transactions.
- Schema upgrades are versioned and the backup format carries schema metadata.
- Backup restore validates before replacement and performs the replacement in one transaction.
- Duplicate receipt numbers and M-Pesa codes are guarded by indexes/checks.

### Gaps before deployment

- No database-wide integrity scanner, automatic repair, recovery-mode UI, crash-recovery journal, or operator diagnostics screen exists.
- There is no automated migration matrix proving upgrades from each released schema with representative real data.
- Restore has not yet passed a successful cross-version round-trip and interrupted-restore test.
- Sales can be reversed, but an actual cash/card/M-Pesa refund workflow and its provider/accounting evidence are not implemented.
- Old customer balances need a migration/reconciliation policy before the new invoice allocation ledger is used on a live store.
- Manual JSON backups lack encryption, checksum/signature verification, scheduled backup, and immutable/off-device retention.
- `android:allowBackup="true"` should be explicitly reviewed against the business's device-backup/privacy policy before production.

## 7. Performance report

**The requested 10,000-product / 100,000-sale / 50,000-customer benchmark was not run. No synthetic timing or database-size figures are claimed.** There was no attached target phone, and no completed benchmark harness producing reproducible results.

| Workload / metric | Result |
| --- | --- |
| 10,000 products: indexed search latency | Not measured |
| 100,000 sales: report aggregation latency | Not measured |
| 50,000 customers: debtor lookup latency | Not measured |
| Cart calculation latency | Not measured on target hardware |
| Cold startup / warm startup | Not measured |
| IndexedDB size at target data volume | Not measured |

Source-level assessment:

- Product lookup is indexed and caps candidate sets/results, which is a sound starting point; worst-case query latency still depends on IndexedDB implementation, token cardinality, and low-end device storage.
- Customer list UI is paginated. Repayment search uses indexed name/phone prefixes and exact customer ID.
- Transaction details are paginated, but report totals iterate every sale in the selected date range. A ten-year full-history report must be benchmarked; use bounded date filtering, progress/cancellation or incremental aggregation if it exceeds the release target.
- Startup, backup serialization of 100,000 sales, and restore memory use remain unmeasured. Large JSON backups may require streaming/chunked export/import.

Recommended initial release targets on the lowest supported Android device: p95 product search <250 ms at 10,000 products; ordinary cart updates <50 ms; daily report <2 s; cold start <4 s; no UI freeze or crash during 100,000-sale backup/restore. These are proposed acceptance gates, not achieved measurements.

## 8. Android APK readiness

- Capacitor packaging is an appropriate current deployment architecture for the existing local-first register. It builds a bundled WebView application and avoids a runtime server dependency.
- The current Android activity has no custom native implementation. Hardware access beyond the web platform is therefore not production-ready.
- The manifest includes network permission and allows Android backup; there are no configured external service endpoints in the current POS features.
- Gradle configuration currently uses `versionCode 1`, `versionName "1.0"`, and `minifyEnabled false`.
- A debug APK can be built, but it is not a release-signed APK/App Bundle, has no production signing/rotation process, and has not been installed on a physical device in this review.
- WebView/IndexedDB storage limits, backup semantics, update migrations, Android lifecycle behavior, printing, scanner integration, and recovery behavior must be verified on supported devices.

## 9. Missing product capabilities / risks before selling

1. **Release verification:** install and test on physical low-end Android devices; airplane mode, process death, reboot, update, migration, restore, and low-storage tests.
2. **Credit accounting:** repeatable ledger/invoice fixtures; migration and reconciliation for old balances; returns/reversals of partially paid invoices; accounting export; configurable due dates and aging buckets; audit-protected account suspension.
3. **Payment truth:** real M-Pesa settlement/reconciliation is absent. Manual confirmation must remain clearly labelled; no card processor or bank settlement verification exists.
4. **Data protection:** encrypted backup at minimum; decide on local database encryption/key management, Android Auto Backup policy, secure device provisioning, backup retention, and lost-device response.
5. **Reliability:** integrity diagnostics, recovery mode, automatic backup/repair policy, crash-recovery tests, restore round-trip tests, and migration tests for every supported schema.
6. **Operations:** customer-facing refund/returns, supplier purchases/returns, expenses, and complete stock-take UI/reporting are not complete. Inventory valuation currently has an average-cost calculation foundation; FIFO layers are not implemented.
7. **Reporting:** requested tax, expense, user-performance, supplier-purchase, credit, cash/M-Pesa reconciliation and workbook export are incomplete. CSV can open in spreadsheet software; it is not a native `.xlsx` export.
8. **Hardware:** barcode camera/hardware scanner, Bluetooth/USB support, receipt printer, offline queue/status recovery, and printer compatibility testing are absent.
9. **Compliance:** confirm current Kenyan eTIMS and data-protection obligations with qualified local accounting/legal advisers; eTIMS integration is not implemented.
10. **Quality evidence:** automated end-to-end tests, low-end performance benchmarks, accessibility/usability testing at 360px, security review by an independent reviewer, and a documented support/incident process.
11. **Commercial operations:** signed release keys, reproducible CI builds, package/version upgrade policy, privacy notice/terms, support channel, device backup instructions, staff training, and a tested store onboarding/migration plan.

## 10. Release plan and recommendation

### Recommended version

Use **1.0.0-rc.1** for the first signed pilot candidate after the final build and device smoke tests. The present Gradle metadata still identifies the app as version `1.0` / code `1`; version metadata and signing must be updated through the release process. Do not publish a debug APK as a commercial release.

### Release-candidate checklist

- [ ] `npm run typecheck`, production build, Android release build, APK signature verification, and malware/dependency review pass.
- [ ] Credit fixtures pass for full credit, partial tender, mixed tender, old-debt-only, current-sale-only, both allocations, overpayment/change, limit rejection, suspended accounts, duplicate M-Pesa code, and reversal.
- [ ] Migration tests preserve products, customers, sales, audit records, and balances from every supported prior schema.
- [ ] Backup/export/restore passes on same and clean devices; corrupt/unsupported backup rejection leaves data unchanged.
- [ ] Physical-device offline, restart, reboot, update, storage-pressure, and recovery tests pass.
- [ ] Performance measurements at requested data volumes meet published targets on the minimum supported device.
- [ ] Payment, return, report, tax, data-retention, and compliance limitations are documented to customers.
- [ ] Production keystore, signing custody, versionCode increment, release notes, support process, and rollback plan are approved.

### Final commercial decision

**Do not sell or broadly deploy this build as a commercially ready Kenyan POS today.** The application is a promising offline-first pilot and Capacitor is a sufficient foundation for its current workflows. The credit changes improve debtor handling, but the lack of physical-device verification, measured performance, complete backup security/recovery, formal refunds/returns, real payment reconciliation, and release signing are material blockers. Proceed with a controlled pilot only after backups are secured and the operator understands the manual-payment and data-loss limitations; start commercial release only after the checklist above is evidenced.

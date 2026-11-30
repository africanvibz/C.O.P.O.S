# Commercial Release Candidate Review

Review date: 26 October 2026  
Recommended candidate version: **1.2.0-rc.1** (Android version code 3)  
Local database schema: **10**  
Decision: **Suitable for controlled pilot validation; not yet cleared for general commercial sale.**

This review reflects the code and build checks in this workspace. It is not a certification of tax compliance, payment settlement, device compatibility, or store operations.

## Architecture

```mermaid
flowchart TD
  UI[React + TypeScript / Vite] --> State[Zustand session and screen state]
  UI --> Services[Sales, credit, procurement, loyalty, refunds, reports]
  Services --> Dexie[Dexie v10]
  Dexie --> Stores[(IndexedDB on this device)]
  Services --> Outbox[Local SMS outbox adapter]
  Services --> Exports[ExcelJS XLSX / browser print-to-PDF]
  Capacitor[Capacitor Android WebView] --> UI
  PWA[PWA cached app shell] --> UI
  Scanner[USB/Bluetooth HID or camera BarcodeDetector] --> UI
  Future[Daraja / SMS gateway / branch sync / native hardware] -. adapter boundary only .-> Services
```

The application remains a local-first React/Capacitor product. Existing screens and workflows were extended rather than rewritten. Offline data persists in IndexedDB. The SMS outbox, branch IDs, and M-Pesa refund tracking do not imply a live provider or multi-device sync.

## Schema v10 summary

Existing product, sale, customer, supplier, procurement, movement, batch, shift, expense, banking, return, user, and audit tables remain. Schema version 10 adds:

| Table | Purpose |
|---|---|
| `loyaltyTransactions` | Append-only earn, redeem, and adjustment history with customer, sale, cashier, and timestamp |
| `suspendedSales` | Saved cart, customer, and discount state for later resumption |
| `quotations` | Numbered quote, item snapshots, customer, expiry, status, and converted sale reference |
| `inventoryTransfers` | Branch IDs, transfer lines, and draft/dispatched/received/cancelled lifecycle |
| `refunds` | Partial/full refund entries linked to return and original sale; cash completion or pending M-Pesa tracking |
| `smsOutbox` | Offline queue for receipt, credit reminder, and low-stock message intents |

Settings gain optional loyalty earn-rate and point-value values with defaults. Migration 9→10 adds stores and defaults only; it does not rewrite or clear previous sales and products. See [MIGRATION-PLAN.md](./MIGRATION-PLAN.md).

## Implemented in this candidate

- Checkout earns and redeems loyalty points with configurable value; customer profiles show reward history. Sale reversals reconcile earned/redeemed balances and reject a reversal if redeemed earned points can no longer be reversed safely.
- Cashier shifts calculate expected cash, actual count, and variance. Cash refunds are recorded as drawer cash outflows and reduce expected till cash.
- Suspended carts can be resumed. Quotations expire after seven days by default and are only marked converted in the same transaction that completes checkout.
- Branch-ready transfer drafts persist source/destination IDs, product and quantity. They do not modify stock because there is no branch replication or receive-side stock ledger yet.
- USB/Bluetooth keyboard-wedge scanners are supported through focused search and Enter suffix. Camera scanning uses `BarcodeDetector` where available and requests rear-camera access.
- ExcelJS creates a multi-worksheet XLSX workbook; browser print dialogs produce PDF output for reports and receipts.
- Refunds support partial amounts, cash completion, and pending M-Pesa tracking. Pending M-Pesa refunds can be manually marked settled with audit logging; settlement is not verified with Safaricom.
- New JSON backups contain a SHA-256 integrity value. Restore validates schema, data relationships, and checksum when present; legacy backups remain structurally validated. Restore performs post-write count checks inside the IndexedDB transaction.
- Diagnostics include table counts, batch/on-hand checks, duplicate receipt detection, browser storage estimate, and small local search/report/cart timing probes.
- A local SMS adapter/outbox is defined for receipts, credit reminders, and low-stock alerts; it makes no network calls.

## Verification and release gates

**Run in this workspace:** `npm run android:apk` completed successfully for **1.2.0-rc.1 (version code 3)**, including TypeScript compilation, Vite/PWA production build, Capacitor sync, and Gradle debug APK assembly. APK metadata and v2 signature verification passed. The APK is `android/app/build/outputs/apk/debug/app-debug.apk` (4,625,183 bytes; SHA-256 `B7FD283FDB096658D2C7DFB5095004DA7A617D9C178A4523FAE37FF62DB515F1`). `npm audit --omit=dev` reports zero production dependency vulnerabilities. Full `npm audit` still reports three moderate findings in the development-only Capacitor CLI → xcode → uuid chain.  
**Not certified by those checks:** install/launch on a physical Android device or emulator (no device was connected), offline behavior after restart, migration of a real v9 database, full backup/restore drill, cash reconciliation against a counted drawer, scanner camera permissions, print/PDF output, or large-dataset performance on 2–3 GB phones.

The production build emits an advisory for the 940 KB ExcelJS chunk (271 KB gzip); ExcelJS is split from the main bundle and loaded only for workbook export. The main JavaScript bundle is 512 KB (147 KB gzip). APK assembly has the existing Gradle `flatDir` deprecation warning.

Before a public release:

1. Test upgrade from a copy of a populated v9 IndexedDB database and verify no records are lost.
2. Test backup hash tampering, legacy backup restore, and full v10 backup round-trip on Android and desktop browsers.
3. Run scripted and manual sales/credit/loyalty/returns/refund/shift reconciliation scenarios, including partial refund rounding and reversal.
4. Test 10k products and 100k sales on the lowest supported phone; diagnostics timings are smoke measurements, not the requested benchmark certification.
5. Confirm USB/Bluetooth HID scanner models and test camera scanning on supported browsers/devices.
6. Test receipt and report printing to actual supported printers; verify PDF output on the devices used by customers.
7. Have Kenyan tax/accounting counsel review tax, discount, refund, and record-retention behavior. Integrate and certify eTIMS separately if required.
8. Define signed APK/AAB release, signing-key custody, privacy/backup handling, support and recovery procedures.
9. Review the three moderate development-tool dependency advisories and confirm the Capacitor CLI remains suitable before distribution; production dependencies currently audit clean.

## Remaining blockers and known limits

- The debug APK builds and its package metadata/signature validate, but installation and runtime have not been tested because no Android device or emulator was connected.
- XLSX/PDF export, camera access, IndexedDB persistence, and backup restore need device-level validation; memory use during large workbook generation may be high on low-RAM handsets.
- M-Pesa cash-in and refund records are manually confirmed/tracked; no Daraja settlement, STK Push, or refund API is connected.
- SMS remains a local queue with no gateway, consent controls, delivery receipts, or cost/opt-out handling.
- Transfer drafts are not dispatched between branches; no branch inventory, conflict resolution, or synchronization protocol exists.
- Windows installer and portable desktop packaging remain unimplemented.
- Barcode camera detection depends on browser support for `BarcodeDetector`; supported USB/Bluetooth scanners must act as a keyboard wedge.
- PDF is generated through the browser/system print dialog, not a signed PDF document service.
- Diagnostic timing checks are not a substitute for a repeatable, device-specific benchmark suite.
- Production dependencies audit clean with `npm audit --omit=dev`; the full development dependency tree has three moderate advisories (Capacitor CLI's `xcode` dependency and its `uuid` dependency). They do not affect the shipped Android runtime bundle, but should be reviewed before release tooling is finalized.

**Commercial recommendation:** treat 1.2.0-rc.1 as a controlled pilot candidate, not a production-ready general-sale release. Clear the runtime, recovery, accounting, performance, and legal review gates before charging customers or relying on it as their sole accounting record.

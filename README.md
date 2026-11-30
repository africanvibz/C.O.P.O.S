# Counter OS

A mobile-first, offline-first business app whose current implemented core is point of sale, catalog/stock, customers, operations, and reports. During setup, a business selects its identity (for example retail, salon, butchery, restaurant, or car wash); the profile drives recommended modules and workspace guidance. It is built with React, TypeScript, Vite, Tailwind CSS, Dexie.js/IndexedDB, Zustand, and `vite-plugin-pwa`. Records are stored on the device; no backend is required.

## Features

- Search-first selling by product name, SKU, or barcode, with relevance-ranked results and a 20-product cap
- Quick access to recently sold products; cart quantities respect available stock
- Retail, wholesale, and distributor prices with configurable quantity thresholds and manual price overrides
- Manual tax classes for VAT, zero-rated, exempt, and custom rates, plus discounts
- Cash, card, M-Pesa, bank transfer, credit account, and other tenders
- M-Pesa till/paybill guidance, Kenyan phone/code/amount/date/duplicate validation, cashier-confirmation status, and transaction details on sale receipts (no Safaricom settlement verification)
- Optional quick cash checkout and a large register-local customer display
- Configurable receipt logo, address, phone, VAT number, KRA PIN, cashier/customer/payment details, return policy, and print/save-to-PDF
- Customer debtor accounts, partial/mixed credit sales, oldest-invoice repayment allocation, account status, payment history, CSV statements, and print/PDF statements
- Configurable loyalty earn/redeem at checkout, reward ledger, suspended carts, and expiring quotations that convert through normal checkout
- Supplier purchasing, partial receiving, batch/FEFO stock, inventory movement audit, cashier shift reconciliation, expense and deposit records
- Partial/full refund recording with cash drawer reconciliation and pending/manual M-Pesa refund settlement tracking
- Branch-ready transfer drafts, local SMS outbox adapter boundaries, scanner keyboard-wedge support, and camera BarcodeDetector support where available
- Multi-sheet Excel export (XLSX), printable report/audit views, integrity-checked schema-versioned backups, and local database/performance diagnostics
- Product and stock adjustment management
- Date-range and comparison reports, sales/payment breakdowns, P&L, top products, transaction details, and paginated stock-on-hand
- Administrator-approved JSON backup export and validated restore, queued weekly report generation, and printable receipts/reports
- Employee status controls, offline clock-in/out, leave requests, review decisions, and bounded performance summaries
- Business type selected during setup, profile-aware dashboard/navigation/tutorials, recommended modules, and advanced module overrides; existing installations migrate to Retail Shop
- Service catalog entries with duration, skill and commission rate; appointments and vehicle/service jobs with staff assignment and status tracking
- Mixed service/product checkout on one receipt, optional product sales and inventory controls for service businesses, fractional kilogram sales, and waste records that update stock
- Profile-specific appointment/job and commission/waste dashboard and reporting summaries
- Owner/partner/investor roster metadata and an admin first-success checklist; ownership transfer and multi-tenant isolation are not enabled
- Hashed password/PIN sign-in, owner/manager/cashier/inventory-clerk/delivery-agent/auditor roles, idle locking, persistent administrator-PIN throttling, sensitive-action approval, and local audit logging
- A redesigned welcome screen and ten isolated, disposable demo businesses with sample records and role-specific credentials
- First-launch setup, a replayable role-aware tutorial, English/Kiswahili/Kikuyu/Luo/Kalenjin/Kamba locale packs, a role-based dashboard, and in-app offline help
- Role-filtered navigation, refreshed permissions on user changes, recent/frequently sold shortcuts, and local system/database health status
- Installable PWA with an offline-cached app shell

The release review and migration details are in [docs/release/production-readiness.md](./docs/release/production-readiness.md), [docs/release/database.md](./docs/release/database.md), and the [role/demo validation report](./docs/release/role-demo-validation.md). Schema 16 stores work orders, commissions, and meat-waste records; the forward-only procedure is in [MIGRATION-PLAN.md](./MIGRATION-PLAN.md). User and admin help is bundled offline in Settings → Help Center.

The ten demo types use separate local databases and sample credentials; they are for disposable testing only. Role checks are enforced in the local UI and are not server-side authorization. Supabase-backed account verification, business joining/invitations/approval, cross-device data synchronization, and tenant isolation are not implemented. Delivery agents currently see work assigned in the existing work-order model; a dedicated delivery task/route model is not implemented. Community-language translations require fluent-speaker review; there is no live Safaricom settlement, SMS delivery, or branch synchronization.

## Setup

Install Node.js LTS, then run:

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Check TypeScript without producing a production bundle:

```bash
npm run typecheck
```

## Production build

```bash
npm run build
npm run preview -- --host 0.0.0.0
```

The production files are written to `dist/`.

## Build and install the Android APK

The Android app packages the same React POS in a native Android WebView using Capacitor. The app UI and IndexedDB database are bundled on-device, so day-to-day sales do not need a network connection.

### Required Android build tools

- JDK 21 (required by Capacitor 8)
- Android SDK Platform 36, Android SDK Build-Tools, and Platform-Tools
- Node.js LTS and npm

Android Studio is optional for command-line APK builds, but useful for running the app on a device and signing release builds. If using it, install the SDK packages above through its SDK Manager. Otherwise install the Android command-line tools and set `ANDROID_HOME` to the SDK directory. Set `JAVA_HOME` to the JDK 21 directory and ensure `%JAVA_HOME%\bin` is on `PATH`.

For a Windows command-line SDK installation, accept the SDK licenses and install the required packages with:

```powershell
& "$env:ANDROID_HOME\cmdline-tools\latest\bin\sdkmanager.bat" --licenses
& "$env:ANDROID_HOME\cmdline-tools\latest\bin\sdkmanager.bat" "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

Capacitor's Android project is in `android/`. After Android Studio and SDK setup, build a debug APK from this project directory:

```bash
npm run android:apk
```

The APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`. Transfer that APK to the Android phone and open it to install (allow installation from that file source if prompted), or connect the phone with USB debugging enabled and choose Run in Android Studio. For normal distribution, create a **signed release APK** or App Bundle in Android Studio; do not distribute the debug APK as a production release.

After changing web app code, rerun `npm run android:apk` so the Android bundle receives the latest build. Android Studio can open the native project with:

```bash
npm run android:open
```

The native Android app does not register the PWA service worker. Capacitor packages the web assets directly; the browser-installed PWA remains available separately.

## Install on a phone

The installable PWA must be served from an **HTTPS** address (or localhost during development). Browsers do not allow service workers on a phone's plain-HTTP LAN address. Build the app with `npm run build`, then publish the contents of `dist/` to an HTTPS static host. This can be a static file host; there is no application backend.

1. Open the HTTPS app address in the phone's browser.
2. Tap the browser menu.
3. Select **Add to Home Screen** or **Install app**.
4. Open the installed app once while online so the app shell is cached.
5. The app shell and local IndexedDB records are then available offline on that device.

For a temporary same-Wi-Fi preview, run `npm run dev -- --host 0.0.0.0` and open the computer's LAN address on the phone. This preview is not an installable/offline PWA unless served over HTTPS.

## Offline, integrations, and data

- No external API calls are required or made by the current app. Product tax classification must be assigned manually; the optional lookup setting is backed by an offline-safe adapter that currently returns no result.
- M-Pesa entries are **manually recorded and clerk-verified**. They are not checked against Safaricom or an SMS inbox; provider/SMS interfaces are reserved for a future native integration.
- Weekly reports are generated and queued locally. If online with an email address configured, the app opens a mail-app draft for the user to send; browsers cannot send email silently. Queue generation runs when Settings is opened, not as a background service.
- Passwords and PINs are stored as salted PBKDF2 hashes. Administrators approve settings changes, account changes, stock adjustments, and backup operations with an admin PIN. Cashier sessions lock after the configured inactivity period. This local access control does not encrypt IndexedDB or protect data on an unlocked/rooted device; keep the Android device secured.
- Backups include operational records, audit history, settings, and password/PIN hashes so accounts can be restored. Exported files are not encrypted; keep them private. Restore validates the file and replaces local data atomically, then requires sign-in with an account from that backup.
- Data belongs to the browser profile and device. Clearing browser storage can erase it; export local JSON backups regularly. There is no cloud sync or automatic cross-device backup.
- Historical sales without saved cost snapshots are excluded from COGS and identified as incomplete in reports.
- Reset, demo-data, and configuration actions are available from Settings.
- Production planning and current implementation boundaries are documented in [PRODUCTION-READINESS.md](./PRODUCTION-READINESS.md). Operating instructions: [USER-MANUAL.md](./USER-MANUAL.md), [CASHIER-MANUAL.md](./CASHIER-MANUAL.md) and [ADMIN-MANUAL.md](./ADMIN-MANUAL.md). Data and architecture notes: [ARCHITECTURE.md](./ARCHITECTURE.md) and [UPGRADE-GUIDE.md](./UPGRADE-GUIDE.md). Release gates: [TESTING-CHECKLIST.md](./TESTING-CHECKLIST.md) and [SECURITY-CHECKLIST.md](./SECURITY-CHECKLIST.md).
- Commercial readiness findings, device-verification gaps, and release blockers are tracked in [COMMERCIAL-READINESS-REVIEW.md](./COMMERCIAL-READINESS-REVIEW.md).
- An isolated synthetic scale run generated the requested 10,000 products, 100,000 sales, 50,000 customers, 500 suppliers and 100 employees. In the development browser, indexed search measured 13 ms, 100,000-sale aggregation 4.36 s, backup JSON serialization 5.37 s (21.9 MiB), and database reopen 9 ms. This simplified IndexedDB benchmark is not an Android/device or full-app performance certification; see [production readiness](./docs/release/production-readiness.md).
- Commercial release findings and test gaps are documented in the [hardening audit](./docs/release/commercial-hardening-audit.md), [tenant security report](./docs/release/tenant-security-report.md), and [Android validation report](./docs/release/android-validation-report.md).

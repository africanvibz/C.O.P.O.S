# Database Migration Plan

## Current versions

- Application candidate: `1.2.0-rc.3` (debug APK; not a signed production release)
- Dexie schema: `16` (IndexedDB version `160`)
- Previous schema: `15`
- Database name: `counter-offline-pos`

## v13 → v14

Schema 14 adds the `startedAt` index to the `businessOwners` store:

```text
businessOwners: id, userId, role, status, startedAt
```

The index is required by the Settings owner roster query. The migration updates the stored settings schema marker and does not change owner records or operational records.

## v14 → v15

Schema 15 backfills `settings.businessType` as `retail_shop` for existing local profiles and merges advanced module defaults into stored feature flags. New setup requires one of the supported business identities. No sales, inventory, customer, staff, or account records are rewritten. Backup format remains version 1; older backups without `businessType` are interpreted as retail profiles, and older feature-flag objects may omit the new purchasing-module flag.

## v15 → v16

Schema 16 adds the appointment/job, commission, and waste stores:

```text
businessWorkOrders: ++id, kind, status, scheduledAt, customerId, serviceProductId, assignedStaffId, saleId
commissionRecords: ++id, saleId, productId, staffId, createdAt
wasteRecords: ++id, productId, reason, createdAt, userId
```

The migration updates the schema marker and merges product-sales, inventory-tracking, and supplier defaults. Existing product and sale records are retained; missing item metadata is interpreted as a stock-tracked product. Sales may optionally link to a work order; existing sales remain unlinked.

## v12 → v13

Schema 13 added:

```text
businessOwners: id, userId, role, status
ownershipTransfers: ++id, fromOwnerId, status, requestedAt, verificationExpiresAt
attendanceRecords: ++id, userId, clockIn, clockOut, [userId+clockIn]
employeeLeaves: ++id, userId, status, type, startDate, endDate, [userId+startDate]
```

It also backfills employment status, adds default business status and feature flags, and records the existing owner profile as a primary owner if available. The migration is additive and preserves previous business records.

Backup format version remains 1. New collections are optional when reading earlier backups, validated when present, restored transactionally, and included in restore count verification.

## Upgrade and recovery

1. Export a backup and retain it securely; backup files contain business data and credential hashes and are not encrypted.
2. Update only with a signed app that has the same Android application ID and signing key for in-place installation.
3. Keep the device charged and storage available while Dexie performs the additive migration.
4. Confirm the startup gate completes, sign in with an existing user, and compare record counts before resuming sales.
5. Export a new schema-16 backup and test restoration on a separate profile or device.
6. Preserve the original backup until a normal trading day and recovery drill complete successfully.

Migrations are forward-only. Never launch an older release against schema 16. Restore only with a compatible release and validated backup.

## Verification completed

A populated development-browser schema-12 database opened as schema 13. It retained 2 users, created the new stores, and migrated 1 owner profile; the profile did not contain product, sale, or customer data. A separate development profile upgraded from schema 13 to 14; Settings then opened, and schema-14 backup integrity validation and restore round-trip succeeded. A settings-only version-140 profile upgraded to version 150 and defaulted to Retail Shop with purchasing enabled. A schema-14-style backup without the new type or purchasing flag was accepted and normalized. An isolated schema-16 business profile exercised Salon setup, appointment charging, commission reporting, and a mixed service/product checkout with correct cash change and product stock decrement. TypeScript and production web builds pass. These checks do not replace populated production-data tests, a backup round-trip with schema-16 records, or Android WebView upgrade tests.

## Required pre-release matrix

| Source | Operation | Required assertion |
| --- | --- | --- |
| Populated schema 12 | Open in schema 16 | All pre-existing counts and representative records preserved |
| Empty schema 12 | Open in schema 16 | Startup, setup, and default settings succeed |
| Existing user statuses | Sign in, suspend, reactivate | Active users work; other statuses are denied and revoked from current session |
| Schema 12 backup | Validate and restore | Old backup accepted; omitted newer tables restore empty; core records preserved |
| Schema 16 backup | Restore on separate profile | Business type, module flags, work orders, commissions, waste, sales links, dates, references, settings, and counts match |
| Schema 15 database | Upgrade to schema 16 | Existing records retained; new stores and module defaults are available |
| Corrupt or invalid backup | Validate/restore | Rejected before replacing current data |
| Interrupted restore | Restore fails | Transaction rolls back and prior records remain intact |
| Android in-place update | Upgrade supported device | Data, login, offline startup, and backup recovery verified |

Earlier schema changes remain in the database-version history in `src/db/database.ts`.

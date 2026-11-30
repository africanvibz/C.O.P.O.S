# Upgrade and Migration Guide

## Current upgrade behavior

The current IndexedDB schema is Dexie version 8. The existing database is retained on upgrade; the application does not intentionally reset products, sales, customers, settings or audit history.

This increment adds optional settings fields for business address, business phone, VAT number, KRA PIN, M-Pesa Till/Paybill/reference and return policy, plus optional sale cashier and M-Pesa status/cashier metadata. IndexedDB object stores accept these additional object properties without a key-path/index change, so no schema version bump or record rewrite is required. Older data continues to load; unset settings are treated as empty by the UI.

## Operator upgrade procedure

1. Export a backup from the current app and copy it off-device to protected storage.
2. Keep the existing app installed during update. Do not clear Android app storage or browser site data.
3. Install the replacement app package from the same trusted publisher/signing identity.
4. Sign in and confirm several known products, customers, balances and recent receipts are present.
5. Make a low-value test sale, verify the receipt, then reverse/test only in a non-production copy if a reversal workflow is available.
6. Configure the new receipt/business/M-Pesa settings and export a fresh backup.

## Developer migration procedure

When adding a persistent store or index:

1. Increment `DB_SCHEMA_VERSION` in `src/db/database.ts`; never alter released migration definitions.
2. Declare the complete new schema for each table in the new `.stores(...)` block.
3. Add a bounded/transactional `.upgrade(...)` callback only for actual backfill needs. Do not assume newly added optional fields exist.
4. Update `dataSchemaVersion` during migration.
5. Include the store in backup export, validation, restore transaction and reset paths.
6. Test fresh install and upgrades from every supported released schema with representative data, interrupted-upgrade handling, and a backup restore.
7. Confirm the upgrade does not create duplicate receipt IDs, lose records, or weaken indexes/unique constraints.

## Recovery precautions

The current backup is a sensitive, unencrypted JSON file. Restore replaces local data and must be tested on a separate profile/device first. Keep the source backup untouched until restored counts, account sign-in and representative transaction balances are checked. A successful APK build is not evidence that an on-device migration or restore succeeded.

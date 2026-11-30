# Administrator Manual

## Initial configuration

1. Create the first administrator and protect the device with Android screen lock.
2. In **Settings → General**, configure the shop name, currency symbol, timezone, language, business address/phone, VAT number, KRA PIN, receipt footer, return policy, logo and low-stock threshold.
3. In **Settings → Payments & pricing**, enter the shop’s M-Pesa till/paybill and default account reference. These are displayed for the cashier; no payment request is transmitted.
4. Set tax mode and rates in **Settings → Tax**. Confirm product tax classes before trading. Obtain professional tax advice for the business’s actual tax treatment.
5. Enable multi-level pricing only after retail/wholesale/distributor prices and quantity breakpoints are reviewed.
6. Set session timeout and create named users with separate credentials. The current role choices are administrator and cashier; there is no configurable permissions matrix.

## Products and stock

- Add categories and products with unique SKU, optional unique barcode, category, price, cost, opening quantity, unit and low-stock threshold.
- Use stock adjustment only for a documented correction, with a reason and administrator approval.
- Use the stock-take foundation to compare counted and system quantities where exposed by the current UI. Receiving, expiry batches, transfers and supplier returns are not yet implemented.
- Review low-stock quantities and investigate unexplained changes against sales and stock adjustment audit records.

## Customers and credit controls

- Maintain current phone, email, address, limit and notes. Review the balance and payment history before approving credit.
- Suspend accounts that should not receive more credit. Credit limits and account suspension are enforced during sale writes.
- Repayment allocation settles the oldest open invoices. Review statements and payment references.
- Account aging currently treats an invoice over 30 days as overdue; this policy is not configurable and there is no per-invoice due date.

## Backups and incident response

1. Export a local JSON backup regularly and after important configuration changes.
2. Store copies in encrypted, access-controlled storage outside the device. The exported file contains sensitive shop/customer data and credential hashes and is not encrypted by this app.
3. Test restore on a separate device/profile before relying on a backup. A restore replaces the local dataset.
4. If storage errors or inconsistent balances occur, stop new transactions, export a backup if possible, record the device/time/error, and escalate rather than editing IndexedDB manually.

## Audit and security

- Review local audit events during operational checks. Audit events are not tamper-proof against a person controlling the device.
- Administrator PIN prompts protect selected sensitive actions but do not encrypt the database.
- Rotate credentials when staff leave; disable accounts rather than sharing them.
- Do not load real customer data into demonstration/test environments.

## Release and deployment

- Run `npm run typecheck`, `npm run build`, and `npm run android:apk` from this project directory.
- The debug APK is for testing only. Create a protected production signing key, build a release APK/AAB, verify the signature and test upgrade/migration on supported devices.
- There is no configured Windows desktop wrapper/installer or release pipeline in the current project.
- See `PRODUCTION-READINESS.md` for outstanding blockers, device verification and release gates.

# Release Testing Checklist

Do not check a box until test evidence is recorded (build log, device, app version, tester and result). Detailed deployment gates are in [PRODUCTION-READINESS.md](./PRODUCTION-READINESS.md).

## Build and migration

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm run android:apk`
- [ ] Install release-signed artifact on each supported Android model/version.
- [ ] Upgrade from every supported prior DB/app version without losing data.
- [ ] Restore a valid backup; confirm corrupt/unsupported backup leaves current data unchanged.

## Sales and payments

- [ ] Search by name, SKU, typed barcode and keyboard-wedge scanner at rapid scan speed.
- [ ] Cash exact amount, change, cash underpayment and insufficient stock.
- [ ] Retail/wholesale/distributor price, discounts, taxes and fractional money rounding.
- [ ] Credit, mixed tender, prior-debt allocation, repayment, credit limits and suspended accounts.
- [ ] M-Pesa valid and invalid code/phone/date/amount, duplicate code across sale and repayment, and manual cashier status label.
- [ ] Confirm M-Pesa local “verified” status is never represented as Safaricom settlement verification.
- [ ] Quick exact-cash checkout and cancellation/correction before charge.
- [ ] Receipt fields, print/save-to-PDF, 58mm/80mm printers and printer unavailable behavior.
- [ ] Customer display updates for item, quantity, discount and total; closing it does not alter cart.

## Data, reports and reliability

- [ ] Sale/customer/product survives page reload, app force-stop, reboot and airplane-mode start.
- [ ] Transaction rollback on invalid stock, credit-limit race, duplicate M-Pesa code and storage write error.
- [ ] Report totals match hand-calculated fixtures around midnight, week/month boundaries, voided sales, discount, tax and missing COGS.
- [ ] Export and restore a representative real-size backup on a separate clean profile/device.
- [ ] Test low-storage, interrupted upgrade, interrupted restore and device clock/timezone changes.
- [ ] Measure 10,000 products, 100,000 sales, 50,000 customers and 10 years of reporting on the minimum supported device.

## Usability and accessibility

- [ ] 360px Android phone, 2GB/3GB RAM, tablet, portrait and landscape.
- [ ] 44px+ touch targets, large text, high contrast, TalkBack labels, keyboard-only navigation and focus order.
- [ ] No uncaught error on invalid inputs, storage denial, missing printer/scanner or offline operation.

Current results (26 October 2026): `npm run typecheck`, `npm run build`, and `npm run android:apk` passed. Isolated local-browser smoke checks passed for initial setup, demo product seeding, customer-display open/close, M-Pesa valid capture/receipt, duplicate M-Pesa rejection, and exact-cash quick checkout. Android install/offline/restart, real printer/scanner, backup restore, large-data performance, accessibility, and full automated regression tests remain unverified.

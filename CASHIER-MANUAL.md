# Cashier Manual

## Sign in and protect the till

1. Sign in using the cashier username/password or PIN configured by the administrator.
2. Use **Lock** whenever leaving the register. The session also locks after its configured inactivity period.
3. Do not share a cashier PIN. Sales and security actions are recorded in the local audit log.

## Start and complete a sale

1. Open **Sell** and search by product name, SKU, or scan/type a barcode. Search results are hidden until a query is entered; choose a result to add it.
2. Use **Quick Access** for recently sold products. Adjust quantities with `+`/`−`; remove an item if needed.
3. Confirm the displayed total, discount and tax. Pricing levels may update from quantity thresholds where enabled.
4. Select the payment method. For cash, enter the amount received and confirm the change due. Credit requires the customer selected and within the approved limit.
5. For M-Pesa, show the till/paybill/reference guidance, enter the receipt amount, code, payer phone, reference and transaction date/time, then choose **Validate M-Pesa details**. The checks are local format, Kenyan phone, duplicate code, amount allocation and date-window checks. They do **not** contact Safaricom or verify settlement. Only mark a transaction validated after checking the customer’s M-Pesa confirmation independently.
6. Complete the sale and review the receipt. Use **Print / Save as PDF** if the connected browser/device offers a printer or PDF target.

## Quick sale and customer display

- Turn on **Quick sale mode** to focus the product search and show a separate **Quick cash checkout** action. That action completes an exact-cash sale for the displayed total; it does not accept change and is not a barcode scan-to-auto-charge feature.
- **Customer display** shows the current cart, discount and total in large type on the same register screen. It does not mirror to a second device.

## Customer accounts and repayments

1. Open **Customers**, search or select a customer, and inspect the account balance and open invoices.
2. For a repayment, select the amount and payment method. M-Pesa repayment codes are also manually checked; duplicate codes are rejected at save time.
3. Select **Set full outstanding balance** for a full repayment or enter a smaller value for a partial payment.
4. Use the customer statement and print/save-to-PDF or CSV export options where available.

## Mistakes and offline operation

- Stop if the displayed product or amount is wrong; correct the cart before tendering.
- If an operation reports an error, do not assume it succeeded. Check the saved sale/customer history before retrying a payment to avoid taking duplicate payment.
- Normal sales use local data and do not need internet. Keep the device powered and backed up; reinstalling or clearing app data can erase local records.
- M-Pesa, card, and bank-transfer settlement is not automatically reconciled by this application.

## Current cashier limitations

There is no shift opening/closing, cash drawer, cash-in/out, refund/return workflow, second-device customer display, direct printer driver, customer signature, or automatic receipt SMS/WhatsApp delivery yet.

# Security Checklist

This checklist is for release review, not a security certification. The browser/Capacitor application is local-first; local credentials do not provide protection from a device owner with filesystem/root access.

## Identity and session

- [ ] Passwords and PINs are salted hashes only; no plaintext credentials in IndexedDB, logs, backups or screenshots.
- [ ] Verify lockout, idle lock, logout, shared-device handoff and disabled-user behavior.
- [ ] Use named cashier accounts; disable former staff and test that the last administrator cannot be removed.
- [ ] Confirm session identity and permissions are checked at the service/write boundary, not only in the UI.

## Authorization and audit

- [ ] Enumerate every sensitive action: void/refund, discount override, stock movement, user change, settings, backup/restore and credit exception.
- [ ] Require the configured approval for each action and test cancelled/failed approvals.
- [ ] Audit actor ID/name, timestamp, device, reason, record IDs, before/after values and outcome.
- [ ] Ensure audit-write failure does not silently report a sensitive operation as successful.
- [ ] Define audit retention/export and acknowledge local audit data is not tamper-proof.

## Data and integration

- [ ] Encrypt or otherwise protect backups; enforce access, retention, secure transfer and deletion policies.
- [ ] Validate backups before writes and ensure rejected/failed restore leaves existing records intact.
- [ ] Test IndexedDB corruption, quota exhaustion, process termination and migration recovery.
- [ ] Confirm no API secrets or privileged credentials are bundled into the PWA/APK.
- [ ] Treat M-Pesa manual verification as cashier assertion only; never infer provider settlement from code format.
- [ ] Validate external provider signatures/idempotency before enabling any Daraja/eTIMS/cloud adapter.
- [ ] Review customer PII, consent, retention, export and breach response with qualified local counsel.

## Release supply chain and device

- [ ] Review dependency vulnerabilities/licenses and pin/reproducibly build production dependencies.
- [ ] Sign release artifacts, protect signing keys, verify checksums/signatures and document key rotation/recovery.
- [ ] Review Android manifest permissions, backup policy, WebView exposure, exported components and debug flags.
- [ ] Test lost/rooted phone response, screen lock, app update, uninstall/reinstall and backup restoration.
- [ ] Conduct an independent security review and close all critical/high findings before commercial deployment.

Open risks: unencrypted local database/JSON backup, incomplete recovery diagnostics and migration evidence, unverified Android device behavior, local audit tampering, incomplete role matrix, and no independent security assessment. See [PRODUCTION-READINESS.md](./PRODUCTION-READINESS.md).

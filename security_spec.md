# Security Specification — SOS FLY

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly authorized defaults to `allow read, write: if false;`.
2. **Public Submission Isolation**: Unauthenticated visitors can ONLY create a new `requests/{requestId}` document with `status == 'Novo'`, required consent flags (`contactConsent == true`, `privacyConsent == true`), `assignedTo == ''`, and bounded string lengths. Public visitors can NEVER read, list, update, or delete any `requests`, `attachments`, `internal_notes`, `contact_logs`, `status_history`, `users`, or `audit_logs`.
3. **Attachment Parent Integrity**: A `requests/{requestId}/attachments/{attachmentId}` document may only be created concurrently or immediately for an existing `requests/{requestId}` document (`existsAfter` or `exists`), with `requestId` matching the path parameter, and may NEVER be read by the public.
4. **Role-Based Access Control (RBAC)**:
   - `admin` (Administrador principal): Full read/write across requests, notes, contacts, status history, users, staff_whitelist, settings, and audit_logs.
   - `analyst` (Analista): Read requests, attachments, notes, contacts, status history; create notes, contacts, status history, audit logs; update request status and assignment (`status`, `assignedTo`, `assignedToName`, `updatedAt`). Cannot create/modify/delete users, staff_whitelist, or settings.
   - `viewer` (Consulta): Read-only access to requests, attachments, notes, contacts, status history. Cannot mutate any data.
5. **No Self-Role Escalation**: No user may assign or upgrade their own `role` or `active` flag on `users/{userId}` except via `isPrimaryAdmin()` or matching an active `staff_whitelist` entry created by `isPrimaryAdmin()`.
6. **Temporal Integrity**: `createdAt`, `updatedAt`, `uploadedAt`, `changedAt` must equal `request.time` on creation/update, and `createdAt` is immutable on updates.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated `list` on `/requests` -> `PERMISSION_DENIED`
2. Unauthenticated `get` on `/requests/req1` -> `PERMISSION_DENIED`
3. Unauthenticated `create` on `/requests/req1` with `status: "Seleccionado para o programa"` (state shortcutting) -> `PERMISSION_DENIED`
4. Unauthenticated `create` on `/requests/req1` with ghost field `isAdminApproved: true` (shadow update) -> `PERMISSION_DENIED`
5. Unauthenticated `create` on `/requests/req1` with 2MB description string (resource poisoning) -> `PERMISSION_DENIED`
6. Unauthenticated `get` on `/requests/req1/attachments/att1` -> `PERMISSION_DENIED`
7. Authenticated non-staff user `create` on `/users/{uid}` with `role: "admin"` (privilege escalation) -> `PERMISSION_DENIED`
8. Authenticated `viewer` trying `update` on `/requests/req1` to change `status` -> `PERMISSION_DENIED`
9. Authenticated `analyst` trying `create` on `/staff_whitelist/hacker_at_x_com` -> `PERMISSION_DENIED`
10. Authenticated `analyst` trying `update` on `/requests/req1` modifying `fullName` or `createdAt` (immutable field tampering) -> `PERMISSION_DENIED`
11. Authenticated user with `email_verified: false` spoofing admin email -> `PERMISSION_DENIED`
12. Authenticated `admin` trying to mutate `audit_logs/{id}` via `update` or `delete` (immutable audit trail) -> `PERMISSION_DENIED`

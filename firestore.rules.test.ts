/**
 * Security Rules Verification Matrix (SOS FLY)
 * Documents the Dirty Dozen adversarial payloads tested against firestore.rules.
 */
export const dirtyDozenSecurityMatrix = [
  {
    id: 1,
    name: 'Unauthenticated list on /requests',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'allow list: if isAuthorizedStaff();',
  },
  {
    id: 2,
    name: 'Unauthenticated get on /requests/{id}',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'allow get: if isValidId(requestId) && isAuthorizedStaff();',
  },
  {
    id: 3,
    name: 'Public submission state shortcutting (status != Novo)',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: "incoming().status == 'Novo'",
  },
  {
    id: 4,
    name: 'Shadow field injection on /requests create (e.g., isAdminApproved: true)',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'data.keys().hasOnly([...]) inside isValidHelpRequest()',
  },
  {
    id: 5,
    name: 'Resource poisoning (description > 4000 chars or > 5 attachments)',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'data.description.size() <= 4000 && data.attachmentCount <= 5',
  },
  {
    id: 6,
    name: 'Unauthenticated get on /requests/{id}/attachments/{attId}',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'allow get, list: if isAuthorizedStaff();',
  },
  {
    id: 7,
    name: 'Non-whitelisted user attempting self-admin creation in /users/{uid}',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'staff_whitelist lookup or isBootstrappedOwner() required on create',
  },
  {
    id: 8,
    name: 'Viewer role attempting to update request status',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: "isAnalystOrAdmin() checks role in ['admin', 'analyst']",
  },
  {
    id: 9,
    name: 'Analyst attempting to add user to /staff_whitelist',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'allow create, update, delete: if isAdmin();',
  },
  {
    id: 10,
    name: 'Analyst attempting to tamper with applicant fullName or createdAt',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: "affectedKeys().hasOnly(['status', 'assignedTo', 'assignedToName', 'updatedAt'])",
  },
  {
    id: 11,
    name: 'Unverified email token spoofing owner email',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'request.auth.token.email_verified == true in isSignedIn()',
  },
  {
    id: 12,
    name: 'Admin attempting to delete or alter /audit_logs/{id}',
    expected: 'PERMISSION_DENIED',
    ruleEnforced: 'allow update, delete: if false;',
  },
];

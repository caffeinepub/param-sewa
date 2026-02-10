# Specification

## Summary
**Goal:** Add a dedicated, admin-only `/admin` area for document verification review and user data lookup, with end-to-end hardened admin authorization.

**Planned changes:**
- Create a visually and navigationally separate Admin section under `/admin/*`, including an `/admin` landing page and grouped admin navigation.
- Gate all `/admin/*` routes so non-admin users see an English access-denied state, and hide admin navigation from the global header unless the signed-in principal is an admin.
- Extend the admin UI to let admins retrieve and view user data (Principal, profile name if present, verification status), with clear English empty states when data is missing.
- Harden backend authorization so admin status is determined by backend checks for every sensitive admin read/action (verification data, document access, user data), returning clear English unauthorized errors to non-admin callers.
- Ensure document images in the admin UI are only retrievable via an access-controlled mechanism so they cannot be accessed by URL alone by unauthorized users.

**User-visible outcome:** Admins can use a separate `/admin` section to review verification submissions and look up user details securely, while non-admin users cannot access admin pages or data.

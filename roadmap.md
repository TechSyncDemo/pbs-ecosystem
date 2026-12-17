# Selected security fixes

- [x] Protect stock writes, course activation, and atomic admissions.
- [x] Bind checkout and verified payments to owned, server-priced orders.
- [x] Protect profiles, results, loyalty points, coupon functions, and settings.
- [x] Enforce tutorial authorization and protect spreadsheet exports.
- [ ] Await user confirmation before changing public certificate lookup (two findings), administrator password resets, or centre-entered offline student fees.
- [x] Validate changes and update only selected finding statuses.

# Center password reset

- [x] Replace existing passwords and link missing center login accounts securely.
- [x] Show detailed reset errors and activation instructions.
- [x] Test password replacement and provisioning with isolated account tests; check live authentication/input validation and the dialog with mocked reset responses (no real center password changed).
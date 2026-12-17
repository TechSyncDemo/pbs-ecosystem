# Security architecture

- Enforce admission authorization and kit consumption in the database insert transaction so failed admissions never consume stock and concurrent admissions cannot oversell.
- Price order items and discounts from stored course prices and item totals, and freeze items at checkout so client-supplied totals cannot underpay.
- Bind checkout identifiers on the server and verify captured provider amounts before atomic, idempotent approval and stock release so payments cannot be replayed across orders.
- Allow office approval only through the administrator-only finalization function so manual stock release remains atomic.
- Keep membership, loyalty and payment fields server-controlled; centers submit practical marks through the scoped function rather than writing result rows.
- Download tutorial files with the user's authenticated storage request and current course authorization, not persistent public links, so withdrawn access is enforced.
- Encode every cell in the selected spreadsheet export paths with the shared CSV encoder so stored text cannot execute spreadsheet formulas.

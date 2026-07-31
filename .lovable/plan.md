# Cap theory marks at the course maximum

## What is wrong

The four students all sit in the same course (Certificate in Smart Office Automation with AI, theory max 100). Their raw theory scores are fine, but each has **75 grace marks** added on theory, so the final theory figure printed on results/marksheets exceeds 100:

| Student | Enrollment | Theory raw | Grace | Theory shown |
|---|---|---|---|---|
| Mrudula Mahesh Mhatre | PBS2600323 | 48 | 75 | 123 |
| Tanvi Mithun Bhoir | PBS2600312 | 39 | 75 | 114 |
| Achal Anil Patil | PBS2600288 | 34 | 75 | 109 |
| Sayali Manilal Patil | PBS2600279 | 45 | 75 | 120 |

Verified across the whole database: no row has raw theory above its total, and practical is clean everywhere. These 4 rows are the only ones where raw + grace crosses the theory total.

## Fix

1. **Correct the four records** — reduce theory grace so theory raw + grace equals exactly 100 (grace becomes 52, 61, 66, 55 respectively). Recompute the stored combined `marks_obtained` / `grace_marks` for those declared rows so certificates and verification stay consistent.
2. **Prevent recurrence in the database** — add a check constraint on `student_results` so `theory_marks + theory_grace` can never exceed `theory_total`, and the same for practical.
3. **Prevent recurrence in the admin UI** — in the super admin Results page, clamp the grace input so it can't push theory (or practical) above the course maximum, and show a short inline note when the entered grace is trimmed.

## Technical notes

- Data correction runs as an update on `student_results` for the four enrollment numbers.
- New constraints: `chk_theory_final_within_total` and `chk_practical_final_within_total` on `public.student_results`.
- UI clamp lives in `src/pages/admin/Results.tsx` where grace is committed via `useUpdateGrace`.

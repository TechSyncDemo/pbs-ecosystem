# Reduce theory grace from 75 to 45 for four students

## Change

Set theory grace to **45** (currently 75) for these four declared results in the Certificate in Smart Office Automation with AI course:

| Student | Enrollment | Theory raw | New grace | New theory total |
|---|---|---|---|---|
| Mrudula Mahesh Mhatre | PBS2600323 | 48 | 45 | 93 |
| Tanvi Mithun Bhoir | PBS2600312 | 39 | 45 | 84 |
| Achal Anil Patil | PBS2600288 | 34 | 45 | 79 |
| Sayali Manilal Patil | PBS2600279 | 45 | 45 | 90 |

All four now land under the 100 theory maximum.

## Also updated

The stored combined `grace_marks` field on each of those result rows drops from 75 to 45 so the certificate/verification figures stay consistent with the theory + practical breakdown. Practical marks and raw theory scores are untouched.

## Technical notes

Single data update on `public.student_results`, matched by the four enrollment numbers via `students`. No schema or code changes.

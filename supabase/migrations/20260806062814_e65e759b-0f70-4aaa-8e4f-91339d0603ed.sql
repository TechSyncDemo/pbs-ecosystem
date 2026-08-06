UPDATE public.student_results sr
SET theory_grace = 32,
    grace_marks = 32 + sr.practical_grace,
    updated_at = now()
FROM public.students s
WHERE s.id = sr.student_id
  AND s.enrollment_no = 'PBS2600343';
ALTER TABLE public.student_results
  ADD CONSTRAINT student_results_theory_marks_range
    CHECK (theory_marks >= 0 AND theory_marks <= theory_total),
  ADD CONSTRAINT student_results_practical_marks_range
    CHECK (practical_marks >= 0 AND practical_marks <= practical_total),
  ADD CONSTRAINT student_results_grace_nonneg
    CHECK (theory_grace >= 0 AND practical_grace >= 0);
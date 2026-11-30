insert into public.assessment_types (code, name, default_weight, is_active)
values
  ('KTTX', 'Kiểm tra thường xuyên', 1, true),
  ('KTĐK', 'Kiểm tra định kỳ', 2, true),
  ('THI_KET_THUC', 'Thi kết thúc môn học, mô-đun', 1, true)
on conflict (code) do update
set name = excluded.name, default_weight = excluded.default_weight, is_active = true;

insert into public.grade_scales (name, config, is_active, effective_from)
select
  'Quy chế điểm môn học, mô-đun - theo cấu hình nhà trường cung cấp',
  jsonb_build_object(
    'assessment_average', jsonb_build_object('KTTX', 1, 'KTĐK', 2),
    'final_formula', jsonb_build_object('test_average', 0.4, 'final_exam', 0.6),
    'rounding', null,
    'source', 'Quy chế do nhà trường cung cấp ngày 30/11/2026'
  ),
  true,
  current_date
where not exists (
  select 1 from public.grade_scales
  where name = 'Quy chế điểm môn học, mô-đun - theo cấu hình nhà trường cung cấp'
);

create or replace view public.student_subject_results
with (security_invoker = true)
as
select
  a.class_id,
  g.student_id,
  a.subject_id,
  a.module_id,
  count(g.score) filter (where at.code = 'KTTX') as kttx_count,
  count(g.score) filter (where at.code = 'KTĐK') as ktdk_count,
  sum(g.score) filter (where at.code = 'KTTX') as kttx_total,
  sum(g.score) filter (where at.code = 'KTĐK') as ktdk_total,
  case
    when count(g.score) filter (where at.code in ('KTTX', 'KTĐK')) > 0
    then (
      coalesce(sum(g.score) filter (where at.code = 'KTTX'), 0)
      + coalesce(sum(g.score) filter (where at.code = 'KTĐK'), 0) * 2
    ) / nullif(
      count(g.score) filter (where at.code = 'KTTX')
      + count(g.score) filter (where at.code = 'KTĐK') * 2,
      0
    )
    else null
  end as test_average,
  avg(g.score) filter (where at.code = 'THI_KET_THUC') as final_exam_score,
  case
    when count(g.score) filter (where at.code in ('KTTX', 'KTĐK')) > 0
     and count(g.score) filter (where at.code = 'THI_KET_THUC') > 0
    then (
      (
        coalesce(sum(g.score) filter (where at.code = 'KTTX'), 0)
        + coalesce(sum(g.score) filter (where at.code = 'KTĐK'), 0) * 2
      ) / nullif(
        count(g.score) filter (where at.code = 'KTTX')
        + count(g.score) filter (where at.code = 'KTĐK') * 2,
        0
      )
    ) * 0.4
      + (avg(g.score) filter (where at.code = 'THI_KET_THUC')) * 0.6
    else null
  end as final_subject_score
from public.student_grades g
join public.assessments a on a.id = g.assessment_id
join public.assessment_types at on at.id = a.assessment_type_id
group by a.class_id, g.student_id, a.subject_id, a.module_id;

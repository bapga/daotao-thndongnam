-- Reporting layer for the three authoritative teaching-data imports.
-- Existing operational tables are preserved; views are read-only and respect caller RLS.
alter table public.teachers
  add column if not exists standard_hours_per_week numeric(7,2),
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

comment on column public.teachers.standard_hours_per_week is
  'Weekly teaching-hour norm from the approved teacher profile/source. NULL means not supplied or not verified; never infer.';

create or replace function public.touch_teachers_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists teachers_touch_updated_at on public.teachers;
create trigger teachers_touch_updated_at
before update on public.teachers
for each row execute function public.touch_teachers_updated_at();

create or replace view public.v_teacher_weekly_workload
with (security_invoker = true) as
with planned as (
  select teacher_id, date_trunc('week', teaching_date)::date as week_start,
         count(*)::integer as scheduled_sessions,
         sum(planned_hours)::numeric(12,2) as planned_hours
  from public.teaching_schedules
  where teacher_id is not null and coalesce(status,'scheduled') <> 'cancelled'
  group by teacher_id, date_trunc('week', teaching_date)::date
), actual as (
  select teacher_id, date_trunc('week', taught_on)::date as week_start,
         count(*)::integer as verified_records,
         sum(actual_hours)::numeric(12,2) as verified_hours
  from public.teaching_records
  where teacher_id is not null and verification_status = 'verified'
  group by teacher_id, date_trunc('week', taught_on)::date
), combined as (
  select coalesce(p.teacher_id,a.teacher_id) as teacher_id,
         coalesce(p.week_start,a.week_start) as week_start,
         coalesce(p.scheduled_sessions,0) as scheduled_sessions,
         p.planned_hours,
         coalesce(a.verified_records,0) as verified_records,
         coalesce(a.verified_hours,0)::numeric(12,2) as verified_hours
  from planned p full join actual a
    on a.teacher_id=p.teacher_id and a.week_start=p.week_start
)
select t.id as teacher_id, t.teacher_code, t.full_name, t.department_id,
       c.week_start, c.scheduled_sessions, c.planned_hours,
       c.verified_records, c.verified_hours,
       t.standard_hours_per_week,
       case when t.standard_hours_per_week is not null and t.standard_hours_per_week > 0
            then round((c.verified_hours / t.standard_hours_per_week) * 100,2)
            else null end as norm_completion_percent,
       case when t.standard_hours_per_week is not null
            then round(c.verified_hours - t.standard_hours_per_week,2)
            else null end as norm_variance_hours
from combined c join public.teachers t on t.id=c.teacher_id;

create or replace view public.v_teaching_assignments
with (security_invoker = true) as
select ts.teacher_id, t.teacher_code, t.full_name as teacher_name,
       ts.class_id, c.class_code, c.name as class_name,
       ts.subject_id, s.subject_code, s.name as subject_name,
       ts.module_id, m.module_code, m.name as module_name,
       count(*)::integer as scheduled_sessions,
       sum(ts.planned_hours)::numeric(12,2) as planned_hours,
       min(ts.teaching_date) as first_scheduled_date,
       max(ts.teaching_date) as last_scheduled_date
from public.teaching_schedules ts
left join public.teachers t on t.id=ts.teacher_id
left join public.classes c on c.id=ts.class_id
left join public.subjects s on s.id=ts.subject_id
left join public.modules m on m.id=ts.module_id
where coalesce(ts.status,'scheduled') <> 'cancelled'
group by ts.teacher_id,t.teacher_code,t.full_name,ts.class_id,c.class_code,c.name,
         ts.subject_id,s.subject_code,s.name,ts.module_id,m.module_code,m.name;

create or replace view public.v_training_program_details
with (security_invoker = true) as
select tp.id as program_id, tp.name as program_name, tp.version,
       tp.course_id, tp.occupation_id, tp.is_active,
       i.id as program_item_id, i.sequence_no, i.item_name,
       i.subject_id, s.subject_code, s.name as subject_name,
       i.module_id, m.module_code, m.name as module_name,
       i.theory_hours, i.practice_hours,
       coalesce(i.total_hours,coalesce(i.theory_hours,0)+coalesce(i.practice_hours,0))::numeric(12,2) as total_hours
from public.training_programs tp
join public.training_program_items i on i.program_id=tp.id
left join public.subjects s on s.id=i.subject_id
left join public.modules m on m.id=i.module_id;

create or replace view public.v_class_module_progress
with (security_invoker = true) as
with program_items as (
  select c.id as class_id,c.class_code,c.name as class_name,
         tp.id as program_id,tp.name as program_name,
         i.id as program_item_id,i.sequence_no,i.item_name,
         i.subject_id,s.name as subject_name,i.module_id,m.name as module_name,
         coalesce(i.total_hours,coalesce(i.theory_hours,0)+coalesce(i.practice_hours,0))::numeric(12,2) as required_hours
  from public.classes c
  join public.training_programs tp
    on tp.is_active=true
   and ((c.course_id is not null and tp.course_id=c.course_id)
     or (c.course_id is null and c.occupation_id is not null and tp.occupation_id=c.occupation_id))
  join public.training_program_items i on i.program_id=tp.id
), scheduled as (
  select class_id,subject_id,module_id,
         sum(planned_hours)::numeric(12,2) as scheduled_hours
  from public.teaching_schedules
  where coalesce(status,'scheduled') <> 'cancelled'
  group by class_id,subject_id,module_id
), verified as (
  select class_id,subject_id,module_id,
         sum(actual_hours)::numeric(12,2) as completed_hours
  from public.teaching_records
  where verification_status='verified'
  group by class_id,subject_id,module_id
)
select p.class_id,p.class_code,p.class_name,p.program_id,p.program_name,
       p.program_item_id,p.sequence_no,p.item_name,p.subject_id,p.subject_name,
       p.module_id,p.module_name,p.required_hours,
       coalesce(s.scheduled_hours,0)::numeric(12,2) as scheduled_hours,
       coalesce(v.completed_hours,0)::numeric(12,2) as completed_hours,
       greatest(p.required_hours-coalesce(v.completed_hours,0),0)::numeric(12,2) as remaining_hours,
       case when p.required_hours>0
            then round(coalesce(v.completed_hours,0)/p.required_hours*100,2)
            else null end as completion_percent
from program_items p
left join scheduled s on s.class_id=p.class_id
 and ((p.module_id is not null and s.module_id=p.module_id)
   or (p.module_id is null and p.subject_id is not null and s.subject_id=p.subject_id))
left join verified v on v.class_id=p.class_id
 and ((p.module_id is not null and v.module_id=p.module_id)
   or (p.module_id is null and p.subject_id is not null and v.subject_id=p.subject_id));

-- Keep import review RLS semantics while allowing auth.uid() to be evaluated once per statement.
drop policy if exists "Managers manage import batches" on public.data_import_batches;
create policy "Managers manage import batches" on public.data_import_batches
for all to authenticated
using (private.is_manager() or private.is_admin())
with check ((private.is_manager() or private.is_admin()) and uploaded_by=(select auth.uid()));

drop policy if exists "Managers manage import rows" on public.data_import_rows;
create policy "Managers manage import rows" on public.data_import_rows
for all to authenticated
using (exists (
  select 1 from public.data_import_batches b
  where b.id=batch_id and (b.uploaded_by=(select auth.uid()) or private.is_admin())
))
with check (exists (
  select 1 from public.data_import_batches b
  where b.id=batch_id and (b.uploaded_by=(select auth.uid()) or private.is_admin())
));

grant select on public.v_teacher_weekly_workload,
 public.v_teaching_assignments,
 public.v_training_program_details,
 public.v_class_module_progress to authenticated;

# Thiết kế cơ sở dữ liệu

Supabase project: daotao-thndongnam (ap-southeast-1).

- Năm học/học kỳ: academic_years, semesters.
- Danh mục đào tạo: occupations, courses, classes, subjects, modules, training_programs, training_program_items.
- Nhân sự: departments, teachers, classrooms, profiles, roles, user_roles, class_teacher_assignments.
- Học sinh: students, student_status_history, student_class_history.
- Thời khóa biểu và giờ giảng: teaching_schedules (kế hoạch), teaching_records (thực tế), có exclusion constraints chống trùng tiết giáo viên/phòng.
- Điểm: assessment_types, grade_scales, assessments, student_grades, grade_history.
- Báo cáo/AI: reports, report_history, ai_conversations, ai_messages, ai_tasks, ai_audit_logs, audit_logs.

RLS bật trên mọi bảng public. Giáo viên chỉ xem dữ liệu lớp được phân công; Ban Giám hiệu và người xem báo cáo chỉ đọc; nhóm quản lý được cấp quyền ghi theo vai trò. Hàm quyền nằm trong schema private. View class_training_progress sử dụng security_invoker và cộng giờ giảng verified. Bucket training-documents là private.

Không đặt công thức điểm/xếp loại mặc định vì chưa có quy chế chính thức. Migration history trên Supabase: initial_training_management_schema; auth_storage_schedule_and_progress; rls_performance_and_progress_refinement; leadership_read_access.

# Trạng thái triển khai

Cập nhật: 30/11/2026

## Đã triển khai và xác minh trên Supabase

- Project `ethtunwqhpcxrwkpvnbe`, region `ap-southeast-1`.
- 34 bảng nghiệp vụ/hệ thống; toàn bộ 34 bảng bật RLS.
- Các bảng chính gồm học sinh, lớp, giáo viên, TKB, giờ giảng, chương trình, môn/mô-đun, đánh giá và điểm; có lịch sử và bảng staging nhập Excel.
- Đã áp dụng 9 migration, mới nhất `teaching_reports_and_teacher_norms`.
- Đã bổ sung `teachers.standard_hours_per_week` (nullable; không tự suy đoán định mức), created_at/updated_at và trigger cập nhật.
- Đã tạo 4 view báo cáo: `v_teacher_weekly_workload`, `v_teaching_assignments`, `v_training_program_details`, `v_class_module_progress`. Các view dùng `security_invoker=true` và được cấp SELECT cho authenticated.
- Đã tối ưu hai policy RLS trên vùng staging nhập Excel bằng `(select auth.uid())`.
- Các view đã được truy vấn kiểm tra thành công; hiện không có dữ liệu nghiệp vụ nên trả về 0 dòng.
- Đã sinh lại `src/lib/database.types.ts` từ schema hiện hành.

## Ứng dụng và AI

- Repository Public: https://github.com/bapga/daotao-thndongnam, nhánh `main`.
- Domain đã cấu hình: https://dtthndnna.vercel.app.
- Frontend React 19/Vite/TypeScript/Tailwind; trang Theo dõi giờ giảng đã được chuyển thành dashboard chuyên đề gồm 3 nguồn đầu vào và 4 tab báo cáo.
- Ba nguồn Excel của phân hệ giờ giảng: hồ sơ giáo viên, thời khóa biểu, chương trình đào tạo. Bốn tab thống kê chỉ đọc.
- Mỗi tab giờ giảng có chức năng xuất Excel.
- Nhập Excel lưu vào `data_import_batches` và `data_import_rows`; đã bổ sung xem trước tối đa 100 dòng. Bước ánh xạ cột và xác nhận ghi vào bảng nghiệp vụ chưa hoàn thiện; không tự động nhập dữ liệu chưa đối chiếu.
- Edge Function `ai-coordinator` đang ACTIVE, version 4, yêu cầu JWT. Chế độ dashboard mới chỉ gửi số liệu tổng hợp ẩn danh đến Gemini 3.8 Flash; có câu trả lời dự phòng nếu Gemini lỗi/quota/timeout.
- GEMINI_API_KEY được cấu hình trong Supabase Secrets theo xác nhận trước đó; không nằm trong frontend hoặc repository.

## Dữ liệu chưa được nạp vào bảng nghiệp vụ

- Các bảng `students`, `classes`, `teachers`, `teaching_schedules`, `training_programs` hiện chưa có dữ liệu nghiệp vụ.
- File học sinh mẫu 112 người có tên đơn vị nguồn khác tên trường đang cấu hình; cần xác nhận nguồn trước khi nhập.
- File thời khóa biểu mẫu có 173 dòng lịch, nhưng có dòng giáo viên chưa nhận diện và nhiều dòng thiếu thông tin tiết/giờ; chưa đủ điều kiện phát hành lịch vận hành tự động.
- Chưa xác minh được mẫu Excel chính thức cuối cùng của hồ sơ giáo viên và chương trình đào tạo trong lần cập nhật này.

## Việc còn lại trước nghiệm thu vận hành

1. Cung cấp/xác nhận đúng ba mẫu Excel chính thức (giáo viên, TKB, chương trình đào tạo) và hoàn thiện ánh xạ cột, khóa ngoại, kiểm tra trùng, duyệt và nhập dữ liệu.
2. Bổ sung giờ chuẩn giáo viên từ văn bản/file có thẩm quyền; không dùng giá trị mặc định.
3. Hoàn thiện quy trình tạo/duyệt `teaching_records` từ TKB và kiểm thử đối chiếu giờ kế hoạch – giờ xác nhận.
4. Kiểm thử đăng nhập, RLS, CRUD, nhập/xuất Excel và AI theo từng vai trò trên dữ liệu đã được trường xác nhận.
5. Bật Leaked Password Protection tại Supabase Auth → Security and Protection. Security Advisor hiện còn cảnh báo này.
6. Kiểm thử xuất PDF và bổ sung DOCX nếu yêu cầu nghiệp vụ bắt buộc.
7. Kiểm tra deployment production sau các commit mới. Trạng thái Vercel mới nhất chưa xác minh được qua công cụ quản trị trong lần cập nhật này; không đánh dấu READY nếu chưa có xác nhận.
8. Xác định yêu cầu chuyên cần nếu nhà trường muốn báo cáo tỷ lệ chuyên cần; hiện chưa có bảng chuyên cần riêng.

Không nhập dữ liệu giả và không đánh dấu các hạng mục trên là hoàn tất khi chưa kiểm thử thực tế.

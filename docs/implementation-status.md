# Trạng thái triển khai

Cập nhật kiểm tra trực tiếp: 08/12/2026

> Tài liệu ngày 30/11/2026 đã được thay thế bằng snapshot dưới đây ở những nội dung mâu thuẫn với trạng thái hiện tại. Các con số là kết quả truy vấn chỉ đọc trực tiếp trên Supabase và kiểm tra project Vercel; không phải dữ liệu được suy diễn từ giao diện.

## 1. Hạ tầng đã xác minh

### Supabase

- Project: `daotao-thndongnam`, ref `ethtunwqhpcxrwkpvnbe`, region `ap-southeast-1`.
- Có 35 bảng trong schema `public`; cả 35 bảng đều bật RLS.
- Có 10 migration đã áp dụng; migration mới nhất: `20261202103931_lock_profile_sensitive_columns`.
- Bốn view báo cáo giờ giảng/tiến độ đã được triển khai: `v_teacher_weekly_workload`, `v_teaching_assignments`, `v_training_program_details`, `v_class_module_progress`.
- Các view đã được cấu hình `security_invoker=true` theo tài liệu triển khai. Cần tiếp tục kiểm thử quyền truy cập theo từng vai trò, không coi việc bật RLS là bằng chứng duy nhất rằng phân quyền đã đúng.
- Security Advisor: còn cảnh báo `auth_leaked_password_protection` (Leaked Password Protection đang tắt). Không có issue mức critical trong lần kiểm tra.
- Không truy xuất, ghi hoặc hiển thị secret trong quá trình kiểm tra.

### GitHub và Vercel

- Repository: https://github.com/bapga/daotao-thndongnam, nhánh `main`.
- Vercel project: `daotao-thndongnam`, framework Vite.
- Domain đã gắn: https://dtthndnna.vercel.app.
- Deployment Production mới nhất được Vercel xác nhận READY: commit `f66b7d405bc4be02c60f4d499b614004d96ffacd` (30/11/2026).
- Deployment READY chỉ xác nhận build/deploy của commit đó; không chứng minh toàn bộ nghiệp vụ đã được nghiệm thu.

## 2. Snapshot dữ liệu nghiệp vụ hiện tại

Kết quả truy vấn chỉ đọc trực tiếp ngày 08/12/2026:

| Bảng | Số bản ghi |
|---|---:|
| `students` | 412 |
| `classes` | 8 |
| `teachers` | 0 |
| `teaching_schedules` | 0 |
| `teaching_records` | 0 |
| `student_grades` | 0 |
| `training_programs` | 0 |
| `training_program_items` | 0 |
| `data_import_batches` | 0 |
| `data_import_rows` | 0 |

### Chất lượng dữ liệu học sinh

- 326 hồ sơ có trạng thái `studying`; 86 hồ sơ có trạng thái `withdrawn`.
- 183/412 hồ sơ có `class_id`; 229/412 hồ sơ chưa gắn lớp.
- Không phát hiện mã học sinh bị thiếu hoặc mã học sinh trùng trong snapshot.
- 1 hồ sơ thiếu ngày sinh.
- 412/412 hồ sơ chưa có `admission_date`.
- Tám lớp đang có dữ liệu. Các con số này phản ánh trạng thái database tại thời điểm kiểm tra, không xác nhận nguồn gốc hoặc tính đầy đủ của hồ sơ.

**Cảnh báo đối soát:** số lượng 412 học sinh và 8 lớp hiện tại không khớp với mô tả dữ liệu trong báo cáo triển khai cũ ngày 30/11/2026. Hai bảng staging nhập Excel đều trống, nên không có lô nhập để đối chiếu nguồn, thời điểm hoặc lịch sử nhập. Không được tự động gán lớp, bổ sung ngày nhập học, xóa trùng hoặc sửa hồ sơ chỉ dựa trên suy đoán. Cần đối chiếu với file Excel gốc và người phụ trách dữ liệu của trường.

### Tài khoản và vai trò

- Có 1 hồ sơ người dùng và 1 lượt gán vai trò `super_admin`.
- Chưa có người dùng được gán các vai trò `ban_giam_hieu`, `truong_phong`, `can_bo_dao_tao`, `giao_vien`, `xem_bao_cao`.
- Cần thiết lập và kiểm thử tài khoản đại diện cho từng vai trò trước khi nghiệm thu phân quyền.

## 3. Chức năng đã có trong mã nguồn

- Frontend React 19, Vite, TypeScript, Tailwind CSS, React Router và Supabase JS.
- Đăng nhập Supabase Auth; đọc hồ sơ và vai trò từ `profiles`/`user_roles`.
- Các phân hệ giao diện: Trung tâm điều hành, học sinh, giờ giảng, điểm, trợ lý AI, lớp, giáo viên, phân công, thời khóa biểu, chương trình đào tạo, tiến độ và báo cáo.
- Trang Theo dõi giờ giảng dùng ba nguồn dữ liệu gốc (giáo viên, thời khóa biểu, chương trình đào tạo) và bốn view báo cáo chỉ đọc; có xuất Excel từng tab.
- AI Edge Function `ai-coordinator` đã được ghi nhận ACTIVE, yêu cầu JWT ở lần kiểm tra trước; dashboard giờ giảng chỉ gửi số liệu tổng hợp ẩn danh đến Gemini và có phản hồi dự phòng.
- CRUD giao diện hiện có cho một số bảng nghiệp vụ; thao tác thực tế còn phụ thuộc RLS và ràng buộc khóa ngoại.

## 4. Các giới hạn chưa được coi là hoàn thành

1. Nhập Excel mới dừng ở lưu `data_import_batches`/`data_import_rows` và xem trước tối đa 100 dòng. Chưa có quy trình hoàn chỉnh ánh xạ cột, kiểm tra bắt buộc/trùng/khóa ngoại, chỉnh sửa dòng lỗi, duyệt và ghi an toàn vào bảng nghiệp vụ.
2. Hiện chưa có dữ liệu giáo viên, thời khóa biểu, giờ giảng thực tế, điểm và chương trình đào tạo; vì vậy các báo cáo tương ứng chưa thể kiểm chứng bằng dữ liệu nghiệp vụ.
3. Chưa hoàn thiện quy trình xác nhận `teaching_records`; TKB phải tiếp tục được phân biệt với giờ giảng thực tế đã xác nhận.
4. Chưa xác minh được nguồn gốc 412 hồ sơ học sinh, lý do 229 hồ sơ chưa gắn lớp và tình trạng thiếu ngày nhập học. Không tự điền các trường này.
5. Chưa có tài khoản kiểm thử cho năm vai trò còn lại; cần kiểm tra RLS ở backend chứ không chỉ kiểm tra ẩn/hiện nút frontend.
6. Leaked Password Protection đang tắt; quản trị viên project cần bật trong Supabase Auth → Security and Protection.
7. Cần kiểm thử xuất PDF; chức năng DOCX chưa được xác minh.
8. Cần kiểm thử thực tế các luồng CRUD, import/export, báo cáo và AI bằng tài khoản từng vai trò.
9. Cần xác định có cần phân hệ chuyên cần hay không; hiện chưa có bảng chuyên cần riêng được xác minh.

## 5. Kế hoạch xử lý tiếp theo

### Ưu tiên 1 — Đối soát dữ liệu học sinh

- Lấy lại file Excel nguồn được trường xác nhận và đối chiếu 412 hồ sơ hiện có.
- Lập báo cáo đối chiếu theo mã học sinh, lớp, trạng thái và trường còn thiếu.
- Giữ nguyên bản ghi chưa xác minh; không tự gán lớp hoặc ngày nhập học.
- Chỉ cập nhật dữ liệu sau khi người có thẩm quyền xác nhận kết quả đối soát.

### Ưu tiên 2 — Hoàn thiện quy trình nhập Excel

- Xác định mẫu nguồn và mapping theo từng bảng.
- Validate dữ liệu, phát hiện trùng và lỗi khóa ngoại.
- Cho phép sửa/loại dòng lỗi và xem trước toàn bộ kết quả.
- Thêm bước xác nhận rõ ràng trước khi ghi dữ liệu chính thức.
- Ghi log lô nhập, dòng thành công/thất bại và khả năng truy vết.

### Ưu tiên 3 — Nạp dữ liệu giờ giảng

- Có nguồn hồ sơ giáo viên và chương trình đào tạo được xác nhận.
- Đối chiếu TKB, giữ nguyên dòng thiếu giáo viên/tiết/giờ để rà soát.
- Không tự suy đoán định mức giờ chuẩn hoặc số giờ quy đổi.
- Tạo quy trình xác nhận giờ giảng thực tế riêng với lịch kế hoạch.

### Ưu tiên 4 — Phân quyền và nghiệm thu

- Tạo tài khoản kiểm thử cho các vai trò được trường chỉ định.
- Kiểm thử đọc/ghi/xóa theo từng vai trò bằng RLS thật.
- Bật Leaked Password Protection.
- Chạy typecheck, build và kiểm thử chức năng trên môi trường Preview.
- Chỉ phát hành Production sau khi người dùng xác nhận.

## 6. Phạm vi thay đổi của lần cập nhật này

- Đây là bản cập nhật tài liệu trạng thái dựa trên kiểm tra chỉ đọc.
- Không có dữ liệu nghiệp vụ nào bị thêm, sửa hoặc xóa.
- Không thay đổi schema, policy RLS, Auth, Edge Function hoặc Environment Variables.
- Không triển khai Production trong lần cập nhật này.
- Không chạy được build cục bộ trong phiên này vì môi trường thực thi không truy cập được `github.com`. Tuy nhiên, Vercel Preview của nhánh cập nhật tài liệu đã chạy `tsc -b && vite build` và đạt READY. Build ghi nhận 1 lỗ hổng npm mức High và cảnh báo hai bundle JS khoảng 499.54 kB và 504.58 kB vượt ngưỡng 500 kB; cần truy nguyên dependency bằng `npm audit` và tối ưu chia bundle trước nghiệm thu.

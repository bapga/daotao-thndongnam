# Trạng thái triển khai

## Đã triển khai
- Repository GitHub Public: https://github.com/bapga/daotao-thndongnam (nhánh main).
- Project Supabase hoạt động tại ap-southeast-1; schema nghiệp vụ, RLS, lịch sử điểm/học sinh, ràng buộc chống trùng lịch, view tiến độ, bucket private và Edge Function ai-coordinator đã được áp dụng.
- Security Advisor: không có cảnh báo. Performance Advisor không còn cảnh báo thiếu chỉ mục khóa ngoại; chỉ còn ghi nhận các index mới chưa được sử dụng (bình thường ở database mới).
- Edge Function ai-coordinator yêu cầu JWT và chỉ đọc, hỗ trợ một số truy vấn thống kê có kiểm soát.
- Frontend React 19/Vite/TypeScript/Tailwind CSS v4/React Router đã build thành công; production deployment `dpl_3JgW9kcTtBLrr1Eg3p2SFddyBkb8` ở trạng thái READY từ commit `ee27cd8`.
- Domain production đã gắn: https://dtthndnna.vercel.app.
- Build log npm audit: 0 vulnerabilities sau khi cập nhật SheetJS từ CDN bản đã vá và nâng Vite/Supabase SDK.

## Cần hoàn tất trước vận hành nghiệp vụ
- Tạo tài khoản Auth quản trị đầu tiên và gán role super_admin bằng SQL Editor; xem docs/bootstrap-admin.sql. Chưa có email/tài khoản chính thức nên không tự tạo tài khoản hay đặt mật khẩu.
- Nhập danh mục chuẩn, hồ sơ giáo viên, học sinh, lớp, thời khóa biểu và khung chương trình thật.
- Cấu hình quy chế chấm điểm/xếp loại và quy định tiến độ do trường ban hành.
- Kiểm thử end-to-end theo từng vai trò trên dữ liệu thực; hiện chưa có tài khoản kiểm thử để xác minh luồng đăng nhập/CRUD.
- Trợ lý hiện là bộ định tuyến truy vấn nghiệp vụ có kiểm soát; hội thoại LLM tổng quát/Claude chưa được bật vì chưa có API key được cấp và cấu hình.
- GitHub đã được dùng làm nguồn cho deployment thủ công; kết nối Git tự động của project Vercel hiện chưa liên kết. Cần bật Git Integration trong Vercel để tự động build sau mỗi push. Deployment hiện tại đã được kích hoạt từ GitHub source nhưng project chưa có auto-deploy integration.

Không nhập dữ liệu giả và không đánh dấu các hạng mục trên là hoàn tất khi chưa kiểm thử thực tế.
\n\nMigration bổ sung mới nhất trên Supabase: `complete_foreign_key_indexes`, `tighten_teacher_class_scope`.\n
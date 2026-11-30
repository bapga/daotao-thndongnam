# Theo dõi giờ giảng & Tiến độ đào tạo

## Nguồn dữ liệu gốc

Phân hệ chỉ có ba nguồn Excel đầu vào:

1. **Danh sách giáo viên** → `teachers`, `departments`; định mức tuần được lưu ở `teachers.standard_hours_per_week`. Để trống nếu nguồn không cung cấp hoặc chưa được xác nhận.
2. **Thời khóa biểu** → `teaching_schedules`; lịch kế hoạch phải có ngày, tiết bắt đầu/kết thúc, lớp và liên kết giáo viên/môn/mô-đun.
3. **Chương trình đào tạo** → `training_programs`, `training_program_items`, `subjects`, `modules`; thời lượng lý thuyết/thực hành được giữ riêng.

Không tạo nguồn Excel thứ tư. Các tab báo cáo là view chỉ đọc.

## Bốn báo cáo

| Tab | View | Ý nghĩa |
|---|---|---|
| Theo dõi giờ giảng | `v_teacher_weekly_workload` | Giờ kế hoạch từ TKB; giờ thực hiện chỉ tính `teaching_records.verification_status='verified'`; so sánh định mức nếu có |
| Tiến độ đào tạo | `v_class_module_progress` | Thời lượng yêu cầu từ khung; giờ theo TKB và giờ đã xác nhận được hiển thị riêng |
| Phân công giảng dạy | `v_teaching_assignments` | Ghép giáo viên – lớp – môn/mô-đun từ TKB |
| Chi tiết khung chương trình | `v_training_program_details` | Danh sách môn/mô-đun, giờ lý thuyết, thực hành và tổng giờ |

Tất cả view dùng `security_invoker=true` để giữ quyền truy cập theo RLS của người dùng gọi.

## Quy tắc nghiệp vụ

- TKB là **kế hoạch**, không phải bằng chứng đã dạy.
- Chỉ `teaching_records` có trạng thái `verified` được tính vào giờ thực hiện và tiến độ hoàn thành.
- Không tự suy đoán giờ chuẩn giáo viên, số giờ một tiết, giáo viên chưa nhận diện, lớp/môn không ánh xạ được.
- Không kết luận “chậm tiến độ theo thời gian” nếu chưa có mốc kế hoạch/đường găng theo tuần; hiện dashboard chỉ chỉ ra số liệu cần rà soát và phần trăm thời lượng đã xác nhận.
- Bộ lọc tuần áp dụng cho báo cáo giờ giảng; bộ lọc lớp áp dụng cho tiến độ và phân công.
- Mỗi tab có thể xuất Excel.

## Quy trình nhập file

1. Tải file ở đúng một trong ba trang nguồn.
2. Hệ thống lưu file thành lô trong `data_import_batches` và từng dòng trong `data_import_rows`.
3. Mở **Xem trước** để kiểm tra tối đa 100 dòng đầu và tên cột.
4. Chỉ ánh xạ/đưa vào bảng nghiệp vụ sau khi xác nhận định danh, khóa ngoại, trường bắt buộc và trùng lặp.

**Lưu ý hiện tại:** giao diện đã có vùng staging và xem trước, nhưng bước ánh xạ cột và xác nhận ghi vào bảng nghiệp vụ vẫn cần hoàn thiện theo đúng mẫu Excel chính thức của nhà trường. Không tự động ghi dữ liệu chưa đối chiếu vào bảng chính.

## AI và quyền riêng tư

Chế độ `teaching_dashboard` của `ai-coordinator` đọc các view theo JWT/RLS, chỉ gửi số liệu tổng hợp (số giáo viên, tổng giờ, số dòng tiến độ, số nhóm phân công) tới Gemini 3.8 Flash. Không gửi tên, mã định danh, dữ liệu từng dòng hay câu hỏi nguyên văn. Khi Gemini lỗi/quota/timeout, API trả nhận xét tổng hợp dự phòng.

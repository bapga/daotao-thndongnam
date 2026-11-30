# Tích hợp Gemini cho Trợ lý AI Phòng Đào tạo

## Mô hình đã chọn

- Provider: Google Gemini Developer API (Google AI Studio).
- Model mặc định: `gemini-3.8-flash`.
- Chế độ: Free Tier để thử nghiệm, có giới hạn tốc độ và hạn mức thay đổi theo tài khoản/model.
- Edge Function: `ai-coordinator`; xác thực JWT Supabase vẫn bắt buộc.
- Nếu chưa cấu hình `GEMINI_API_KEY`, hệ thống tiếp tục trả lời bằng bộ truy vấn nghiệp vụ Supabase xác định; không giả lập AI.

## Cấu hình API key

1. Mở https://aistudio.google.com/app/apikey và tạo API key riêng cho ứng dụng.
2. Mở Supabase Dashboard của project `daotao-thndongnam`.
3. Vào Edge Functions → Secrets.
4. Thêm secret có tên `GEMINI_API_KEY`, giá trị là API key vừa tạo.
5. Không đưa key vào GitHub, file frontend, Vercel public variables hoặc nội dung trao đổi.
6. Sau khi lưu secret, gửi một câu hỏi thử trong mục Trợ lý AI. Khi Gemini hoạt động, phản hồi sẽ kèm trường `ai_model: gemini-3.8-flash`.

## Bảo vệ dữ liệu học sinh

Free Tier của Gemini có thể sử dụng nội dung gửi lên để cải thiện sản phẩm theo chính sách Google. Vì vậy, Edge Function chỉ gửi sang Gemini các số liệu tổng hợp đã loại tên, mã học sinh, email, số điện thoại, ngày sinh, địa chỉ, tên giáo viên và định danh lớp. Câu hỏi nguyên bản của người dùng và bản ghi nghiệp vụ không được chuyển sang Gemini.

Dữ liệu gốc luôn được truy vấn trực tiếp từ Supabase bằng JWT của người dùng và chịu RLS. Gemini chỉ viết nhận xét ngắn từ số liệu tổng hợp; không được quyết định hoặc ghi dữ liệu nghiệp vụ. Khi Gemini lỗi hoặc hết hạn mức, câu trả lời truy vấn xác định từ Supabase vẫn được giữ nguyên.

## Giới hạn

- Free Tier không phải SLA vận hành; hạn mức có thể thay đổi và có thể bị throttling.
- Không dùng Free Tier để xử lý dữ liệu cá nhân hoặc dữ liệu học tập định danh.
- Trước khi dùng rộng rãi, cần kiểm tra chính sách bảo vệ dữ liệu, điều khoản dịch vụ và quy định nội bộ của nhà trường.

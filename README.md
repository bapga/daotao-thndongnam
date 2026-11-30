# Hệ thống quản lý và điều hành Phòng Đào tạo

**Đơn vị:** Trung học nghề Đông Nam Nghệ An  
**Ứng dụng:** Hệ thống quản lý và điều hành Phòng Đào tạo  
**Mã dự án:** `daotao-thndongnam`

**Website:** https://dtthndnna.vercel.app  
**GitHub:** https://github.com/bapga/daotao-thndongnam

React 19 + Vite + TypeScript + Tailwind CSS v4, Supabase Auth/PostgreSQL/Storage/Edge Functions và Vercel.

## Chạy ứng dụng

```bash
cp .env.example .env.local
# Điền VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```

## Biến môi trường

- `VITE_SUPABASE_URL`: URL Supabase project.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: publishable key dành cho client. Không đưa service role key vào frontend.

## Triển khai

- Framework: Vite
- Build: `npm run build`
- Output: `dist`
- Supabase region: `ap-southeast-1` (Singapore)
- Vercel domain: `dtthndnna.vercel.app`

## Phân hệ Theo dõi giờ giảng

Quy tắc ba nguồn Excel và bốn báo cáo tự động được mô tả tại [docs/teaching-center-operations.md](docs/teaching-center-operations.md). Trạng thái nghiệm thu và các điểm còn lại tại [docs/implementation-status.md](docs/implementation-status.md).

## Bảo mật

- Không commit `.env`, API key hoặc service role key.
- Phân quyền được kiểm tra ở PostgreSQL RLS.
- Trợ lý chỉ truy vấn dữ liệu, không tự sửa/xóa dữ liệu nghiệp vụ.
- Không sử dụng số liệu mẫu để báo cáo.

## Trạng thái

Frontend đã build và deploy production. Cần bootstrap tài khoản quản trị, nạp dữ liệu chuẩn, cấu hình quy chế điểm và kiểm thử end-to-end trước khi đưa vào vận hành chính thức. Xem `docs/implementation-status.md` và `docs/bootstrap-admin.sql`.

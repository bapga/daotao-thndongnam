-- CHỈ CHẠY SAU KHI TÀI KHOẢN QUẢN TRỊ ĐẦU TIÊN ĐÃ ĐƯỢC TẠO TRONG SUPABASE AUTH.
-- Thay email bên dưới bằng email tài khoản quản trị chính thức của trường.
-- Chạy bằng SQL Editor với quyền quản trị project; KHÔNG đưa service_role key vào frontend.
insert into public.user_roles(user_id,role_id,assigned_by)
select p.id,r.id,p.id
from public.profiles p
join public.roles r on r.code='super_admin'
where lower(p.email)=lower('admin@example.edu.vn')
on conflict(user_id,role_id) do nothing;
-- Kiểm tra kết quả:
select p.email,r.code,r.name
from public.user_roles ur
join public.profiles p on p.id=ur.user_id
join public.roles r on r.id=ur.role_id
where lower(p.email)=lower('admin@example.edu.vn');
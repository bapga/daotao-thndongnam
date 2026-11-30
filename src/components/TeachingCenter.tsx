import { useEffect, useMemo, useState } from 'react';
import { Activity, BookOpen, CalendarDays, CheckCircle2, ClipboardList, Clock3, FileSpreadsheet, GraduationCap, RefreshCw, Sparkles, UserRound, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Tab = 'hours' | 'progress' | 'assignments' | 'curriculum';
const mondayOf = (d: Date) => { const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - (x.getDay()+6)%7); return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'); };
const fmt = (v: unknown) => v == null ? '—' : Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2});
const pct = (v: unknown) => v == null ? 'Chưa có định mức' : fmt(v)+'%';

export default function TeachingCenter({ go }: { go: (page:string)=>void }) {
  const [week,setWeek] = useState(mondayOf(new Date()));
  const [classId,setClassId] = useState('');
  const [classes,setClasses] = useState<any[]>([]);
  const [sources,setSources] = useState({teachers:0,schedules:0,programs:0});
  const [workload,setWorkload] = useState<any[]>([]);
  const [progress,setProgress] = useState<any[]>([]);
  const [assignments,setAssignments] = useState<any[]>([]);
  const [curriculum,setCurriculum] = useState<any[]>([]);
  const [tab,setTab] = useState<Tab>('hours');
  const [insight,setInsight] = useState('Đang tổng hợp dữ liệu đã được phân quyền...');
  const [aiModel,setAiModel] = useState('');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);

  async function load() {
    setBusy(true); setError('');
    const [t,s,p,c,w,pr,a,cu] = await Promise.all([
      supabase!.from('teachers').select('id',{count:'exact',head:true}),
      supabase!.from('teaching_schedules').select('id',{count:'exact',head:true}),
      supabase!.from('training_programs').select('id',{count:'exact',head:true}).eq('is_active',true),
      supabase!.from('classes').select('id,class_code,name').order('class_code'),
      supabase!.from('v_teacher_weekly_workload').select('*').eq('week_start',week).order('full_name'),
      supabase!.from('v_class_module_progress').select('*').order('class_code').order('sequence_no'),
      supabase!.from('v_teaching_assignments').select('*').order('teacher_name').limit(1000),
      supabase!.from('v_training_program_details').select('*').order('program_name').order('sequence_no').limit(1000)
    ]);
    if(t.error||s.error||p.error||c.error||w.error||pr.error||a.error||cu.error) setError([t.error,s.error,p.error,c.error,w.error,pr.error,a.error,cu.error].filter(Boolean).map(x=>x!.message).join(' · '));
    setSources({teachers:t.count??0,schedules:s.count??0,programs:p.count??0});
    setClasses(c.data||[]); setWorkload(w.data||[]); setProgress(pr.data||[]);
    setAssignments(a.data||[]); setCurriculum(cu.data||[]);
    setBusy(false);
    const {data,error:aiError}=await supabase!.functions.invoke('ai-coordinator',{body:{mode:'teaching_dashboard',week_start:week}});
    if(aiError) { setInsight('Chưa lấy được nhận xét AI. Các bảng thống kê vẫn truy vấn trực tiếp từ Supabase.'); setAiModel(''); }
    else { setInsight(data?.ai_insight||'Chưa có nhận xét.'); setAiModel(data?.ai_model||''); }
  }
  useEffect(()=>{load()},[week]);
  const scopedProgress = useMemo(()=>progress.filter(x=>!classId||x.class_id===classId),[progress,classId]);
  const scopedAssignments = useMemo(()=>assignments.filter(x=>!classId||x.class_id===classId),[assignments,classId]);
  const planned = workload.reduce((n,x)=>n+Number(x.planned_hours||0),0);
  const done = workload.reduce((n,x)=>n+Number(x.verified_hours||0),0);
  const norms = workload.filter(x=>x.standard_hours_per_week!=null && Number(x.standard_hours_per_week)>0);
  const normMet = norms.filter(x=>Number(x.verified_hours||0)>=Number(x.standard_hours_per_week)).length;
  const completed = scopedProgress.filter(x=>Number(x.completion_percent)>=100).length;
  const warnings = workload.filter(x=>x.standard_hours_per_week!=null&&Number(x.verified_hours||0)>Number(x.standard_hours_per_week)).length
    + scopedProgress.filter(x=>Number(x.completion_percent)>100).length;
  async function exportTab(){const XLSX=await import('xlsx');const rows=tab==='hours'?workload:tab==='progress'?scopedProgress:tab==='assignments'?scopedAssignments:curriculum;const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Bao cao');XLSX.writeFile(wb,'bao-cao-'+tab+'-'+week+'.xlsx');}
  const tabs: [Tab,string,any][] = [['hours','Theo dõi giờ giảng',Clock3],['progress','Tiến độ đào tạo',Activity],['assignments','Phân công giảng dạy',ClipboardList],['curriculum','Chi tiết khung chương trình',BookOpen]];
  return <div className="teaching-center">
    <div className="section-intro"><div className="section-symbol"><Clock3/></div><div><div className="eyebrow">PHÂN HỆ · 3 NGUỒN DỮ LIỆU GỐC</div><h2>Theo dõi giờ giảng &amp; Tiến độ đào tạo</h2><p>Ba nguồn nhập liệu được tách biệt; các bảng dưới đây được tổng hợp trực tiếp từ dữ liệu đã duyệt và xác nhận.</p></div></div>
    <div className="teaching-filters"><label>Tuần học bắt đầu<input type="date" value={week} onChange={e=>setWeek(mondayOf(new Date(e.target.value+'T12:00:00')))}/></label><label>Khối lớp / Lớp<select value={classId} onChange={e=>setClassId(e.target.value)}><option value="">Tất cả lớp</option>{classes.map(c=><option key={c.id} value={c.id}>{c.class_code} · {c.name}</option>)}</select></label><button className="btn secondary" onClick={load} disabled={busy}><RefreshCw size={16}/>{busy?'Đang tải':'Làm mới'}</button></div>
    <div className="stat-grid teaching-kpis">
      <div className="stat-card"><div className="stat-top">KẾ HOẠCH / ĐÃ XÁC NHẬN <Clock3 size={18}/></div><div className="stat-value">{fmt(planned)} / {fmt(done)}</div><small>Giờ từ TKB và bản ghi giờ giảng đã duyệt</small></div>
      <div className="stat-card"><div className="stat-top">ĐẠT ĐỊNH MỨC GIÁO VIÊN <UserRound size={18}/></div><div className="stat-value">{norms.length?normMet+'/'+norms.length:'—'}</div><small>{norms.length?'Giáo viên có định mức được khai báo':'Chưa có định mức giờ chuẩn để đối chiếu'}</small></div>
      <div className="stat-card"><div className="stat-top">MÔN / MÔ-ĐUN HOÀN THÀNH <CheckCircle2 size={18}/></div><div className="stat-value">{completed}/{scopedProgress.length}</div><small>Đã xác nhận đủ thời lượng quy định</small></div>
      <div className="stat-card"><div className="stat-top">ĐIỂM CẦN RÀ SOÁT <Activity size={18}/></div><div className="stat-value">{warnings}</div><small>Vượt định mức đã khai báo hoặc vượt thời lượng khung</small></div>
    </div>
    <section className="panel ai-insight"><div className="ai-insight-title"><Sparkles/><div><b>Nhận xét AI điều phối</b><small>{aiModel||'Tổng hợp an toàn từ dữ liệu Supabase'}</small></div></div><p>{insight}</p><small>Gemini chỉ nhận số liệu tổng hợp đã loại thông tin định danh; không gửi tên, mã giáo viên/học sinh, dữ liệu thô hay câu hỏi nguyên văn.</small></section>
    <section className="panel"><div className="section-panel-heading"><div><h2>Nguồn dữ liệu gốc</h2><p>Chỉ ba trang được phép tải lên hoặc cập nhật file Excel.</p></div><span className="source-badge">3 NGUỒN ĐẦU VÀO</span></div>
      <div className="source-grid">
        <button className="source-card" onClick={()=>go('teachers')}><span className="source-card-icon"><UserRound/></span><span><b>Hồ sơ giáo viên</b><small>Danh sách, tổ bộ môn, định mức giờ chuẩn</small><strong>{sources.teachers} giáo viên</strong></span><span className="source-action">Cập nhật / Upload →</span></button>
        <button className="source-card" onClick={()=>go('timetable')}><span className="source-card-icon"><CalendarDays/></span><span><b>Thời khóa biểu</b><small>Lịch dạy, thứ/ngày, tiết, lớp, môn và giáo viên</small><strong>{sources.schedules} dòng lịch</strong></span><span className="source-action">Cập nhật / Upload →</span></button>
        <button className="source-card" onClick={()=>go('programs')}><span className="source-card-icon"><GraduationCap/></span><span><b>Chương trình đào tạo</b><small>Chương trình, cấu trúc môn/mô-đun, thời lượng</small><strong>{sources.programs} chương trình đang áp dụng</strong></span><span className="source-action">Cập nhật / Upload →</span></button>
      </div>
    </section>
    <section className="panel"><div className="section-panel-heading"><div><h2>Bảng tổng hợp &amp; thống kê</h2><p>Dữ liệu tự động từ ba nguồn gốc · chỉ đọc, lọc và xuất báo cáo.</p></div><div className="report-actions"><span className="report-badge">TỰ ĐỘNG TỔNG HỢP</span><button className="btn secondary" onClick={exportTab}><FileSpreadsheet size={15}/>Xuất tab Excel</button></div></div>
      <div className="report-tabs">{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</div>
      {error&&<p className="error-note">{error}</p>}
      {tab==='hours'&&<div className="table-wrap"><table><thead><tr><th>Giáo viên</th><th>Tuần</th><th>Buổi phân công</th><th>Giờ kế hoạch</th><th>Giờ đã xác nhận</th><th>Định mức / tuần</th><th>Tỷ lệ đạt</th></tr></thead><tbody>{workload.map(x=><tr key={x.teacher_id+x.week_start}><td>{x.full_name}<small>{x.teacher_code}</small></td><td>{x.week_start}</td><td>{x.scheduled_sessions}</td><td>{fmt(x.planned_hours)}</td><td>{fmt(x.verified_hours)}</td><td>{fmt(x.standard_hours_per_week)}</td><td>{pct(x.norm_completion_percent)}</td></tr>)}</tbody></table>{!workload.length&&<p className="empty-inline">Tuần này chưa có lịch hoặc giờ giảng được xác nhận. Định mức chỉ được so sánh khi có trong hồ sơ giáo viên.</p>}</div>}
      {tab==='progress'&&<div className="table-wrap"><table><thead><tr><th>Lớp</th><th>Chương trình</th><th>Môn / mô-đun</th><th>Khung giờ</th><th>Giờ theo TKB</th><th>Đã xác nhận</th><th>Tiến độ</th></tr></thead><tbody>{scopedProgress.map(x=><tr key={x.program_item_id+x.class_id}><td>{x.class_code}</td><td>{x.program_name}</td><td>{x.item_name}</td><td>{fmt(x.required_hours)}</td><td>{fmt(x.scheduled_hours)}</td><td>{fmt(x.completed_hours)}</td><td><div className="progress-cell"><span>{pct(x.completion_percent)}</span><div className="progress-track"><i style={{width:Math.max(0,Math.min(100,Number(x.completion_percent)||0))+'%'}}/></div></div></td></tr>)}</tbody></table>{!scopedProgress.length&&<p className="empty-inline">Chưa có chương trình gắn với lớp hoặc chưa có dữ liệu khung chương trình.</p>}</div>}
      {tab==='assignments'&&<div className="table-wrap"><table><thead><tr><th>Giáo viên</th><th>Lớp</th><th>Môn</th><th>Mô-đun</th><th>Số buổi</th><th>Giờ kế hoạch</th><th>Khoảng ngày</th></tr></thead><tbody>{scopedAssignments.map((x,i)=><tr key={i}><td>{x.teacher_name||'Chưa gán GV'}<small>{x.teacher_code}</small></td><td>{x.class_code}</td><td>{x.subject_name||'—'}</td><td>{x.module_name||'—'}</td><td>{x.scheduled_sessions}</td><td>{fmt(x.planned_hours)}</td><td>{x.first_scheduled_date||'—'} – {x.last_scheduled_date||'—'}</td></tr>)}</tbody></table>{!scopedAssignments.length&&<p className="empty-inline">Chưa có phân công được trích xuất từ thời khóa biểu.</p>}</div>}
      {tab==='curriculum'&&<div className="table-wrap"><table><thead><tr><th>Chương trình</th><th>Thứ tự</th><th>Môn / mô-đun</th><th>Lý thuyết</th><th>Thực hành</th><th>Tổng thời lượng</th></tr></thead><tbody>{curriculum.map(x=><tr key={x.program_item_id}><td>{x.program_name}<small>Phiên bản {x.version||'—'}</small></td><td>{x.sequence_no}</td><td>{x.item_name}</td><td>{fmt(x.theory_hours)}</td><td>{fmt(x.practice_hours)}</td><td>{fmt(x.total_hours)}</td></tr>)}</tbody></table>{!curriculum.length&&<p className="empty-inline">Chưa có chương trình hoặc chi tiết khung chương trình.</p>}</div>}
    </section>
    <div className="teaching-note"><Users size={16}/> Thời khóa biểu là kế hoạch; chỉ bản ghi giờ giảng có trạng thái <b>đã xác nhận</b> mới được tính là giờ thực hiện. Các trường định mức trống không được tự suy đoán.</div>
  </div>;
}

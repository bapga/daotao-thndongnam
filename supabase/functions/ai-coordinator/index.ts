import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
function safeAggregate(agent:string,evidence:any){
 if(Array.isArray(evidence)){
  if(agent==='teaching'&&evidence.length&&'hours' in evidence[0])return {teacher_count:evidence.length,verified_hours_total:evidence.reduce((n:number,x:any)=>n+Number(x.hours||0),0),highest_teacher_hours:Math.max(...evidence.map((x:any)=>Number(x.hours||0)))};
  if(agent==='reports')return {class_program_rows_remaining:evidence.length,total_remaining_hours:evidence.reduce((n:number,x:any)=>n+Number(x.remaining_hours||0),0)};
  if(agent==='teaching')return {schedule_conflict_count:evidence.length,conflicts_by_reason:evidence.reduce((a:Record<string,number>,x:any)=>{a[String(x.reason||'Khác')]=(a[String(x.reason||'Khác')]||0)+1;return a},{})};
 }
 if(evidence&&typeof evidence==='object'){
  if(typeof evidence.total==='number')return {total:evidence.total,status_counts:evidence.status_counts||{}};
  if(agent==='students')return {occupation_counts:Object.fromEntries(Object.entries(evidence).filter(([,v])=>typeof v==='number'))};
  if(agent==='grades')return {missing_grade_pairs:Number(evidence.missing_pairs||0),student_records:Number(evidence.students||0),assessment_records:Number(evidence.assessments||0)};
 }
 return null;
}

Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const auth=req.headers.get('Authorization');if(!auth)return reply({error:'Cần đăng nhập.'},401);
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_ANON_KEY');if(!url||!key)return reply({error:'Thiếu cấu hình Supabase.'},500);
 const db=createClient(url,key,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data:userData,error:userErr}=await db.auth.getUser();if(userErr||!userData.user)return reply({error:'Phiên đăng nhập không hợp lệ.'},401);
 let body:any;try{body=await req.json()}catch{return reply({error:'Nội dung không hợp lệ.'},400)}
 if(body?.mode==='teaching_dashboard'){
  const weekStart=typeof body.week_start==='string'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(body.week_start)?body.week_start:(()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toISOString().slice(0,10)})();
  try{
   const [w,p,a,c]=await Promise.all([
    db.from('v_teacher_weekly_workload').select('standard_hours_per_week,verified_hours,planned_hours').eq('week_start',weekStart),
    db.from('v_class_module_progress').select('required_hours,scheduled_hours,completed_hours,completion_percent'),
    db.from('v_teaching_assignments').select('teacher_id,class_id,subject_id,module_id'),
    db.from('v_training_program_details').select('program_item_id')
   ]);
   for(const x of [w,p,a,c])if(x.error)throw x.error;
   const workload=w.data??[],progress=p.data??[];
   const normRows=workload.filter((x:any)=>x.standard_hours_per_week!==null&&Number(x.standard_hours_per_week)>0);
   const facts={
    week_start:weekStart,
    teacher_count:workload.length,
    teachers_with_declared_norm:normRows.length,
    teachers_at_or_above_norm:normRows.filter((x:any)=>Number(x.verified_hours||0)>=Number(x.standard_hours_per_week)).length,
    teachers_over_norm:normRows.filter((x:any)=>Number(x.verified_hours||0)>Number(x.standard_hours_per_week)).length,
    planned_hours_total:workload.reduce((n:number,x:any)=>n+Number(x.planned_hours||0),0),
    verified_hours_total:workload.reduce((n:number,x:any)=>n+Number(x.verified_hours||0),0),
    curriculum_item_count:progress.length,
    curriculum_items_complete:progress.filter((x:any)=>Number(x.completion_percent)>=100).length,
    curriculum_items_without_verified_hours:progress.filter((x:any)=>Number(x.completed_hours||0)===0).length,
    curriculum_items_over_required_hours:progress.filter((x:any)=>Number(x.completion_percent)>100).length,
    assignment_group_count:(a.data??[]).length,
    program_item_count:(c.data??[]).length
   };
   let aiInsight='Tuần này có '+facts.teacher_count+' giáo viên có dữ liệu giờ giảng; đã xác nhận '+facts.verified_hours_total+' giờ trên '+facts.planned_hours_total+' giờ kế hoạch. Có '+facts.teachers_over_norm+' giáo viên vượt định mức đã khai báo; '+facts.curriculum_items_without_verified_hours+' dòng môn/mô-đun chưa có giờ được xác nhận. Cần đối chiếu dữ liệu nguồn và lịch xác nhận.';
   let aiModel:string|null=null;
   const geminiKey=Deno.env.get('GEMINI_API_KEY');
   if(geminiKey){
    try{
     const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':geminiKey},
      signal:AbortSignal.timeout(8000),
      body:JSON.stringify({systemInstruction:{parts:[{text:'Bạn là trợ lý phân tích cho Phòng Đào tạo. Chỉ phân tích các chỉ số tổng hợp ẩn danh. Không được yêu cầu hay suy đoán danh tính cá nhân. Không bịa số liệu, không kết luận chậm tiến độ nếu không có mốc thời gian kế hoạch. Đưa ra tối đa 3 câu nhận xét và hành động kiểm tra cụ thể.'}]},contents:[{role:'user',parts:[{text:'Phân tích các số liệu tổng hợp sau, chỉ dựa trên JSON: '+JSON.stringify(facts)}]}],generationConfig:{temperature:0.2,maxOutputTokens:220}})
     });
     if(response.ok){const payload=await response.json();const summary=(payload.candidates?.[0]?.content?.parts||[]).map((x:any)=>x.text||'').join(' ').trim();if(summary&&summary.length<=900){aiInsight=summary;aiModel='gemini-3.8-flash';}}
    }catch(_error){/* Keep deterministic summary if Gemini is unavailable or quota-limited. */}
   }
   await db.from('ai_audit_logs').insert({user_id:userData.user.id,agent_code:'teaching_dashboard',action:'read_aggregate',data_scope:{scope:'anonymized_teaching_metrics',week_start:weekStart},outcome:'success'});
   return reply({facts,ai_insight:aiInsight,ai_model:aiModel,read_only:true});
  }catch(err){const message=err instanceof Error?err.message:'Không thể tổng hợp dữ liệu';return reply({error:message,ai_insight:'Không thể tải nhận xét; vui lòng kiểm tra quyền truy cập và dữ liệu nguồn.'},200);}
 }
 const question=String(body?.question??'').trim();
 if(!question||question.length>1200)return reply({error:'Yêu cầu phải có nội dung, tối đa 1.200 ký tự.'},400);
 const q=question.toLocaleLowerCase('vi');let agent='coordinator',answer='',evidence:unknown={};
 try{
  if(/sĩ số|bao nhiêu học sinh|tổng.*học sinh|học sinh toàn trường/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('status');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,number>,x:any)=>{a[x.status]=(a[x.status]??0)+1;return a},{});
   answer=`Có ${data?.length??0} hồ sơ học sinh trong phạm vi tài khoản được phép xem. Phân theo tình trạng: ${Object.entries(counts).map(([k,v])=>`${({studying:'đang học',reserved:'bảo lưu',withdrawn:'thôi học',graduated:'tốt nghiệp'} as Record<string,string>)[k]??k}: ${v}`).join('; ')||'chưa có dữ liệu'}.`;evidence={total:data?.length??0,status_counts:counts};
  }else if(/nghề|ngành/.test(q)&&/học sinh|sĩ số/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('occupation_id,occupations(name)');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,number>,x:any)=>{const k=x.occupations?.name??'Chưa gắn nghề';a[k]=(a[k]??0)+1;return a},{});
   answer='Số học sinh theo nghề: '+(Object.entries(counts).map(([k,v])=>`${k}: ${v}`).join('; ')||'chưa có dữ liệu')+'.';evidence=counts;
  }else if(/lớp nào|sĩ số.*lớp|lớp.*đông|cao nhất/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('class_id,classes(class_code,name)');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,{n:number;label:string}>,x:any)=>{const id=x.class_id??'unassigned';a[id]??={n:0,label:x.classes?`${x.classes.class_code} · ${x.classes.name}`:'Chưa xếp lớp'};a[id].n++;return a},{});
   const sorted=Object.values(counts).sort((a,b)=>b.n-a.n);answer=sorted.length?`Lớp có sĩ số cao nhất trong phạm vi được xem: ${sorted[0].label}, ${sorted[0].n} học sinh.`:'Chưa có dữ liệu học sinh.';evidence=sorted;
  }else if(/giờ giảng|số tiết|nhiều tiết|giáo viên.*tuần/.test(q)){
   agent='teaching';const now=new Date(),start=new Date(now);start.setDate(now.getDate()-(now.getDay()+6)%7);start.setHours(0,0,0,0);const end=new Date(start);end.setDate(start.getDate()+7);
   const {data,error}=await db.from('teaching_records').select('teacher_id,actual_hours,teachers(full_name)').eq('verification_status','verified').gte('taught_on',start.toISOString().slice(0,10)).lt('taught_on',end.toISOString().slice(0,10));if(error)throw error;
   const totals=(data??[]).reduce((a:Record<string,{name:string;hours:number}>,x:any)=>{const id=x.teacher_id;a[id]??={name:x.teachers?.full_name??id,hours:0};a[id].hours+=Number(x.actual_hours);return a},{});const sorted=Object.values(totals).sort((a,b)=>b.hours-a.hours);
   answer=`Phạm vi: tuần hiện tại ${start.toLocaleDateString('vi-VN')}–${new Date(end.getTime()-86400000).toLocaleDateString('vi-VN')}, chỉ tính giờ đã xác nhận. ${sorted.length?`Cao nhất: ${sorted[0].name}, ${sorted[0].hours} giờ.`:'Chưa có giờ giảng đã xác nhận.'}`;evidence={period:{from:start.toISOString().slice(0,10),to:new Date(end.getTime()-86400000).toISOString().slice(0,10)},teachers:sorted};
  }else if(/thiếu điểm|chưa có đủ điểm|chưa có điểm/.test(q)){
   agent='grades';const [{data:s,error:e1},{data:a,error:e2},{data:g,error:e3}]=await Promise.all([db.from('students').select('id,class_id'),db.from('assessments').select('id,class_id'),db.from('student_grades').select('assessment_id,student_id,score')]);if(e1)throw e1;if(e2)throw e2;if(e3)throw e3;
   const set=new Set((g??[]).filter((x:any)=>x.score!==null).map((x:any)=>x.assessment_id+':'+x.student_id));let missing=0;for(const st of s??[])for(const as of a??[])if(st.class_id===as.class_id&&!set.has(as.id+':'+st.id))missing++;
   answer=`Có ${missing} cặp học sinh–bài đánh giá chưa có điểm trong phạm vi truy cập. Đây không phải kết luận xếp loại; cần đối chiếu quy định và thời hạn đánh giá.`;evidence={students:s?.length??0,assessments:a?.length??0,missing_pairs:missing};
  }else if(/tiến độ|chậm tiến độ|hoàn thành chương trình/.test(q)){
   agent='reports';const {data,error}=await db.from('class_training_progress').select('class_code,program_name,planned_hours,completed_hours,remaining_hours');if(error)throw error;const list=(data??[]).filter((x:any)=>Number(x.remaining_hours)>0).sort((a:any,b:any)=>Number(b.remaining_hours)-Number(a.remaining_hours));
   answer=list.length?`Có ${list.length} dòng lớp–chương trình còn giờ kế hoạch chưa xác nhận: ${list.slice(0,8).map((x:any)=>`${x.class_code}: còn ${x.remaining_hours} giờ`).join('; ')}. Chênh lệch giờ chưa đủ để kết luận chậm hạn nếu thiếu mốc tiến độ.`:'Không ghi nhận giờ còn lại trong các dòng tiến độ có dữ liệu.';evidence=list;
  }else if(/trùng lịch|kiểm tra lịch/.test(q)){
   agent='teaching';const {data,error}=await db.from('teaching_schedules').select('teaching_date,teacher_id,classroom_id,period_start,period_end,status').neq('status','cancelled');if(error)throw error;const clashes:any[]=[];
   for(let i=0;i<(data??[]).length;i++)for(let j=i+1;j<(data??[]).length;j++){const a:any=data![i],b:any=data![j];if(a.teaching_date!==b.teaching_date)continue;const overlap=a.period_start<=b.period_end&&b.period_start<=a.period_end;if(overlap&&(a.teacher_id===b.teacher_id||(a.classroom_id&&a.classroom_id===b.classroom_id)))clashes.push({date:a.teaching_date,reason:a.teacher_id===b.teacher_id?'Trùng giáo viên':'Trùng phòng học'});}
   answer=clashes.length?`Có ${clashes.length} cặp lịch có dấu hiệu trùng: ${clashes.slice(0,10).map(x=>x.date+' '+x.reason).join('; ')}.`:'Không phát hiện cặp lịch trùng trong phạm vi được xem.';evidence=clashes;
  }else{answer='Tôi hỗ trợ tra cứu sĩ số, học sinh theo nghề, lớp có sĩ số cao nhất, giờ giảng tuần này, học sinh thiếu điểm, tiến độ đào tạo và lịch trùng. Hãy nêu rõ nội dung cần thống kê.'}
  let aiModel:string|null=null;
  const geminiKey=Deno.env.get('GEMINI_API_KEY');
  const safeFacts=safeAggregate(agent,evidence);
  if(geminiKey&&safeFacts){
   try{
    const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',{
     method:'POST',
     headers:{'Content-Type':'application/json','x-goog-api-key':geminiKey},
     body:JSON.stringify({contents:[{role:'user',parts:[{text:'Bạn là trợ lý phân tích cho Phòng Đào tạo. Hãy viết tối đa 2 câu nhận xét ngắn bằng tiếng Việt, chỉ dựa trên số liệu tổng hợp JSON bên dưới. Không tự thêm số liệu, không suy luận nguyên nhân, không đưa khuyến nghị thay đổi dữ liệu. JSON chỉ chứa số liệu đã loại thông tin định danh.\\n'+JSON.stringify(safeFacts)}]}],generationConfig:{temperature:0.2,maxOutputTokens:160}})
    });
    if(response.ok){
     const payload=await response.json();
     const summary=(payload.candidates?.[0]?.content?.parts||[]).map((p:any)=>p.text||'').join(' ').trim();
     if(summary&&summary.length<=700){answer+='\n\nNhận xét AI: '+summary;aiModel='gemini-3.8-flash';}
    }
   }catch(_error){/* deterministic Supabase answer remains available if Gemini is unavailable */}
  }
  await db.from('ai_audit_logs').insert({user_id:userData.user.id,agent_code:agent,action:'read_query',data_scope:{question,scope:'RLS current user'},outcome:'success'});
  return reply({agent,answer,evidence,read_only:true,ai_model:aiModel});
 }catch(err){const message=err instanceof Error?err.message:'Không thể truy vấn dữ liệu';await db.from('ai_audit_logs').insert({user_id:userData.user.id,agent_code:agent,action:'read_query',data_scope:{question},outcome:'error'});return reply({agent,answer:'Không thể trả lời do truy vấn dữ liệu gặp lỗi: '+message+'. Không suy đoán số liệu.',error:message});}
});
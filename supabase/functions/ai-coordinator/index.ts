import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const authorization=req.headers.get('Authorization');if(!authorization)return reply({error:'Cần đăng nhập.'},401);
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_ANON_KEY');if(!url||!key)return reply({error:'Thiếu cấu hình Supabase.'},500);
 const db=createClient(url,key,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}});
 const {data:userData,error:userErr}=await db.auth.getUser();if(userErr||!userData.user)return reply({error:'Phiên đăng nhập không hợp lệ.'},401);
 let question='';try{question=String((await req.json()).question??'').trim()}catch{return reply({error:'Nội dung không hợp lệ.'},400)}
 if(!question||question.length>1200)return reply({error:'Yêu cầu phải có nội dung, tối đa 1.200 ký tự.'},400);
 const q=question.toLocaleLowerCase('vi');let agent='coordinator',answer='',evidence:unknown={};
 try{
  if(/sĩ số|bao nhiêu học sinh|tổng.*học sinh|học sinh toàn trường/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('status');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,number>,x:any)=>{a[x.status]=(a[x.status]??0)+1;return a},{});
   answer=`Có ${data?.length??0} hồ sơ học sinh trong phạm vi tài khoản được phép xem. Phân theo tình trạng: ${Object.entries(counts).map(([k,v])=>`${({studying:'đang học',reserved:'bảo lưu',withdrawn:'thôi học',graduated:'tốt nghiệp'} as Record<string,string>)[k]??k}: ${v}`).join('; ')||'chưa có dữ liệu'}.`;evidence={total:data?.length??0,status_counts:counts};
  }else if(/nghề|ngành/.test(q)&&/học sinh|sĩ số/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('occupation_id,occupations(name)');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,number>,x:any)=>{const k=x.occupations?.name??'Chưa gắn nghề';a[k]=(a[k]??0)+1;return a},{});answer='Số học sinh theo nghề: '+(Object.entries(counts).map(([k,v])=>`${k}: ${v}`).join('; ')||'chưa có dữ liệu')+'.';evidence=counts;
  }else if(/lớp nào|sĩ số.*lớp|lớp.*đông|cao nhất/.test(q)){
   agent='students';const {data,error}=await db.from('students').select('class_id,classes(class_code,name)');if(error)throw error;
   const counts=(data??[]).reduce((a:Record<string,{n:number;label:string}>,x:any)=>{const id=x.class_id??'unassigned';a[id]??={n:0,label:x.classes?`${x.classes.class_code} · ${x.classes.name}`:'Chưa xếp lớp'};a[id].n++;return a},{});const sorted=Object.values(counts).sort((a,b)=>b.n-a.n);
   answer=sorted.length?`Lớp có sĩ số cao nhất trong phạm vi được xem: ${sorted[0].label}, ${sorted[0].n} học sinh.`:'Chưa có dữ liệu học sinh.';evidence=sorted;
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
  }else answer='Tôi hỗ trợ tra cứu sĩ số, học sinh theo nghề, lớp có sĩ số cao nhất, giờ giảng tuần này, học sinh thiếu điểm, tiến độ đào tạo và lịch trùng. Hãy nêu rõ nội dung cần thống kê.';
  await db.from('ai_audit_logs').insert({user_id:userData.user.id,agent_code:agent,action:'read_query',data_scope:{question,scope:'RLS current user'},outcome:'success'});return reply({agent,answer,evidence,read_only:true});
 }catch(err){const message=err instanceof Error?err.message:'Không thể truy vấn dữ liệu';await db.from('ai_audit_logs').insert({user_id:userData.user.id,agent_code:agent,action:'read_query',data_scope:{question},outcome:'error'});return reply({agent,answer:'Không thể trả lời do truy vấn dữ liệu gặp lỗi: '+message+'. Không suy đoán số liệu.',error:message});}
});
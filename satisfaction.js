"use strict";
/* Aggregated post-program survey results. Raw learner records stay in the local file. */
const SAT_COMMON=[
  "종합 만족도",
  "프로그램에 참여하기 전 기대가 되었다.",
  "프로그램 내용은 나에게 도움이 되었다.",
  "이 프로그램을 다른 사람에게 추천할 생각이 있다.",
  "프로그램 진행 시간은 적절했다.",
  "프로그램 진행 방법은 만족하였다.",
  "프로그램 진행 환경(장소, 장비)은 만족하였다.",
  "프로그램 내용은 이해하기 쉬웠다.",
  "프로그램을 위해 준비한 자료는 도움이 되었다.",
  "프로그램은 계획에 맞게 진행되었다.",
  "지도자(이하 강사)의 진행 방법(내용, 자료 준비, 목소리, 표정 등)에 만족하였다."
];
const SAT_SHORT=["종합 만족도","참여 전 기대","내용의 도움","추천 의향","진행 시간","진행 방법","진행 환경","내용 이해","준비 자료","계획 준수","강사 진행"];
const SAT_FINANCE=["나의 소비 유형에 대해 알게 되었다.","나의 소비를 통해 어떤 결과가 나타나는지에 대해 알게 되었다.","나의 소비 경험을 돌아보고 올바른 소비 방법을 알게 되었다."];
const SAT_MAX=5000;
let satFilter={year:"",school:"",program:""};
let satDraft=null;
const satKey=t=>String(t??"").trim().replace(/\s+/g," ").replace(/[.。]+$/,"");
const satMean=q=>q.n>0?q.sum/q.n:null;
const satScore=x=>x===null||!Number.isFinite(x)?"—":x.toFixed(2);
const sat100=x=>x===null?null:(x-1)/4*100;
const satPct=x=>x===null?"—":sat100(x).toFixed(1);
function satisfactionRecords(){return Array.isArray(db.satisfaction)?db.satisfaction:[]}
function satOverall(r){return r.questions[0]}
function satWeighted(rows){let n=0,sum=0;for(const q of rows){if(q&&q.n>0){n+=q.n;sum+=q.sum}}return {n,sum,mean:n?sum/n:null}}
function satFiltered(){return satisfactionRecords().filter(r=>(!satFilter.year||r.date.startsWith(satFilter.year+"-"))&&(!satFilter.school||r.school===satFilter.school)&&(!satFilter.program||r.program===satFilter.program)).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))}
function satSet(k,v){satFilter[k]=v;render()}
function satReset(){satFilter={year:"",school:"",program:""};render()}
function satGroup(records,items,key){return items.map(it=>({label:it.name,...satWeighted(records.filter(r=>r[key]===it.id).map(satOverall))})).filter(x=>x.n).sort((a,b)=>b.mean-a.mean||a.label.localeCompare(b.label,"ko"))}
function satQuestions(records,commonOnly=true){
  if(commonOnly)return SAT_COMMON.map((question,i)=>({label:SAT_SHORT[i],title:question,...satWeighted(records.flatMap(r=>r.questions.filter((q,j)=>i===0?j===0:j>0&&satKey(q.label)===satKey(question))))})).filter(q=>q.n);
  const groups=new Map(),common=new Set(SAT_COMMON.map(satKey));
  for(const r of records)for(const q of r.questions.slice(1)){
    if(!q.n||common.has(satKey(q.label)))continue;
    const key=JSON.stringify([r.program,satKey(q.label)]);
    if(!groups.has(key))groups.set(key,{label:name("programs",r.program)+" · "+q.label,title:q.label,questions:[]});
    groups.get(key).questions.push(q);
  }
  return [...groups.values()].map(x=>({...x,...satWeighted(x.questions)})).sort((a,b)=>a.label.localeCompare(b.label,"ko"));
}
function satBars(items,empty,extraClass=""){
  if(!items.length)return '<div class="sat-empty">'+h(empty)+'</div>';
  return '<div class="sat-bars '+extraClass+'" role="list"><div class="sat-axis" aria-hidden="true"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5점</span></div>'+items.map((x,i)=>'<div class="sat-bar-row" role="listitem" title="'+h(x.title||x.label)+'"><div class="sat-bar-label"><strong>'+h(x.label)+'</strong><span>유효 '+fmt(x.n)+'명</span></div><div class="sat-track" role="img" aria-label="'+h(x.label+" "+satScore(x.mean)+"점")+'"><span style="width:'+Math.max(0,Math.min(100,x.mean*20))+'%"></span></div><b class="sat-bar-score">'+satScore(x.mean)+'</b></div>').join("")+'</div>';
}
function satMonthBars(records){
  const buckets=new Map();
  for(const r of records){const k=r.date.slice(0,7);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(satOverall(r))}
  return [...buckets.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,qs])=>({label:k.replace("-",".")+"월",...satWeighted(qs)})).filter(x=>x.n);
}
function satisfactionPage(){
  if(satFilter.school&&!db.schools.some(x=>x.id===satFilter.school))satFilter.school="";
  if(satFilter.program&&!db.programs.some(x=>x.id===satFilter.program))satFilter.program="";
  const all=satisfactionRecords(),rs=satFiltered(),overall=satWeighted(rs.map(satOverall)),responses=rs.reduce((a,r)=>a+r.total,0),years=[...new Set([today.slice(0,4),"2027",...all.map(r=>r.date.slice(0,4))])].sort().reverse();
  const controls='<div class="panel sat-filters"><div><label for="sat-year">조사 연도</label><select id="sat-year" onchange="satSet(\'year\',this.value)">'+option(years,satFilter.year,"전체 연도")+'</select></div><div><label for="sat-school-filter">학교·단체</label><select id="sat-school-filter" onchange="satSet(\'school\',this.value)">'+option(db.schools,satFilter.school,"전체 학교·단체")+'</select></div><div><label for="sat-program-filter">프로그램</label><select id="sat-program-filter" onchange="satSet(\'program\',this.value)">'+option(db.programs,satFilter.program,"전체 프로그램")+'</select></div>'+btn("필터 초기화","satReset()","subtle")+'</div>';
  const chart=(title,sub,items,empty,cls="")=>'<section class="panel sat-chart '+cls+'"><h2 class="panel-title">'+h(title)+'</h2><p class="sat-chart-sub">'+h(sub)+'</p>'+satBars(items,empty,cls==="sat-custom"?"sat-long-bars":"")+'</section>';
  const list='<section class="panel sat-library"><div class="spread"><div><h2 class="panel-title">학교·프로그램별 조사 결과</h2><p class="mini">총 '+fmt(rs.length)+'건 · 조사일 기준</p></div>'+btn("결과 CSV 다운로드","satExport()","subtle")+'</div><div class="table-wrap"><table class="sat-result-table"><thead><tr><th>조사일</th><th>학교·단체</th><th>프로그램</th><th>대상</th><th>응답수</th><th>종합 만족도</th><th>100점 환산</th><th>관리</th></tr></thead><tbody>'+rs.map(r=>'<tr><td class="nowrap">'+h(r.date)+'</td><td><button class="linklike" onclick="openSatisfaction(\''+h(r.id)+'\')">'+h(school(r))+'</button></td><td>'+h(program(r))+'</td><td>'+h(r.target||"—")+'</td><td>'+fmt(r.total)+'명</td><td><strong class="sat-table-score">'+satScore(satMean(satOverall(r)))+'</strong><small class="mini"> / 5</small></td><td>'+satPct(satMean(satOverall(r)))+'점</td><td>'+btn("상세·수정","openSatisfaction(\'"+h(r.id)+"\')","subtle")+'</td></tr>').join("")+'</tbody></table></div>'+(!rs.length?'<div class="sat-empty">'+(all.length?"선택한 조건에 맞는 조사 결과가 없습니다.":"아직 등록된 만족도 조사 결과가 없습니다. 결과 등록을 눌러 첫 조사를 입력하세요.")+'</div>':"")+'</section>';
  return head("만족도 관리","청소년 사후 만족도 조사 결과를 학교·프로그램별로 관리합니다.",btn("＋ 조사 결과 등록","openSatisfaction()","primary"))+controls+
    '<div class="cards sat-kpis">'+metric("등록 조사",fmt(rs.length)+"건","선택 조건의 조사 결과","▦")+metric("총 응답수",fmt(responses)+"명","조사별 응답수 합계","♙")+metric("종합 만족도",overall.mean===null?"—":satScore(overall.mean)+"점","5점 척도 · 유효 "+fmt(overall.n)+"명","✓")+metric("100점 환산",overall.mean===null?"—":satPct(overall.mean)+"점","(원점수 − 1) ÷ 4 × 100","✓")+'</div>'+
    '<div class="sat-chart-grid">'+chart("프로그램별 종합 만족도","유효 응답수 기준 가중평균 (5점)",satGroup(rs,db.programs,"program"),"프로그램별 조사 결과를 입력하면 표시됩니다.")+chart("학교·단체별 종합 만족도","유효 응답수 기준 가중평균 (5점)",satGroup(rs,db.schools,"school"),"학교별 조사 결과를 입력하면 표시됩니다.")+'</div>'+
    (satQuestions(rs,false).length?chart("프로그램별 추가 문항","서로 다른 프로그램·문항은 합산하지 않습니다.",satQuestions(rs,false),"","sat-custom"):"")+
    list;
}
function satNewQuestion(label=""){return {label,mean:"",valid:"",sum:null,initialMean:null,initialN:null}}
function satField(q){const displayed=q.n?Number((q.sum/q.n).toFixed(4)):null;return {label:q.label,mean:displayed===null?"":String(displayed),valid:q.n?String(q.n):"",sum:q.n?q.sum:null,initialMean:displayed,initialN:q.n||null}}
function openSatisfaction(k=null){
  const r=satisfactionRecords().find(x=>x.id===k);
  if(!r&&!db.schools.length){toast("학교·단체 관리에서 학교를 먼저 등록해 주세요.");return}
  if(!r&&!db.programs.length){toast("프로그램 관리에서 프로그램을 먼저 등록해 주세요.");return}
  satDraft=r?{...structuredClone(r),questions:r.questions.map(satField),existing:true,token:id()}:{
    id:id(),school:satFilter.school||"",program:satFilter.program||"",date:today,target:"",total:"",memo:"",source:"직접 입력",questions:SAT_COMMON.map(satNewQuestion),existing:false,token:id()
  };
  if(!r&&program(satDraft).includes("금융"))satDraft.questions.push(...SAT_FINANCE.map(satNewQuestion));
  satModal();
}
function satRead(){
  if(!satDraft||!document.getElementById("sat-form"))return;
  for(const key of ["school","program","date","target","total","memo"])satDraft[key]=val("sat-"+key);
  satDraft.questions=satDraft.questions.map((q,i)=>({...q,label:i===0?SAT_COMMON[0]:val("sat-q-"+i),mean:val("sat-m-"+i),valid:val("sat-n-"+i)}));
}
function satRow(q,i){
  return '<tr><td class="sat-q-index">'+(i+1)+'</td><td>'+(i===0?'<strong>종합 만족도 <span class="sat-required">*</span></strong>':'<textarea rows="2" id="sat-q-'+i+'" aria-label="'+(i+1)+'번 문항" maxlength="250" placeholder="문항 내용">'+h(q.label)+'</textarea>')+'</td><td><input type="number" id="sat-m-'+i+'" aria-label="'+(i+1)+'번 평균 점수" min="1" max="5" step="any" placeholder="1~5" value="'+h(q.mean)+'"></td><td><input type="number" id="sat-n-'+i+'" aria-label="'+(i+1)+'번 유효 응답수" min="1" max="'+SAT_MAX+'" step="1" placeholder="전체 응답수" value="'+h(q.valid)+'"></td><td class="sat-q-convert" id="sat-c-'+i+'">—</td><td>'+(i===0?"":'<button type="button" class="subtle danger sat-remove-q" aria-label="'+(i+1)+'번 문항 삭제" onclick="satRemoveQuestion('+i+')">삭제</button>')+'</td></tr>';
}
function satRenderQuestions(){
  const target=document.getElementById("sat-questions");if(!target)return;
  target.innerHTML=satDraft.questions.map(satRow).join("");
  satUpdatePreview();
}
function satPreviewMean(i){const text=val("sat-m-"+i),m=Number(text),q=satDraft.questions[i],n=Number(val("sat-n-"+i)||val("sat-total"));if(text===""||!Number.isFinite(m)||m<1||m>5)return null;return q&&q.initialMean===m&&q.initialN===n&&q.sum!==null?q.sum/n:m}
function satUpdatePreview(){
  if(!satDraft)return;
  for(let i=0;i<satDraft.questions.length;i++){
    const n=satPreviewMean(i),el=document.getElementById("sat-c-"+i);
    if(el)el.textContent=n===null?"—":satPct(n)+"점";
  }
  const n=satPreviewMean(0),b=document.getElementById("sat-live");
  if(b)b.innerHTML='<div><span>종합 만족도</span><strong>'+(n!==null?satScore(n)+" / 5":"—")+'</strong></div><div><span>100점 환산</span><strong>'+(n!==null?satPct(n)+"점":"—")+'</strong></div>';
}
function satAddQuestion(){satRead();if(satDraft.questions.length>=80){toast("문항은 최대 80개까지 추가할 수 있습니다.");return}satDraft.questions.push(satNewQuestion());satRenderQuestions();document.getElementById("sat-q-"+(satDraft.questions.length-1)).focus()}
function satRemoveQuestion(i){satRead();if(i===0)return;satDraft.questions.splice(i,1);satRenderQuestions()}
function satProgramChange(){
  satRead();
  if(program(satDraft).includes("금융")&&satDraft.questions.length===SAT_COMMON.length&&satDraft.questions.every((q,i)=>satKey(q.label)===satKey(SAT_COMMON[i]))){satDraft.questions.push(...SAT_FINANCE.map(satNewQuestion));satRenderQuestions()}
}
function satModal(){
  const r=satDraft;
  const body='<form id="sat-form" onsubmit="event.preventDefault();saveSatisfaction()" oninput="satUpdatePreview()"><h3 class="section-title">조사 기본정보</h3><div class="form-grid three">'+
    selectField("학교·단체 *","sat-school",db.schools,r.school,"학교·단체 선택")+
    '<div><label for="sat-program">프로그램 *</label><select id="sat-program" onchange="satProgramChange()" required>'+option(db.programs,r.program,"프로그램 선택")+'</select></div>'+
    inputField("조사일 *","sat-date",r.date,"date","required")+
    inputField("대상 (학년·학급 등)","sat-target",r.target,"text",'placeholder="예: 3학년 1반" maxlength="80"')+
    inputField("전체 조사 응답수 (명) *","sat-total",r.total,"number",'min="1" max="'+SAT_MAX+'" step="1" required placeholder="예: 25"')+
    '<div class="sat-source"><label>입력 방식</label><div id="sat-source">'+h(r.source||"직접 입력")+'</div></div></div>'+
    '<div class="sat-import-box"><div><strong>코딩 엑셀에서 불러오기</strong><p class="mini">코딩 양식의 E열부터 문항 점수(6행 이후)를 읽어 자동 집계합니다. 이름·ID·성별·주관식은 저장하지 않습니다.</p></div><div class="sat-import-controls"><select id="sat-sheet" aria-label="불러올 엑셀 시트"><option value="원본">원본</option><option value="2. 2차(인증)">2. 2차(인증)</option></select>'+btn("엑셀 선택","document.getElementById(\'sat-file\').click()")+'<input id="sat-file" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onchange="satImportFile(this)"></div><div id="sat-import-status" class="mini" role="status" aria-live="polite"></div></div>'+
    '<div id="sat-live" class="sat-live"></div><div class="spread sat-question-head"><h3 class="section-title">문항별 5점 원점수</h3>'+btn("＋ 문항 추가","satAddQuestion()","subtle")+'</div>'+
    '<p class="mini">문항별 평균을 직접 입력할 수 있습니다. 유효 응답수를 비워두면 전체 조사 응답수를 사용합니다. 미조사 문항은 평균을 비워두세요. 1번 종합 만족도는 필수입니다.</p>'+
    '<div class="table-wrap sat-question-wrap"><table class="sat-question-table"><thead><tr><th>문항</th><th>내용</th><th>평균 (1~5)</th><th>유효 응답수</th><th>100점 환산</th><th></th></tr></thead><tbody id="sat-questions">'+r.questions.map(satRow).join("")+'</tbody></table></div>'+
    '<div class="sat-memo"><label for="sat-memo">종합 의견·특이사항 (선택)</label><textarea id="sat-memo" rows="3" maxlength="1000" placeholder="개인 식별정보 없이 프로그램 개선 의견만 정리">'+h(r.memo||"")+'</textarea></div></form>';
  showModal(r.existing?"만족도 조사 결과 상세 · 수정":"만족도 조사 결과 등록",body,(r.existing?btn("삭제","deleteSatisfaction()","danger"):"")+btn("닫기","closeModal()")+btn(r.existing?"변경사항 저장":"결과 등록","saveSatisfaction()","primary"));
  satUpdatePreview();
}
/* Read raw coding columns rather than Excel's pre-calculated formula rows. */
function satParseCoding(rows){
  const rowMap=new Map(rows.map(r=>[r.number,r.values])),head=rowMap.get(2)||[],labels=rowMap.get(3)||[],columns=[];
  for(let c=4;c<Math.min(head.length,84);c++){
    if(!/^\d+$/.test(String(head[c]??"").trim()))break;
    if(Number(head[c])!==columns.length+1)throw Error("2행 문항 번호가 1번부터 연속되지 않습니다.");
    const label=String(labels[c]??"").trim();
    if(!label||label.length>250)throw Error((columns.length+1)+"번 문항명을 확인해 주세요.");
    columns.push({col:c,label:columns.length===0?SAT_COMMON[0]:satKey(label)==="문항 약칭"?"문항 약칭 "+(columns.length+1)+"번":label,n:0,sum:0});
  }
  if(!columns.length||satKey(labels[4]).replace(/\s/g,"")!=="종합만족도")throw Error("공유한 코딩 엑셀의 2~3행 문항 제목과 E열 종합 만족도를 확인해 주세요.");
  let total=0,errors=[];
  for(const r of rows){
    if(r.number<6)continue;
    let answered=false;
    for(const q of columns){
      const v=String(r.values[q.col]??"").trim();
      if(v==="")continue;
      if(!/^[1-5](?:\.0+)?$/.test(v)){errors.push(r.number+"행 "+(columns.indexOf(q)+1)+"번");continue}
      const score=Number(v);q.n++;q.sum+=score;answered=true;
    }
    if(answered)total++;
  }
  if(errors.length)throw Error("1~5 정수가 아닌 점수가 있습니다: "+errors.slice(0,5).join(", ")+(errors.length>5?" 외 "+(errors.length-5)+"건":""));
  if(!total||!columns[0].n)throw Error("종합 만족도 원자료가 없습니다. 6행 이후 점수를 입력한 파일을 선택해 주세요.");
  if(total>SAT_MAX)throw Error("한 번에 최대 "+SAT_MAX+"명까지 등록할 수 있습니다.");
  return {total,questions:columns.map(({label,n,sum})=>({label,n,sum}))};
}
async function satImportFile(input){
  const file=input.files?.[0],token=satDraft?.token,sheet=val("sat-sheet"),status=document.getElementById("sat-import-status");
  if(!file||!satDraft)return;
  input.value="";status.textContent="엑셀 원자료를 읽는 중입니다.";
  try{
    if(!/\.xlsx$/i.test(file.name))throw Error(".xlsx 파일을 선택해 주세요.");
    if(file.size>TeacherExcel.maxFile)throw Error("10MB 이하 파일을 선택해 주세요.");
    const result=satParseCoding(await TeacherExcel.parseXlsx(await file.arrayBuffer(),sheet));
    if(!document.getElementById("sat-form")||satDraft?.token!==token)return;
    satRead();
    if(satDraft.questions.some(q=>q.mean!=="")&&!confirm("현재 문항별 입력값을 엑셀 집계 결과로 교체할까요? 저장 전 다시 확인할 수 있습니다.")){status.textContent="불러오기를 취소했습니다.";return}
    satDraft.total=String(result.total);satDraft.questions=result.questions.map(satField);satDraft.source="코딩 엑셀 · "+sheet;
    document.getElementById("sat-total").value=result.total;document.getElementById("sat-source").textContent=satDraft.source;
    satRenderQuestions();
    status.textContent="불러오기 완료: "+fmt(result.total)+"명, "+result.questions.length+"문항. 결과를 확인한 후 등록하세요.";
    toast("문항별 평균과 유효 응답수를 계산했습니다.");
  }catch(e){
    if(document.getElementById("sat-form")&&satDraft?.token===token){status.textContent="불러오기 실패: "+e.message;toast(e.message)}
  }
}
function validSatisfactionRecord(r,state){
  const validId=k=>typeof k==="string"&&/^[a-zA-Z0-9_-]+$/.test(k);
  const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(new Date(v+"T00:00:00").getTime())&&iso(localDate(v))===v;
  return r&&validId(r.id)&&state.schools.some(x=>x.id===r.school)&&state.programs.some(x=>x.id===r.program)&&validDate(r.date)&&typeof r.target==="string"&&r.target.length<=80&&typeof r.memo==="string"&&r.memo.length<=1000&&typeof r.source==="string"&&r.source.length<=100&&Number.isInteger(r.total)&&r.total>=1&&r.total<=SAT_MAX&&Array.isArray(r.questions)&&r.questions.length>=1&&r.questions.length<=80&&r.questions[0].label===SAT_COMMON[0]&&r.questions[0].n>=1&&r.questions.every(q=>q&&typeof q.label==="string"&&q.label.trim()&&q.label.length<=250&&Number.isInteger(q.n)&&q.n>=0&&q.n<=r.total&&Number.isFinite(q.sum)&&q.sum>=q.n-1e-8&&q.sum<=q.n*5+1e-8)&&(new Set(r.questions.map(q=>satKey(q.label))).size===r.questions.length);
}
function saveSatisfaction(){
  if(!satDraft)return;satRead();
  const r=satDraft,total=Number(r.total),form=document.getElementById("sat-form");
  if(!form.reportValidity())return;
  if(!r.school||!r.program||!r.date||!Number.isInteger(total)||total<1||total>SAT_MAX){toast("학교·단체, 프로그램, 조사일과 전체 응답수를 확인해 주세요.");return}
  const questions=[];let changed=false;
  for(let i=0;i<r.questions.length;i++){
    const q=r.questions[i],label=q.label.trim(),m=q.mean.trim(),nRaw=q.valid.trim();
    if(/^문항 약칭(?: \d+번)?$/.test(label)&&m){toast((i+1)+"번 문항 약칭을 실제 문항명으로 수정해 주세요.");return}
    if(!label){if(m||nRaw){toast((i+1)+"번 문항명을 입력해 주세요.");return}continue}
    if(!m){
      if(i===0){toast("1번 종합 만족도 점수를 입력해 주세요.");return}
      if(nRaw){toast((i+1)+"번 평균을 입력하거나 유효 응답수를 비워 주세요.");return}
      questions.push({label,n:0,sum:0});continue;
    }
    const mean=Number(m),n=nRaw?Number(nRaw):total;
    if(!Number.isFinite(mean)||mean<1||mean>5||!Number.isInteger(n)||n<1||n>total){toast((i+1)+"번 평균(1~5점) 또는 유효 응답수를 확인해 주세요.");return}
    const unchanged=q.initialMean===mean&&q.initialN===n&&q.sum!==null;
    if(!unchanged)changed=true;
    questions.push({label,n,sum:unchanged?q.sum:mean*n});
  }
  const record={id:r.id,school:r.school,program:r.program,date:r.date,target:r.target.trim(),total,memo:r.memo.trim(),source:r.source.startsWith("코딩 엑셀")&&changed?"엑셀 · 직접 수정":r.source,questions,updatedAt:new Date().toISOString()};
  if(new Set(questions.map(q=>satKey(q.label))).size!==questions.length){toast("동일한 문항명이 있습니다. 서로 다른 문항은 이름을 구분해 주세요.");return}
  if(!validSatisfactionRecord(record,db)){toast("입력 정보를 확인해 주세요.");return}
  if(satisfactionRecords().some(x=>x.id!==r.id&&x.school===r.school&&x.program===r.program&&x.date===r.date&&x.target===record.target)){toast("같은 학교·프로그램·조사일·대상의 결과가 이미 있습니다. 기존 결과를 수정하거나 대상을 구분해 주세요.");return}
  const previous=db.satisfaction;
  db.satisfaction=[...satisfactionRecords().filter(x=>x.id!==r.id),record];
  if(!save()){if(previous===undefined)delete db.satisfaction;else db.satisfaction=previous;return}
  if(satFilter.year&&satFilter.year!==record.date.slice(0,4))satFilter.year=record.date.slice(0,4);
  if(satFilter.school)satFilter.school=record.school;if(satFilter.program)satFilter.program=record.program;
  satDraft=null;closeModal();render();toast("만족도 조사 결과를 저장했습니다.");
}
function deleteSatisfaction(){
  if(!satDraft?.existing||!confirm("이 조사 결과를 삭제할까요?"))return;
  const previous=db.satisfaction;db.satisfaction=satisfactionRecords().filter(x=>x.id!==satDraft.id);
  if(!save()){db.satisfaction=previous;return}
  satDraft=null;closeModal();render();toast("조사 결과를 삭제했습니다.");
}
function satExport(){
  const rs=satFiltered();if(!rs.length){toast("다운로드할 조사 결과가 없습니다.");return}
  const rows=[["조사일","학교·단체","프로그램","대상","전체 조사 응답수","문항 번호","문항","유효 응답수","5점 원점수","100점 환산"]];
  for(const r of rs)r.questions.forEach((q,i)=>rows.push([r.date,school(r),program(r),r.target,r.total,i+1,q.label,q.n,q.n?satScore(satMean(q)):"",q.n?satPct(satMean(q)):""]));
  download(asCsv(rows),"창의메이커스토리_만족도조사_결과.csv","text/csv;charset=utf-8");
}

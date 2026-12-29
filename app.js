"use strict";
const KEY="cms-management-v1";
const h=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("ko-KR");
const id=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const localDate=s=>new Date(s+"T00:00:00");
const today=iso(new Date());
const dayDate=s=>s?s.slice(5).replace("-","."):"—";
const statusList=["조율 중","확정","완료","취소"];
const blank=()=>({date:"2027-03-01",start:"09:00",end:"10:40",group:"",teachers:[],pm:"",pf:"",am:"",af:""});
const demo=()=>({schools:[{id:"s1",name:"소사중학교",type:"중학교",address:"",contact:"",phone:"",note:"시범 학교"},{id:"s2",name:"옥길새길중학교",type:"중학교",address:"",contact:"",phone:"",note:"시범 학교"},{id:"s3",name:"상원초등학교",type:"초등학교",address:"",contact:"",phone:"",note:"시범 학교"},{id:"s4",name:"범박초등학교",type:"초등학교",address:"",contact:"",phone:"",note:"시범 학교"},{id:"s5",name:"계남중학교",type:"중학교",address:"",contact:"",phone:"",note:"시범 학교"}],teachers:[{id:"t1",name:"강사 A",category:"미래기술",phone:"",note:"시범 강사"},{id:"t2",name:"강사 B",category:"금융교육",phone:"",note:"시범 강사"},{id:"t3",name:"강사 C",category:"금융교육",phone:"",note:"시범 강사"},{id:"t4",name:"강사 D",category:"문화예술",phone:"",note:"시범 강사"},{id:"t5",name:"강사 E",category:"신체활동",phone:"",note:"시범 강사"}],programs:[{id:"p1",name:"AI 음악 제작",category:"미래기술",duration:"100",note:""},{id:"p2",name:"금융교육",category:"진로·경제",duration:"100",note:""},{id:"p3",name:"뉴스포츠",category:"신체활동",duration:"90",note:""},{id:"p4",name:"디지털 드로잉",category:"미래기술",duration:"90",note:""},{id:"p5",name:"목공",category:"창작체험",duration:"100",note:""},{id:"p6",name:"팀워크 레크리에이션",category:"공동체",duration:"90",note:""},{id:"p7",name:"베이킹",category:"창작체험",duration:"100",note:""}],events:[
{id:"e1",school:"s1",program:"p2",unit:"학급",grade:"3학년",status:"확정",place:"교실",note:"시범 데이터",prm:"38",prf:"37",arm:"",arf:"",sessions:[{date:"2027-03-08",start:"09:00",end:"10:40",group:"1반",teachers:["t2"],pm:"13",pf:"12",am:"",af:""},{date:"2027-03-08",start:"09:00",end:"10:40",group:"2반",teachers:["t3"],pm:"12",pf:"13",am:"",af:""},{date:"2027-03-08",start:"10:50",end:"12:30",group:"3반",teachers:["t2"],pm:"13",pf:"12",am:"",af:""}]},
{id:"e2",school:"s2",program:"p1",unit:"학년",grade:"2학년",status:"확정",place:"컴퓨터실",note:"시범 데이터",prm:"15",prf:"15",arm:"",arf:"",sessions:[{date:"2027-03-10",start:"13:40",end:"15:20",group:"2학년",teachers:["t1","t4"],pm:"15",pf:"15",am:"",af:""}]},
{id:"e3",school:"s3",program:"p3",unit:"학급",grade:"4학년",status:"조율 중",place:"체육관",note:"시범 데이터",prm:"12",prf:"13",arm:"",arf:"",sessions:[{date:"2027-03-12",start:"10:00",end:"11:30",group:"2반",teachers:["t5"],pm:"12",pf:"13",am:"",af:""}]},
{id:"e4",school:"s4",program:"p4",unit:"학년",grade:"5학년",status:"조율 중",place:"",note:"시범 데이터",prm:"",prf:"",arm:"",arf:"",sessions:[{date:"2027-03-15",start:"09:00",end:"10:30",group:"5학년",teachers:[],pm:"",pf:"",am:"",af:""}]},
{id:"e5",school:"s5",program:"p5",unit:"학급",grade:"1학년",status:"확정",place:"기술실",note:"시범 데이터",prm:"15",prf:"12",arm:"",arf:"",sessions:[{date:"2027-03-23",start:"13:30",end:"15:10",group:"1반",teachers:["t4"],pm:"15",pf:"12",am:"",af:""}]},
{id:"e6",school:"s1",program:"p2",unit:"학급",grade:"3학년",status:"완료",place:"교실",note:"시범 완료 일정",prm:"12",prf:"13",arm:"12",arf:"13",sessions:[{date:"2027-03-02",start:"09:00",end:"10:40",group:"4반",teachers:["t2"],pm:"12",pf:"13",am:"12",af:"13"},{date:"2027-03-04",start:"09:00",end:"10:40",group:"4반",teachers:["t2"],pm:"12",pf:"13",am:"11",af:"13"}]}]});
let db;try{db=JSON.parse(localStorage.getItem(KEY))||demo()}catch{db=demo()}
let page="dashboard",month=new Date(2027,2,1),view="month",weekAnchor="2027-03-08",filter={q:"",school:"",teacher:"",program:"",status:""},masterSearch="",modalState=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch{toast("저장 공간에 문제가 있어 브라우저에 저장하지 못했습니다.");return false}}
function toast(message){let e=document.getElementById("toast");e.textContent=message;e.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove("show"),3800)}
const name=(type,k)=>db[type].find(v=>v.id===k)?.name||"미등록";
const school=e=>name("schools",e.school),program=e=>name("programs",e.program);
const sorted=e=>[...e.sessions].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
const eventDate=e=>sorted(e)[0]?.date||"";
const eventTime=e=>sorted(e)[0]?.start||"";
function activeEvents(){return db.events.filter(e=>e.status!=="취소")}
function sum(sessions,key){if(!sessions.length||sessions.some(s=>s[key]===""||s[key]===undefined||s[key]===null))return null;return sessions.reduce((n,s)=>n+Number(s[key]),0)}
function pair(a,b){return a===""||b===""||a==null||b==null?null:Number(a)+Number(b)}
function people(e){return {pr:pair(e.prm,e.prf),ar:pair(e.arm,e.arf),pm:sum(e.sessions,"pm"),pf:sum(e.sessions,"pf"),am:sum(e.sessions,"am"),af:sum(e.sessions,"af")}}
function display(n){return n==null?"미확인":fmt(n)}
function status(e){if(e.status!=="취소"&&e.status!=="완료"&&e.sessions.some(s=>!s.teachers.length))return "미배정";return e.status}
function tone(s){return s==="확정"?"ok":s==="조율 중"?"warn":s==="미배정"?"bad":s==="완료"?"done":""}
function tag(s){return '<span class="tag '+tone(s)+'">'+h(s)+'</span>'}
function btn(t,onclick,cls=""){return '<button type="button" class="'+cls+'" onclick="'+onclick+'">'+t+'</button>'}
const navIcon=paths=>'<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
const nav=[
  ["dashboard",navIcon('<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>'),"대시보드"],
  ["calendar",navIcon('<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/><path d="M8 14h2M14 14h2M8 17.5h2M14 17.5h2"/>'),"통합 일정"],
  ["schools",navIcon('<circle cx="9" cy="7.5" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3ZM16 4.5a3 3 0 0 1 0 6M17 13.5a5 5 0 0 1 4 5V20h-3"/>'),"학교·단체 관리"],
  ["teachers",navIcon('<circle cx="12" cy="12" r="9"/><path d="m7.8 12 2.8 3 5.8-6"/>'),"강사 관리"],
  ["programs",navIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18"/><path d="m10 11 5 3.5-5 3.5z"/>'),"프로그램 관리"],
  ["stats",navIcon('<path d="M4 4v16h16"/><path d="M8 16v-4M12.5 16V9M17 16V5"/><path d="m7 9 4.5-3 4 1 4-4"/>'),"운영 실적"],
  ["satisfaction",navIcon('<path d="M5 4h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 3V6a2 2 0 0 1 2-2z"/><path d="M8 9h8M8 13h5"/>'),"만족도 관리"],
  ["data",navIcon('<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),"데이터 관리"]
];
function go(p){page=p;masterSearch="";render();window.scrollTo({top:0,behavior:"instant"})}
function shell(content){return '<div class="shell"><aside class="sidebar"><div class="brand"><div class="mark"><span class="mark-logo"><img src="sosa-youth-logo.webp" alt="소사청소년센터 로고"></span></div><div><b>창의메이커스토리</b><small>학교·단체 연계형 사업 업무관리</small></div></div><div class="nav"><div class="nav-section">업무 관리</div>'+nav.map((n,i)=>(i===5?'<div class="nav-section">성과 및 데이터</div>':'')+'<button class="'+(page===n[0]?'active':'')+'" onclick="go(\''+n[0]+'\')"><span class="nav-symbol">'+n[1]+'</span>'+n[2]+'</button>').join("")+'</div><select class="mobile-nav" aria-label="메뉴 선택" onchange="go(this.value)">'+nav.map(n=>'<option value="'+n[0]+'" '+(n[0]===page?'selected':'')+'>'+n[2]+'</option>').join("")+'</select><div class="sidebar-footer"><b>소사청소년센터</b>시범 운영 · 브라우저 로컬 저장<br>공동 사용 및 접속 권한 미연동</div></aside><main class="main"><header class="topbar"><span class="breadcrumb">'+nav.find(n=>n[0]===page)[2]+'</span><div class="top-right"><span class="demo-pill">시범 환경</span><div class="avatar">담</div><span class="mini">센터 담당자</span></div></header><div class="content">'+content+'</div></main></div>'}
function render(){let html=page==="dashboard"?dashboard():page==="calendar"?calendarPage():["schools","teachers","programs"].includes(page)?masterPage(page):page==="stats"?statsPage():page==="satisfaction"?satisfactionPage():dataPage();document.getElementById("app").innerHTML=shell(html)}
function head(title,sub,action=""){return '<div class="pagehead"><div><h1>'+title+'</h1>'+ (sub?'<p>'+sub+'</p>':'')+'</div><div class="actions">'+action+'</div></div>'}
const metricIcon = symbol => navIcon({
  "▥": '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-5h6v5M9 10h.01M15 10h.01M12 7h.01"/>',
  "♙": '<circle cx="9" cy="7.5" r="3.2"/><path d="M2.5 21v-2a6.5 6.5 0 0 1 13 0v2M17 5a3.2 3.2 0 0 1 0 6M17 14a6 6 0 0 1 4.5 5.8V21"/>',
  "▦": '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h2M14 14h2M8 17.5h2"/>',
  "◷": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  "✓": '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16.5 9"/>'
}[symbol] || '<circle cx="12" cy="12" r="9"/>');
function metric(label,n,sub,symbol){return '<div class="panel metric"><div class="spread"><span class="label">'+label+'</span><span class="tile-icon" aria-hidden="true">'+metricIcon(symbol)+'</span></div><strong>'+n+'</strong><small>'+sub+'</small></div>'}
function flat(events=activeEvents()){return events.flatMap(e=>e.sessions.map((s,i)=>({e,s,i})))}
function overlaps(a,b){return a.date===b.date&&a.start<b.end&&b.start<a.end}
function conflicts(newEvent=null){const evs=newEvent?[...activeEvents().filter(e=>e.id!==newEvent.id),...(newEvent.status==="취소"?[]:[newEvent])]:activeEvents();const f=flat(evs),out=[];for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){let a=f[i],b=f[j];if(!overlaps(a.s,b.s))continue;let same=a.s.teachers.filter(t=>b.s.teachers.includes(t));if(same.length)out.push({a,b,desc:same.map(t=>name("teachers",t)).join(", ")+" 중복 배정"});if(a.e.school===b.e.school&&(a.e.unit==="학교"||b.e.unit==="학교"||(!a.e.grade||!b.e.grade||a.e.grade===b.e.grade)&&(a.e.unit==="학년"||b.e.unit==="학년"||a.s.group&&a.s.group.trim()===b.s.group.trim())))out.push({a,b,desc:"동일 학교·대상 수업 중복 가능성"})}return newEvent?out.filter(c=>c.a.e.id===newEvent.id||c.b.e.id===newEvent.id):out}
function travelAlerts(){let f=flat(activeEvents()),a=[];for(let x of f)for(let y of f){if(x.s.date===y.s.date&&x.e.school!==y.e.school&&x.s.end<=y.s.start&&x.s.teachers.some(t=>y.s.teachers.includes(t))){let mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));if(mins(y.s.start)-mins(x.s.end)<30)a.push({x,y})}}return a}
function eventTable(evs,small=false){if(!evs.length)return '<div class="empty">표시할 교육 일정이 없습니다.</div>';return '<div class="table-wrap"><table><thead><tr><th>교육 날짜</th><th>학교 · 대상</th><th>프로그램</th>'+(!small?'<th>강사</th><th>예정 실인원</th>':'')+'<th>상태</th><th></th></tr></thead><tbody>'+evs.map(e=>{let ts=[...new Set(e.sessions.flatMap(s=>s.teachers))];return '<tr><td class="nowrap"><strong>'+dayDate(eventDate(e))+'</strong><br><span class="mini">'+h(eventTime(e))+(e.sessions.length>1?' · '+e.sessions.length+'건':'')+'</span></td><td><button class="linklike" onclick="openEvent(\''+h(e.id)+'\')">'+h(school(e))+'</button><br><span class="mini">'+h(e.unit==="학교"?"학교 전체":e.grade||e.unit)+'</span></td><td>'+h(program(e))+'</td>'+(!small?'<td>'+h(ts.map(t=>name("teachers",t)).join(", ")||"미배정")+'</td><td>'+display(people(e).pr)+'</td>':'')+'<td>'+tag(status(e))+'</td><td>'+btn("상세","openEvent('"+h(e.id)+"')","subtle")+'</td></tr>'}).join("")+'</tbody></table></div>'}
function linkedOrgCounts(events,schools=db.schools){
  const categories=["초등학교","중학교","고등학교","단체"];
  const counts=Object.fromEntries(categories.map(t=>[t,0]));
  const linked=new Set(events.filter(e=>e.status!=="취소").map(e=>e.school));
  for(const org of schools){
    if(!linked.has(org.id))continue;
    const type=categories.includes(org.type)?org.type:(!org.type?categories.slice(0,3).find(t=>org.name?.trim().endsWith(t))||"단체":"단체");
    counts[type]++;
  }
  return counts;
}
function linkedOrgMetric(events){
  const counts=linkedOrgCounts(events);
  const total=Object.values(counts).reduce((sum,count)=>sum+count,0);
  const shortLabels=["초등","중등","고등","단체"];
  const breakdown=Object.values(counts).map((count,i)=>'<span class="org-count">'+shortLabels[i]+' '+fmt(count)+'개'+(i<shortLabels.length-1?',':'')+'</span>').join(" ");
  return '<div class="panel metric org-metric"><div class="spread"><span class="label">연계 학교·단체</span><span class="tile-icon" aria-hidden="true">'+metricIcon("▥")+'</span></div><strong>총 '+fmt(total)+'개</strong><div class="org-breakdown">'+breakdown+'</div></div>';
}
function dashboard(){let active=activeEvents(),pending=active.filter(e=>e.status==="조율 중"),unassigned=active.filter(e=>e.sessions.some(s=>!s.teachers.length)&&e.status!=="완료"),up=active.filter(e=>e.status!=="완료").sort((a,b)=>(eventDate(a)+eventTime(a)).localeCompare(eventDate(b)+eventTime(b))),conf=conflicts(),travel=travelAlerts(),lessonCount=active.reduce((a,e)=>a+e.sessions.length,0);return head("대시보드","",btn("＋ 교육 일정 등록","openEvent()","primary"))+'<div class="panel hero"><div><h2>학교 · 단체 연계형 프로그램 운영 현황</h2></div><div class="hero-date">전체 운영 데이터</div></div><div class="cards">'+linkedOrgMetric(active)+metric("연계 강사",db.teachers.length+"명","강사 기본정보 등록","♙")+metric("세부 교육 일정",lessonCount+"건","대표 일정 "+active.length+"건","▦")+metric("미확정 일정",pending.length+"건","미배정 "+unassigned.length+"건 포함 가능","◷")+'</div><div class="dashboard-grid"><section class="panel"><div class="spread"><h2 class="panel-title">예정 교육 일정</h2>'+btn("전체 일정","go('calendar')","subtle")+'</div>'+eventTable(up.slice(0,5),true)+'</section><section class="panel"><h2 class="panel-title">확인할 업무</h2>'+[...conf.map(c=>'<div class="alert"><div><strong>일정 충돌</strong><p>'+h(c.desc)+' · '+dayDate(c.a.s.date)+'</p></div>'+btn("확인","openEvent('"+h(c.a.e.id)+"')")+'</div>'),...travel.map(c=>'<div class="alert"><div><strong>이동 간격 확인</strong><p>'+h(school(c.x.e))+' / '+h(school(c.y.e))+' · 30분 미만</p></div>'+btn("확인","openEvent('"+h(c.y.e.id)+"')")+'</div>'),...unassigned.map(e=>'<div class="alert"><div><strong>강사 미배정</strong><p>'+h(school(e))+' · '+h(program(e))+'</p></div>'+btn("배정","openEvent('"+h(e.id)+"')")+'</div>'),...pending.filter(e=>!unassigned.includes(e)).map(e=>'<div class="alert"><div><strong>일정 조율 중</strong><p>'+h(school(e))+' · '+dayDate(eventDate(e))+'</p></div>'+btn("확인","openEvent('"+h(e.id)+"')")+'</div>')].join("")+(!conf.length&&!travel.length&&!unassigned.length&&!pending.length?'<div class="empty">확인할 업무가 없습니다.</div>':'')+'</section></div><div class="dashboard-grid"><section class="panel"><h2 class="panel-title">프로그램별 세부 일정</h2>'+barChart(active,db.programs,"program")+'</section><section class="panel"><h2 class="panel-title">완료 교육 참여 실적</h2>'+statsSummary(active.filter(e=>e.status==="완료"))+'<p class="mini">실인원은 대표 일정별 합계이며 연간 중복 제거 수치는 아닙니다.</p></section></div>'}
function barChart(evs,items,key){const counts=items.map(it=>({name:it.name,n:evs.filter(e=>e[key]===it.id).reduce((a,e)=>a+e.sessions.length,0)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);return counts.length?'<div class="bars">'+counts.map(x=>'<div class="barline"><span>'+h(x.name)+'</span><div class="track"><div class="fill" style="width:'+x.n/Math.max(...counts.map(c=>c.n))*100+'%"></div></div><b>'+x.n+'건</b></div>').join("")+'</div>':'<div class="empty">운영 일정이 없습니다.</div>'}
function option(items,current,placeholder){return (placeholder===undefined?"":'<option value="">'+h(placeholder)+'</option>')+items.map(it=>typeof it==="string"?'<option value="'+h(it)+'" '+(current===it?'selected':'')+'>'+h(it)+'</option>':'<option value="'+h(it.id)+'" '+(current===it.id?'selected':'')+'>'+h(it.name)+'</option>').join("")}
function filtered(){return db.events.filter(e=>(!filter.school||e.school===filter.school)&&(!filter.program||e.program===filter.program)&&(!filter.teacher||e.sessions.some(s=>s.teachers.includes(filter.teacher)))&&(!filter.status||status(e)===filter.status)&&(!filter.q||[school(e),program(e),e.grade,e.note,...e.sessions.map(s=>s.group),...e.sessions.flatMap(s=>s.teachers.map(t=>name("teachers",t)))].join(" ").toLowerCase().includes(filter.q.toLowerCase())))}
function updateFilter(k,v){filter[k]=v;let input=k==="q",pos=input?document.activeElement.selectionStart:0;render();if(input){let q=document.getElementById("search");q.focus();q.setSelectionRange(pos,pos)}}
function setView(v){view=v;render()}
function shiftMonth(n){if(view==="week"){let d=localDate(weekAnchor);d.setDate(d.getDate()+n*7);weekAnchor=iso(d);month=new Date(d.getFullYear(),d.getMonth(),1)}else{month=new Date(month.getFullYear(),month.getMonth()+n,1);weekAnchor=iso(month)}render()}
function goToday(){let d=localDate(today);month=new Date(d.getFullYear(),d.getMonth(),1);weekAnchor=today;render()}
function calendarPage(){let evs=filtered();let y=month.getFullYear(),m=month.getMonth()+1,ds;let start=new Date(y,m-1,1);if(view==="week"){start=localDate(weekAnchor);start.setDate(start.getDate()-start.getDay());ds=Array.from({length:7},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i))}else{let first=new Date(y,m-1,1-start.getDay()),len=Math.ceil((start.getDay()+new Date(y,m,0).getDate())/7)*7;ds=Array.from({length:len},(_,i)=>new Date(first.getFullYear(),first.getMonth(),first.getDate()+i))}let dateLabel=view==="week"?ds[0].getFullYear()+"년 "+dayDate(iso(ds[0]))+" ~ "+dayDate(iso(ds[6])):y+"년 "+m+"월";let list=evs.filter(e=>e.sessions.some(s=>s.date.startsWith(iso(month).slice(0,7)))).sort((a,b)=>(eventDate(a)+eventTime(a)).localeCompare(eventDate(b)+eventTime(b)));return head("통합 일정 관리","학교, 강사, 프로그램 및 학급별 교육 일정을 관리합니다.",btn("＋ 교육 일정 등록","openEvent()","primary"))+'<div class="panel"><div class="filters"><input type="search" id="search" placeholder="학교·프로그램·강사 검색" value="'+h(filter.q)+'" oninput="updateFilter(\'q\',this.value)"><select aria-label="학교 필터" onchange="updateFilter(\'school\',this.value)">'+option(db.schools,filter.school,"전체 학교")+'</select><select aria-label="강사 필터" onchange="updateFilter(\'teacher\',this.value)">'+option(db.teachers,filter.teacher,"전체 강사")+'</select><select aria-label="프로그램 필터" onchange="updateFilter(\'program\',this.value)">'+option(db.programs,filter.program,"전체 프로그램")+'</select><select aria-label="상태 필터" onchange="updateFilter(\'status\',this.value)">'+option([...statusList,"미배정"],filter.status,"전체 상태")+'</select></div><div class="cal-head"><div class="row">'+btn("‹","shiftMonth(-1)","icon")+'<h2>'+dateLabel+'</h2>'+btn("›","shiftMonth(1)","icon")+btn("오늘","goToday()")+'</div><div class="seg">'+[["month","월간"],["week","주간"],["list","목록"]].map(v=>btn(v[1],"setView('"+v[0]+"')",view===v[0]?"active":"")).join("")+'</div></div>'+(view==="list"?eventTable(list):'<div class="calendar-scroll"><div class="calendar">'+["일","월","화","수","목","금","토"].map(d=>'<div class="dow">'+d+'</div>').join("")+ds.map(d=>{let v=iso(d),match=evs.filter(e=>e.sessions.some(s=>s.date===v&&(!filter.teacher||s.teachers.includes(filter.teacher))));return '<div class="day '+(d.getMonth()!==month.getMonth()?"dim ":"")+(v===today?"today":"")+'"><div class="day-number"><span>'+d.getDate()+'</span><button title="'+v+' 일정 추가" aria-label="'+v+' 일정 추가" onclick="openEvent(null,\''+v+'\')">+</button></div>'+match.map(e=>{let ss=e.sessions.filter(s=>s.date===v&&(!filter.teacher||s.teachers.includes(filter.teacher))).sort((a,b)=>a.start.localeCompare(b.start));return '<button class="cal-event '+tone(status(e))+'" onclick="openEvent(\''+h(e.id)+'\')" title="'+h(school(e)+" "+program(e))+'"><small>'+h(ss[0].start)+' · '+ss.length+'건</small><div class="event-name">'+h(school(e))+'</div><small>'+h(program(e))+'</small></button>'}).join("")+'</div>'}).join("")+'</div></div>')+'<div class="legend">'+["확정","조율 중","미배정","완료","취소"].map(tag).join("")+'</div><div class="grid-footer"><span>필터 결과: 대표 일정 '+evs.length+'건</span>'+btn("CSV 다운로드","downloadCsv()","subtle")+'</div></div>'}
function showModal(title,body,footer,small=false){let el=document.getElementById("modal");el.hidden=false;el.innerHTML='<div class="modal '+(small?"small":"")+'" role="dialog" aria-modal="true" aria-label="'+h(title)+'"><header class="modal-header"><h2>'+h(title)+'</h2><button class="icon" onclick="closeModal()" aria-label="닫기">×</button></header><div class="modal-body">'+body+'</div><footer class="modal-footer sticky-bottom">'+footer+'</footer></div>';document.body.style.overflow="hidden";el.scrollTop=0}
function closeModal(){document.getElementById("modal").hidden=true;document.body.style.overflow="";modalState=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.getElementById("modal").hidden)closeModal()});
function inputField(label,key,value,type="text",extra=""){return '<div><label for="'+key+'">'+label+'</label><input id="'+key+'" name="'+key+'" type="'+type+'" value="'+h(value)+'" '+extra+'></div>'}
function selectField(label,key,items,value,placeholder){return '<div><label for="'+key+'">'+label+'</label><select id="'+key+'" name="'+key+'">'+option(items,value,placeholder)+'</select></div>'}
function openEvent(k=null,date=null){let e=db.events.find(x=>x.id===k);modalState=e?structuredClone(e):{id:id(),school:"",program:"",unit:"학급",grade:"",status:"조율 중",place:"",note:"",prm:"",prf:"",arm:"",arf:"",sessions:[{...blank(),date:date||iso(month)}]};modalState.existing=!!e;eventModal()}
function eventModal(){let e=modalState;showModal(e.existing?"교육 일정 상세 · 수정":"교육 일정 신규 등록",'<form id="event-form" oninput="updateNumbers()" onchange="updateNumbers()" onsubmit="event.preventDefault();saveEvent()"><h3 class="section-title">대표 일정 정보</h3><div class="form-grid">'+selectField("학교명 *","school",db.schools,e.school,"학교 선택")+selectField("프로그램 *","program",db.programs,e.program,"프로그램 선택")+selectField("대상 관리 단위","unit",["학교","학년","학급"],e.unit)+inputField("대상 학년","grade",e.grade,"text",'placeholder="예: 3학년, 3~4학년"')+selectField("진행 상태","status",statusList,e.status)+inputField("운영 장소","place",e.place,"text",'placeholder="예: 교실, 체육관"')+'<div class="full"><label for="note">운영 메모</label><textarea id="note" name="note" rows="2" placeholder="학교 요청사항이나 준비사항">'+h(e.note)+'</textarea></div></div><hr class="trailline"><div class="spread"><h3 class="section-title">세부 교육 일정</h3>'+btn("＋ 세부 일정 추가","addSession()")+'</div><p class="mini">학급·시간대·회기별 일정과 여러 강사를 배정합니다. 미확인 참여 인원은 비워 두세요.</p><div id="sessions">'+e.sessions.map((s,i)=>sessionHTML(s,i)).join("")+'</div><hr class="trailline"><h3 class="section-title">참여 실인원 · 연인원</h3><p class="mini">실인원은 대표 일정 내 중복을 제외하여 직접 입력합니다. 연인원은 세부 일정별 참여 인원의 합계로 자동 산출합니다.</p><div class="table-wrap"><table class="numtable"><thead><tr><th>구분</th><th>남자</th><th>여자</th><th>합계</th></tr></thead><tbody>'+numRow("예정 실인원","prm","prf",e.prm,e.prf,"pr-total")+'<tr><td>예정 연인원</td><td id="sum-pm"></td><td id="sum-pf"></td><td id="sum-p"></td></tr>'+numRow("실제 실인원","arm","arf",e.arm,e.arf,"ar-total")+'<tr><td>실제 연인원</td><td id="sum-am"></td><td id="sum-af"></td><td id="sum-a"></td></tr></tbody></table></div><div id="conflict-note"></div><div class="note" style="margin-top:15px">시범 환경: 입력은 이 브라우저에만 저장됩니다. 실제 개인정보 입력은 권한 및 공용 DB 구축 이후 진행해 주세요.</div></form>',(e.existing?btn("삭제","deleteEvent()","danger"):"")+btn("닫기","closeModal()")+btn(e.existing?"변경사항 저장":"일정 등록","saveEvent()","primary"));updateNumbers()}
function numRow(label,m,f,mv,fv,key){return '<tr><td><strong>'+label+'</strong></td><td><input aria-label="'+label+' 남자" id="'+m+'" type="number" min="0" step="1" value="'+h(mv)+'" placeholder="미확인"></td><td><input aria-label="'+label+' 여자" id="'+f+'" type="number" min="0" step="1" value="'+h(fv)+'" placeholder="미확인"></td><td id="'+key+'">—</td></tr>'}
function sessionHTML(s,i){const key="s"+i+"-";return '<div class="session" data-index="'+i+'"><div class="spread session-top"><strong>세부 일정 '+(i+1)+'</strong>'+btn("삭제","removeSession("+i+")","danger subtle")+'</div><div class="form-grid four">'+inputField("일자 *",key+"date",s.date,"date")+inputField("시작 *",key+"start",s.start,"time")+inputField("종료 *",key+"end",s.end,"time")+inputField("학급·회기",key+"group",s.group,"text",'placeholder="예: 1반·1회기"')+'<div class="full"><label>배정 강사 (복수 선택)</label><div class="teacher-list">'+(db.teachers.length?db.teachers.map(t=>'<label class="check"><input type="checkbox" name="'+key+'teachers" value="'+h(t.id)+'" '+(s.teachers.includes(t.id)?"checked":"")+'>'+h(t.name)+'</label>').join(""):'<span class="mini">강사 관리에서 등록해 주세요.</span>')+'</div></div>'+[["예정 남자","pm"],["예정 여자","pf"],["실제 남자","am"],["실제 여자","af"]].map(([label,k])=>inputField(label+" (명)",key+k,s[k],"number",'min="0" step="1" placeholder="미확인"')).join("")+'</div><div class="mini" id="'+key+'sum" style="margin-top:10px"></div></div>'}
const val=k=>document.getElementById(k)?.value??"";
function readEvent(){let e={...modalState};for(let k of ["school","program","unit","grade","status","place","note","prm","prf","arm","arf"])e[k]=val(k);e.sessions=[...document.querySelectorAll(".session")].map((el,i)=>{let key="s"+i+"-",s={};for(let k of ["date","start","end","group","pm","pf","am","af"])s[k]=val(key+k);s.teachers=[...el.querySelectorAll('input[type="checkbox"]:checked')].map(el=>el.value);return s});return e}
function updateNumbers(){if(!document.getElementById("event-form"))return;let e=readEvent(),p=people(e);const set=(k,v)=>{let el=document.getElementById(k);if(el)el.textContent=display(v)};set("pr-total",p.pr);set("ar-total",p.ar);set("sum-pm",p.pm);set("sum-pf",p.pf);set("sum-p",pair(p.pm,p.pf));set("sum-am",p.am);set("sum-af",p.af);set("sum-a",pair(p.am,p.af));e.sessions.forEach((s,i)=>document.getElementById("s"+i+"-sum").textContent="예정 연인원: "+(pair(s.pm,s.pf)==null?"미확인":fmt(pair(s.pm,s.pf))+"명")+" · 실제 연인원: "+(pair(s.am,s.af)==null?"미확인":fmt(pair(s.am,s.af))+"명"));let cs=conflicts(e);document.getElementById("conflict-note").innerHTML=cs.length?'<div class="alert" style="margin-top:14px"><div><strong>일정 중복 경고</strong>'+cs.map(c=>'<p>'+h(c.desc+" · "+c.a.s.date+" "+c.a.s.start+" / "+c.b.s.start)+'</p>').join("")+'</div></div>':""}
function addSession(){modalState=readEvent();let prev=modalState.sessions.at(-1);modalState.sessions.push({...blank(),date:prev?.date||iso(month),start:prev?.start||"09:00",end:prev?.end||"10:40"});eventModal()}
function removeSession(i){modalState=readEvent();if(modalState.sessions.length<=1){toast("세부 일정은 최소 1건이 필요합니다.");return}modalState.sessions.splice(i,1);eventModal()}
function validateEvent(e){if(!e.school||!e.program)return "학교와 프로그램을 선택해 주세요.";if(e.unit!=="학교"&&!e.grade.trim())return "대상 학년을 입력해 주세요.";if(e.sessions.some(s=>!s.date||!s.start||!s.end||s.start>=s.end))return "세부 일정의 날짜와 시작·종료 시간을 확인해 주세요.";if(e.unit==="학급"&&e.sessions.some(s=>!s.group.trim()))return "학급 단위 일정에는 학급·회기 이름을 입력해 주세요.";let nums=[e.prm,e.prf,e.arm,e.arf,...e.sessions.flatMap(s=>[s.pm,s.pf,s.am,s.af])];if(nums.some(v=>v!==""&&(!Number.isInteger(Number(v))||Number(v)<0)))return "참여 인원은 0 이상의 정수로 입력해 주세요.";let p=people(e);if(p.pr!=null&&pair(p.pm,p.pf)!=null&&p.pr>pair(p.pm,p.pf))return "예정 실인원은 예정 연인원보다 클 수 없습니다.";if(p.ar!=null&&pair(p.am,p.af)!=null&&p.ar>pair(p.am,p.af))return "실제 실인원은 실제 연인원보다 클 수 없습니다.";return ""}
function saveEvent(){let e=readEvent(),err=validateEvent(e);if(err){toast(err);return}let cf=conflicts(e);if(cf.length&&!confirm("일정 충돌이 "+cf.length+"건 확인됩니다. 경고를 확인한 후에도 저장할까요?"))return;if(e.status==="완료"&&(people(e).ar==null||pair(people(e).am,people(e).af)==null)&&!confirm("실제 참여 인원이 일부 미확인 상태입니다. 완료로 저장할까요?"))return;let ex=e.existing;delete e.existing;e.updatedAt=new Date().toISOString();db.events=db.events.filter(x=>x.id!==e.id);db.events.push(e);let ok=save();let first=localDate(eventDate(e));month=new Date(first.getFullYear(),first.getMonth(),1);weekAnchor=eventDate(e);closeModal();render();if(ok)toast(ex?"일정을 수정했습니다.":"새 교육 일정을 등록했습니다.")}
function deleteEvent(){if(!confirm("이 대표 일정과 세부 일정을 모두 삭제할까요?"))return;db.events=db.events.filter(e=>e.id!==modalState.id);let ok=save();closeModal();render();if(ok)toast("교육 일정을 삭제했습니다.")}
const masterMeta={schools:{label:"학교·단체",fields:[["name","학교·단체명","text"],["type","학교급","select",["초등학교","중학교","고등학교","단체","기타"]],["contact","담당교사명","text"],["phone","연락처","tel"],["email","이메일","email"],["address","주소","text"],["note","운영 참고사항","textarea"]],sub:"학교·단체별 기본정보와 연계 이력을 확인합니다."},teachers:{label:"강사",fields:[["name","강사명","text"],["category","분야","select",TeacherExcel.categories],["phone","연락처","tel"],["email","이메일","email"],["note","기타사항","textarea"]],sub:"강사 기본정보와 출강 일정을 확인합니다."},programs:{label:"프로그램",fields:[["name","프로그램명","text"],["category","분야","text"],["duration","기본 교육시간(분)","number"],["note","대상·준비물·운영 참고사항","textarea"]],sub:"교육 프로그램의 기본정보 및 운영조건을 관리합니다."}};
function masterListSearch(value){masterSearch=value;let pos=document.activeElement.selectionStart;render();let q=document.getElementById("master-search");q.focus();q.setSelectionRange(pos,pos)}
function itemEvents(type,k){return db.events.filter(e=>type==="schools"?e.school===k:type==="programs"?e.program===k:e.sessions.some(s=>s.teachers.includes(k)))}
// School contacts are backwards-compatible with the previous combined phone/email field.
function schoolContactInfo(x){
  let phone=String(x.phone??""), email=String(x.email??"");
  if(x.email===undefined){
    const addresses=phone.match(/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+/g)||[];
    if(addresses.length===1){
      email=addresses[0];
      phone=phone.replace(email,"").replace(/^[\s,;|/·]+|[\s,;|/·]+$/g,"");
    }
  }
  return {...x,phone,email};
}
// Each group is one representative event's distinct date and time slot.
// Multiple classes at the same time count as multiple sessions, not just one date.
function schoolScheduleSlots(k,includeCancelled=false){
  const rows=[];
  for(const e of itemEvents("schools",k)){
    if(!includeCancelled&&e.status==="취소")continue;
    const groups=new Map();
    for(const session of e.sessions){
      const key=JSON.stringify([session.date,session.start,session.end]);
      if(!groups.has(key))groups.set(key,{event:e,date:session.date,start:session.start,end:session.end,count:0});
      groups.get(key).count++;
    }
    rows.push(...groups.values());
  }
  return rows.sort((a,b)=>(a.date+a.start+a.end).localeCompare(b.date+b.start+b.end));
}
function timeDuration(start,end){
  if(!/^\d{2}:\d{2}$/.test(start||"")||!/^\d{2}:\d{2}$/.test(end||""))return "";
  const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  const n=mins(end)-mins(start);
  if(n<=0)return "";
  return [Math.floor(n/60)?Math.floor(n/60)+"시간":"",n%60?n%60+"분":""].filter(Boolean).join(" ");
}
function schoolSlotCells(slot){
  if(!slot)return '<td class="mini">연계 일정 없음</td><td class="mini">—</td><td class="school-count">0회</td><td class="mini">—</td>';
  const e=slot.event,duration=timeDuration(slot.start,slot.end);
  return '<td class="school-date"><button type="button" class="linklike" onclick="openEvent(\''+h(e.id)+'\')">'+h(slot.date.replaceAll("-","."))+'</button><div class="school-slot-status">'+tag(status(e))+'</div></td>'+
    '<td class="school-time"><strong>'+h(slot.start)+' ~ '+h(slot.end)+'</strong>'+(duration?'<div class="mini">'+h(duration)+'</div>':'')+'</td>'+
    '<td class="school-count">'+fmt(slot.count)+'회</td><td class="school-program">'+h(program(e))+'</td>';
}
function schoolContactHTML(x){
  const info=schoolContactInfo(x);
  return '<div class="school-contact">'+[["담당교사명",info.contact],["연락처",info.phone],["이메일",info.email]].map(([label,value])=>'<div class="contact-line"><span>'+label+'</span><span class="'+(value?"":"contact-missing")+'">'+h(value||"미등록")+'</span></div>').join("")+'</div>';
}
function schoolPage(){
  const q=masterSearch.trim().toLowerCase();
  const items=db.schools.map(x=>({x,slots:schoolScheduleSlots(x.id)})).filter(({x,slots})=>!q||[...Object.values(schoolContactInfo(x)),...slots.flatMap(s=>[s.date,s.date.replaceAll("-","."),s.start,s.end,program(s.event),status(s.event)])].join(" ").toLowerCase().includes(q));
  const rows=items.map(({x,slots})=>{
    const schoolCount=slots.reduce((n,s)=>n+s.count,0), displayed=slots.length?slots:[null], span=displayed.length;
    return '<tbody class="school-group">'+displayed.map((slot,i)=>'<tr>'+(i===0?
      '<td class="school-identity" rowspan="'+span+'"><button class="linklike" type="button" onclick="openMaster(\'schools\',\''+h(x.id)+'\')">'+h(x.name)+'</button><div class="school-total">총 '+fmt(schoolCount)+'회</div></td>'+
      '<td class="school-level" rowspan="'+span+'">'+h(x.type||"미등록")+'</td>'+
      '<td rowspan="'+span+'" class="school-contact-cell">'+schoolContactHTML(x)+'</td>':"")+
      schoolSlotCells(slot)+(i===0?'<td rowspan="'+span+'" class="school-manage">'+btn("수정","openMaster('schools','"+h(x.id)+"')","subtle")+'</td>':"")+'</tr>').join("")+'</tbody>';
  }).join("");
  const sum=items.reduce((n,{slots})=>n+slots.reduce((a,s)=>a+s.count,0),0);
  return head("학교·단체 관리","학교·단체별 담당교사 정보와 교육 운영 현황을 확인합니다.",btn("＋ 학교·단체 등록","openMaster('schools')","primary"))+
    '<div class="panel school-panel"><div class="school-toolbar"><input type="search" id="master-search" class="list-search" aria-label="학교·단체 검색" placeholder="학교·담당교사·프로그램·일정 검색" value="'+h(masterSearch)+'" oninput="masterListSearch(this.value)"><span class="mini">총 '+fmt(items.length)+'개 학교·단체 · '+fmt(sum)+'회</span></div>'+
    '<div class="table-wrap school-table-wrap"><table class="school-table"><colgroup><col style="width:15%"><col style="width:8%"><col style="width:21%"><col style="width:13%"><col style="width:15%"><col style="width:7%"><col style="width:14%"><col style="width:7%"></colgroup><thead><tr><th scope="col">학교·단체명</th><th scope="col">학교급</th><th scope="col">담당교사명 / 연락처 / 이메일</th><th scope="col">연계일정</th><th scope="col">운영시간</th><th scope="col">횟수</th><th scope="col">프로그램</th><th scope="col">관리</th></tr></thead>'+rows+'</table></div>'+
    (!items.length?'<div class="empty">등록된 학교·단체가 없습니다.</div>':'')+
    '<div class="grid-footer school-footer"><span>통합 일정과 자동 연동 · 취소 일정 제외</span><span>횟수는 학급·회기 등 세부 일정 수 기준</span></div></div>';
}
function schoolEventHistory(k){
  const slots=schoolScheduleSlots(k,true);
  if(!slots.length)return '<div class="empty">연결된 교육 일정이 없습니다.</div>';
  return '<div class="table-wrap"><table class="school-history"><thead><tr><th>연계일정</th><th>운영시간</th><th>횟수</th><th>프로그램</th></tr></thead><tbody>'+slots.map(s=>'<tr>'+schoolSlotCells(s)+'</tr>').join("")+'</tbody></table></div><p class="mini">취소 일정은 학교별 운영 횟수 합계에서 제외됩니다.</p>';
}
let teacherImportState=null;
const teacherNameKey=v=>String(v??"").trim().replace(/\s+/g," ").toLowerCase();
function teacherPage(){
  const q=masterSearch.trim().toLowerCase();
  const items=db.teachers.map(schoolContactInfo).filter(x=>Object.values(x).join(" ").toLowerCase().includes(q));
  const actions=btn("엑셀 양식 다운로드","downloadTeacherTemplate()")+btn("엑셀 일괄 등록","document.getElementById('teacher-import-file').click()")+btn("＋ 강사 등록","openMaster('teachers')","primary");
  return head("강사 관리","강사 기본정보와 출강 일정을 확인합니다.",actions)+
    '<input id="teacher-import-file" type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden onchange="previewTeacherImport(this)">'+
    '<div class="panel teacher-panel"><div class="school-toolbar"><input type="search" id="master-search" class="list-search" aria-label="강사 검색" placeholder="강사명·분야·연락처·이메일 검색" value="'+h(masterSearch)+'" oninput="masterListSearch(this.value)"><span class="mini">총 '+fmt(items.length)+'명</span></div>'+
    '<div class="table-wrap"><table class="teacher-table"><thead><tr><th scope="col">강사명</th><th scope="col">분야</th><th scope="col">연락처</th><th scope="col">이메일</th><th scope="col">기타사항</th><th scope="col">연계 일정</th><th scope="col">관리</th></tr></thead><tbody>'+
    items.map(x=>'<tr><td><button type="button" class="linklike" onclick="openMaster(\'teachers\',\''+h(x.id)+'\')">'+h(x.name)+'</button></td>'+
      '<td>'+(x.category?'<span class="teacher-field '+(TeacherExcel.categories.includes(x.category)?"":"legacy-field")+'">'+h(x.category)+'</span>':'<span class="mini">미등록</span>')+'</td>'+
      '<td class="teacher-contact">'+h(x.phone||"미등록")+'</td><td class="teacher-email">'+h(x.email||"미등록")+'</td><td class="teacher-note">'+h(x.note||"—")+'</td>'+
      '<td class="teacher-linked">'+fmt(itemEvents("teachers",x.id).length)+'건</td><td>'+btn("수정","openMaster(\'teachers\',\'"+h(x.id)+"\')","subtle")+'</td></tr>').join("")+
    '</tbody></table></div>'+(!items.length?'<div class="empty">등록된 강사 정보가 없습니다.</div>':'')+
    '<div class="grid-footer"><span>엑셀 양식에 맞춰 .xlsx 또는 CSV UTF-8 파일로 일괄 등록할 수 있습니다.</span></div></div>';
}
function downloadTeacherTemplate(){
  download(TeacherExcel.makeTemplate(),"창의메이커스토리_강사등록양식.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
function validateTeacherRows(rows,existing){
  rows=rows.filter(row=>row.values.some(v=>String(v??"").trim()));
  if(!rows.length)throw Error("엑셀에 작성된 강사 정보가 없습니다.");
  const columns=rows[0].values.map(v=>String(v??"").replace(/^\ufeff/,"").replace(/\s+/g,"").trim());
  const indexes=TeacherExcel.headers.map(v=>columns.indexOf(v));
  if(indexes.some(i=>i<0)||TeacherExcel.headers.some(v=>columns.filter(x=>x===v).length!==1))throw Error("첫 행에 ‘강사명, 분야, 연락처, 이메일, 기타사항’ 열 제목을 각각 한 번씩 입력해 주세요. 제공된 엑셀 양식을 사용할 수 있습니다.");
  if(rows.length-1>TeacherExcel.maxRows)throw Error("한 번에 최대 "+TeacherExcel.maxRows+"명까지 등록할 수 있습니다.");
  const seen=new Set(existing.map(x=>teacherNameKey(x.name))),accepted=[],issues=[];
  for(const row of rows.slice(1)){
    const [name,category,phone,email,note]=indexes.map(i=>String(row.values[i]??"").trim());
    const data={name,category,phone,email,note};
    if(!Object.values(data).some(Boolean))continue;
    const errors=[];
    if(!name)errors.push("강사명이 비어 있음");
    if(!TeacherExcel.categories.includes(category))errors.push("분야는 지정된 다섯 가지 중 선택");
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))errors.push("이메일 형식 확인");
    if(Object.values(data).includes("#엑셀 오류"))errors.push("엑셀 셀 오류 확인");
    if(errors.length){issues.push({row:row.number,data,reason:errors.join(" · "),kind:"오류"});continue;}
    const key=teacherNameKey(name);
    if(seen.has(key)){issues.push({row:row.number,data,reason:"동일 강사명이 이미 등록되었거나 파일에 중복됨",kind:"중복"});continue;}
    seen.add(key);accepted.push({row:row.number,data});
  }
  if(!accepted.length&&!issues.length)throw Error("양식에 강사 정보를 입력한 후 다시 업로드해 주세요.");
  return {accepted,issues};
}
async function previewTeacherImport(input){
  const file=input.files?.[0];
  input.value="";
  if(!file)return;
  try{
    if(file.size>TeacherExcel.maxFile)throw Error("10MB 이하의 파일을 선택해 주세요.");
    const suffix=file.name.split(".").pop().toLowerCase();
    let rows;
    toast("강사 파일을 읽고 있습니다.");
    if(suffix==="xlsx")rows=await TeacherExcel.parseXlsx(await file.arrayBuffer());
    else if(suffix==="csv"){
      const b=await file.arrayBuffer();let txt=new TextDecoder("utf-8").decode(b);
      if(txt.includes("\ufffd"))txt=new TextDecoder("euc-kr").decode(b);
      rows=csvParse(txt).map((values,i)=>({number:i+1,values}));
    }else throw Error(".xlsx 또는 CSV 파일을 선택해 주세요. 이전 .xls 형식은 .xlsx로 저장해 주세요.");
    const result=validateTeacherRows(rows,db.teachers);
    teacherImportState={fileName:file.name,...result};
    renderTeacherImportPreview();
  }catch(e){
    teacherImportState=null;
    showModal("강사 일괄 등록 파일 확인",'<div class="alert"><div><strong>파일을 등록할 수 없습니다.</strong><p>'+h(e.message||"파일 형식과 내용을 확인해 주세요.")+'</p></div></div><p class="mini">기존 강사 정보는 변경되지 않았습니다.</p>',btn("닫기","closeModal()"),true);
  }
}
function renderTeacherImportPreview(){
  const s=teacherImportState;if(!s)return;
  const errors=s.issues.filter(x=>x.kind==="오류").length,duplicates=s.issues.length-errors,combined=[...s.accepted.map(x=>({...x,kind:"등록 가능",reason:""})),...s.issues].sort((a,b)=>a.row-b.row);
  const body='<p class="import-file-name">'+h(s.fileName)+'</p><div class="import-summary"><div><span>등록 가능</span><strong>'+fmt(s.accepted.length)+'명</strong></div><div><span>중복 제외</span><strong>'+fmt(duplicates)+'건</strong></div><div><span>입력 오류 제외</span><strong>'+fmt(errors)+'건</strong></div></div>'+
    '<p class="mini">등록 가능 강사만 추가됩니다. 기존 강사는 덮어쓰지 않으며 중복·오류 행은 제외됩니다.</p>'+
    '<div class="table-wrap import-preview-scroll"><table class="teacher-import-table"><thead><tr><th>행</th><th>강사명</th><th>분야</th><th>연락처</th><th>이메일</th><th>기타사항</th><th>검토 결과</th></tr></thead><tbody>'+
    combined.slice(0,100).map(x=>'<tr><td>'+fmt(x.row)+'</td><td>'+h(x.data.name||"—")+'</td><td>'+h(x.data.category||"—")+'</td><td>'+h(x.data.phone||"—")+'</td><td>'+h(x.data.email||"—")+'</td><td>'+h(x.data.note||"—")+'</td><td><span class="tag '+(x.kind==="등록 가능"?"ok":x.kind==="중복"?"warn":"bad")+'">'+h(x.kind)+'</span>'+(x.reason?'<div class="mini import-reason">'+h(x.reason)+'</div>':'')+'</td></tr>').join("")+
    '</tbody></table></div>'+(combined.length>100?'<p class="mini">앞 100행을 표시합니다. 총 '+fmt(combined.length)+'행이 검토되었습니다.</p>':'')+
    (s.issues.length?'<p class="mini">제외된 행은 내용을 수정한 후 다시 등록할 수 있습니다. '+btn("제외 행 CSV 다운로드","downloadTeacherImportIssues()","subtle")+'</p>':'');
  showModal("강사 일괄 등록 확인",body,btn("취소","closeModal()")+(s.accepted.length?btn(fmt(s.accepted.length)+"명 등록","commitTeacherImport()","primary"):""));
}
function downloadTeacherImportIssues(){
  const s=teacherImportState;if(!s)return;
  const lines=[["엑셀 행",...TeacherExcel.headers,"제외 사유"],...s.issues.map(x=>[x.row,x.data.name,x.data.category,x.data.phone,x.data.email,x.data.note,x.reason])];
  download(asCsv(lines),"강사등록_제외행.csv","text/csv;charset=utf-8");
}
function commitTeacherImport(){
  const s=teacherImportState;if(!s||!s.accepted.length)return;
  const seen=new Set(db.teachers.map(x=>teacherNameKey(x.name))),added=[];
  for(const {data} of s.accepted){const key=teacherNameKey(data.name);if(seen.has(key))continue;seen.add(key);added.push({id:id(),...data});}
  if(!added.length){toast("새로 등록할 강사가 없습니다.");return;}
  const previous=db.teachers;db.teachers=[...previous,...added];
  if(!save()){db.teachers=previous;return;}
  teacherImportState=null;closeModal();masterSearch="";render();toast("강사 "+fmt(added.length)+"명을 등록했습니다."+(s.issues.length?" 제외 "+fmt(s.issues.length)+"건":""));
}
function masterPage(type){if(type==="schools")return schoolPage();if(type==="teachers")return teacherPage();let meta=masterMeta[type],items=db[type].filter(x=>Object.values(x).join(" ").toLowerCase().includes(masterSearch.toLowerCase()));return head(meta.label+" 관리",meta.sub,btn("＋ "+meta.label+" 등록","openMaster('"+type+"')","primary"))+'<div class="panel"><input type="search" id="master-search" class="list-search" placeholder="'+meta.label+' 정보 검색" value="'+h(masterSearch)+'" oninput="masterListSearch(this.value)"><div class="table-wrap"><table><thead><tr><th>'+meta.label+'명</th><th>'+(type==="schools"?"학교급":"분야")+'</th><th>'+(type==="schools"?"담당 교사":type==="teachers"?"연락처":"교육시간")+'</th><th>연계 일정</th><th>관리</th></tr></thead><tbody>'+items.map(x=>'<tr><td><button class="linklike" onclick="openMaster(\''+type+'\',\''+h(x.id)+'\')">'+h(x.name)+'</button></td><td>'+h(x.type||x.category||"—")+'</td><td>'+h(type==="schools"?x.contact||"미등록":type==="teachers"?x.phone||"미등록":(x.duration?x.duration+"분":"미등록"))+'</td><td>'+itemEvents(type,x.id).length+'건</td><td>'+btn("상세·수정","openMaster('"+type+"','"+h(x.id)+"')","subtle")+'</td></tr>').join("")+'</tbody></table></div>'+(!items.length?'<div class="empty">등록된 정보가 없습니다.</div>':'')+'<div class="grid-footer">총 '+items.length+'개 항목</div></div>'}
function openMaster(type,k=null){let meta=masterMeta[type],x=db[type].find(o=>o.id===k)||{};if(type==="schools"||type==="teachers")x=schoolContactInfo(x);let body='<form id="master-form" class="form-grid" onsubmit="event.preventDefault();saveMaster(\''+type+'\',\''+(k||"")+'\')">'+meta.fields.map(([key,label,kind,opts])=>kind==="select"?selectField(label,key,type==="teachers"&&x[key]&&!opts.includes(x[key])?[...opts,x[key]]:opts,x[key]||"",type==="schools"&&key==="type"?"학교급 선택":type==="teachers"&&key==="category"?"분야 선택":undefined):kind==="textarea"?'<div class="full"><label for="'+key+'">'+label+'</label><textarea id="'+key+'" rows="3">'+h(x[key]||"")+'</textarea></div>':inputField(label+(key==="name"?" *":""),key,x[key]||"",kind,key==="name"?"required":kind==="number"?'min="0" step="1"':"")).join("")+'</form>'+(type==="schools"?'<p class="mini school-auto-note">연계일정·운영시간·횟수·프로그램은 통합 일정에서 자동 집계됩니다. 시범 환경에서는 실제 개인정보를 등록하지 마세요.</p>':type==="teachers"?'<p class="mini school-auto-note">시범 환경에서는 실제 개인정보를 등록하지 마세요.</p>':"")+(k?'<hr class="trailline"><h3 class="section-title">연계 일정 이력</h3>'+(type==="schools"?schoolEventHistory(k):eventTable(itemEvents(type,k).sort((a,b)=>eventDate(a).localeCompare(eventDate(b))),true)):"");showModal(meta.label+(k?" 상세 · 수정":" 신규 등록"),body,(k?btn("삭제","deleteMaster('"+type+"','"+h(k)+"')","danger"):"")+btn("닫기","closeModal()")+btn("저장","saveMaster('"+type+"','"+(k||"")+"')","primary"),!k)}
function saveMaster(type,k){let form=document.getElementById("master-form");if(form&&!form.reportValidity())return;let x={...(db[type].find(a=>a.id===k)||{}),id:k||id()};for(let [key] of masterMeta[type].fields)x[key]=val(key).trim();if(!x.name){toast("이름을 입력해 주세요.");return}if(type==="schools"&&!x.type){toast("학교급을 선택해 주세요.");return}if(type==="teachers"&&(!x.category||!TeacherExcel.categories.includes(x.category)&&!(k&&db.teachers.find(a=>a.id===k)?.category===x.category))){toast("분야를 선택해 주세요.");return}if(db[type].some(a=>a.id!==k&&(type==="teachers"?teacherNameKey(a.name)===teacherNameKey(x.name):a.name===x.name))){toast("같은 이름의 항목이 이미 등록되어 있습니다.");return}if(type==="programs"&&x.duration&&(!Number.isInteger(Number(x.duration))||Number(x.duration)<0)){toast("교육시간을 확인해 주세요.");return}if(db[type].some(a=>a.id===x.id))db[type]=db[type].map(a=>a.id===x.id?x:a);else db[type].push(x);let ok=save();closeModal();render();if(ok)toast("기본정보를 저장했습니다.")}
function deleteMaster(type,k){if((type==="schools"||type==="programs")&&satisfactionRecords().some(r=>r[type==="schools"?"school":"program"]===k)){toast("연결된 만족도 조사 결과가 있어 삭제할 수 없습니다.");return}if(itemEvents(type,k).length){toast("연결된 일정이 있어 삭제할 수 없습니다.");return}if(!confirm("이 항목을 삭제할까요?"))return;db[type]=db[type].filter(x=>x.id!==k);let ok=save();closeModal();render();if(ok)toast("삭제했습니다.")}
function summaryTotals(evs){let result={rm:0,rf:0,cm:0,cf:0,unknown:0};for(let e of evs){let p=people(e),realKnown=p.ar!=null,cumKnown=pair(p.am,p.af)!=null;if(!realKnown||!cumKnown)result.unknown++;if(realKnown){result.rm+=Number(e.arm);result.rf+=Number(e.arf)}if(cumKnown){result.cm+=p.am;result.cf+=p.af}}return result}
function statsSummary(evs){let r=summaryTotals(evs);return '<div class="data-grid"><div class="record-card"><div class="mini">실인원(일정별 합계)</div><div class="stat-detail">'+fmt(r.rm+r.rf)+'명</div><div class="mini">남 '+fmt(r.rm)+' · 여 '+fmt(r.rf)+'</div></div><div class="record-card"><div class="mini">연인원</div><div class="stat-detail">'+fmt(r.cm+r.cf)+'명</div><div class="mini">남 '+fmt(r.cm)+' · 여 '+fmt(r.cf)+'</div></div></div>'+(r.unknown?'<p class="danger-text mini">완료 일정 중 인원 미확인 '+r.unknown+'건의 미확인 항목은 해당 합계에서 제외했습니다.</p>':'')}
let statsYear="2027";
function statsPage(){let evs=db.events.filter(e=>e.status==="완료"&&e.sessions.some(s=>s.date.startsWith(statsYear+"-")));let cross=evs.filter(e=>e.sessions.some(s=>!s.date.startsWith(statsYear+"-"))),within=evs.filter(e=>!cross.includes(e));let years=[...new Set(["2027",...db.events.flatMap(e=>e.sessions.map(s=>s.date.slice(0,4)))])].sort().reverse();return head("운영 실적","완료된 대표 일정의 실제 참여 인원을 확인합니다.",'<select aria-label="실적 연도" onchange="statsYear=this.value;render()">'+option(years,statsYear)+'</select>')+'<div class="cards">'+metric("완료 학교",new Set(within.map(e=>e.school)).size+"개교","완료 일정 기준","▥")+metric("완료 대표 일정",within.length+"건","해당 연도 안의 일정","✓")+metric("완료 세부 일정",within.reduce((a,e)=>a+e.sessions.length,0)+"건","학급·회기·시간대별","▦")+metric("인원 미확인",summaryTotals(within).unknown+"건","미확인 항목은 합계 제외","◷")+'</div><div class="panel" style="margin-bottom:18px"><h2 class="panel-title">성별 참여 실적</h2>'+statsSummary(within)+'<div class="note">실인원은 각 대표 일정에서 직접 입력한 실인원의 합계입니다. 여러 학교·프로그램 간 중복 참여자는 제거하지 않습니다. 연도를 가로지르는 일정 '+cross.length+'건은 중복 집계를 막기 위해 이 연간 요약에서 제외됩니다.</div></div><div class="panel"><h2 class="panel-title">학교별 완료 실적</h2><div class="table-wrap"><table><thead><tr><th>학교명</th><th>대표 일정</th><th>세부 일정</th><th>실인원 남</th><th>실인원 여</th><th>연인원 남</th><th>연인원 여</th><th>미확인</th></tr></thead><tbody>'+db.schools.map(s=>{let es=within.filter(e=>e.school===s.id),r=summaryTotals(es);if(!es.length)return "";return '<tr><td>'+h(s.name)+'</td><td>'+es.length+'</td><td>'+es.reduce((a,e)=>a+e.sessions.length,0)+'</td><td>'+fmt(r.rm)+'</td><td>'+fmt(r.rf)+'</td><td>'+fmt(r.cm)+'</td><td>'+fmt(r.cf)+'</td><td>'+r.unknown+'건</td></tr>'}).join("")+'</tbody></table></div>'+(!within.length?'<div class="empty">완료 교육 일정이 없습니다.</div>':'')+'</div>'}
function download(text,filename,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([text],{type}));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const headers=["대표일정ID","학교명","프로그램명","관리단위","학년","상태","장소","메모","예정실인원남","예정실인원여","실제실인원남","실제실인원여","날짜","시작시간","종료시간","학급회기","강사명(세미콜론구분)","예정연인원남","예정연인원여","실제연인원남","실제연인원여"];
function quote(v){let a=String(v??"");if(/^[=+\-@\t\r]/.test(a))a="'"+a;return '"'+a.replace(/"/g,'""')+'"'}
function asCsv(rows){return "\ufeff"+rows.map(row=>row.map(quote).join(",")).join("\r\n")}
function downloadCsv(all=false){let evs=all?db.events:filtered();let rows=evs.flatMap(e=>e.sessions.map(s=>[e.id,school(e),program(e),e.unit,e.grade,e.status,e.place,e.note,e.prm,e.prf,e.arm,e.arf,s.date,s.start,s.end,s.group,s.teachers.map(t=>name("teachers",t)).join(";"),s.pm,s.pf,s.am,s.af]));download(asCsv([headers,...rows]),"창의메이커스토리_교육일정.csv","text/csv;charset=utf-8")}
function templateCsv(){download(asCsv([headers,["E001","소사중학교","금융교육","학급","3학년","조율 중","교실","예시",25,26,"","","2027-04-01","09:00","10:40","1반","강사 A",12,13,"",""],["E001","소사중학교","금융교육","학급","3학년","조율 중","교실","예시",25,26,"","","2027-04-01","09:00","10:40","2반","강사 B",13,13,"",""]]),"창의메이커스토리_일정등록양식.csv","text/csv;charset=utf-8")}
function csvParse(txt){txt=txt.replace(/^\ufeff/,"");let rows=[],row=[],cell="",quoted=false;for(let i=0;i<txt.length;i++){let c=txt[i];if(c==='"'){if(quoted&&txt[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(c===","&&!quoted){row.push(cell);cell=""}else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&txt[i+1]==="\n")i++;row.push(cell);if(row.some(x=>x!==""))rows.push(row);row=[];cell=""}else cell+=c}if(quoted)throw Error("CSV 따옴표 형식이 올바르지 않습니다.");if(cell||row.length){row.push(cell);rows.push(row)}return rows}
async function importCsv(file){if(!file)return;try{let rows=csvParse(await file.text());if(!rows.length||headers.some((v,i)=>rows[0][i]!==v))throw Error("제공한 일정 등록 양식의 열 제목을 그대로 사용해 주세요.");let working=structuredClone(db),groups=new Map();function findOrCreate(type,n){if(!n.trim())throw Error("학교·프로그램 이름이 비어 있습니다.");let hit=working[type].find(x=>x.name===n.trim());if(hit)return hit.id;let x={id:id(),name:n.trim(),note:"CSV 등록"};working[type].push(x);return x.id}
for(let i=1;i<rows.length;i++){let r=rows[i];if(r.length!==headers.length)throw Error(i+1+"행의 열 개수를 확인해 주세요.");let [key,sch,pro,unit,grade,status,place,note,prm,prf,arm,arf,date,start,end,group,teachers,pm,pf,am,af]=r;let k=key||"row-"+i;if(!["학교","학년","학급"].includes(unit)||!statusList.includes(status))throw Error(i+1+"행의 단위 또는 상태가 올바르지 않습니다.");let s={date,start,end,group,teachers:teachers.split(";").filter(x=>x.trim()).map(n=>findOrCreate("teachers",n)),pm,pf,am,af};let e=groups.get(k);if(!e){e={id:id(),school:findOrCreate("schools",sch),program:findOrCreate("programs",pro),unit,grade,status,place,note,prm,prf,arm,arf,sessions:[]};groups.set(k,e)}else if(sch.trim()!==working.schools.find(x=>x.id===e.school)?.name||pro.trim()!==working.programs.find(x=>x.id===e.program)?.name||[unit,grade,status,place,note,prm,prf,arm,arf].some((v,j)=>v!==[e.unit,e.grade,e.status,e.place,e.note,e.prm,e.prf,e.arm,e.arf][j]))throw Error(i+1+"행: 동일한 대표일정ID의 기본 정보가 다릅니다.");if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(start)||!/^\d{2}:\d{2}$/.test(end))throw Error(i+1+"행 날짜·시간 형식을 확인해 주세요.");e.sessions.push(s)}
for(let e of groups.values()){let err=validateEvent(e);if(err)throw Error(err)}if(!groups.size)throw Error("등록할 일정이 없습니다.");if(!confirm("대표 일정 "+groups.size+"건을 새로 추가합니다. 기존 일정은 덮어쓰지 않습니다. 계속할까요?"))return;working.events.push(...groups.values());db=working;let ok=save();render();if(ok)toast("CSV 교육 일정 "+groups.size+"건을 등록했습니다.")}catch(e){toast("가져오기 실패: "+e.message)}finally{document.getElementById("csv-file")&&(document.getElementById("csv-file").value="")}}
function backup(){download(JSON.stringify(db,null,2),"창의메이커스토리_백업.json","application/json")}
function validBackup(x){let validId=k=>typeof k==="string"&&/^[a-zA-Z0-9_-]+$/.test(k);if(!x||!["schools","teachers","programs","events"].every(k=>Array.isArray(x[k])))return false;for(let k of ["schools","teachers","programs"])if(x[k].some(a=>!a||!validId(a.id)||typeof a.name!=="string"))return false;if(x.satisfaction!==undefined&&(!Array.isArray(x.satisfaction)||!x.satisfaction.every(r=>validSatisfactionRecord(r,x))))return false;return x.events.every(e=>e&&validId(e.id)&&validId(e.school)&&validId(e.program)&&Array.isArray(e.sessions)&&e.sessions.length&&e.sessions.every(s=>s&&Array.isArray(s.teachers)&&s.teachers.every(validId)&&typeof s.date==="string"&&typeof s.start==="string"&&typeof s.end==="string")&&!validateEvent(e))}
async function restore(file){if(!file)return;try{let o=JSON.parse(await file.text());if(!validBackup(o))throw Error("지원하지 않는 백업 형식입니다.");if(!confirm("현재 브라우저의 모든 자료를 이 백업으로 교체할까요?"))return;db=o;let ok=save();render();if(ok)toast("백업을 복원했습니다.")}catch(e){toast("복원 실패: "+e.message)}}
function resetDemo(){if(!confirm("시범 자료로 초기화합니다. 현재 입력한 자료가 모두 지워집니다. 계속할까요?"))return;db=demo();save();render();toast("시범 자료를 초기화했습니다.")}
function clearDemo(){if(!confirm("학교, 강사, 프로그램, 일정, 만족도 결과 등 모든 데이터를 삭제할까요? 먼저 백업을 권장합니다."))return;db={schools:[],teachers:[],programs:[],events:[]};save();render();toast("모든 자료를 지웠습니다.")}
function dataPage(){return head("데이터 관리","엑셀에서 편집할 수 있는 CSV 일정 자료와 브라우저 백업을 관리합니다.")+'<div class="note" style="margin-bottom:18px">현재는 개인 시범용입니다. 모든 변경사항은 현재 브라우저에 저장되며, 다른 직원이나 기기로 자동 동기화되지 않습니다. 실제 개인정보와 운영 기록을 등록하지 마세요.</div><div class="data-grid"><section class="panel"><h3>교육 일정 가져오기</h3><p>양식에 맞춰 엑셀에서 편집하고 UTF-8 CSV로 저장한 후 등록하세요. 동일 대표일정ID를 사용하면 세부 일정이 묶입니다.</p><div class="actions">'+btn("CSV 양식 다운로드","templateCsv()")+btn("CSV 파일 선택","document.getElementById(\'csv-file\').click()","primary")+'</div><input id="csv-file" type="file" accept=".csv,text/csv" hidden onchange="importCsv(this.files[0])"></section><section class="panel"><h3>교육 일정 내보내기</h3><p>대표 일정과 세부 일정, 성별 참여 인원 원자료를 엑셀에서 열 수 있는 CSV로 내보냅니다.</p>'+btn("전체 일정 CSV 다운로드","downloadCsv(true)","primary")+'</section><section class="panel"><h3>백업 및 복원</h3><p>학교·강사·프로그램·교육 일정·만족도 조사 결과를 모두 JSON 파일로 백업하고 같은 플랫폼에서 복원합니다.</p><div class="actions">'+btn("백업 다운로드","backup()")+btn("백업 파일 복원","document.getElementById(\'restore-file\').click()")+'</div><input id="restore-file" type="file" accept=".json" hidden onchange="restore(this.files[0])"></section><section class="panel"><h3>시범 자료 관리</h3><p>현재 입력한 데이터를 백업한 뒤 시범 데이터로 초기화하거나 빈 시스템에서 새롭게 시작할 수 있습니다.</p><div class="actions">'+btn("시범 자료 초기화","resetDemo()")+btn("전체 데이터 삭제","clearDemo()","danger")+'</div></section></div>'}
render();

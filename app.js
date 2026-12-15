const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const storeKey='studyflow-corporate-v1';
let data=JSON.parse(localStorage.getItem(storeKey)||'null')||{
 subjects:[{name:'Power Systems',goal:30,done:18,color:'#526de0'},{name:'Electrical Machines',goal:24,done:14,color:'#20a477'},{name:'Control Systems',goal:20,done:11,color:'#b18a3a'},{name:'Power Electronics',goal:18,done:8,color:'#8b60c8'}],
 tasks:[{id:1,date:'2026-12-15',time:'16:00',subject:'Power Systems',title:'Transmission line parameters',mins:60,status:'Upcoming'},{id:2,date:'2026-12-15',time:'17:15',subject:'Electrical Machines',title:'Transformer equivalent circuit',mins:45,status:'Upcoming'},{id:3,date:'2026-12-15',time:'18:15',subject:'Control Systems',title:'Block diagram reduction',mins:50,status:'Upcoming'},{id:4,date:'2026-12-14',time:'17:00',subject:'Power Electronics',title:'SCR characteristics revision',mins:45,status:'Missed'}],
 notes:[{name:'GATE Electrical - Formula Sheet',url:'https://drive.google.com/',subject:'Electrical Engineering'}],adminReview:false,adminRole:false,planMode:'AI fallback',streak:5
};
function save(){localStorage.setItem(storeKey,JSON.stringify(data))}
function toast(s){$('#toast').text(s);$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',2600)}
function pct(s){return Math.min(100,Math.round(s.done/s.goal*100))}
function header(title,desc,action=''){return `<div class="card-top"><div><h2 class="card-title">${title}</h2><p class="card-desc">${desc}</p></div>${action}</div>`}
function stat(title,val,foot,icon){return `<div class="card stat-card"><div class="stat-head">${title}<div class="stat-icon">${icon}</div></div><div class="stat-value">${val}</div><div class="stat-foot">${foot}</div></div>`}
function subjectRows(){return data.subjects.map(s=>`<div class="subject-row"><div class="subject-icon">${s.name.slice(0,2).toUpperCase()}</div><div class="subject-detail"><b>${s.name}</b><small>${s.done} / ${s.goal} planned hours</small><div class="bar" style="margin-top:8px"><i style="width:${pct(s)}%;background:${s.color}"></i></div></div><div class="subject-percent">${pct(s)}%</div></div>`).join('')}
function taskRows(){return data.tasks.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(t=>`<tr><td>${t.title}</td><td>${t.subject}</td><td>${t.date}</td><td>${t.time}</td><td>${t.mins} min</td><td><span class="status ${t.status==='Missed'?'pending':''}">${t.status}</span></td><td>${t.status==='Done'?'✓':`<button class="text-link" onclick="markTask(${t.id},'Done')">Complete</button> <button class="text-link" onclick="markTask(${t.id},'Missed')">Missed</button>`}</td></tr>`).join('')}

function overview() {
  return `
    <div class="grid stats">
      ${stat('WEEKLY STUDY HOURS', '18.5 h', '↑ 12% vs last week', '◷')}
      ${stat(
        'TASK COMPLETION',
        Math.round(
          data.tasks.filter(t => t.status === 'Done').length /
          Math.max(1, data.tasks.length) * 100
        ) + '%',
        'Tracked across all subjects',
        '✓'
      )}
      ${stat('CURRENT STREAK', data.streak + ' days', 'Keep the momentum going', '♨')}
      ${stat('PLAN STATUS', data.adminReview ? 'Admin approved' : 'AI fallback', 'Schedule is being monitored', '✦')}
    </div>

    <div class="grid section-grid">
      <div class="card">
        ${header(
          'Today’s schedule',
          'Your planned sessions and priority tasks',
          '<button class="text-link" onclick="goTab(\'tasks\')">View calendar →</button>'
        )}

        <div class="session">
          <div class="time">16:00</div>
          <div class="session-mark"></div>
          <div class="session-info">
            <b>Transmission line parameters</b>
            <small>Power Systems · 60 min</small>
          </div>
          <span class="status">Upcoming</span>
        </div>

        <div class="session">
          <div class="time">17:15</div>
          <div class="session-mark" style="background:#20a477"></div>
          <div class="session-info">
            <b>Transformer equivalent circuit</b>
            <small>Electrical Machines · 45 min</small>
          </div>
          <span class="status">Upcoming</span>
        </div>

        <div class="session">
          <div class="time">18:15</div>
          <div class="session-mark" style="background:#b18a3a"></div>
          <div class="session-info">
            <b>Block diagram reduction</b>
            <small>Control Systems · 50 min</small>
          </div>
          <span class="status pending">Priority</span>
        </div>

        <div class="notice">
          ✦ AI review: ${data.tasks.filter(t => t.status === 'Missed').length}
          missed session(s) detected. They will be moved into the next available study window.
        </div>
      </div>

      <div class="card">
        ${header('Subject performance', 'Progress toward your weekly study goals')}
        ${subjectRows()}
        <button class="secondary" onclick="goTab('subjects')">Manage subjects</button>
      </div>
    </div>
  `;
}
function planner(){return `<div class="card">${header('AI scheduling control','Plan generation, conflict handling and review workflow')}<div class="grid two-col"><div class="card"><div class="mini-label">SCHEDULING MODE</div><h2 class="card-title" style="margin:9px 0">Admin-first with AI fallback</h2><p class="card-desc">If an administrator reviews the proposed plan before the review deadline, the approved plan is used. If no admin review is recorded, the local planning engine automatically generates and reallocates sessions.</p><div class="notice"><b>Current state:</b> ${data.adminReview?'Admin reviewed and approved':'No admin review recorded · AI fallback active'}<br><b>Planner:</b> Rule-based adaptive scheduler (AI-ready integration point)</div><div class="form-row"><button class="primary" onclick="generatePlan()">✦ Generate / reallocate plan</button><button class="secondary" onclick="toggleReview()">${data.adminReview?'Reset admin review':'Simulate admin approval'}</button></div></div><div class="card"><div class="mini-label">PLANNING RULES</div><div class="progress-row"><div class="progress-meta"><b>Missed sessions</b><span>Auto-reschedule</span></div><div class="bar"><i style="width:100%;background:#20a477"></i></div></div><div class="progress-row"><div class="progress-meta"><b>Subject priority</b><span>Goal-based</span></div><div class="bar"><i style="width:80%"></i></div></div><div class="progress-row"><div class="progress-meta"><b>Sunday availability</b><span>Rest day</span></div><div class="bar"><i style="width:100%;background:#b18a3a"></i></div></div><p class="card-desc">This build uses a transparent rule-based planner. Connect a protected Gemini/AI backend to enable true AI recommendations.</p></div></div></div><div class="card" style="margin-top:16px">${header('Plan preview','All upcoming and rescheduled sessions')}<table class="table"><thead><tr><th>SESSION</th><th>SUBJECT</th><th>DATE</th><th>TIME</th><th>DURATION</th><th>STATUS</th></tr></thead><tbody>${data.tasks.map(t=>`<tr><td>${t.title}</td><td>${t.subject}</td><td>${t.date}</td><td>${t.time}</td><td>${t.mins} min</td><td><span class="status ${t.status==='Missed'?'pending':''}">${t.status}</span></td></tr>`).join('')}</tbody></table></div>`}
function subjects(){return `<div class="card">${header('Subjects & goals','Configure weekly study targets and track progress')}<div class="form-row"><input class="field" id="subjectName" placeholder="Subject name"><input class="field" id="subjectGoal" type="number" placeholder="Weekly goal (hours)"><button class="primary" onclick="addSubject()">+ Add subject</button></div>${subjectRows()}</div>`}
function tasks(){return `<div class="card">${header('Task management','Mark completed work or flag missed sessions')}<div class="form-row"><input class="field" id="taskTitle" placeholder="Study task"><select class="field" id="taskSubject">${data.subjects.map(s=>`<option>${s.name}</option>`).join('')}</select><input class="field" id="taskDate" type="date" value="2026-12-16"><input class="field" id="taskTime" type="time" value="16:00"><input class="field" id="taskMins" type="number" value="45" placeholder="Minutes"><button class="primary" onclick="addTask()">+ Add task</button></div><div style="overflow:auto"><table class="table"><thead><tr><th>TASK</th><th>SUBJECT</th><th>DATE</th><th>TIME</th><th>DURATION</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>${taskRows()}</tbody></table></div></div>`}
function library(){return `<div class="card">${header('Notes library','Attach Google Drive PDF links to your subjects')}<div class="form-row"><input class="field" id="noteName" placeholder="PDF / document title"><input class="field" id="noteUrl" placeholder="Google Drive share URL" style="flex:1"><input class="field" id="noteSubject" placeholder="Subject"><button class="primary" onclick="addNote()">+ Add resource</button></div><table class="table"><thead><tr><th>RESOURCE</th><th>SUBJECT</th><th>LINK</th></tr></thead><tbody>${data.notes.map(n=>`<tr><td>${n.name}</td><td>${n.subject}</td><td><a class="text-link" href="${n.url}" target="_blank" rel="noopener">Open Drive ↗</a></td></tr>`).join('')}</tbody></table><p class="card-desc">Upload PDFs to Google Drive, set sharing permissions, then paste the share link here. Direct Drive upload requires Google OAuth integration.</p></div>`}
function analytics(){let total=data.subjects.reduce((a,s)=>a+s.goal,0),done=data.subjects.reduce((a,s)=>a+s.done,0);return `<div class="grid stats">${stat('GOAL HOURS',total,'Weekly target','◎')}${stat('COMPLETED HOURS',done,'Subject tracked','✓')}${stat('OVERALL PROGRESS',Math.round(done/total*100)+'%','Goal completion','▥')}${stat('MISSED SESSIONS',data.tasks.filter(t=>t.status==='Missed').length,'Awaiting reallocation','↻')}</div><div class="card">${header('Performance by subject','Goal completion across your academic portfolio')}${subjectRows()}<div class="notice">Progress is calculated from the study hours logged for each subject. Mark a session complete to update your analytics.</div></div>`}
function admin(){return `<div class="admin-banner"><div class="card-top"><div><div class="eyebrow" style="color:#a9bde2">ADMINISTRATOR WORKSPACE</div><h2 class="card-title" style="color:white;font-size:19px;margin-top:8px">Academic oversight & plan approvals</h2><p>Review student schedules, approve plans, or allow the AI fallback scheduler to take control.</p></div><span class="status">● Monitoring active</span></div></div><div class="grid stats">${stat('REGISTERED USERS','01','Demo workspace','♙')}${stat('PLANS AWAITING REVIEW',data.adminReview?'0':'1','Review or allow fallback','◷')}${stat('MISSED SESSIONS',data.tasks.filter(t=>t.status==='Missed').length,'Requires schedule adjustment','↻')}${stat('CURRENT ROUTING',data.adminReview?'Admin plan':'AI fallback','Decision workflow','⚙')}</div><div class="card">${header('Review queue','Student plan review and approval controls')}<table class="table"><thead><tr><th>USER</th><th>PLAN</th><th>STATUS</th><th>FALLBACK</th><th>ADMIN ACTION</th></tr></thead><tbody><tr><td>Soham Pal · Demo</td><td>Weekly study schedule</td><td><span class="status ${data.adminReview?'':'pending'}">${data.adminReview?'Approved':'Awaiting review'}</span></td><td>${data.adminReview?'Paused':'Auto-enable if no review'}</td><td><button class="${data.adminReview?'secondary':'primary'}" onclick="toggleReview()">${data.adminReview?'Revoke approval':'Review & approve'}</button></td></tr></tbody></table><div class="notice" style="margin-top:15px"><b>Fallback policy:</b> Admin approval takes priority. If review is not completed by the configured deadline, the system runs its adaptive scheduler, rebalances missed sessions and labels the plan “AI fallback”. In this prototype, admin review is simulated locally; production admin roles and deadlines must be secured in Firebase rules / backend.</div></div>`}
const views={overview,planner,subjects,tasks,library,analytics,admin};const names={overview:'Overview',planner:'AI Study Planner',subjects:'Subjects & Goals',tasks:'Tasks & Calendar',library:'Notes Library',analytics:'Performance',admin:'Admin Console'};
function render(tab='overview'){$('#content').innerHTML=views[tab]();$('#pageTitle').textContent=names[tab];$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));}
window.goTab=tab=>render(tab);window.markTask=(id,status)=>{let t=data.tasks.find(x=>x.id===id);if(t){t.status=status;if(status==='Done'){let s=data.subjects.find(x=>x.name===t.subject);if(s)s.done+=t.mins/60;data.streak++;}save();render('tasks');toast('Task status updated and saved.')}};
window.addSubject=()=>{let n=$('#subjectName').value.trim(),g=Number($('#subjectGoal').value);if(!n||!g)return toast('Enter subject and weekly goal.');data.subjects.push({name:n,goal:g,done:0,color:'#526de0'});save();render('subjects');toast('Subject added.')}
window.addTask=()=>{let title=$('#taskTitle').value.trim();if(!title)return toast('Enter a task title.');data.tasks.push({id:Date.now(),date:$('#taskDate').value,time:$('#taskTime').value,subject:$('#taskSubject').value,title,mins:Number($('#taskMins').value)||45,status:'Upcoming'});save();render('tasks');toast('Task added to your plan.')}
window.addNote=()=>{let name=$('#noteName').value.trim(),url=$('#noteUrl').value.trim(),subject=$('#noteSubject').value.trim();if(!name||!url)return toast('Enter a title and Drive link.');data.notes.push({name,url,subject});save();render('library');toast('Resource saved to your library.')}
window.toggleReview=()=>{data.adminReview=!data.adminReview;save();render('admin');toast(data.adminReview?'Admin plan approved. AI fallback paused.':'Admin review cleared. AI fallback active.')}
window.generatePlan=()=>{let missed=data.tasks.filter(t=>t.status==='Missed');let date=new Date('2026-12-16T16:00:00');missed.forEach((t,i)=>{let d=new Date(date);d.setDate(d.getDate()+Math.floor(i/3));if(d.getDay()===0)d.setDate(d.getDate()+1);t.date=d.toISOString().slice(0,10);t.time=['16:00','17:00','18:00'][i%3];t.status='Rescheduled'});data.planMode=data.adminReview?'Admin approved plan':'AI fallback';save();render('planner');toast(data.adminReview?'Using administrator-approved plan.':'Missed sessions reallocated by AI fallback scheduler.')}
$('#nav').addEventListener('click',e=>{let b=e.target.closest('[data-tab]');if(b)render(b.dataset.tab)});$$('.sidebar [data-tab]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.tab)));$('#quickPlan').addEventListener('click',()=>{render('planner');generatePlan()});$('#logout').addEventListener('click',()=>toast('Demo sign-out. Add Firebase Auth for live accounts.'));
render();

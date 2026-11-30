/* Control DS / Portal ETE — cópia de apresentação sem conexão e sem dados reais.
   Usa o HTML/CSS/JS originais. Não conectar a serviços da escola. */
(function configureOfflineDemo(){
  "use strict";
  const USERNAME="apresentacao";
  const PASSWORD="ETECB2026";
  const DATA_KEY="ete_offline_apresentacao_dados_v1";
  const ATESTADOS_KEY="ete_offline_apresentacao_atestados_v1";
  const STUDENT_SEED_KEY="ete_offline_apresentacao_alunos_iniciais_v1";
  const NOTEBOOK_SEED_KEY="ete_offline_apresentacao_notebooks_iniciais_v1";
  // Cadastros totalmente inventados, exclusivos da apresentação.
  // IDs estáveis impedem duplicações; não há CPF, matrícula ou dados reais.
  const DEMO_STUDENTS=[
    {id:"demo-student-01",name:"Ana Clara Silva",className:"1°A",course:"DS",useCount:0,lastUsed:""},
    {id:"demo-student-02",name:"Bruno Henrique Lima",className:"1°B",course:"DS",useCount:0,lastUsed:""},
    {id:"demo-student-03",name:"Camila Oliveira",className:"2°A",course:"DS",useCount:0,lastUsed:""},
    {id:"demo-student-04",name:"Daniel Costa",className:"2°B",course:"DS",useCount:0,lastUsed:""},
    {id:"demo-student-05",name:"Eduarda Martins",className:"1°A",course:"EDF",useCount:0,lastUsed:""},
    {id:"demo-student-06",name:"Felipe Almeida",className:"2°B",course:"EDF",useCount:0,lastUsed:""},
    {id:"demo-student-07",name:"Gabriela Souza",className:"3°A",course:"EDF",useCount:0,lastUsed:""},
    {id:"demo-student-08",name:"Henrique Ribeiro",className:"3°",course:"GTU",useCount:0,lastUsed:""}
  ];
  // Estes notebooks aparecem na aba Computadores porque a aplicação original
  // constrói os cartões a partir de pedidos com código de equipamento.
  // Todos os códigos e estudantes são exclusivamente demonstrativos.
  const DEMO_NOTEBOOKS=[
    {id:"demo-notebook-01",code:"9001",studentId:"demo-student-01",student:"Ana Clara Silva",studentClass:"1°A",studentCourse:"DS",status:"use",startTime:"07:30",endTime:"16:40"},
    {id:"demo-notebook-02",code:"9002",studentId:"demo-student-03",student:"Camila Oliveira",studentClass:"2°A",studentCourse:"DS",status:"use",startTime:"07:30",endTime:"16:40"},
    {id:"demo-notebook-03",code:"9003",studentId:"demo-student-05",student:"Eduarda Martins",studentClass:"1°A",studentCourse:"EDF",status:"done",startTime:"08:20",endTime:"09:10"},
    {id:"demo-notebook-04",code:"9004",studentId:"demo-student-06",student:"Felipe Almeida",studentClass:"2°B",studentCourse:"EDF",status:"done",startTime:"09:30",endTime:"10:20"},
    {id:"demo-notebook-05",code:"9005",studentId:"demo-student-08",student:"Henrique Ribeiro",studentClass:"3°",studentCourse:"GTU",status:"done",startTime:"10:20",endTime:"11:10"}
  ];
  let stateMemory={requests:[],students:[],permissions:[],history:[],deletedRequestIds:[],historyClearedAt:""};
  let atestadosMemory=[];
  const freshState=()=>({requests:[],students:[],permissions:[],history:[],deletedRequestIds:[],historyClearedAt:""});

  function readJSON(key,fallback){
    try { const raw=localStorage.getItem(key); return raw?JSON.parse(raw):fallback; }
    catch(_){ return fallback; }
  }
  function writeJSON(key,value){
    try { localStorage.setItem(key,JSON.stringify(value)); } catch(_){}
  }

  // Reuse the genuine application forms and renderers, but never read any
  // operational cache or connect to the school's production database.
  loadLocalSharedState=function(){
    stateMemory=readJSON(DATA_KEY,stateMemory);
    if(!stateMemory || typeof stateMemory!=="object")stateMemory=freshState();
    if(!Array.isArray(stateMemory.students))stateMemory.students=[];
    // Adiciona exemplos uma única vez, sem apagar cadastros já criados.
    // Se um aluno fictício for removido depois, não volta ao recarregar.
    if(!readJSON(STUDENT_SEED_KEY,false)){
      const savedIds=new Set(stateMemory.students.map(student=>String(student.id)));
      for(const student of DEMO_STUDENTS){
        if(!savedIds.has(student.id))stateMemory.students.push({...student});
      }
      writeJSON(DATA_KEY,stateMemory);
      writeJSON(STUDENT_SEED_KEY,true);
    }
    if(!Array.isArray(stateMemory.requests))stateMemory.requests=[];
    if(!readJSON(NOTEBOOK_SEED_KEY,false)){
      const savedIds=new Set(stateMemory.requests.map(item=>String(item.id)));
      const removedIds=new Set((stateMemory.deletedRequestIds||[]).map(String));
      // A data é a de acesso para os exemplos aparecerem também na Visão geral.
      const day=recifeDateKey();
      const now=nowISO();
      for(const example of DEMO_NOTEBOOKS){
        if(savedIds.has(example.id)||removedIds.has(example.id))continue;
        stateMemory.requests.push({
          ...example,studentName:example.student,
          room:example.studentClass+" "+example.studentCourse,
          dateKey:day,period:"Horário definido",
          time:example.startTime+"–"+example.endTime,
          reason:"Exemplo fictício para apresentação offline",
          requestedBy:"adm",requestedByLabel:"Apresentação",
          createdAt:now,updatedAt:now,
          pickedAt:now,returnedAt:example.status==="done"?now:"",
          passwordHash:"",demoNotebook:true
        });
      }
      writeJSON(DATA_KEY,stateMemory);
      writeJSON(NOTEBOOK_SEED_KEY,true);
    }
    return normalizeSharedState(stateMemory);
  };
  persistLocalShared=function(){
    if(!appReady)return;
    stateMemory=makeSharedState();
    writeJSON(DATA_KEY,stateMemory);
  };
  scheduleSharedPersist=function(){ persistLocalShared(); };
  pushRemoteState=async function(){ persistLocalShared(); return true; };
  loadRemoteShared=async function(){
    applySharedState(loadLocalSharedState());
    offlineSyncState("online");
  };
  subscribeRemote=function(){};

  function offlineSyncState(state){
    const pill=document.getElementById("syncPill");
    const side=document.getElementById("sideSyncText");
    const label=document.getElementById("sideSyncLabel");
    if(pill){
      pill.classList.remove("error","online");
      if(state==="online") pill.classList.add("online");
      pill.textContent=state==="login"?"Aguardando acesso":"Modo offline";
      pill.dataset.syncState=state;
    }
    if(side) side.textContent="Dados de apresentação guardados somente neste navegador. Sem conexão com a escola.";
    if(label) label.textContent="Demonstração offline";
    document.body.dataset.eteSync=state;
  }
  setSyncState=offlineSyncState;

  // The password is a demonstration gate, not production authentication.
  async function enterOfflineDemo(){
    const role={username:"adm",displayName:"Apresentação",role:"adm",roleLabel:"Administrador"};
    setCurrentUser(role);
    unlockApp();
    await loadRemoteShared();
    return {data:{user:{id:"offline-demo",email:"offline@local.invalid"}}};
  }
  loginWithCredentials=async function(username,password){
    if(String(username||"").trim().toLowerCase()!==USERNAME||password!==PASSWORD)
      throw new Error("Credenciais da demonstração incorretas.");
    return enterOfflineDemo();
  };
  const quickEntry=document.getElementById("offlineGuestEntry");
  if(quickEntry){
    quickEntry.addEventListener("click",async function(){
      quickEntry.disabled=true;
      try { await enterOfflineDemo(); }
      catch(err){showLoginError("Não foi possível iniciar a demonstração offline.");console.error(err);}
      finally {quickEntry.disabled=false;}
    });
  }
  forceFreshLogin=async function(){
    currentUser=null;
    appReady=false;
    setAuthLocked(true);
    const u=document.getElementById("loginUsername"),p=document.getElementById("loginPassword");
    if(u)u.value="";
    if(p)p.value="";
    offlineSyncState("login");
  };
  logoutApp=async function(){
    currentUser=null;
    appReady=false;
    setAuthLocked(true);
    const p=document.getElementById("loginPassword");
    if(p)p.value="";
    offlineSyncState("login");
  };
  clearHistoryWithPassword=async function(password){
    if(!canClearHistory())throw new Error("Seu perfil não pode apagar o histórico.");
    if(password!==PASSWORD)throw new Error("Senha incorreta.");
    const count=history.length;
    history=[];
    historyClearedAt=nowISO();
    persistLocalShared();
    renderHistory();
    return {removed:count,preview:false};
  };
  // Save logic in the original app does not persist all mutations itself:
  // capture application renders and save snapshots without networking.
  const originalRender=render;
  render=function(){originalRender(); if(appReady && !applyingRemote)persistLocalShared();};

  atestadosMemory=readJSON(ATESTADOS_KEY,[]);
  if(!Array.isArray(atestadosMemory)) atestadosMemory=[];
  function atestadosQuery(){
    let kind="select",rowId="";
    const query={
      select(){kind="select";return this;},
      order(){return this;},
      delete(){kind="delete";return this;},
      eq(field,value){if(field==="id")rowId=String(value);return this;},
      async insert(row){
        const payload={...row,id:"demo-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),created_at:new Date().toISOString()};
        atestadosMemory.unshift(payload);
        writeJSON(ATESTADOS_KEY,atestadosMemory);
        return {data:[payload],error:null};
      },
      then(resolve,reject){
        if(kind==="delete"){
          atestadosMemory=atestadosMemory.filter(x=>String(x.id)!==rowId);
          writeJSON(ATESTADOS_KEY,atestadosMemory);
          return Promise.resolve({data:null,error:null}).then(resolve,reject);
        }
        return Promise.resolve({data:[...atestadosMemory],error:null}).then(resolve,reject);
      }
    };
    return query;
  }
  // Atestados module continues to use its original UI and its original CRUD
  // calls against a local compatible adapter, never the live database.
  sb={
    auth:{
      getSession:async()=>({data:{session:{access_token:"offline-presentation"}}}),
      getUser:async()=>({data:{user:{id:"offline-demo"}}}),
      signOut:async()=>({error:null})
    },
    from(table){
      if(table==="ete_atestados_justified_absences")return atestadosQuery();
      return {select(){return this;},order(){return Promise.resolve({data:[],error:null});}};
    },
    removeChannel(){},
    rpc:async()=>({data:null,error:{message:"Operação disponível somente na versão online."}})
  };
  // Do not let real-school credentials/services be inherited from config.
  if(window.ETE_CONFIG){
    window.ETE_CONFIG.supabaseUrl="";
    window.ETE_CONFIG.supabasePublishableKey="";
    window.ETE_CONFIG.authEmails={};
  }

  // Compatibility with the enhanced controls of the current online UI:
  // their RPC names are handled locally, never forwarded to the school.
  window.v46Rpc=async function(name,args={}){
    const key=id=>String(id||"");
    const studentById=id=>students.find(x=>key(x.id)===key(id));
    const groupFor=s=>({className:s?.className||"1°A",course:s?.course||"DS"});
    let result=null;
    if(name==="ete_create_request_v3"||name==="ete_create_request"||name==="ete_create_request_v2"){
      const st=studentById(args.p_student_id);
      const nameText=st?.name||args.p_student_name||"Aluno de demonstração";
      const group=st?groupFor(st):{className:args.p_student_class||"1°A",course:args.p_student_course||"DS"};
      const start=args.p_start_time||"07:30",end=args.p_end_time||"08:20";
      const record=normalizeRequest({
        id:"demo-r-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),
        student:nameText,studentName:nameText,studentId:st?.id||null,
        studentClass:group.className,studentCourse:group.course,
        room:group.className+" "+group.course,reason:args.p_reason||"Demonstração",
        startTime:start,endTime:end,dateKey:args.p_date_key||recifeDateKey(),
        status:"wait",requestedBy:"adm",requestedByLabel:"Apresentação",
        createdAt:nowISO(),updatedAt:nowISO()
      });
      data.unshift(record);
      log("Pedido criado para "+record.student,record.room+" · "+record.time,"request");
      result=record;
    } else if(name==="ete_create_permission"||name==="ete_create_permission_v2"){
      const st=studentById(args.p_student_id);
      const record=normalizePermission({
        id:"demo-p-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),
        student:st?.name||args.p_student||"Aluno de demonstração",
        className:st?st.className+" "+st.course:args.p_class_name||"1°A DS",
        interval:args.p_interval||"morning",reason:args.p_reason||"Demonstração",
        createdAt:nowISO(),updatedAt:nowISO()
      });
      permissions.unshift(record);
      log("Permissão registrada para "+record.student,record.className,"system");
      result=record;
    } else if(name==="ete_delete_request"||name==="ete_cancel_waiting_request"){
      const id=key(args.p_request_id);
      const item=data.find(x=>key(x.id)===id);
      if(item&&["use","late"].includes(item.status))throw new Error("request_in_use");
      data=data.filter(x=>key(x.id)!==id);
      deletedRequestIds.push(id);
      log("Pedido excluído",item?.student||"Demonstração","system");
      result=true;
    } else if(name==="ete_delete_student"){
      const id=key(args.p_student_id);
      const item=studentById(id);
      students=students.filter(x=>key(x.id)!==id);
      data=data.filter(x=>key(x.studentId)!==id);
      if(item)log("Cadastro excluído",item.name,"system");
      result=true;
    } else if(name==="ete_delete_permission"){
      const id=key(args.p_permission_id);
      permissions=permissions.filter(x=>key(x.id)!==id);
      result=true;
    } else if(name==="ete_cancel_permission"){
      const item=permissions.find(x=>key(x.id)===key(args.p_permission_id));
      if(item){item.active=false;item.restoreUntil=Date.now()+300000;}
      result=true;
    } else if(name==="ete_restore_permission"){
      const item=permissions.find(x=>key(x.id)===key(args.p_permission_id));
      if(item){item.active=true;item.restoreUntil=0;}
      result=true;
    } else if(name==="ete_return_request"){
      const item=data.find(x=>key(x.id)===key(args.p_request_id));
      if(item){item.status="done";item.returnedAt=nowISO();}
      result=item||null;
    } else if(name==="ete_pickup_request_v2"||name==="ete_pickup_request_v3"){
      const item=data.find(x=>key(x.id)===key(args.p_request_id));
      if(!item)throw new Error("request_not_found");
      const code=String(args.p_code||"5025").trim().toUpperCase();
      if(!/^(?:\d{4}|\d{6}|[A-Z0-9]{9})$/.test(code))throw new Error("invalid_code");
      item.status="use";item.code=code;item.pickedAt=nowISO();
      result={ok:true,request:item};
    } else if(name==="ete_clear_student_history"){
      const id=key(args.p_student_id);
      const nameText=studentById(id)?.name||"";
      const before=history.length;
      history=history.filter(x=>key(x.studentId)!==id&&!String(x.text||"").includes(nameText));
      const st=studentById(id);
      if(st){st.useCount=0;st.lastUsed="";}
      result=before-history.length;
    } else {
      throw new Error("Esta ação administrativa depende da versão online: "+name);
    }
    render();
    persistLocalShared();
    return result;
  };
  window.v46PickupRpc=async function(args){return window.v46Rpc("ete_pickup_request_v2",args);};
  window.v46LoadData=async function(){await loadRemoteShared();};
  window.v46Subscribe=function(){};
  initSupabase=function(){return sb;};

  // Make the demo nature explicit without touching the established layout.
  const note=document.querySelector("#loginGate .login-note");
  if(note)note.textContent="Demonstração offline: exige uma senha própria. Nenhum dado da escola será carregado ou enviado. A sessão é encerrada ao atualizar.";
  const p=document.querySelector("#loginGate .login-card > p");
  if(p)p.textContent="Entre com a conta de apresentação. Esta cópia não se conecta à escola.";
  offlineSyncState("login");
})();

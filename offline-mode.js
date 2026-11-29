/* Control DS / Portal ETE — cópia de apresentação sem conexão e sem dados reais.
   Usa o HTML/CSS/JS originais. Não conectar a serviços da escola. */
(function configureOfflineDemo(){
  "use strict";
  const USERNAME="apresentacao";
  const PASSWORD="ETECB2026";
  const DATA_KEY="ete_offline_apresentacao_dados_v1";
  const ATESTADOS_KEY="ete_offline_apresentacao_atestados_v1";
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
  loginWithCredentials=async function(username,password){
    if(String(username||"").trim().toLowerCase()!==USERNAME||password!==PASSWORD)
      throw new Error("Credenciais da demonstração incorretas.");
    const role={username:"adm",displayName:"Apresentação",role:"adm",roleLabel:"Administrador"};
    setCurrentUser(role);
    unlockApp();
    await loadRemoteShared();
    return {data:{user:{id:"offline-demo",email:"offline@local.invalid"}}};
  };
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

  // Make the demo nature explicit without touching the established layout.
  const note=document.querySelector("#loginGate .login-note");
  if(note)note.textContent="Demonstração offline: exige uma senha própria. Nenhum dado da escola será carregado ou enviado. A sessão é encerrada ao atualizar.";
  const p=document.querySelector("#loginGate .login-card > p");
  if(p)p.textContent="Entre com a conta de apresentação. Esta cópia não se conecta à escola.";
  offlineSyncState("login");
})();

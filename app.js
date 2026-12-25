'use strict';
const $=id=>document.getElementById(id), view=$('view');
let schema=[],groups=[],remoteStatus=[],summary={},tasks=[],tab='overview',busy=false;
let demoMode=false, pdmUiUrl='', terminalUrl='', terminalLabel='', terminalHint='', terminalLoginMode=false, nativeWorkspace=false;

// UI translations are separate from API data and use exact string keys.
const EN = Object.freeze({
  "メモリ": "Memory",
  "ストレージ": "Storage",
  "詳細": "Details",
  "状態": "Status",
  "ネットワーク": "Network",
  "更新情報": "Updates",
  "履歴": "History",
  "設定": "Configuration",
  "スナップショット": "Snapshots",
  "操作設定": "Edit configuration",
  "移行": "Migrate",
  "スナップショット作成": "Create snapshot",
  "シャットダウン": "Shut down",
  "再起動": "Reboot",
  "起動": "Start",
  "容量": "Capacity",
  "使用履歴": "Usage history",
  "取得できる項目がありません": "No entries available",
  "開始": "Start time",
  "ノード": "Node",
  "タスク": "Tasks",
  "対象": "Target",
  "結果": "Result",
  "リモート": "Remote",
  "最終収集": "Last collected",
  "取得できる接続情報がありません": "No connection information available",
  "リソース": "Resource",
  "操作": "Actions",
  "詳細 ▸": "Details ▸",
  "閉じる": "Close",
  "戻る": "Back",
  "該当するリソースがありません": "No matching resources",
  "名前・ID・ホストで検索": "Search by name, ID or host",
  "ゲスト検索": "Search guests",
  "概要": "Overview",
  "ホスト一覧": "Hosts",
  "PBSサーバー": "PBS servers",
  "PVEストレージ": "PVE storage",
  "PBSデータストア": "PBS datastores",
  " 登録": " registrations",
  "共有は1件として集計": "Shared storage counted once",
  "共有": "Shared",
  "接続ノード": "Connected nodes",
  " ノード": " nodes",
  "状態混在": "Mixed status",
  "容量の参照元": "Capacity reported by",
  "データストア数": "Datastore count",
  "仮想化ホスト": "PVE nodes",
  "VM / LXC 一覧": "VM / LXC list",
  "ストレージ / PBS": "Storage / PBS",
  "タスク履歴": "Task history",
  "詳細操作": "Advanced actions",
  "管理リモート": "Managed remotes",
  " 正常": " healthy",
  "ホスト": "Hosts",
  " オンライン": " online",
  " 稼働": " running",
  "PBSを含む": "Including PBS",
  "接続状態": "Connection status",
  "最近のタスク": "Recent tasks",
  "ホスト一覧 (": "Hosts (",
  "ゲスト一覧 (": "Guests (",
  "ストレージ / PBS (": "Storage / PBS (",
  "バックアップタスク": "Backup tasks",
  "最新タスク（最大50件）": "Latest tasks (up to 50)",
  "更新候補の一覧": "Available updates",
  "ライトテーマに変更": "Switch to light theme",
  "ダークテーマに変更": "Switch to dark theme",
  "接続状態取得失敗: ": "Failed to fetch connection status: ",
  "タスク取得失敗: ": "Failed to fetch tasks: ",
  "最終更新 ": "Last updated ",
  " · 模擬データ": " · Demo data",
  " · PDMライブデータ": " · Live PDM data",
  "DEMO / 模擬データ": "DEMO / Sample data",
  "PDM 接続中": "PDM connected",
  "セッションが切れました。再ログインしてください": "Session expired. Please sign in again.",
  "未接続": "Disconnected",
  "認証中…": "Signing in…",
  "直近1時間のメトリクス": "Metrics for the past hour",
  "確認なしのリクエストが拒否されませんでした": "Request without confirmation was not rejected",
  "操作をPDMに送信しました。タスクの完了を確認してください。": "Operation submitted to PDM. Check the task for completion.",
  "操作を検索 (snapshot, migrate, config…)": "Search operations (snapshot, migrate, config…)",
  "操作が見つかりません": "No matching operation",
  "取得": "Fetch",
  "操作を確認": "Confirm action",
  "API詳細操作": "Advanced API actions",
  "PDMが提供する管理機能を、現在のアカウント権限で実行できます。変更系は対象確認が必要です。アカウント・リモート認証・端末コンソールは公式PDMをご利用ください。": "Run PDM management operations with your current account permissions. Changes require confirmation. Use the official PDM interface for account administration, remote authentication and terminal consoles.",
  "操作結果": "Action result",
  "配色を切り替え": "Switch theme",
  "ログアウト": "Sign out",
  "ログイン": "Sign in",
  "PDM認証": "PDM authentication",
  "Proxmox Datacenter Managerのアカウントを使用してください。": "Use your Proxmox Datacenter Manager account.",
  "ユーザー名": "Username",
  "パスワード": "Password",
  "接続範囲: Private HTTPS": "Connection scope: Private HTTPS",
  "認証情報は保存しません。": "Credentials are not stored.",
  "公式 PDM": "Official PDM",
  "接続を確認しています…": "Checking connection…",
  "↻ 更新": "↻ Refresh",
  "操作対象を選択": "Select a resource",
  "詳細・操作": "Details / Actions",
  "更新": "Refresh",
  "操作メニュー": "Actions menu",
  "ライト／ダーク": "Light / dark theme",
  "公式PDM ↗": "Official PDM ↗",
  "リソース操作": "Resource actions",
  "操作の確認": "Confirm action",
  "対象と操作を確認してください。実際のサーバーに変更が反映されます。": "Check the target and action. Changes will affect the actual server.",
  "対象と操作を確認してください。模擬データにのみ変更が反映されます。": "Check the target and action. Only synthetic demo data will change.",
  "キャンセル": "Cancel",
  "実行する": "Execute",
  "言語": "Language",
  "この操作は専用画面では未対応です": "This operation is not supported by the console.",
  "パラメーターはオブジェクトで入力してください": "Parameters must be an object.",
  "未定義のパラメーターがあります": "One or more parameters are undefined.",
  "パラメーターが大きすぎます": "Parameters are too large.",
  "ログインが必要です": "Authentication required.",
  "処理できませんでした": "Unable to process the request.",
  "不正なリクエスト元": "Invalid request origin.",
  "ユーザー名（例 root@pam）とパスワードを確認してください": "Check the username (e.g. root@pam) and password.",
  "ログイン試行が多すぎます。1分後に再試行してください": "Too many sign-in attempts. Try again in one minute.",
  "PDM認証に失敗しました": "PDM authentication failed.",
  "PDMの二段階認証が必要です。公式PDMをご利用ください": "PDM requires two-factor authentication. Use the official PDM interface.",
  "PDMの認証応答を処理できませんでした": "Unable to process the PDM authentication response.",
  "PDMのリソース閲覧権限を確認してください": "Check PDM resource-view permissions.",
  "セッション上限": "Session limit reached.",
  "対象と操作の確認が必要です": "Confirm the target and action.",
  "操作できませんでした": "Operation failed.",
  "PDMとの通信に失敗しました。時間をおいて再試行してください": "Communication with PDM failed. Try again later.",
  "DEMO: ログイン情報を入力しないでください": "DEMO: Do not enter login credentials.",
  "DEMO: 操作確認": "DEMO: Confirm action",
  "模擬操作が完了しました。実環境には変更されません。": "Demo action completed. No live resources were changed.",
  "コンソール": "Console",
  "ホストシェル": "Host shell",
  "PBSシェル": "PBS shell",
  "LXCターミナル": "LXC terminal",
  "VMシリアルコンソール": "VM serial console",
  "VM画面 (noVNC)": "VM display (noVNC)",
  "公式PDMにログイン": "Sign in to PDM",
  "再接続": "Reconnect",
  "別タブ": "New tab",
  "これは模擬コンソールです。実環境への接続やコマンド実行はありません。": "This is a simulated console. No live resources are accessed and no commands are executed.",
  "公式PDMにログインしてから再接続してください。権限は公式PDMに従います。": "Sign in to the official PDM, then reconnect. PDM enforces your permissions.",
  "VMのシリアルコンソールにはゲストのシリアルポート設定が必要です。": "A serial console requires a serial port configured on the VM.",
  "標準PDMのURLが設定されていません。": "The native PDM URL is not configured.",
  "この対象のコンソールは使用できません。": "The console is unavailable for this resource.",
  "接続対象": "Target",
  "模擬コンソール": "Demo console",
  "PMC内でPDMにログイン": "Sign in to PDM here",
  "公式PDMログイン": "Official PDM sign-in",
  "ターミナルに戻る": "Return to terminal",
  "公式PDMのログインが完了したら、下の「ターミナルに戻る」を押してください。": "After signing in to the official PDM, tap Return to terminal below.",
  "模擬ログイン画面です。認証情報は入力しないでください。": "Simulated sign-in screen. Do not enter credentials.",
  "公式PDMへログインが必要な場合は、下のボタンでPMC内にログイン画面を表示できます。権限は公式PDMに従います。": "If sign-in is required, open the official PDM login here using the button below. PDM enforces your permissions.",
  "PMC内で公式PDM": "Official PDM workspace",
  "公式PDM管理画面": "Official PDM administration",
  "この画面は公式PDMです。PMC内で認証・権限・リモート登録などの管理を続けられます。必要に応じて公式PDMにログインしてください。": "This is the official PDM interface. Continue managing authentication, permissions, remotes and other settings inside PMC. Sign in to PDM if required.",
  "これは模擬管理画面です。実環境への接続はありません。": "This is a simulated administration workspace. No live PDM is accessed.",
  "再読み込み": "Reload",
  "PMCへ戻る": "Return to PMC",
  "高度な管理・認証設定にはPMC内の公式PDM管理画面も使用できます。": "For advanced administration and authentication settings, open the official PDM workspace inside PMC.",
  "対応API操作": "Supported API operations",
  "すべての操作": "All operations",
  "操作カテゴリ": "Operation category",
  "操作を選択": "Select operation",
  "読み取り": "Read",
  "変更操作": "Change",
  "アクセス・権限": "Access and permissions",
  "PDM本体": "PDM system",
  "更新・パッケージ": "Updates and packages",
  "バックアップ・PBS": "Backup and PBS",
  "ネットワーク・FW": "Network and firewall",
  "クラスタ・管理リモート": "Clusters and remotes",
  "ビュー・フォルダ": "Views and folders",
  "ゲスト・一括操作": "Guests and bulk actions",
  "ホスト操作": "Host operations",
  "タスク・ログ": "Tasks and logs",
  "その他": "Other",
  "JSON形式で入力": "Enter JSON",
  "更新一覧": "Available updates",
  "更新情報を取得": "Refresh update metadata",
  "ホスト電源操作": "Host power action",
  "別クラスタへ移行": "Migrate across remotes",
  "保留中の設定": "Pending configuration",
  "ファイアウォール": "Firewall",
  "一時停止": "Suspend",
  "再開": "Resume",
  "強制停止": "Force stop",
  "バックアップ一覧": "Backup snapshots",
  "名前空間": "Namespaces",
  "操作と対象・入力値を確認してください。停止・移行・削除などはサービスに影響する可能性があります。": "Review the operation, target and values. Shutdown, migration, deletion and other changes may affect services.",
  "更新情報の確認とホスト管理": "Updates and host administration",
  "自動更新 10秒": "Auto-refresh 10s",
  "自動更新一時停止": "Auto-refresh paused",
  "更新に失敗しました": "Refresh failed"
});
let language = /^ja(?:-|$)/i.test(navigator.language || '') ? 'ja' : 'en';
try {const saved=localStorage.getItem('pdm-mobile-console-language');if(saved==='ja'||saved==='en')language=saved}catch(e){}
const tr=s=>language==='en'&&Object.prototype.hasOwnProperty.call(EN,s)?EN[s]:s;
const locale=()=>language==='ja'?'ja-JP':'en-US';
function localizeError(s){
 if(language!=='en'||typeof s!=='string')return s;
 if(Object.prototype.hasOwnProperty.call(EN,s))return EN[s];
 const invalid=s.match(/^対象 (.+) が無効です$/);if(invalid)return 'Invalid target: '+invalid[1];
 if(s.startsWith('DEMO: '))return 'DEMO: '+localizeError(s.slice(6));
 if(s.startsWith('PDM API: '))return 'PDM API: '+localizeError(s.slice(9));
 return s;
}
let lastUpdated=null,connected=false,guestSearch='',pendingInteraction=0;
const AUTO_REFRESH_MS=10000;
const MONITOR_TABS=new Set(['overview','hosts','guests','storage','tasks']);
function canAutoRefresh(state){
 return state.visible&&state.loggedIn&&MONITOR_TABS.has(state.tab)&&!state.modal&&!state.detail&&!state.editing&&!state.pending;
}
function monitorViewAvailable(){
 const selected=$('selected-resource'),active=document.activeElement;
 return canAutoRefresh({visible:!document.hidden,loggedIn:!$('console').hidden,tab,modal:!!document.querySelector('dialog[open]'),detail:!!$('detail')||!!(selected&&!selected.hidden),editing:!!active?.matches('input,select,textarea,[contenteditable=true]'),pending:pendingInteraction>0});
}
const staticText=[],staticAria=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){const n=walker.currentNode,key=n.nodeValue.trim();if(Object.prototype.hasOwnProperty.call(EN,key))staticText.push([n,key]);}
document.querySelectorAll('[aria-label]').forEach(el=>{const key=el.getAttribute('aria-label');if(Object.prototype.hasOwnProperty.call(EN,key))staticAria.push([el,key]);});
function updateConnectionText(){
 $('connection').textContent=connected?(demoMode?tr('DEMO / 模擬データ'):tr('PDM 接続中')):tr('未接続');
 const stamp=lastUpdated?tr('最終更新 ')+lastUpdated.toLocaleString(locale())+(demoMode?tr(' · 模擬データ'):tr(' · PDMライブデータ')):tr('接続を確認しています…');
 $('last').textContent=stamp+(!$('console').hidden?' · '+tr(monitorViewAvailable()?'自動更新 10秒':'自動更新一時停止'):'');
}
function applyLanguage(){
 document.documentElement.lang=language;
 for(const [n,key] of staticText)n.nodeValue=tr(key);
 for(const [el,key] of staticAria)el.setAttribute('aria-label',tr(key));
 document.querySelectorAll('[data-language]').forEach(sel=>sel.value=language);
 $('theme').setAttribute('aria-label',tr(document.documentElement.dataset.theme==='dark'?'ライトテーマに変更':'ダークテーマに変更'));
 updateConnectionText();
}
function chooseLanguage(value){
 if(value!=='ja'&&value!=='en')return;
 language=value;
 try{localStorage.setItem('pdm-mobile-console-language',language)}catch(e){}
 closeSheets();error('');$('login-error').textContent='';
 applyLanguage();
 if(!$('console').hidden)render();
}
document.querySelectorAll('[data-language]').forEach(sel=>sel.addEventListener('change',()=>chooseLanguage(sel.value)));

const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e};
const add=(a,...b)=>{a.append(...b);return a};
const button=(text,fn,cls)=>{const b=elem('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
const number=x=>Number.isFinite(Number(x))?Number(x):0;
const size=x=>{if(x===undefined||x===null)return '—';let v=number(x),i=0;const u=['B','KiB','MiB','GiB','TiB','PiB'];while(v>=1024&&i<u.length-1){v/=1024;i++}return v.toFixed(i>1?1:0)+' '+u[i]};
const pct=(x,max=1)=>max>0?Math.max(0,Math.min(100,number(x)/max*100)):0;
const badge=s=>elem('span',s||'Unknown','pill '+(/^(running|online|good|ok|available|active)$/i.test(s)?'good':/error|offline|failed/i.test(s)?'bad':''));
function bar(label,value,caption){const outer=elem('div'),row=elem('div',undefined,'row'),b=elem('div',undefined,'bar'+(value>85?' high':''));const fill=elem('span');fill.style.width=value+'%'; // CSP permits CSSOM assignment
add(row,elem('span',label,'label'),elem('span',caption,'muted'));add(b,fill);add(outer,row,b);return outer}
function error(msg){$('alert').textContent=msg||'';$('alert').hidden=!msg;const sheet=$('resource-sheet');if(sheet&&sheet.open){let line=$('sheet-error');if(line)line.remove();if(msg){line=elem('div',msg,'notice');line.id='sheet-error';$('resource-sheet-body').prepend(line)}}}
async function call(path,body){const options=body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-Console-Request':'1'},body:JSON.stringify(body)};const res=await fetch(path,options);const data=await res.json();if(!res.ok){const e=new Error(localizeError(data.error)||'HTTP '+res.status);e.status=res.status;e.extra=data;throw e}return data}
async function api(op,params={},confirm){return (await call('/api',{operation:op,params,confirm})).data}
function all(){return groups.flatMap(g=>(g.resources||[]).map(r=>({...r,remote:g.remote})))}
const kind=r=>(r.type||r['instance-type']||(r.vmid?(String(r.id).includes('lxc')?'pve-lxc':'pve-qemu'):r.storage?'pve-storage':r.maxcpu!==undefined?(r.remote==='pbs'?'pbs-node':'pve-node'):r.remote==='pbs'&&r.maxdisk!==undefined?'pbs-datastore':'')).toLowerCase();
const guest=r=>['qemu','lxc','pve-qemu','pve-lxc'].includes(kind(r))||!!r.vmid;
const pbsNode=r=>kind(r)==='pbs-node'||(kind(r)==='node'&&r.remote==='pbs');
const host=r=>['node','pve-node'].includes(kind(r))&&!pbsNode(r);
const pveStorage=r=>['storage','pve-storage'].includes(kind(r));
const pbsDatastore=r=>['datastore','pbs-datastore'].includes(kind(r));
const store=r=>pveStorage(r)||pbsDatastore(r);
const isShared=r=>r.shared===true||r.shared===1||r.shared==='1';
function storageStatus(r){return r.error?'error':r.status||(pbsDatastore(r)?'online':'unknown')}
function groupStorage(rows){
 const shared=new Map(),result=[];
 for(const r of rows.filter(pveStorage)){
  const id=r.storage||r.name;
  if(!isShared(r)||!r.remote||!id){result.push(r);continue}
  const key=JSON.stringify([r.remote,id]);let group=shared.get(key);
  if(!group){group={...r,id:'shared:'+id,node:undefined,storageNodes:[]};shared.set(key,group);result.push(group)}
  group.storageNodes.push(r);
 }
 for(const group of shared.values()){
  const nodes=group.storageNodes;
  const statuses=new Set(nodes.map(storageStatus));
  group.status=statuses.size===1?storageStatus(nodes[0]):'mixed';
  group.error=undefined;
  const capacity=nodes.find(n=>Number(n.maxdisk)>0&&Number.isFinite(Number(n.disk))&&n.disk!=null&&/^(online|available|active|good|ok)$/i.test(storageStatus(n)))||nodes.find(n=>Number(n.maxdisk)>0&&Number.isFinite(Number(n.disk))&&n.disk!=null);
  group.disk=capacity?.disk;group.maxdisk=capacity?.maxdisk;group.capacityNode=capacity?.node;
 }
 return result;
}
function pveStorageCount(rows){return groupStorage(rows).length}
const name=r=>pveStorage(r)?r.storage||r.name||r.id||'—':pbsDatastore(r)?r.datastore||r.name||r.id||'—':r.name||r.node||r.hostname||r.id||'—';
function heading(title){return elem('h2',title)}
function section(title){return add(elem('div',undefined,'sectionhead'),heading(title))}
function stats(label,v,note){return add(elem('div',undefined,'card'),elem('div',label,'label'),elem('div',v,'value'),elem('div',note,'muted'))}

// Build only documented native PDM viewer URLs. No command, cookie or credential is forwarded.
function makeConsoleUrl(baseUrl,target,graphical=false){
 const url=new URL(baseUrl);
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error('Invalid native PDM URL');
 const safeId=s=>typeof s==='string'&&/^[A-Za-z0-9_.-]+$/.test(s)&&s!=='.'&&s!=='..';
 if(!safeId(target.remote))throw new Error('Invalid remote');
 let node=target.kind==='pbs-node'?'localhost':target.node;
 if(!safeId(node))throw new Error('Invalid node');
 const p=new URLSearchParams({node,'remote':target.remote,'remote-type':target.kind==='pbs-node'?'pbs':'pve'});
 if(target.kind==='pve-node'||target.kind==='pbs-node'){p.set('console','shell');p.set('cmd','login');p.set('xtermjs','1')}
 else if(target.kind==='lxc'||target.kind==='qemu'){
  const vmid=String(target.vmid);
  if(!/^[1-9][0-9]{0,8}$/.test(vmid))throw new Error('Invalid guest ID');
  p.set('console',target.kind==='qemu'?'kvm':'lxc');p.set('vmid',vmid);p.set(target.kind==='qemu'&&graphical?'novnc':'xtermjs','1')
 }else throw new Error('Unsupported console type');
 url.search=p.toString();
 return url.href;
}
function openTerminal(target,label,graphical=false){
 if(!demoMode&&!pdmUiUrl){error(tr('標準PDMのURLが設定されていません。'));return}
 let url;
 try{url=makeConsoleUrl(demoMode?'https://demo.example.invalid/':pdmUiUrl,target,graphical)}catch(e){error(tr('この対象のコンソールは使用できません。'));return}
 closeSheets();
 const d=$('terminal-dialog'),frame=$('terminal-frame');
 terminalLabel=label;
 terminalHint=demoMode?tr('これは模擬コンソールです。実環境への接続やコマンド実行はありません。'):tr('公式PDMへログインが必要な場合は、下のボタンでPMC内にログイン画面を表示できます。権限は公式PDMに従います。')+(target.kind==='qemu'&&!graphical?' '+tr('VMのシリアルコンソールにはゲストのシリアルポート設定が必要です。'):'');
 $('terminal-target').textContent=target.remote+' / '+(target.kind==='pbs-node'?'localhost':target.node)+(target.vmid?' / '+target.vmid:'');
 frame.hidden=demoMode;$('terminal-demo').hidden=!demoMode;
 terminalUrl=demoMode?'':url;
 showTerminalView();
 if(!d.open)d.showModal();
}
function showTerminalView(){
 nativeWorkspace=false;$('terminal-close').textContent=tr('閉じる');
 if(!terminalLabel)return;
 terminalLoginMode=false;const d=$('terminal-dialog');
 d.dataset.mode='terminal';
 $('terminal-title').textContent=terminalLabel;
 $('terminal-hint').textContent=terminalHint;
 $('terminal-login').hidden=false;
 $('terminal-reconnect').hidden=demoMode;
 $('terminal-reconnect').textContent=tr('再接続');
 $('terminal-external').hidden=demoMode;
 if(demoMode){
   $('terminal-demo-message').textContent=tr('これは模擬コンソールです。実環境への接続やコマンド実行はありません。');
   $('terminal-demo-target').textContent=tr('接続対象')+': '+$('terminal-target').textContent+'\n'+terminalLabel;
 }else{
   $('terminal-external').href=terminalUrl;$('terminal-frame').src=terminalUrl;
 }
}
function showTerminalLogin(){
 if(!terminalLabel||(!demoMode&&!pdmUiUrl))return;
 terminalLoginMode=true;$('terminal-dialog').dataset.mode='login';
 $('terminal-title').textContent=tr('公式PDMログイン');
 $('terminal-hint').textContent=demoMode?tr('模擬ログイン画面です。認証情報は入力しないでください。'):tr('公式PDMのログインが完了したら、下の「ターミナルに戻る」を押してください。');
 $('terminal-login').hidden=true;
 $('terminal-reconnect').hidden=false;
 $('terminal-reconnect').textContent=tr('ターミナルに戻る');
 if(demoMode){
   $('terminal-demo-message').textContent=tr('模擬ログイン画面です。認証情報は入力しないでください。');
   $('terminal-demo-target').textContent=tr('公式PDMログイン');
 }else{
   // The browser navigates within the trusted native PDM origin. PMC never reads the form or cookies.
   $('terminal-external').href=pdmUiUrl;$('terminal-frame').src=pdmUiUrl;
 }
}
function openNativeWorkspace(){
 if(!demoMode&&!pdmUiUrl){error(tr('標準PDMのURLが設定されていません。'));return}
 closeSheets();resetTerminal();
 nativeWorkspace=true;const d=$('terminal-dialog'),frame=$('terminal-frame');
 d.dataset.mode='workspace';
 $('terminal-title').textContent=tr('公式PDM管理画面');
 $('terminal-target').textContent='PDM / ADMINISTRATION';
 $('terminal-hint').textContent=demoMode?tr('これは模擬管理画面です。実環境への接続はありません。'):tr('この画面は公式PDMです。PMC内で認証・権限・リモート登録などの管理を続けられます。必要に応じて公式PDMにログインしてください。');
 $('terminal-login').hidden=true;
 $('terminal-reconnect').textContent=tr('再読み込み');$('terminal-reconnect').hidden=demoMode;
 $('terminal-external').hidden=demoMode;
 $('terminal-close').textContent=tr('PMCへ戻る');
 frame.hidden=demoMode;$('terminal-demo').hidden=!demoMode;
 if(demoMode){
   $('terminal-demo-message').textContent=tr('これは模擬管理画面です。実環境への接続はありません。');
   $('terminal-demo-target').textContent=tr('公式PDM管理画面');
 }else{
   // Only the configured, isolated native origin. No login or credentials are forwarded.
   terminalUrl=pdmUiUrl;$('terminal-external').href=terminalUrl;frame.src=terminalUrl;
 }
 if(!d.open)d.showModal();
}
document.querySelectorAll('[data-pdm-link]').forEach(link=>link.addEventListener('click',ev=>{ev.preventDefault();openNativeWorkspace()}));
function resetTerminal(){
 terminalUrl='';terminalLabel='';terminalHint='';terminalLoginMode=false;nativeWorkspace=false;
 $('terminal-frame').removeAttribute('src');$('terminal-external').removeAttribute('href');
}
function closeTerminal(){
 const d=$('terminal-dialog');if(d.open)d.close();resetTerminal();
}
$('terminal-close').addEventListener('click',closeTerminal);
$('terminal-dialog').addEventListener('close',resetTerminal);
$('terminal-login').addEventListener('click',showTerminalLogin);
$('terminal-reconnect').addEventListener('click',()=>{if(terminalLoginMode&&!nativeWorkspace)showTerminalView();else if(terminalUrl)$('terminal-frame').src=terminalUrl});
function terminalButton(label,target,graphical=false){
 const b=button(label,()=>openTerminal(target,label,graphical),'primary terminal-launch');
 b.disabled=!demoMode&&!pdmUiUrl;
 return b;
}
function hostTerminal(r){
 const isPbs=pbsNode(r);
 return terminalButton(isPbs?tr('PBSシェル'):tr('ホストシェル'),{kind:isPbs?'pbs-node':'pve-node',remote:r.remote,node:r.node||name(r)});
}
function guestTerminals(r){
 if(r.template===true||r.template===1||r.template==='1'||r.status==='stopped')return [];
 const target={kind:sg(r),remote:r.remote,node:r.node,vmid:r.vmid};
 return sg(r)==='lxc'?[terminalButton(tr('LXCターミナル'),target)]:[terminalButton(tr('VM画面 (noVNC)'),target,true),terminalButton(tr('VMシリアルコンソール'),target)];
}

function supportedAction(label,op,p,run=detail,cls){
 const b=button(label,()=>run(op,p),cls);b.disabled=!entry(op);return b;
}
function hostcard(r){const c=elem('div',undefined,'card');let p=pct(r.cpu),m=pct(r.mem,number(r.maxmem));add(c,add(elem('div',undefined,'row'),elem('h3',name(r)),badge(r.status)),elem('div',r.remote,'muted'),bar('CPU',p,p.toFixed(1)+'%'),bar(tr('メモリ'),m,size(r.mem)+' / '+size(r.maxmem)));if(r.maxdisk)add(c,bar(tr('ストレージ'),pct(r.disk,r.maxdisk),size(r.disk)+' / '+size(r.maxdisk)));const a=elem('div',undefined,'actions');add(a,hostTerminal(r));if(pbsNode(r)){add(a,button(tr('詳細'),()=>detail('GET /pbs/remotes/{remote}/status',{remote:r.remote})),supportedAction(tr('更新一覧'),'GET /pbs/remotes/{remote}/nodes/{node}/apt/update',{remote:r.remote,node:'localhost'}),supportedAction(tr('更新情報を取得'),'POST /pbs/remotes/{remote}/nodes/{node}/apt/update',{remote:r.remote,node:'localhost'},mutate),supportedAction(tr('ホスト電源操作'),'POST /pbs/remotes/{remote}/status',{remote:r.remote},openManage,'danger'))}else{let params={remote:r.remote,node:r.node||name(r)};add(a,button(tr('状態'),()=>detail('GET /pve/remotes/{remote}/nodes/{node}/status',params)),button(tr('ネットワーク'),()=>detail('GET /pve/remotes/{remote}/nodes/{node}/network',params)),button(tr('更新情報'),()=>detail('GET /pve/remotes/{remote}/nodes/{node}/apt/update',params)),button(tr('履歴'),()=>metric('GET /pve/remotes/{remote}/nodes/{node}/rrddata',params)),supportedAction(tr('更新情報を取得'),'POST /pve/remotes/{remote}/nodes/{node}/apt/update',params,mutate),supportedAction(tr('ファイアウォール'),'GET /pve/remotes/{remote}/nodes/{node}/firewall/options',params),supportedAction(tr('ホスト電源操作'),'POST /pve/remotes/{remote}/nodes/{node}/status',params,openManage,'danger'))}add(c,a);return c}
function sg(r){return kind(r).includes('lxc')?'lxc':'qemu'}
function base(r){return '/pve/remotes/{remote}/'+sg(r)+'/{vmid}'}
function par(r){return {remote:r.remote,vmid:r.vmid||String(r.id).split('/').at(-1),node:r.node}}
function gcard(r){const c=elem('div',undefined,'card'),st=r.status||'unknown';add(c,add(elem('div',undefined,'row'),elem('h3',name(r)),badge(st)),elem('div',sg(r).toUpperCase()+' · '+(r.vmid||'')+' · '+(r.node||'')+' / '+r.remote,'muted'),bar('CPU',pct(r.cpu),pct(r.cpu).toFixed(1)+'%'),bar(tr('メモリ'),pct(r.mem,r.maxmem),size(r.mem)+' / '+size(r.maxmem)));const a=elem('div',undefined,'actions'),p=par(r),b=base(r);add(a,...guestTerminals(r));add(a,button(tr('詳細'),()=>detail('GET '+b+'/status',p)),button(tr('設定'),()=>detail('GET '+b+'/config',{...p,state:'pending'})),button(tr('履歴'),()=>metric('GET '+b+'/rrddata',{remote:p.remote,vmid:p.vmid})),button(tr('スナップショット'),()=>detail('GET '+b+'/snapshot',p)),button(tr('操作設定'),()=>openManage('PUT '+b+'/config',p)),button(tr('移行'),()=>openManage('POST '+b+'/migrate',p)),button(tr('スナップショット作成'),()=>openManage('POST '+b+'/snapshot',p)),supportedAction(tr('別クラスタへ移行'),'POST '+b+'/remote-migrate',p,openManage),supportedAction(tr('保留中の設定'),'GET '+b+'/pending',p),supportedAction(tr('ファイアウォール'),'GET '+b+'/firewall/options',p));if(st==='running'){add(a,button(tr('シャットダウン'),()=>mutate('POST '+b+'/shutdown',p)),button(tr('再起動'),()=>mutate('POST '+b+'/reboot',p)),supportedAction(tr('強制停止'),'POST '+b+'/stop',p,mutate,'danger'));if(sg(r)==='qemu')add(a,supportedAction(tr('一時停止'),'POST '+b+'/suspend',p,openManage))}else if(sg(r)==='qemu'&&['paused','suspended'].includes(st)){add(a,supportedAction(tr('再開'),'POST '+b+'/resume',p,mutate,'primary'))}else if(st==='stopped'){add(a,button(tr('起動'),()=>mutate('POST '+b+'/start',p),'primary'))}add(c,a);return c}
function sharedStorageCard(r){
 const c=elem('div',undefined,'card');
 add(c,add(elem('div',undefined,'row'),elem('h3',name(r)),badge(r.status==='mixed'?tr('状態混在'):r.status)),elem('div',r.remote+' · '+tr('共有'),'muted'),bar(tr('容量'),pct(r.disk,r.maxdisk),size(r.disk)+' / '+size(r.maxdisk)));
 if(r.capacityNode)add(c,elem('p',tr('容量の参照元')+': '+r.capacityNode,'muted'));
 add(c,heading(tr('接続ノード')));
 for(const n of r.storageNodes){
  const node=elem('div',undefined,'card'),p={remote:n.remote,node:n.node,storage:n.storage||name(n)};
  add(node,add(elem('div',undefined,'row'),elem('h3',n.node||'—'),badge(storageStatus(n))),bar(tr('容量'),pct(n.disk,n.maxdisk),size(n.disk)+' / '+size(n.maxdisk)));
  if(n.node)add(node,add(elem('div',undefined,'actions'),button(tr('状態'),()=>detail('GET /pve/remotes/{remote}/nodes/{node}/storage/{storage}/status',p))));
  add(c,node);
 }
 return c;
}
function scard(r){if(r.storageNodes)return sharedStorageCard(r);const c=elem('div',undefined,'card');add(c,add(elem('div',undefined,'row'),elem('h3',name(r)),badge(r.status||(r.error?'error':'online'))),elem('div',r.remote+' · '+(r.node||kind(r)),'muted'),bar(tr('容量'),pct(r.disk,r.maxdisk),size(r.disk)+' / '+size(r.maxdisk)));const a=elem('div',undefined,'actions');if(kind(r).includes('datastore'))add(a,terminalButton(tr('PBSシェル'),{kind:'pbs-node',remote:r.remote,node:'localhost'}),button(tr('使用履歴'),()=>metric('GET /pbs/remotes/{remote}/datastore/{datastore}/rrddata',{remote:r.remote,datastore:name(r)})),supportedAction(tr('バックアップ一覧'),'GET /pbs/remotes/{remote}/datastore/{datastore}/snapshots',{remote:r.remote,datastore:name(r)},openManage),supportedAction(tr('名前空間'),'GET /pbs/remotes/{remote}/datastore/{datastore}/namespaces',{remote:r.remote,datastore:name(r)},openManage));else if(r.node)add(a,button(tr('状態'),()=>detail('GET /pve/remotes/{remote}/nodes/{node}/storage/{storage}/status',{remote:r.remote,node:r.node,storage:r.storage||name(r)})));add(c,a);return c}
function cards(rs,fn){const c=elem('div',undefined,'cards');rs.forEach(x=>c.append(fn(x)));if(!rs.length)c.append(elem('p',tr('取得できる項目がありません')));return c}
function dt(t){return t?new Date(number(t)*1000).toLocaleString(locale()):'—'}
function taskTable(rows){const table=elem('table'),head=elem('tr');[tr('開始'),tr('ノード'),tr('タスク'),tr('対象'),tr('結果')].forEach(x=>head.append(elem('th',x)));table.append(head);for(const t of rows){const row=elem('tr');[dt(t.starttime),t.node,t.worker_type,t.worker_id||'—'].forEach(x=>row.append(elem('td',x)));row.append(add(elem('td'),badge(t.status||(t.endtime?'unknown':'running'))));table.append(row)}return add(elem('div',undefined,'tablewrap'),table)}
function smallMeter(value,max,caption){const p=pct(value,max),m=elem('div',undefined,'meter'),b=elem('div',undefined,'bar'+(p>85?' high':'')),fill=elem('span');fill.style.width=p+'%';add(b,fill);add(m,elem('div',caption,'muted'),b);return m}
function remoteTable(){const table=elem('table'),head=elem('tr'),body=elem('tbody');[tr('リモート'),tr('状態'),tr('最終収集')].forEach(x=>head.append(elem('th',x,x===tr('最終収集')?'desktop-col':'')));table.append(add(elem('thead'),head));for(const r of remoteStatus){const tr=elem('tr');add(tr,elem('td',r.remote||'—'),add(elem('td'),badge(r.status)),elem('td',r.error||dt(r['last-collection']),'desktop-col'));body.append(tr)}table.append(body);if(!remoteStatus.length){const tr=elem('tr'),td=elem('td',tr('取得できる接続情報がありません'));td.colSpan=3;tr.append(td);body.append(tr)}return add(elem('div',undefined,'tablewrap'),table)}
function resourceTable(rows,type){
 const wrap=elem('div',undefined,'resource-list'),scroller=elem('div',undefined,'tablewrap'),table=elem('table',undefined,'resource-table'),thead=elem('thead'),head=elem('tr'),body=elem('tbody');
 const labels=type==='storage'?[tr('リソース'),tr('状態'),tr('容量'),tr('リモート'),tr('操作')]:[tr('リソース'),tr('状態'),'CPU',tr('メモリ'),tr('リモート'),tr('操作')];
 labels.forEach((x,i)=>head.append(elem('th',x,x===tr('操作')?'mobile-hide-action':x===tr('リモート')?'desktop-col':x==='CPU'||x===tr('容量')?'metric-col':x===tr('メモリ')?'desktop-col':'')));
 add(thead,head);add(table,thead,body);add(scroller,table);add(wrap,scroller);
 const panel=elem('div',undefined,'selected-resource');panel.hidden=true;add(wrap,panel);
 const list=xs=>{
  body.replaceChildren();panel.replaceChildren();panel.hidden=true;
  for(const r of xs){
   const row=elem('tr'), title=elem('div',name(r),'resource-name'),sub=elem('div',type==='guests'?sg(r).toUpperCase()+' '+(r.vmid||'')+' / '+(r.node||r.remote):type==='storage'?(r.storageNodes?r.remote+' · '+tr('共有')+' · '+r.storageNodes.length+tr(' ノード'):((r.node||r.remote)+(pveStorage(r)&&isShared(r)?' · '+tr('共有'):''))):r.remote,'resource-sub');
   const status=type==='storage'?(r.status==='mixed'?tr('状態混在'):storageStatus(r)):(r.status||(r.error?'error':kind(r).includes('pbs')?'online':'unknown'));
   add(row,add(elem('td'),title,sub),add(elem('td'),badge(status)));
   if(type==='storage'){add(row,add(elem('td',undefined,'metric-col'),smallMeter(r.disk,r.maxdisk,size(r.disk)+' / '+size(r.maxdisk))))}
   else{add(row,add(elem('td',undefined,'metric-col'),smallMeter(r.cpu,1,pct(r.cpu).toFixed(1)+'%')),add(elem('td',undefined,'desktop-col'),smallMeter(r.mem,r.maxmem,size(r.mem)+' / '+size(r.maxmem))))}
   add(row,elem('td',r.remote,'desktop-col'));
   const inspect=button(tr('詳細 ▸'),()=>{if(handheld()){openSheet(r,type);return}const prev=$('selected-resource');if(prev&&prev!==panel){prev.hidden=true;prev.removeAttribute('id')}panel.id='selected-resource';panel.hidden=false;panel.replaceChildren();const c=type==='guests'?gcard(r):type==='storage'?scard(r):hostcard(r);const top=add(elem('div',undefined,'row'),elem('span','RESOURCE / '+name(r),'muted'),button(tr('閉じる'),()=>{panel.hidden=true;panel.removeAttribute('id')}));add(panel,top,c);panel.scrollIntoView({behavior:'smooth',block:'nearest'})});add(row,add(elem('td',undefined,'mobile-hide-action'),inspect));row.classList.add('resource-row');row.addEventListener('click',e=>{if(handheld()&&e.target.tagName!=='BUTTON')openSheet(r,type)});body.append(row)
  }
  if(!xs.length){const tr=elem('tr'),td=elem('td',tr('該当するリソースがありません'));td.colSpan=labels.length;tr.append(td);body.append(tr)}
 };
 const filtered=()=>type==='guests'?rows.filter(r=>[name(r),r.vmid,r.node,r.remote,sg(r)].join(' ').toLowerCase().includes(guestSearch.toLowerCase())):rows;
 if(type==='guests'){const search=elem('input',undefined,'searchbar');search.placeholder=tr('名前・ID・ホストで検索');search.setAttribute('aria-label',tr('ゲスト検索'));search.value=guestSearch;search.addEventListener('input',()=>{guestSearch=search.value;list(filtered())});wrap.prepend(search)}
 list(filtered());return wrap
}
function render(){
 view.replaceChildren();const rs=all(),hs=rs.filter(host),gs=rs.filter(guest),ss=rs.filter(store),bs=rs.filter(pbsNode),ps=groupStorage(ss),ds=ss.filter(pbsDatastore),pc=ps.length;
 const titles={overview:tr('概要'),hosts:tr('ホスト一覧'),guests:tr('VM / LXC 一覧'),storage:tr('ストレージ / PBS'),tasks:tr('タスク履歴'),manage:tr('詳細操作')};
 $('page-title').textContent=titles[tab];$('breadcrumb').textContent='DATACENTER / '+tab.toUpperCase();
 if(tab==='overview'){
  const g=elem('div',undefined,'grid overview-grid');
  add(g,stats(tr('管理リモート'),groups.length,remoteStatus.filter(r=>r.status==='Good').length+tr(' 正常')),stats(tr('仮想化ホスト'),hs.length,hs.filter(r=>r.status==='online').length+tr(' オンライン')),stats('VM / LXC',gs.length,gs.filter(r=>r.status==='running').length+tr(' 稼働')),stats(tr('PVEストレージ'),pc,tr('共有は1件として集計')),stats(tr('PBSデータストア'),ds.length,tr('データストア数')));
  add(view,g,section(tr('接続状態')),remoteTable(),section(tr('ホスト一覧')),resourceTable(hs,'hosts'),section(tr('最近のタスク')),taskTable(tasks.slice(0,8)))
 }
 if(tab==='hosts')add(view,section(tr('ホスト一覧 (')+hs.length+')'),resourceTable(hs,'hosts'));
 if(tab==='guests')add(view,section(tr('ゲスト一覧 (')+gs.length+')'),resourceTable(gs,'guests'));
 if(tab==='storage')add(view,section(tr('PBSサーバー')),resourceTable(bs,'hosts'),section(tr('PVEストレージ')+' ('+pc+')'),elem('p',tr('共有は1件として集計'),'muted'),resourceTable(ps,'storage'),section(tr('PBSデータストア')+' ('+ds.length+')'),resourceTable(ds,'storage'),section(tr('バックアップタスク')),taskTable(tasks.filter(t=>/backup|vzdump|verify|garbage|prune|sync/i.test(t.worker_type||''))));
 if(tab==='tasks')add(view,section(tr('最新タスク（最大50件）')),taskTable(tasks),button(tr('更新候補の一覧'),()=>detail('GET /remotes/updates/summary',{})));
 if(tab==='manage')renderManage();
 document.body.dataset.tab=tab;updateConnectionText();fillQuick(tab==='guests'?gs:tab==='storage'?[...bs,...ds,...ps]:(tab==='hosts'||tab==='overview')?hs:[],tab==='guests'?'guests':tab==='storage'?'storage':'hosts');
}
function initializeTheme(){const theme=$('theme');let mode='dark';try{mode=localStorage.getItem('pdm-mobile-console-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){}function apply(){document.documentElement.dataset.theme=mode;theme.textContent=mode==='dark'?'LIGHT':'DARK';theme.setAttribute('aria-label',mode==='dark'?tr('ライトテーマに変更'):tr('ダークテーマに変更'))}apply();theme.addEventListener('click',()=>{mode=mode==='dark'?'light':'dark';apply();try{localStorage.setItem('pdm-mobile-console-theme',mode)}catch(e){}})}
initializeTheme();

function renderMonitoringSnapshot(){
 const x=window.scrollX,y=window.scrollY;
 const offsets=Array.from(view.querySelectorAll('.tablewrap'),el=>[el.scrollLeft,el.scrollTop]);
 render();
 view.querySelectorAll('.tablewrap').forEach((el,i)=>{if(offsets[i]){el.scrollLeft=offsets[i][0];el.scrollTop=offsets[i][1]}});
 window.scrollTo(x,y);
}
async function update(preserveView=false,automatic=false){if(busy||automatic&&!monitorViewAvailable())return;busy=true;$('refresh').disabled=true;error('');try{const settled=await Promise.allSettled([api('GET /resources/list'),api('GET /remotes/status'),api('GET /resources/status'),api('GET /remotes/tasks/list',{limit:50})]);if(settled[0].status==='rejected')throw settled[0].reason;groups=settled[0].value||[];if(settled[1].status==='fulfilled')remoteStatus=settled[1].value||[];else error(tr('接続状態取得失敗: ')+settled[1].reason.message);if(settled[2].status==='fulfilled')summary=settled[2].value||{};if(settled[3].status==='fulfilled')tasks=settled[3].value||[];else error(tr('タスク取得失敗: ')+settled[3].reason.message);lastUpdated=new Date();connected=true;updateConnectionText();$('connection').className='pill good';if(preserveView!==true&&(!automatic||monitorViewAvailable())){if(automatic)renderMonitoringSnapshot();else render()}}catch(e){if(e.status===401){if(automatic&&!monitorViewAvailable()){connected=false;updateConnectionText();return}showLogin();$('login-error').textContent=tr('セッションが切れました。再ログインしてください')}else{connected=false;$('connection').className='pill warn';$('connection').textContent=tr('更新に失敗しました');error(e.message)}}finally{busy=false;$('refresh').disabled=false}}
function choose(t){tab=t;closeSheets();document.querySelectorAll('#nav button[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('mobile-more').classList.toggle('active',t==='manage');render()}
function showLogin(){closeTerminal();pdmUiUrl='';document.body.classList.remove('logged-in');$('quickbar').hidden=true;closeSheets();$('console').hidden=true;$('login').hidden=false;$('logout').hidden=true;connected=false;lastUpdated=null;guestSearch='';updateConnectionText();$('connection').className='pill'}
async function showConsole(){document.body.classList.add('logged-in');$('login').hidden=true;$('console').hidden=false;$('logout').hidden=false;try{schema=await call('/schema');const settings=await call('/settings');demoMode=settings.mode==='demo';pdmUiUrl=settings.pdm_ui_url||'';$('logout').hidden=demoMode;$('mobile-logout').hidden=demoMode;document.querySelectorAll('[data-pdm-link]').forEach(a=>{if(settings.pdm_ui_url||demoMode){a.href=settings.pdm_ui_url||'#';a.hidden=false}else{a.href='#';a.hidden=true}});await update()}catch(e){showLogin();$('login-error').textContent=e.message}}
$('login-form').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;$('login-error').textContent=tr('認証中…');try{await call('/login',Object.fromEntries(new FormData(f)));f.password.value='';$('login-error').textContent='';await showConsole()}catch(err){$('login-error').textContent=err.message;f.password.value=''}finally{b.disabled=false}});
$('logout').addEventListener('click',async()=>{try{await call('/logout',{})}finally{showLogin()}});
$('refresh').addEventListener('click',update);document.querySelectorAll('#nav button[data-tab]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.tab)));
function entry(op){return schema.find(s=>s.method+' '+s.path===op)}
function validParams(op,p){const e=entry(op);if(!e)return p;return Object.fromEntries(Object.entries(p).filter(([k,v])=>v!==undefined&&v!==''&&(k in e.params||e.path.includes('{'+k+'}'))))}
function output(title,obj){if(handheld()){sheetResult(title,obj);return}let d=$('detail');if(d)d.remove();d=elem('div',undefined,'card detail');d.id='detail';add(d,add(elem('div',undefined,'row'),elem('h3',title),button(tr('閉じる'),()=>d.remove())),elem('pre',JSON.stringify(obj,null,2)));view.append(d);d.scrollIntoView({block:'nearest',behavior:'smooth'})}
async function detail(op,p){pendingInteraction++;error('');try{output(op,await api(op,validParams(op,p)))}catch(e){error(e.message)}finally{pendingInteraction--}}
async function metric(op,p){pendingInteraction++;error('');try{const data=await api(op,validParams(op,{...p,timeframe:'hour',cf:'AVERAGE'}));output(tr('直近1時間のメトリクス'),data)}catch(e){error(e.message)}finally{pendingInteraction--}}
async function mutate(op,p){pendingInteraction++;try{await runMutation(op,p)}finally{pendingInteraction--}}
async function runMutation(op,p){p=validParams(op,p);error('');try{await api(op,p);throw new Error(tr('確認なしのリクエストが拒否されませんでした'))}catch(e){if(e.status!==409){error(e.message);return}const conf=e.extra.confirmation;$('confirm-text').textContent=(e.extra.confirmation_label||op)+'\n'+JSON.stringify(p,null,2);const d=$('confirm');$('confirm-description').textContent=tr(demoMode?'対象と操作を確認してください。模擬データにのみ変更が反映されます。':'操作と対象・入力値を確認してください。停止・移行・削除などはサービスに影響する可能性があります。');d.returnValue='cancel';d.showModal();const choice=await new Promise(resolve=>d.addEventListener('close',()=>resolve(d.returnValue),{once:true}));if(choice!=='ok')return;try{const result=await api(op,p,conf);output(tr(demoMode?'模擬操作が完了しました。実環境には変更されません。':'操作をPDMに送信しました。タスクの完了を確認してください。'),result);setTimeout(()=>update(tab==='manage'||!!$('detail')||$('resource-sheet').open),2500)}catch(err){error(err.message)}}}
let preselect=null;
function openManage(op,p){preselect={op,p};choose('manage')}
function operationCategory(path){
 if(path.startsWith('/access/'))return 'access';
 if(path.startsWith('/ceph/'))return 'ceph';
 if(path.startsWith('/config/views')||path.startsWith('/config/folders'))return 'views';
 if(/\/apt\/|\/updates(?:\/|$)|package-versions/.test(path))return 'updates';
 if(/\/tasks(?:\/|$)/.test(path))return 'tasks';
 if(/\/firewall(?:\/|$)|\/sdn(?:\/|$)|\/network(?:\/|$)|\/dns$/.test(path))return 'network';
 if(path.startsWith('/pbs/'))return 'pbs';
 if(path.startsWith('/nodes/'))return 'pdm';
 if(/\/(?:qemu|lxc|bulk-action)(?:\/|$)/.test(path)&&!path.includes('/capabilities/'))return 'guests';
 if(path.includes('/nodes/'))return 'hosts';
 if(path.startsWith('/remotes/')||path.startsWith('/resources/')||path.startsWith('/pve/'))return 'cluster';
 return 'other';
}
function nativeWorkspaceButton(){
 const b=button(tr('PMC内で公式PDM'),openNativeWorkspace,'primary native-workspace');
 b.disabled=!demoMode&&!pdmUiUrl;return b;
}
function renderManage(){
 const wrap=elem('div',undefined,'card'),sel=elem('select'),query=elem('input'),group=elem('select');
 const labels={all:tr('すべての操作'),access:tr('アクセス・権限'),pdm:tr('PDM本体'),updates:tr('更新・パッケージ'),pbs:tr('バックアップ・PBS'),network:tr('ネットワーク・FW'),cluster:tr('クラスタ・管理リモート'),views:tr('ビュー・フォルダ'),guests:tr('ゲスト・一括操作'),hosts:tr('ホスト操作'),tasks:tr('タスク・ログ'),ceph:'Ceph',other:tr('その他')};
 group.setAttribute('aria-label',tr('操作カテゴリ'));sel.setAttribute('aria-label',tr('操作を選択'));
 query.placeholder=tr('操作を検索 (snapshot, migrate, config…)');
 let intent=preselect;preselect=null;
 for(const [k,label] of Object.entries(labels)){
  const total=schema.filter(s=>k==='all'||operationCategory(s.path)===k).length;
  if(total){const o=elem('option',label+' ('+total+')');o.value=k;group.append(o)}
 }
 if(intent&&entry(intent.op))group.value=operationCategory(entry(intent.op).path);
 const fields=elem('div'),info=elem('p',undefined,'muted operation-details');
 function opts(){
  let old=sel.value;sel.replaceChildren();
  const needle=query.value.toLowerCase();
  for(const s of schema.filter(s=>(group.value==='all'||operationCategory(s.path)===group.value)&&[s.method,s.path,s.description,labels[operationCategory(s.path)]].join(' ').toLowerCase().includes(needle))){
   const o=elem('option',s.method+' '+s.path);o.value=o.textContent;sel.append(o)
  }
  if(intent&&Array.from(sel.options).some(o=>o.value===intent.op))sel.value=intent.op;
  else if(Array.from(sel.options).some(o=>o.value===old))sel.value=old;form();
 }
 function form(){
  fields.replaceChildren();const e=entry(sel.value);
  if(!e){info.textContent=tr('操作が見つかりません');return}
  info.textContent=(e.method==='GET'?tr('読み取り'):tr('変更操作'))+' · '+e.method+' '+e.path+'\n'+e.description;
  const required=new Set((e.path.match(/\{[^}]+\}/g)||[]).map(k=>k.slice(1,-1))),map={...e.params};
  for(const k of required)map[k]??={type:'string'};
  const formEl=elem('form');
  for(const [k,v] of Object.entries(map)){
   const req=required.has(k)||!v.optional,lab=elem('label',k+(req?' *':''));
   let input;
   if(v.enum){input=elem('select');input.append(elem('option',''));for(const opt of v.enum){const el=elem('option',opt);el.value=opt;input.append(el)}}
   else if(v.type==='boolean'){input=elem('select');for(const opt of ['','true','false']){const el=elem('option',opt);el.value=opt;input.append(el)}}
   else{
    input=elem(v.type==='object'||v.type==='array'?'textarea':'input');
    input.placeholder=(v.type==='object'||v.type==='array'?tr('JSON形式で入力')+' · ':'')+(v.description||'').slice(0,130);
    if(v.type==='integer'||v.type==='number'){input.type='number';input.step=v.type==='integer'?'1':'any';if(v.minimum!==undefined)input.min=v.minimum;if(v.maximum!==undefined)input.max=v.maximum}
   }
   input.name=k;input.required=req;let init=intent?.p?.[k];if(init!==undefined)input.value=typeof init==='object'?JSON.stringify(init):String(init);
   lab.append(input);formEl.append(lab)
  }
  const b=elem('button',e.method==='GET'?tr('取得'):tr('操作を確認'),'primary');formEl.append(b);
  formEl.addEventListener('submit',async ev=>{
   ev.preventDefault();const p={};
   try{
    for(const [k,v] of new FormData(formEl)){if(v==='')continue;const ty=map[k]?.type;p[k]=ty==='boolean'?v==='true':ty==='integer'||ty==='number'?Number(v):ty==='object'||ty==='array'?JSON.parse(v):v}
    const op=e.method+' '+e.path;
    if(e.method==='GET')await detail(op,p);else await mutate(op,p)
   }catch(err){error(err.message)}
  });fields.append(formEl);intent=null
 }
 query.addEventListener('input',opts);group.addEventListener('change',opts);sel.addEventListener('change',form);
 add(wrap,elem('h2',tr('API詳細操作')),elem('p',tr('対応API操作')+': '+schema.length,'muted'),elem('p',tr('高度な管理・認証設定にはPMC内の公式PDM管理画面も使用できます。')),nativeWorkspaceButton(),group,query,sel,info,fields);view.append(wrap);opts()
}
const handheld=()=>matchMedia('(max-width:850px), (max-width:1100px) and (max-height:600px)').matches;
let quickRows=[],quickType='hosts';
function quickKey(r,type){return JSON.stringify([type,r.remote,r.id||'',r.node||'',r.vmid||'',name(r)])}
function fillQuick(rows,type){
 quickRows=rows||[];quickType=type;const sel=$('quick-target'),prev=sel.value;sel.replaceChildren();
 quickRows.forEach((r,i)=>{const o=elem('option', (type==='guests'?'['+(r.vmid||'')+'] ':'')+name(r)+(r.storageNodes?' / '+r.remote+' · '+tr('共有'):r.node?' / '+r.node:''));o.value=quickKey(r,type);sel.append(o)});
 if(Array.from(sel.options).some(o=>o.value===prev))sel.value=prev;
 const avail=quickRows.length>0;sel.hidden=!avail;$('quick-open').hidden=!avail;$('quickbar').hidden=!document.body.classList.contains('logged-in')
}
// Keep the actual action panel (including its handlers) while a result is shown.
let sheetHasResource=false,sheetParent=null;
function setSheetBack(visible){
 $('resource-sheet-back').hidden=!visible;
 $('resource-sheet-close').classList.toggle('full',!visible);
}
function resetSheetNavigation(){
 sheetHasResource=false;sheetParent=null;setSheetBack(false);
}
function openSheet(r,type){
 const d=$('resource-sheet'),body=$('resource-sheet-body');
 resetSheetNavigation();sheetHasResource=true;
 $('resource-sheet-title').textContent=name(r);
 body.replaceChildren(type==='guests'?gcard(r):type==='storage'&&!pbsNode(r)?scard(r):hostcard(r));
 if(!d.open)d.showModal();d.scrollTop=0;
}
function sheetResult(title,obj){
 const d=$('resource-sheet'),body=$('resource-sheet-body');
 if(!d.open)resetSheetNavigation();
 if(d.open&&sheetHasResource&&!sheetParent){
  sheetParent={title:$('resource-sheet-title').textContent,children:Array.from(body.childNodes),scrollTop:d.scrollTop,focus:document.activeElement};
 }
 sheetHasResource=false;
 $('resource-sheet-title').textContent=tr('操作結果');
 body.replaceChildren(elem('h3',title),elem('pre',JSON.stringify(obj,null,2)));
 setSheetBack(!!sheetParent);if(!d.open)d.showModal();d.scrollTop=0;
}
function backToSheet(){
 const d=$('resource-sheet'),body=$('resource-sheet-body');
 if(!d.open||!sheetParent)return;
 const parent=sheetParent;sheetParent=null;sheetHasResource=true;
 $('resource-sheet-title').textContent=parent.title;body.replaceChildren(...parent.children);
 setSheetBack(false);
 if(parent.focus&&body.contains(parent.focus))parent.focus.focus({preventScroll:true});
 else $('resource-sheet-close').focus({preventScroll:true});
 d.scrollTop=parent.scrollTop;
}
function closeResourceSheet(){
 const d=$('resource-sheet');resetSheetNavigation();if(d.open)d.close();
}
function closeSheets(){closeResourceSheet();const d=$('mobile-menu');if(d.open)d.close()}
$('mobile-more').addEventListener('click',()=>{$('mobile-menu').showModal()});
$('mobile-menu-close').addEventListener('click',()=>$('mobile-menu').close());
$('mobile-manage').addEventListener('click',()=>{closeSheets();choose('manage')});
$('mobile-refresh').addEventListener('click',()=>{closeSheets();update()});
$('mobile-theme').addEventListener('click',()=>{$('theme').click();closeSheets()});
$('mobile-logout').addEventListener('click',()=>{closeSheets();$('logout').click()});
$('quick-refresh').addEventListener('click',()=>update());
$('quick-open').addEventListener('click',()=>{const r=quickRows.find(x=>quickKey(x,quickType)===$('quick-target').value);if(r)openSheet(r,quickType)});
$('resource-sheet-back').addEventListener('click',backToSheet);
$('resource-sheet-close').addEventListener('click',closeResourceSheet);
$('resource-sheet').addEventListener('close',()=>{if(!$('resource-sheet').open)resetSheetNavigation()});
matchMedia('(max-width:850px), (max-width:1100px) and (max-height:600px)').addEventListener('change',e=>{if(!e.matches)closeSheets()});

applyLanguage();
call('/session').then(s=>s.authenticated?showConsole():showLogin()).catch(e=>{$('login-error').textContent=e.message;showLogin()});
function tickAutoRefresh(){
 if($('console').hidden)return;
 updateConnectionText();
 if(monitorViewAvailable()&&!busy)update(false,true);
}
setInterval(tickAutoRefresh,AUTO_REFRESH_MS);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&(!lastUpdated||Date.now()-lastUpdated.getTime()>=AUTO_REFRESH_MS))tickAutoRefresh();
});

{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('busan-'+k);localStorage.setItem('busan-'+k,v)}catch(e){return null}};
const now=()=>new Date(Date.now()+9*36e5), today=()=>now().toISOString().slice(0,10); // 釜山時間 UTC+9
const md=d=>+d.slice(5,7)+'/'+ +d.slice(8), A=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const gm=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q), nv=q=>'https://map.naver.com/p/search/'+encodeURIComponent(q);
const DC=['d1','d2','d3','d4','d1','d4','d1','d4','d1'], ART=['rail','rail','rail','temple','coffee','light','light','rail','rail'], ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, OI={e:'bread',b:'bag',g:'cam'};
const S={day:0,md:0,kind:'',area:'',edit:null,draft:null,pf:'',pe:null,pd:null};

/* ---- 清單：行程裡的選項＋補充清單，共用同一組勾選 ---- */
const LIST=[], done=new Set(), mine=new Map();
const parse=(r,id,k,area,src)=>{const [n,d,q,u]=r.replace(/^[~!]/,'').split('|');return{id,k,area,n,d:d||'',q:q||n+' 부산',u:u||'',src,no:r[0]=='~',top:r[0]=='!'}};
DAYS.forEach((D,i)=>D.s.forEach((s,j)=>{s.items=(s.op||[]).map(([l,k,a],g)=>[l,k,a.map((r,x)=>{const o=parse(r,`d${i}-${j}-${g}-${x}`,k,s.ar||D.a,D.d);if(!o.no)LIST.push(o);return o})])}));
EXTRA.forEach(([k,area,n,d,q,u],i)=>LIST.push({id:'x'+i,k,area,n,d,q:q||n+' 부산',u}));
const item=(o,src)=>o.no?`<div class="no"><s>${esc(o.n)}</s>${o.d?'　'+esc(o.d):''}（原表已劃掉）</div>`:
`<div class="it${done.has(o.id)?' dn':''}" data-id="${esc(o.id)}"><input type="checkbox" id="${src?'l':'p'}_${esc(o.id)}" ${done.has(o.id)?'checked':''}><label for="${src?'l':'p'}_${esc(o.id)}"><b>${esc(o.n)}</b>${o.top?' <span class="top1">首選</span>':''}${o.d?`<br><small>${esc(o.d)}</small>`:''}${src&&o.src?`<br><small>排在 ${md(o.src)}</small>`:''}</label><span class="go">${o.mine?`<button class="b x" data-rm="${esc(o.id)}">刪除</button>`:''}${/^https:\/\//.test(o.u)?A(o.u,/maps\.app/.test(o.u)?'位置':'介紹'):''}${/maps\.app/.test(o.u)?'':A(gm(o.q),'地圖')}</span></div>`;

/* ---- 行程 ---- */
const links=s=>{const q=s.k||s.q,l=[];if(q){l.push(A(nv(q),'NAVER 地圖'),A(s.g||gm(q),'Google 地圖'))}else if(s.g)l.push(A(s.g,'Google 地圖'));if(s.k)l.push(`<button type="button" data-ko="${esc(s.k)}" data-kz="${esc(s.n)}">給司機看韓文</button>`);(s.l||[]).forEach(([t,u])=>l.push(A(u,t)));return l.length?`<div class="lk">${l.join('')}</div>`:''};
const mins=t=>{const m=/^(\d+):(\d+)/.exec(t);return m?m[1]*60+ +m[2]:null};
const cur=D=>{if(D.d!=today())return -1;const n=now().getUTCHours()*60+now().getUTCMinutes();let c=-1;D.s.forEach((s,i)=>{const m=mins(s.t);if(m!=null&&m<=n)c=i});return c};
const drawDays=()=>{$('days').innerHTML=DAYS.map((D,i)=>`<button class="day ${DC[i]}" data-i="${i}" aria-pressed="${i==S.day}"><b>${md(D.d)}</b><span>${D.w}${D.d==today()?' 今天':''}</span></button>`).join('')};
const drawDay=()=>{const D=DAYS[S.day],c=cur(D);
$('dayv').className=DC[S.day];$('dayv').innerHTML=`<div class="dh"><div><span class="dp">DAY${S.day+1}</span> <span class="m" style="display:inline-block;margin-left:6px">${md(D.d)}（${D.w}）${esc(D.a)}</span><h2 style="margin-top:6px">${esc(D.h)}</h2></div><img src="img/${ART[S.day]}.webp" alt=""></div>`+D.s.map((s,i)=>`<article class="st${s.mv?' mv':''}${i==c?' now':''}"><time>${i==c?'<span class="nowt">現在</span>':''}${esc(s.t)}</time><div><h3>${esc(s.n)}</h3>${s.pass?'<span class="tag p">釜山 PASS</span>':''}${s.c?`<span class="tag">${esc(s.c)}</span>`:''}${s.al?`<span class="tag a">${esc(s.al)}</span>`:''}${s.tr?`<p class="tr">${ic(/^步行/.test(s.tr)?"map":"bus")}${esc(s.tr)}</p>`:''}${s.nt?`<ul>${s.nt.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${s.w?`<p class="warn">提醒：${esc(s.w)}</p>`:''}${links(s)}${s.items.map(([l,k,a])=>`<details><summary>${ic(OI[k])}${esc(l)}（${a.filter(o=>!o.no).length}）</summary>${a.map(o=>item(o)).join('')}</details>`).join('')}</div></article>`).join('')};
const setDay=(i,scroll)=>{S.day=S.md=i;store('day',today()+'|'+i);drawDays();drawDay();const b=$('days').children[i];$('days').scrollLeft=b.offsetLeft-$('days').clientWidth/2+40;if(scroll&&$('days').getBoundingClientRect().top<=0)$('days').parentNode.scrollIntoView()};
$('days').onclick=e=>{const b=e.target.closest('.day');if(b)setDay(+b.dataset.i,1)};

/* ---- 地圖 ---- */
const K=Math.cos(35.15*Math.PI/180), P=(la,lo)=>[(lo-128.88)*K*11132,(35.27-la)*11132];
let V={x:1400,y:1300,w:3600}, G=[], sel=null;
$('ms').innerHTML=`<path d="${MAP.land}" fill="#e6dcc2" fill-rule="evenodd"/><path d="${MAP.lo}" fill="#56708f" fill-rule="evenodd"/><path d="${MAP.hi}" fill="#8096bc" fill-rule="evenodd"/><path d="${MAP.dong}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${MAP.gu}" fill="none" stroke="#f6f0e0" stroke-width="1.8" vector-effect="non-scaling-stroke"/>${RAIL.map(([c,a])=>`<path d="M${a.map(x=>P(x[1],x[2]).map(n=>n.toFixed(0)).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".95"/>`).join("")}<path id="rt" fill="none" stroke="#f08a42" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
const LABS=[['機場',35.198,128.945],['西面',35.205,129.05],['廣安里',35.122,129.14],['海雲台',35.147,129.2],['機張',35.225,129.2],['南浦洞',35.088,128.985],['影島',35.05,129.125]];
const groups=()=>{G=[];const by={};let n=0;(S.md<0?DAYS:[DAYS[S.md]]).forEach(D=>D.s.forEach(s=>{if(s.mv||!(s.p||s.k||s.q))return;const key=s.p||s.n;let g=by[key];if(!g){g=by[key]={key,no:s.p?++n:0,xy:s.p?P(...PINS[s.p]):null,s:[]};G.push(g)}g.s.push([D,s])}))};
const paint=()=>{const b=$('mb'),W=b.clientWidth,H=b.clientHeight;if(!W)return;const h=V.w*H/W;V.y=Math.max(V.y,h/2);const x0=V.x-V.w/2,y0=V.y-h/2,z=W/V.w;$('ms').setAttribute('viewBox',`${x0} ${y0} ${V.w} ${h}`);
const ps=G.filter(g=>g.xy).map(g=>({g,x:(g.xy[0]-x0)*z,y:(g.xy[1]-y0)*z}));
for(let k=0;k<(S.md<0?0:40);k++)for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],c=ps[j];let dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d<37){if(d<.5){dx=1;dy=.4;d=1}const m=(37-d)/2;a.x-=dx/d*m;a.y-=dy/d*m;c.x+=dx/d*m;c.y+=dy/d*m}}
$('rt').setAttribute('d',S.md<0?'':ps.map((p,i)=>(i?'L':'M')+(p.x/z+x0).toFixed(1)+' '+(p.y/z+y0).toFixed(1)).join(''));
$('mo').innerHTML=(S.md<0&&V.w>1500?LABS:V.w>1500?AREAS:RAIL.flatMap(l=>l[1]).filter(x=>x[0].endsWith('*'))).map(([n,la,lo])=>{const [x,y]=P(la,lo),t=n.endsWith('*');return`<span class="al${t?' sta':S.md<0?' lab':''}" style="left:${(x-x0)*z}px;top:${(y-y0)*z}px">${n.replace('*','')}</span>`}).join('')+ps.map(p=>`<button class="pin${S.md<0?' dot':''}${p.g.key==sel?' on':''}" data-k="${p.g.key}" style="left:${p.x}px;top:${p.y}px" aria-label="${esc(p.g.s[0][1].n)}">${p.g.no}</button>`).join('')};
const fit=()=>{const a=G.filter(g=>g.xy).map(g=>g.xy),b=$('mb');if(!a.length)return;const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys),r=b.clientWidth/b.clientHeight||1.5;V={x:(x1+x2)/2,y:(y1+y2)/2,w:Math.max(420,(x2-x1)*1.35,(y2-y1)*1.4*r)}};
const mlist=()=>{$('mlist').innerHTML=G.map(g=>`<div class="pl${g.key==sel?' on':''}" data-k="${esc(g.key)}"><b class="${g.no?'':'z'}">${S.md<0?'D'+(DAYS.indexOf(g.s[0][0])+1):g.no||'–'}</b><div>${g.s.map(([D,s])=>`<h3>${esc(s.n)}</h3><small>${S.md<0?md(D.d)+'　':''}${esc(s.t)}${s.c?'　'+esc(s.c):''}${g.no?'':'　未標在圖上'}</small>`).join('')}${links(g.s[0][1])}</div></div>`).join('')};
const drawMap=()=>{$('mdays').innerHTML=[['全部',-1],...DAYS.map((D,i)=>[md(D.d)+' '+D.w,i])].map(([t,i])=>`<button class="chip" data-i="${i}" aria-pressed="${i==S.md}">${t}</button>`).join('');groups();fit();paint();mlist()};
$('mdays').onclick=e=>{const b=e.target.closest('.chip');if(b){const x=$('mdays').scrollLeft;S.md=+b.dataset.i;sel=null;drawMap();$('mdays').scrollLeft=x}};
const zoom=f=>{V.w=Math.min(5200,Math.max(120,V.w*f));paint()};$('zi').onclick=()=>zoom(.6);$('zo').onclick=()=>zoom(1.6);$('zr').onclick=()=>{fit();paint()};
const pt=new Map();let moved=0;
$('mb').onpointerdown=e=>{if(e.target.closest('.zm'))return;pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0};
addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY],z=V.w/$('mb').clientWidth;if(pt.size==1){V.x-=(n[0]-o[0])*z;V.y-=(n[1]-o[1])*z}else{const c=[...pt].find(([i])=>i!=e.pointerId)[1],a=Math.hypot(o[0]-c[0],o[1]-c[1]),b=Math.hypot(n[0]-c[0],n[1]-c[1]);if(b>5)V.w=Math.min(5200,Math.max(120,V.w*a/b))}moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);pt.set(e.pointerId,n);if(moved>5)paint()});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(pt.delete(e.pointerId)&&t=='pointerup'&&moved<=5){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pin');if(b)pick(b.dataset.k)}});
const pick=k=>{sel=k;paint();mlist();document.querySelector('.pl.on')?.scrollIntoView({block:'center'})};
$('mo').onkeydown=e=>{const b=e.target.closest('.pin');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pick(b.dataset.k)}};
$('mb').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY>0?1.12:.89)}},{passive:false});
const rz=new ResizeObserver(()=>paint());rz.observe($('mb'));

/* ---- 清單頁 ---- */
const KN={e:'必吃',b:'必買',g:'必去'}, AO=['海雲台','廣安里','西面','機張','影島','南浦洞','釜山站','甘川洞','松島','機場','超商','外送','不限地區','其他'];
$('aa').innerHTML=['不限地區',...AO.filter(a=>a!='不限地區')].map(a=>`<option>${a}</option>`).join('');
const drawList=()=>{const all=[...LIST,...mine.values()],q=$('q').value.trim().toLowerCase();
const chip=(v,t,k)=>`<button class="chip" data-v="${v}" aria-pressed="${S[k]==v}">${t}</button>`,sx=$('areas').scrollLeft;
$('kinds').innerHTML=chip('','全部','kind')+Object.entries(KN).map(([v,t])=>chip(v,t,'kind')).join('')+chip('todo','還沒打勾','kind');
$('areas').innerHTML=chip('','所有地區','area')+AO.filter(a=>all.some(o=>o.area==a)).map(a=>chip(a,a,'area')).join('');$('areas').scrollLeft=sx;
const r=all.filter(o=>(!S.kind||(S.kind=='todo'?!done.has(o.id):o.k==S.kind))&&(!S.area||o.area==S.area)&&(!q||(o.n+o.d+o.q+o.area).toLowerCase().includes(q)));
$('lcount').textContent=`${r.length} 項，已完成 ${r.filter(o=>done.has(o.id)).length} 項`;
$('lv').innerHTML=AO.map(a=>{const x=r.filter(o=>o.area==a);return x.length?`<h3 class="gh" style="font-size:22px">${a}</h3>`+['e','b','g'].map(k=>{const y=x.filter(o=>o.k==k);return y.length?`<p class="m" style="margin-top:10px;font-weight:700">${KN[k]}</p>`+y.map(o=>item(o,1)).join(''):''}).join(''):''}).join('')||'<p style="padding:24px 0">找不到符合的項目。換個關鍵字，或清掉篩選條件。</p>'};
$('kinds').onclick=e=>{const b=e.target.closest('.chip');if(b){S.kind=b.dataset.v;drawList()}};$('areas').onclick=e=>{const b=e.target.closest('.chip');if(b){S.area=b.dataset.v;drawList()}};$('q').oninput=drawList;

/* ---- 共用資料庫 ---- */
let db=null, ready=false; const led=new Map(); const CF={rate:0.0248}; WHO={a:'旅伴 1',b:'旅伴 2',c:'旅伴 3'}
const say=t=>{$('dbs').textContent=t;$('dbs').hidden=!t};
const fail=e=>e?.code=='invalid_argument'?'資料格式有誤，沒有存成功。':e?.code=='quota_exceeded'?'瀏覽器儲存空間已滿，請先匯出備份，再刪除一些紀錄。':'沒有存成功，請重新整理後再試一次。';
const marks=()=>document.querySelectorAll('.it').forEach(r=>{const c=r.querySelector('input');if(c&&r.dataset.id){const d=done.has(r.dataset.id);c.checked=d;r.classList.toggle('dn',d)}});
const busy=new Set();
document.addEventListener('change',async e=>{const r=e.target.closest('.it');if(!r||!r.dataset.id)return;const id=r.dataset.id,on=e.target.checked;
if(!db||busy.has(id)){e.target.checked=!on;toast(db?'儲存中，請稍等。':'資料還沒讀取完成，暫時不能打勾。');return}
busy.add(id);on?done.add(id):done.delete(id);marks();try{on?await db.doc('checks/'+id).set({done:true}):await db.doc('checks/'+id).delete()}catch(x){on?done.delete(id):done.add(id);marks();toast(fail(x))}busy.delete(id)});
const toast=t=>{let b=$('toast');if(!b){b=document.createElement('p');b.id='toast';b.setAttribute('role','status');b.style.cssText='position:fixed;left:16px;right:16px;bottom:76px;z-index:20;background:#33302b;color:#fff;padding:12px 16px;border-radius:10px;max-width:520px;margin:auto';document.body.append(b)}b.textContent=t;b.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>b.hidden=true,4500)};
$('addf').onsubmit=async e=>{e.preventDefault();const n=$('an').value.trim();if(!n)return;if(!db)return toast('資料還沒讀取完成，暫時不能新增。');const b=e.submitter;b&&(b.disabled=true);try{await db.collection('items').add({k:$('ak').value,area:$('aa').value,n,d:$('ad').value.trim()});$('an').value=$('ad').value='';toast('已加入清單。')}catch(x){toast(fail(x))}b&&(b.disabled=false)};

/* ---- 記帳 ---- */
const nf=n=>Math.round(n).toLocaleString('zh-TW'), num=v=>{const n=parseFloat(String(v).replace(/[,，\s]/g,''));return isFinite(n)?n:null};
const twd=r=>r.act??(r.amt==null?null:r.cur=='TWD'?r.amt:r.amt*(r.rate||CF.rate));
const people=()=>{const p=$('payer').value,c={};for(const k in WHO){const e=$('sp-'+k);c[k]=e?e.checked:true}
$('payer').innerHTML=Object.entries(WHO).map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('');if(p)$('payer').value=p;
$('spl').innerHTML=Object.entries(WHO).map(([k,n])=>`<label><input type="checkbox" id="sp-${k}" ${c[k]?'checked':''}>${esc(n)}</label>`).join('')};people();
const conv=()=>{const a=num($('amt').value);$('conv').textContent=a==null?'':$('cur').value=='KRW'?'約 NT$'+nf(a*CF.rate):'約 ₩'+nf(a/CF.rate)};
const settle=rs=>{const b={a:0,b:0,c:0};rs.forEach(r=>{const v=twd(r);if(r.settled||v==null||!r.split?.length||!(r.payer in b))return;b[r.payer]+=v;r.split.forEach(k=>{if(k in b)b[k]-=v/r.split.length})});
const o=[];for(let i=0;i<4;i++){const s=Object.entries(b).sort((x,y)=>x[1]-y[1]),[f,l]=[s[0],s[2]],m=Math.min(-f[1],l[1]);if(m<1)break;o.push([f[0],l[0],m]);b[f[0]]+=m;b[l[0]]-=m}return o};
const ord=()=>[...led].map(([id,r])=>({id,...r})).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.at||0)-(a.at||0));
const drawMoney=()=>{const rs=ord(),pend=rs.filter(r=>twd(r)==null),ok=rs.filter(r=>twd(r)!=null),t=ok.reduce((s,r)=>s+twd(r),0);
$('tot').textContent=ready?'NT$'+nf(t):'—';$('totn').textContent=ready?`${ok.length} 筆${pend.length?`，另有 ${pend.length} 筆待補金額`:''}`:'';
const o=settle(ok);$('owe').innerHTML=!ready?'—':o.length?o.map(([f,l,m])=>`<div>${esc(WHO[f])} 要給 ${esc(WHO[l])} NT$${nf(m)}</div>`).join(''):'目前互不相欠';
let last;$('rows').innerHTML=rs.map(r=>{const v=twd(r),h=r.date!=last?`<p class="m" style="margin-top:16px;font-weight:700">${r.date?esc(r.date.replace(/-/g,'/')):'未填日期'}</p>`:'';last=r.date;const sp=(r.split||[]).filter(k=>WHO[k]).map(k=>WHO[k]).join('、');
return h+`<div class="row"><div><b>${esc(r.title)}</b><br><small>${esc(r.cat)}　${v==null?'待補金額':`${esc(WHO[r.payer]||'')} 付，${r.settled?'已結清':esc(sp)+' 分攤'}`}</small>${r.note?`<br><small>${esc(r.note)}</small>`:''}</div><div class="n">${v==null?'—':'NT$'+nf(v)}${r.cur=='KRW'&&r.amt!=null?`<br><small>₩${nf(r.amt)}</small>`:''}</div><div class="ac"><button data-ed="${esc(r.id)}">${v==null?'補金額':'修改'}</button><button class="del" data-del="${esc(r.id)}">刪除</button></div></div>`}).join('')||`<p style="padding:16px 0">${ready?'還沒有紀錄。從上方表單記下第一筆。':'讀取中…'}</p>`;
const c={};ok.forEach(r=>c[r.cat]=(c[r.cat]||0)+twd(r));const e=Object.entries(c).sort((a,b)=>b[1]-a[1]),mx=e[0]?.[1]||1;$('bars').innerHTML=e.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><span><i style="width:${v/mx*100}%"></i></span><b>NT$${nf(v)}</b></div>`).join('')||'<p class="m">記帳後會顯示各分類金額。</p>';drawBud()};
const drawBud=()=>{const t=BUD.reduce((s,b)=>s+b[3],0);$('bud').innerHTML=BUD.map(([d,n,c,k,m],i)=>`<div class="row"><div><b>${n}</b><br><small>${d?md(d)+'　':''}${m}</small></div><div class="n">₩${nf(k)}<br><small>約 NT$${nf(k*CF.rate)}</small></div><div class="ac"><button data-bud="${i}">帶入記帳</button></div></div>`).join('')+`<div class="row"><b>合計</b><div class="n">₩${nf(t)}<br><small>約 NT$${nf(t*CF.rate)}</small></div></div>`};
const fill=(r,id)=>{S.edit=id||null;$('amt').value=r.amt??'';$('cur').value=r.cur||'KRW';$('ttl').value=r.title||'';$('cat').value=r.cat||'餐飲';$('payer').value=r.payer||store('payer')||'a';for(const k in WHO)$('sp-'+k).checked=r.split?r.split.includes(k):true;$('dt').value=r.date||'';$('act').value=r.act??'';$('memo').value=r.note||'';$('stl').checked=!!r.settled;$('mft').textContent=id?'修改這筆':'記一筆';$('sv').textContent=id?'儲存修改':'存入帳本';$('cx').hidden=!id;$('mer').textContent='';conv();snap()};
const read=()=>({amt:$('amt').value,cur:$('cur').value,title:$('ttl').value,cat:$('cat').value,payer:$('payer').value,split:Object.keys(WHO).filter(k=>$('sp-'+k).checked),date:$('dt').value,act:$('act').value,note:$('memo').value,settled:$('stl').checked});
const snap=()=>{S.draft=read()};
$('mf').oninput=()=>{conv();snap()};$('cx').onclick=()=>fill({});
$('mf').onsubmit=async e=>{e.preventDefault();const f=read(),er=t=>$('mer').textContent=t,a=num(f.amt),ac=num(f.act);if(a==null&&ac==null)return er('請輸入金額。');if((a??0)<0||(ac??0)<0)return er('金額不能是負數。');if(!f.title.trim())return er('請輸入項目名稱。');if(!f.split.length)return er('請至少選一位分攤的人。');if(!db||!ready)return er('帳本還沒讀取完成，內容先留在這裡，稍後再按一次。');
const old=S.edit&&led.get(S.edit),d={title:f.title.trim(),amt:a,cur:f.cur,rate:old?.rate||CF.rate,act:ac,cat:f.cat,payer:f.payer,split:f.split,date:f.date||today(),note:f.note.trim(),settled:f.settled,at:old?.at||Date.now()};
$('sv').disabled=true;er('');try{S.edit?await db.doc('ledger/'+S.edit).set(d):await db.collection('ledger').add(d);store('payer',f.payer);const was=S.edit;fill({});toast(was?'已更新。':`已記下「${d.title}」NT$${nf(twd(d))}。`)}catch(x){er(fail(x))}$('sv').disabled=false};
$('cf').onsubmit=async e=>{e.preventDefault();const r=num($('rate').value);if(!(r>0&&r<1)){$('cfm').textContent='請輸入 0 到 1 之間的數字，例如 0.0248。';return}if(!db){$('cfm').textContent='帳本還沒讀取完成，暫時不能儲存。';return}try{await db.doc('config/main').set({rate:r});$('cfm').textContent='已儲存。'}catch(x){$('cfm').textContent=fail(x)}};
$('cp').onclick=async()=>{const t=[['日期','項目','分類','韓元','台幣','付款人','分攤','已結清','備註'],...ord().map(r=>[r.date,r.title,r.cat,r.cur=='KRW'?r.amt??'':'',twd(r)==null?'':Math.round(twd(r)),WHO[r.payer]||'',(r.split||[]).map(k=>WHO[k]).join('、'),r.settled?'是':'',r.note])].map(r=>r.map(c=>String(c??'').replace(/[\t\n]/g,' ')).join('\t')).join('\n');try{await navigator.clipboard.writeText(t);toast('已複製，可直接貼到 Excel 或 Google 試算表。')}catch(e){toast('瀏覽器不允許複製，請換一個瀏覽器再試。')}};
let arm;
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
if(D.ko){$('ko').textContent=D.ko;$('kz').textContent=D.kz;$('dg').showModal()}
else if(D.bud){const [d,title,cat,amt,note]=BUD[D.bud];fill({date:d||'',title,cat,amt,note});$('mf').scrollIntoView();}
else if(D.ed){fill(led.get(D.ed),D.ed);$('mf').scrollIntoView();$('amt').focus()}
else if(D.del||D.rm){if(arm!=b){if(arm)arm.textContent='刪除';arm=b;b.textContent='再按一次確認刪除';return}arm=null;try{await db.doc((D.del?'ledger/':'items/')+(D.del||D.rm)).delete();if(S.edit==D.del)fill({})}catch(x){toast(fail(x))}}});
$('dgx').onclick=()=>$('dg').close();

/* ---- 必帶物品：pack/<id> 存物品，packmeta/main 存第幾輪清點；物品的 round 等於目前輪次就算已帶 ---- */
const PG=['行李','證件與錢','電子用品','衣物與配件','隱形眼鏡','保養與化妝','盥洗','衛生與藥品','隨身小物','其他'], PB=['小包包','小行李','大行李','未分配'];
const pack=new Map(), PK={round:1,ok:false}, pdone=o=>o.round===PK.round;
$('pg').innerHTML=PG.map(x=>`<option>${x}</option>`).join('');$('pb2').innerHTML=PB.map(x=>`<option>${x}</option>`).join('');$('pb2').value='未分配';
const bag=o=>PB.includes(o.bag)?o.bag:'未分配', grp=o=>PG.includes(o.g)?o.g:'其他';
const drawPack=()=>{const all=[...pack].map(([id,o])=>({id,...o})).sort((a,b)=>(a.o??0)-(b.o??0)),n=all.filter(pdone).length,foc=document.activeElement?.id;
$('pkc').textContent=!PK.ok?'讀取中…':all.length&&n==all.length?`${n} 項全部帶齊了`:`已帶 ${n} 項，還有 ${all.length-n} 項`;$('pkb').style.width=(all.length?n/all.length*100:0)+'%';
$('pkf').innerHTML=[['','全部'],['todo','還沒帶'],...PB.map(b=>[b,b])].map(([v,t])=>`<button class="chip" data-v="${v}" aria-pressed="${S.pf==v}">${t}${PB.includes(v)?' '+all.filter(o=>bag(o)==v&&!pdone(o)).length:''}</button>`).join('');
const r=all.filter(o=>!S.pf||(S.pf=='todo'?!pdone(o):bag(o)==S.pf));
$('pkv').innerHTML=PG.map(g=>{const x=r.filter(o=>grp(o)==g);return x.length?`<div class="pkg"><h3>${g}</h3>${x.map(o=>`<div class="it${pdone(o)?' dn':''}" data-pk="${esc(o.id)}"><input type="checkbox" id="k_${esc(o.id)}" ${pdone(o)?'checked':''}><label for="k_${esc(o.id)}"><b>${esc(o.n)}</b><br><small>${esc([bag(o)=='未分配'?'':'放'+bag(o),o.note].filter(Boolean).join('，'))}</small></label><span class="go"><button data-pe="${esc(o.id)}">修改</button><button class="del" data-pd="${esc(o.id)}">刪除</button></span></div>`).join('')}</div>`:''}).join('')||`<p style="padding:20px 0">${!PK.ok?'':all.length?'這個篩選裡沒有物品了。':'還沒有物品。從「新增物品」加入第一項。'}</p>`;
if(foc?.startsWith('k_'))$(foc)?.focus({preventScroll:true})};
$('pkf').onclick=e=>{const b=e.target.closest('.chip');if(b){const x=$('pkf').scrollLeft;S.pf=b.dataset.v;drawPack();$('pkf').scrollLeft=x}};
$('pkv').onchange=async e=>{const id=e.target.closest('.it')?.dataset.pk,o=pack.get(id),on=e.target.checked;if(!o)return;if(!db||busy.has(id)){e.target.checked=!on;return toast(db?'儲存中，請稍等。':'資料還沒讀取完成，暫時不能打勾。')}
busy.add(id);try{await db.doc('pack/'+id).update({round:on?PK.round:0})}catch(x){drawPack();toast(fail(x))}busy.delete(id)};
const pfill=(o,id)=>{S.pe=id||null;$('pn').value=o?.n||'';$('po').value=o?.note||'';$('pg').value=o?grp(o):$('pg').value;$('pb2').value=o?bag(o):$('pb2').value;$('pkt').textContent=id?'修改物品':'新增物品';$('ps').textContent=id?'儲存修改':'加入清單';$('pc').hidden=!id;$('per').textContent=''};
$('pc').onclick=()=>pfill();
$('pf').onsubmit=async e=>{e.preventDefault();const n=$('pn').value.trim();if(!n){$('per').textContent='請輸入物品名稱。';return}if(!db||!PK.ok){$('per').textContent='清單還沒讀取完成，內容先留在這裡，稍後再按一次。';return}
const d={n,note:$('po').value.trim(),g:$('pg').value,bag:$('pb2').value},id=S.pe;$('ps').disabled=true;try{id?await db.doc('pack/'+id).update(d):await db.collection('pack').add({...d,o:Date.now(),round:0});pfill();toast(id?'已更新。':`已加入「${n}」。`)}catch(x){$('per').textContent=fail(x)}$('ps').disabled=false};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pe],[data-pd],[data-reset]');if(!b)return;const D=b.dataset;
if(D.pe){$('pkd').open=true;pfill(pack.get(D.pe),D.pe);$('pkd').scrollIntoView();$('pn').focus();return}
if(!db)return toast('資料還沒讀取完成，暫時不能修改。');
if(!b.armed){const t=b.textContent;b.armed=1;b.textContent='再按一次確認';setTimeout(()=>{b.armed=0;b.textContent=t},4000);return}
try{if(D.pd){await db.doc('pack/'+D.pd).delete();if(S.pe==D.pd)pfill()}else{await db.doc('packmeta/main').set({round:PK.round+1});toast('已全部取消勾選。')}}catch(x){toast(fail(x))}});

/* ---- 資訊 ---- */
$('todo').innerHTML=TODO.map(([id,n])=>`<div class="it" data-id="${id}"><input type="checkbox" id="${id}"><label for="${id}"><b>${n}</b></label></div>`).join('');
for(const [z,i] of[['P','pp'],['B','pb']])$(i).innerHTML=PASS.filter(p=>p[0]==z).map(p=>`<div class="ps${p[5]?' u':''}"><span>${p[2]}</span><b>${p[5]?p[5]+' 使用':''}</b><small>${p[1]}${p[4]?'，'+p[4]:''}</small><small>₩${p[3]}</small></div>`).join('');
$('desk').innerHTML=DESK.map(([a,b])=>`<tr><td>${a}<td>${b}`).join('');

/* ---- 備份與旅伴名稱 ---- */
$('bx').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(Store.dump(),null,1)],{type:'application/json'}));a.href=u;a.download='busan-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('備份檔已下載。')};
$('bi').onclick=()=>$('bf').click();
$('bf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{toast(`已匯入 ${Store.merge(JSON.parse(await f.text()))} 筆資料。`)}catch(x){toast(x?.code?fail(x):'這不是本網站的備份檔，沒有匯入任何資料。')}};
$('wf').onsubmit=async e=>{e.preventDefault();if(!db)return toast('這個瀏覽器不允許儲存資料。');const d={};for(const k in WHO)d[k]=$('w-'+k).value.trim()||WHO[k];try{await db.doc('config/names').set(d);toast('已儲存旅伴名稱。')}catch(x){toast(fail(x))}};

/* ---- 啟動 ---- */
const route=()=>{const v=['plan','map','list','money','pack','info'].includes(location.hash.slice(1))?location.hash.slice(1):'plan';document.querySelectorAll('section[data-v]').forEach(s=>s.classList.toggle('on',s.dataset.v==v));document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.body.classList.toggle('sm',v!='plan');if(v=='map')drawMap();if(v=='list')drawList();scrollTo(0,0)};
const start=s=>{if(s&&typeof s=='object')Object.assign(S,s);else{const i=DAYS.findIndex(D=>D.d==today()),m=(store('day')||'').split('|');S.day=S.md=i>=0?i:m[0]==today()?+m[1]||0:today()>'2027'?8:0}
const d=S.draft,ed=S.edit;fill(d||{},ed);drawDays();setDay(S.day);drawMoney();drawPack();if(S.pd){pfill(S.pd,S.pe);$('pkd').open=!!(S.pe||S.pd.n)}$('rate').value=CF.rate;addEventListener('hashchange',route);route();connect()};
const connect=async()=>{const late=setTimeout(()=>say('帳本連線比較久，行程可以先看；記帳請等連上再存。'),10000);
try{db=Store.open();if(db)Store.seed('packmeta/seeded',Object.fromEntries(PACK.map(([g,n,note,bag],i)=>['pack/p'+String(i+1).padStart(2,'0'),{g,n,note,bag,o:i+1,round:0}])))}catch(e){db=null}
if(!db){clearTimeout(late);say('這個瀏覽器不允許儲存資料（可能是無痕模式），記帳與打勾無法使用；行程與地圖仍可查看。');return}
const lost=()=>{ready=false;clearTimeout(late);say('與帳本的連線中斷，請重新整理頁面。')};
db.collection('ledger').onSnapshot(s=>{led.clear();s.docs.forEach(d=>led.set(d.id,d.data()));if(!s.metadata.fromCache||s.size)ready=true;if(!s.metadata.fromCache){clearTimeout(late);say('')}drawMoney()},lost);
db.collection('checks').onSnapshot(s=>{done.clear();s.docs.forEach(d=>d.data().done&&done.add(d.id));marks();if($('lv').innerHTML&&location.hash=='#list')drawList()},()=>{});
db.collection('items').onSnapshot(s=>{mine.clear();s.docs.forEach(d=>{const x=d.data();mine.set(d.id,{id:d.id,k:x.k in KN?x.k:'b',area:AO.includes(x.area)?x.area:'其他',n:String(x.n||''),d:String(x.d||''),q:x.n+' 부산',u:'',mine:1})});if(location.hash=='#list')drawList()},()=>{});
db.collection('pack').onSnapshot(s=>{pack.clear();s.docs.forEach(d=>pack.set(d.id,d.data()));if(!s.metadata.fromCache||s.size)PK.ok=true;drawPack()},()=>{$('pkc').textContent='與清單的連線中斷，請重新整理頁面。'});
db.doc('packmeta/main').onSnapshot(s=>{PK.round=s.exists&&+s.data().round||1;drawPack()},()=>{});
db.doc('config/names').onSnapshot(s=>{const d=s.exists?s.data():{};for(const k in WHO){if(d[k])WHO[k]=String(d[k]);if(document.activeElement!=$('w-'+k))$('w-'+k).value=WHO[k]}people();drawMoney()});
db.doc('config/main').onSnapshot(s=>{const r=s.exists&&+s.data().rate;if(r>0&&r<1){CF.rate=r;if(document.activeElement!=$('rate'))$('rate').value=r;conv();drawMoney()}},()=>{})};
start();
setInterval(()=>{if(DAYS[S.day].d==today()){const c=cur(DAYS[S.day]);document.querySelectorAll('#dayv .st').forEach((x,i)=>x.classList.toggle('now',i==c))}},60000);
}

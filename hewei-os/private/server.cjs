// Private, same-origin deployment. Run with Node 24 or later.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {DatabaseSync}=require('node:sqlite')
const Rules=require('../console/assets/rules.js')
const root=path.resolve(__dirname,'../console')
global.window=global
global.Rules=Rules
require('../console/assets/data.js')
require('../console/assets/ledger.js')
const blank=()=>BLANK()
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const json=JSON.stringify, same=(a,b)=>json(a)===json(b)
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const rights={
  STORE:'orders leaves punches revenueDays expenses tasks shifts checks utilities requests movements shipments',
  SUPPLIER:'orders recons quotations',
  FACTORY:'workOrders shipments',
  FINANCE:'expenses vouchers journal invoices payments settlements budgets payroll recons utilities',
  PURCHASER:'orders recons plans inventory movements stocktakes transfers batches adjustments prices requests schemes materials warehouses suppliers asks quotations workOrders shipments yields',
  MERCHANDISER:'dishes boms',
  REGION_MANAGER:'orders recons plans inspections schedules cleaning attendanceRows revenueDays expenses tasks notices stocktakes transfers inventory movements shifts checks utilities requests'
}
const readOnly={
  STORE:'stores sales suppliers schemes params approvals inventory materials staff notices vouchers transfers',
  SUPPLIER:'suppliers asks params stores',FACTORY:'stores requests',
  FINANCE:'sales orders revenueDays stores suppliers campaigns dishes boms inventory movements attendanceRows staff',
  PURCHASER:'stores params approvals vouchers dishes boms inventory revenueDays sales',
  MERCHANDISER:'stores params sales revenueDays',
  REGION_MANAGER:'stores asks quotations punches leaves suppliers schemes materials vouchers params approvals sales dishes boms orders shipments'
}
const home={STORE:'store/',SUPPLIER:'supplier/',FACTORY:'factory/'}
const keys=(dict,user)=>(dict[user.role]||'').split(' ').filter(Boolean)
function belongs(u,d,key,x){
  const store=d.stores.find(s=>s.code===u.scope)?.name
  if(u.role==='STORE'){
    if(key==='stores')return x.code===u.scope
    if(key==='shipments')return !!store&&x.to===store
    if(key==='transfers')return !!store&&(x.to===store||x.from===store)
    if(['suppliers','params','approvals','materials'].includes(key))return true
    if(key==='schemes'&&!x.store)return true
    if(['notices','vouchers'].includes(key)&&x.store==='全部门店')return true
    return !!store&&x.store===store
  }
  if(u.role==='SUPPLIER'){
    if(key==='suppliers')return x.code===u.scope
    if(['asks','params'].includes(key))return true
    const supplier=d.suppliers.find(s=>s.code===u.scope)?.name
    if(key==='stores')return !!supplier&&d.orders.some(o=>o.store===x.name&&belongs(u,d,'orders',o))
    return !!supplier&&x.supplier===supplier&&!['待审核','待区域审批','待总监审批','已驳回'].includes(x.status)
  }
  return true
}
function project(d,u){
  if(u.role==='HQ_ADMIN')return d
  const out=blank()
  out.org=d.org
  for(const k of [...keys(rights,u),...keys(readOnly,u)]){
    out[k]=(d[k]||[]).filter(x=>belongs(u,d,k,x)).map(x=>{
      if(k==='stores'&&u.role==='SUPPLIER')return {name:x.name}
      if(k==='stores'&&['FACTORY','STORE','PURCHASER'].includes(u.role))return {name:x.name,code:x.code,region:x.region,status:x.status,manager:u.role==='STORE'?x.manager:''}
      if(k==='suppliers'&&u.role==='STORE')return {name:x.name,code:x.code,status:x.status}
      if(k==='staff'&&u.role==='STORE')return {name:x.name,role:x.role,status:x.status,store:x.store}
      if(k==='sales')return {...x,member:''}
      return x
    })
  }
  return out
}
function checkOrder(previous,next,user,d){
  const role=user.role
  if(!previous){
    if(role==='SUPPLIER')fail(403,'订单须由采购方创建')
    const test={...next,status:'待接单'}
    const problem=Rules.orderCheck(d,test)
    if(problem||!Ledger.validMoney(next.amount)||!(next.qty>0)||!next.item||test.status!==next.status)fail(422,problem||'请核对订货金额、数量及审批状态')
    return
  }
  if(same(previous,next))return
  if(previous.status==='待区域审批'&&!['REGION_MANAGER','HQ_ADMIN'].includes(role))fail(403,'请由区域经理审批')
  if(previous.status==='待总监审批'&&role!=='HQ_ADMIN')fail(403,'请由总部终审')
  if(next.status==='待接单'&&previous.status==='待区域审批'&&d.approvals.some(x=>x.doc==='采购订单'&&x.status==='启用'&&x.approver.includes('总监')))fail(422,'尚未终审')
  if(['STORE','SUPPLIER'].includes(role)){
    const allowed=role==='SUPPLIER'?{'待接单':['待发货','已拒单'],'待发货':['已发货']}:{'已发货':['已完成'],'待收货':['已完成']}
    if(!allowed[previous.status]?.includes(next.status))fail(422,'订单状态已变化')
    if(role==='STORE'&&previous.qty){
      const qty=next.receivedQty
      if(!Number.isFinite(qty)||qty<0||qty>previous.qty)fail(422,'实收数量无效')
      const expected=qty===previous.qty?previous.amount:(Ledger.num(previous.amount)*qty/previous.qty).toFixed(2)
      if(Ledger.cents(next.payable??next.amount)!==Ledger.cents(expected)||qty<previous.qty&&!next.reason)fail(422,'请核对验收差额与原因')
    }
    const changes=role==='SUPPLIER'?['status','statusText','reason','tracking','carrier']:['status','received','receivedQty','payable','statusText','reason','quality','evidence']
    for(const k of new Set([...Object.keys(previous),...Object.keys(next)]))if(!changes.includes(k)&&!same(previous[k],next[k]))fail(422,'订单基础资料不可修改')
  }
}
function apply(d,submitted,u){
  const admin=u.role==='HQ_ADMIN',before=project(d,u),out=structuredClone(d),changes=[]
  for(const [k,x] of Object.entries(before)){
    const value=submitted[k]
    if(k==='logs'||same(value,x))continue
    if(!admin&&!keys(rights,u).includes(k))fail(403,'当前岗位不可写入 '+k)
    if(k==='org'&&admin){out.org=value;changes.push(k);continue}
    if(!Array.isArray(x)||!Array.isArray(value))fail(422,'数据结构不符 '+k)
    if(value.some(row=>!row||typeof row!=='object'||!belongs(u,d,k,row)))fail(403,'超出数据范围')
    if(home[u.role]&&value.length<x.length)fail(403,'业务端不可移除记录')
    if(home[u.role]&&x.some(old=>!value.some(row=>k==='revenueDays'?old.store===row.store&&(old.date===row.date||row.movedFrom===old.date&&row.status==='待复核'&&!x.some(a=>a.date===row.date)):k==='recons'?old.period===row.period&&old.supplier===row.supplier:old.no===row.no)))fail(422,'请保留已有单据')
    if(u.role==='STORE'&&['punches','checks','shifts','leaves','requests','utilities','movements','expenses'].includes(k)){
      if(x.some(old=>!value.some(row=>same(row,old))))fail(422,'门店已提交的历史单据不可覆盖')
      if(['leaves','requests'].includes(k)&&value.some(r=>!x.some(a=>same(a,r))&&(r.posted||r.status)))fail(422,'请由总部审核')
    }
    if(k==='quotations'){
      for(const row of value.filter(r=>!x.some(a=>same(a,r)))){
        const request=d.asks.find(a=>a.no===row.ask)
        if(!request||request.posted||request.deadline<Ledger.day()||!Ledger.validMoney(row.price))fail(422,'询价已截止或报价无效')
      }
    }
    if(k==='recons'&&u.role==='SUPPLIER'){
      for(const row of value.filter(r=>!x.some(a=>same(a,r)))){
        const old=x.find(a=>a.period===row.period)
        if(old){
          if(old.origin==='供应商'||old.status!=='待确认'||!same({...old,status:'已确认'},row))fail(422,'只能确认采购方发起的对账')
        }else{
          const orders=d.orders.filter(o=>o.supplier===row.supplier&&o.status==='已完成'&&o.received?.startsWith(row.period))
          const amount=orders.reduce((total,o)=>total+Ledger.cents(o.payable??o.amount),0)
          if(!Rules.flag(d,'supplierRecon')||!orders.length||amount!==Ledger.cents(row.payable)||row.origin!=='供应商'||row.status!=='待确认')fail(422,'请按已收货单据发起对账')
        }
      }
    }
    if(k==='orders'){
      const old=new Map(x.map(row=>[row.no,row]))
      for(const row of value)checkOrder(old.get(row.no),row,u,d)
    }
    if(k==='expenses'&&u.role==='STORE'&&value.some(r=>!x.some(a=>same(a,r))&&(r.status!=='待审批'||!Ledger.validMoney(r.amount))))fail(422,'门店只能提交待审批费用')
    if(k==='revenueDays'&&u.role==='STORE'){
      for(const row of value){
        if(x.some(a=>same(a,row)))continue
        if(row.status!=='待复核'||Ledger.reportAmount(row.net)===null||!/^\d{4}-\d{2}-\d{2}$/.test(row.date))fail(422,'门店只能提交有效的待复核日报')
      }
    }
    if(k==='workOrders'&&value.some(w=>w.status==='已完成'&&Number(w.output)+Number(w.loss)!==Number(w.qty)&&!x.some(a=>same(a,w))))fail(422,'工单产出及损耗不平衡')
    if(k==='vouchers'&&u.role!=='FINANCE'&&!admin)fail(403,'无结账权限')
    out[k]=value.concat(d[k].filter(r=>!belongs(u,d,k,r)))
    changes.push(k)
  }
  if(u.role==='STORE'){
    const expected=structuredClone(d)
    for(const o of out.orders){
      const before=d.orders.find(x=>x.no===o.no)
      if(before&&Ledger.ready(before)&&o.status==='已完成')Ledger.receive(expected,{...before,receivedQty:o.receivedQty})
    }
    for(const shipment of out.shipments){
      const old=d.shipments.find(x=>x.no===shipment.no)
      if(same(old,shipment))continue
      if(!old||old.status!=='已发车'||!same({...old,status:'已签收'},shipment))fail(422,'只能签收已发车配送')
      if(old.product)Ledger.move(expected,old.to,old.product,'份',Number(old.items),old.no)
    }
    const sorted=rows=>[...rows].sort((a,b)=>a.no.localeCompare(b.no))
    if(!same(sorted(out.movements),sorted(expected.movements)))fail(422,'请核对入库记录与实收数量')
  }
  const error=Rules.validate(d,out)
  if(error)fail(422,error)
  if(changes.length)out.logs.unshift({no:Ledger.id('LOG'),who:u.login,action:'更新',time:new Date().toLocaleString('zh-CN'),target:changes.join('、'),ip:'—'})
  return out
}
function init(file){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS tenants(tenant TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS users(login TEXT PRIMARY KEY, salt TEXT NOT NULL, digest TEXT NOT NULL, tenant TEXT NOT NULL, role TEXT NOT NULL, scope TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, login TEXT NOT NULL, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS history(tenant TEXT,rev INTEGER,who TEXT,saved INTEGER,data TEXT, PRIMARY KEY(tenant,rev));`)
  return db
}
function createUser(db,login,password,tenant,role,scope=''){
  if(!login||!tenant||password.length<12||!(Object.hasOwn(rights,role)||role==='HQ_ADMIN')||(['STORE','SUPPLIER'].includes(role)&&!scope))fail(400,'请填写账号、至少 12 位口令、组织、有效岗位及门店或供应商编码')
  const salt=crypto.randomBytes(16).toString('hex')
  db.prepare('INSERT OR IGNORE INTO tenants VALUES (?,1,?)').run(tenant,json(blank()))
  db.prepare('INSERT INTO users VALUES (?,?,?,?,?,?)').run(login,salt,crypto.scryptSync(password,salt,64).toString('hex'),tenant,role,scope)
}
function server(db){
  const blocked=new Map()
  return http.createServer(async(req,res)=>{
    const send=(code,body,type='text/plain;charset=utf-8')=>{res.writeHead(code,{'Content-Type':type});res.end(body)}
    const redirect=target=>{res.writeHead(303,{Location:target});res.end()}
    const read=async()=>{const chunks=[];let n=0;for await(const c of req){n+=c.length;if(n>10e6)fail(413,'数据超出容量');chunks.push(c)}return Buffer.concat(chunks).toString()}
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('X-Frame-Options','DENY')
    try{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      if(req.method!=='GET'&&req.headers.origin&&req.headers.origin!==(process.env.PUBLIC_ORIGIN||'http://'+req.headers.host))fail(403,'来源不匹配')
      if(pathname==='/login'&&req.method==='GET')return send(200,fs.readFileSync(path.join(__dirname,'login.html')),'text/html;charset=utf-8')
      const sid=hash((req.headers.cookie||'').match(/(?:^|; *)canteen=([a-f0-9]+)/)?.[1]||'')
      if(pathname==='/login'&&req.method==='POST'){
        const fields=new URLSearchParams(await read()),login=fields.get('login')||''
        if((blocked.get(login)||0)>Date.now())return send(429,'请稍后再试')
        const u=db.prepare('SELECT * FROM users WHERE login=?').get(login)
        if(!u||!crypto.timingSafeEqual(crypto.scryptSync(fields.get('password')||'',u.salt,64),Buffer.from(u.digest,'hex'))){
          blocked.set(login,Date.now()+3000);return send(401,'登录失败，请返回重试')
        }
        const current=db.prepare('SELECT data FROM tenants WHERE tenant=?').get(u.tenant)
        const state=JSON.parse(current.data)
        state.logs.unshift({no:Ledger.id('LOGIN'),who:login,action:'登录',time:new Date().toLocaleString('zh-CN'),target:u.role,ip:'—'})
        db.prepare('UPDATE tenants SET data=?,rev=rev+1 WHERE tenant=?').run(json(state),u.tenant)
        const token=crypto.randomBytes(32).toString('hex')
        db.prepare('DELETE FROM sessions WHERE expires<? OR id=?').run(Date.now(),sid)
        db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(token),login,Date.now()+8*3600e3)
        res.setHeader('Set-Cookie','canteen='+token+'; HttpOnly; SameSite=Strict; Path=/'+(process.env.PUBLIC_ORIGIN?.startsWith('https:')?'; Secure':''))
        return redirect('/'+(home[u.role]||'')+'index.html')
      }
      if(pathname==='/logout'){
        db.prepare('DELETE FROM sessions WHERE id=?').run(sid)
        res.setHeader('Set-Cookie','canteen=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict')
        return redirect('/login')
      }
      const u=db.prepare('SELECT u.tenant,u.role,u.scope,u.login FROM users u JOIN sessions s ON s.login=u.login WHERE s.id=? AND s.expires>?').get(sid,Date.now())
      if(!u)return pathname==='/state'?send(401,'请重新登录'):redirect('/login')
      if(pathname==='/state'){
        const body=req.method==='PUT'?JSON.parse(await read()):null
        const row=db.prepare('SELECT * FROM tenants WHERE tenant=?').get(u.tenant)
        const data=JSON.parse(row.data)
        if(req.method==='GET')return send(200,json({payload:json(project(data,u)),updatedAt:row.rev}),'application/json')
        if(!body||body.version!==row.rev)return send(409,'版本已更新，请重新同步')
        const next=apply(data,body.data,u)
        db.exec('BEGIN IMMEDIATE')
        try{
          if(!db.prepare('UPDATE tenants SET rev=rev+1,data=? WHERE tenant=? AND rev=?').run(json(next),u.tenant,row.rev).changes)fail(409,'版本已变化')
          db.prepare('INSERT INTO history VALUES(?,?,?,?,?)').run(u.tenant,row.rev,u.login,Date.now(),row.data)
          db.prepare('DELETE FROM history WHERE tenant=? AND rev<=?').run(u.tenant,row.rev-40)
          db.exec('COMMIT')
        }catch(e){db.exec('ROLLBACK');throw e}
        return send(200,json({updatedAt:row.rev+1}),'application/json')
      }
      if(pathname==='/assets/config.js')return send(200,'window.PRIVATE='+json({...u,session:sid.slice(0,16)})+';','text/javascript;charset=utf-8')
      if(req.method!=='GET')return send(405,'请求方式不支持')
      let name=pathname.slice(1)
      if(!name||name.endsWith('/'))name+='index.html'
      if(!/^assets\/ocr\/(?:tesseract\.min\.js|worker\.min\.js|tesseract-core-lstm\.wasm\.js|chi_sim\.traineddata\.gz)$/.test(name)&&!/^(?:(?:store|supplier|factory)\/)?index\.html$|^(?:assets|downloads)\/[^/\\]+\.(?:js|css|svg|xlsx)$/.test(name))return send(404,'未找到资源')
      if(name.endsWith('.html')&&u.role!=='HQ_ADMIN'&&name!==(home[u.role]||'')+'index.html')return redirect('/'+(home[u.role]||'')+'index.html')
      const type={gz:'application/octet-stream',js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}[name.split('.').pop()]
      return send(200,fs.readFileSync(path.join(root,name)),type+';charset=utf-8')
    }catch(e){send(e.status||400,e.status?e.message:'操作失败，请检查数据格式')}
  })
}
module.exports={server,init,createUser,project,apply}
if(require.main===module){
  process.umask(0o077)
  const db=init(process.env.DB_FILE||path.join(__dirname,'workspace.sqlite'))
  const [action,login,tenant,role,scope]=process.argv.slice(2)
  if(action==='user'){createUser(db,login,fs.readFileSync(0,'utf8').trim(),tenant,role,scope);console.log('账号已创建')}
  else if(action==='disable'&&login){db.prepare('DELETE FROM sessions WHERE login=?').run(login);db.prepare('DELETE FROM users WHERE login=?').run(login);console.log('账号已停用')}
  else server(db).listen(+(process.env.PORT||4390),process.env.HOST||'127.0.0.1',()=>console.log('餐饮私有服务已启动'))
}

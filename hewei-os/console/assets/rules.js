// Shared invariants for the four workspaces and the private server.
;(function(root){
 const num=v=>Number(String(v??'').replaceAll(',',''))
 const flag=(d,key)=>!!d.params?.find(x=>x.key===key)?.on
 const round=x=>+x.toFixed(4)
 const locked=(d,store,date)=>d.vouchers?.some(v=>v.status==='已结账'&&v.period===String(date).slice(0,7)&&(v.store===store||v.store==='全部门店'))
 const collections={sales:'date',revenueDays:'date',expenses:'time',movements:'date',payroll:'period',budgets:'period',journal:'date',payments:'date',utilities:'date',wallet:'date',invoices:'date',settlements:'date'}
 const fingerprint=x=>JSON.stringify(x)
 function validate(prev,d){
   for(const [key,field] of Object.entries(collections)){
     if(!prev[key]||fingerprint(prev[key])===fingerprint(d[key]))continue
     const frozen=rows=>rows.filter(r=>locked(prev,r.store,r[field])).map(fingerprint).sort()
     if(fingerprint(frozen(prev[key]))!==fingerprint(frozen(d[key])))return '该期间已结账，请由财务反结账后再操作'
   }
   for(const kind of ['boms','stocktakes','transfers','plans','orders','members','workOrders','shipments','vouchers','movements','sales','expenses','revenueDays','coupons','quotations','recons','asks','requests','schemes','materials','tasks','payments','shifts','checks','punches','leaves','batches','prices','invoices','journal','budgets','utilities']){
     const keys=list=>{
       const m=new Map()
       for(const row of list||[]){
         const id=kind==='quotations'?fingerprint([row.ask,row.supplier]):kind==='recons'?fingerprint([row.supplier,row.period]):kind==='revenueDays'||kind==='vouchers'?fingerprint([row.store,row.date||row.period]):kind==='members'?row.phone:row.no||row.code
         if(id)m.set(id,(m.get(id)||0)+1)
       }
       return m
     }
     if(fingerprint(prev[kind])===fingerprint(d[kind]))continue
     const old=keys(prev[kind])
     for(const [key,n] of keys(d[kind]))if(n>1&&n>(old.get(key)||0))return '记录重复，请核对编号或日期'
   }
   const stores=new Set(d.stores?.map(x=>x.name))
   for(const key of ['sales','expenses','revenueDays','plans','orders']){
     const existing=new Set((prev[key]||[]).map(fingerprint))
     for(const r of d[key]||[])if(!existing.has(fingerprint(r))&&!stores.has(r.store))return '请从门店档案选择归属门店'
   }
   if(!flag(d,'negativeStock')){
     const balances=data=>{
       const m=new Map()
       for(const x of [...(data.inventory||[]),...(data.movements||[])]){
         const k=fingerprint([x.store,x.material,x.unit])
         m.set(k,round((m.get(k)||0)+num(x.qty??x.stock)))
       }
       return m
     }
     const old=balances(prev)
     for(const [k,n] of balances(d))if(n<Math.min(0,old.get(k)||0))return '库存不足，请刷新后核对可用数量'
   }
   if(fingerprint(prev.orders)!==fingerprint(d.orders)){
     for(const p of d.plans||[]){
       const now=planBalance(d,p),old=planBalance(prev,p)
       if(now.items<Math.min(0,old.items)||now.cents<Math.min(0,old.cents))return '超出采购计划，请核对剩余品项和金额'
     }
   }
   if(fingerprint(prev.wallet)!==fingerprint(d.wallet)){
     for(const m of d.members||[])if(walletBalance(d,m)<0)return '会员余额不足，请核对交易流水'
   }
   for(const w of d.workOrders||[]){
     const shipped=data=>(data.shipments||[]).filter(x=>x.work===w.no).reduce((a,x)=>a+Number(x.items),0)
     if(shipped(d)>Math.max(+w.output||0,shipped(prev)))return '累计配送量超过可用产量'
   }
 }
 function threshold(d){
   const row=d.approvals?.find(a=>a.doc==='采购订单'&&a.status==='启用')
   const limit=row?.cond?.replaceAll(',','').match(/(?:>|超过|大于)\s*(\d+(?:\.\d+)?)/)
   return limit?+limit[1]:5000
 }
 function orderCheck(d,order){
   if(!d.params)return
   if(!d.stores.some(s=>s.name===order.store))return '请先建立门店'
   if(!d.suppliers.some(s=>s.name===order.supplier&&s.status!=='暂停'))return '请选合作中的供应商'
   if(flag(d,'mustPlan')&&!order.scheme)return '请先选择订货方案'
   if(order.scheme){
     const rule=d.schemes?.find(x=>x.no===order.scheme)
     if(!rule)return '订货方案不存在'
     if(rule.status!=='启用'||rule.supplier!==order.supplier||(rule.store&&rule.store!==order.store))return '订货方案与供应商、门店不匹配'
     if(rule.item&&rule.item!==order.item||rule.unit&&rule.unit!==order.unit)return '请按方案指定的品项与单位下单'
     if(order.qty<+rule.min||+rule.max&&order.qty>+rule.max||num(order.amount)<+rule.floor)return '未满足起订金额或数量范围'
     if(+rule.multiple&&Math.abs(order.qty/rule.multiple-Math.round(order.qty/rule.multiple))>1e-7)return '请按方案规定的倍数订货'
     const t=new Date().toTimeString().slice(0,5)
     if(rule.start&&t<rule.start||rule.end&&t>rule.end)return '当前不在订货时段'
   }
   if(flag(d,'poApprove')&&num(order.amount)>threshold(d))order.status='待区域审批'
 }
 function planBalance(d,p){
   const issued=(d.orders||[]).filter(x=>x.plan===p.no&&!['已驳回','已拒单','已取消'].includes(x.status))
   return {items:+p.items-issued.length,cents:Math.round(num(p.amount)*100)-issued.reduce((s,o)=>s+Math.round(num(o.amount)*100),0)}
 }
 function formula(text){
   if(!text?.trim())return []
   return text.trim().split(/\n/).filter(x=>x.trim()).map(line=>{
     const [material,qty,unit,rate,price,...extras]=line.split(/[,，]/).map(x=>x.trim())
     if(!material||!unit||!price||!(+qty>0&&+rate>0&&+rate<=100&&+price>=0&&Number.isFinite(+price*qty/rate))||extras.length)throw Error('配方每行请填写物料、净用量、单位、净料率百分数、单位进价')
     const gross=round(+qty*100/+rate)
     return {material,qty:+qty,unit,rate:+rate,price:+price,gross,amount:+(gross*price).toFixed(2)}
   })
 }
 function activeBom(d,name,date,store){
   return d.boms.filter(b=>b.dish===name&&b.status==='生效'&&(!b.effective||b.effective<=date)&&(!b.store||b.store===store))
     .sort((a,b)=>Number(!!b.store)-Number(!!a.store)||String(b.effective||'').localeCompare(String(a.effective||'')))[0]
 }
 function requirements(d,name,date,store,count=1,path=[]){
   if(path.includes(name))throw Error('配方循环引用 '+name)
   const b=activeBom(d,name,date,store)
   return (b?.recipe||[]).flatMap(x=>{
     const q=round(count*x.gross)
     if(x.material.startsWith('@')){
       const part=requirements(d,x.material.slice(1),date,store,q,[...path,name])
       if(!part.length)throw Error('缺少半成品配方 '+x.material)
       return part
     }
     return [{material:x.material,unit:x.unit,qty:q,price:x.price}]
   })
 }
 const walletBalance=(d,m)=>Math.round(num(m.balance||0)*100)+(d.wallet||[]).filter(x=>x.member===m.phone).reduce((s,x)=>s+x.cents,0)
 const rules={flag,validate,locked,threshold,orderCheck,planBalance,formula,activeBom,requirements,walletBalance,round}
 if(typeof module!=='undefined')module.exports=rules
 else root.Rules=rules
})(globalThis)

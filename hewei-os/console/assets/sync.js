// 四端共用同一套状态。把本地编辑相对上次读取的变化应用到最新快照。
// 不同单据可合并。同一单据的并发修改停下并提示，避免把发货状态退回。
window.Space=(()=>{
  const memory=new Map()
  const cache=window.PRIVATE?{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}:localStorage
  const sample=API.isDemo(), params=new URLSearchParams(location.search)
  const blank=params.has('blank')
  const key='duoduo-v4-'+(sample?(blank?'blank':'sample'):API.SUPABASE?'shared':API.BASE)
  const fields={
    stores:'code',dishes:'code',boms:'code',staff:'code',suppliers:'code',params:'key',
    members:'name phone',campaigns:'name',quizzes:'name',docs:'title',contracts:'name store',
    roles:'name',approvals:'name',schedules:'store date shift',attendanceRows:'store date',payroll:'store period',exams:'name bank time',logs:'no time who action target',revenueDays:'store date',
    inventory:'store material unit',dispatchBoard:'store material',vouchers:'store period',
    recons:'supplier period',cleaning:'store date',inspections:'store date type'
  }
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  const conflict=()=>{throw Error('记录冲突，请先备份再刷新')}
  function merge(base,local,remote){
    const out={...remote}
    for(const k of Object.keys(local)){
      if(same(local[k],base[k])||same(local[k],remote[k]))continue
      if(same(remote[k],base[k])){out[k]=local[k];continue}
      if(![local[k],base[k],remote[k]].every(Array.isArray))conflict()
      const keys=(fields[k]||'no').split(' ')
      const index=list=>{
        const map=new Map()
        for(const row of list){
          const id=JSON.stringify(keys.map(f=>row[f]))
          if(map.has(id)||keys.every(f=>row[f]==null))conflict()
          map.set(id,row)
        }
        return map
      }
      const b=index(base[k]),l=index(local[k]),r=index(remote[k]),added=[]
      for(const id of new Set([...b.keys(),...l.keys()])){
        if(same(b.get(id),l.get(id))||same(l.get(id),r.get(id)))continue
        if(!same(r.get(id),b.get(id)))conflict()
        if(!l.has(id))r.delete(id)
        else if(!b.has(id))added.push(l.get(id))
        else r.set(id,l.get(id))
      }
      out[k]=added.concat([...r.values()])
    }
    return out
  }
  function complete(d){
    const defaults=BLANK(),result=Object.assign({},defaults,d)
    if(sample&&!blank&&!d.schemes)result.schemes=result.suppliers.map((s,i)=>({no:'SC'+i,supplier:s.name,name:s.name+'常规订货',status:'启用'}))
    result.params=[...result.params,...defaults.params.filter(p=>!result.params.some(x=>x.key===p.key))]
    return result
  }
  const read=()=>JSON.parse(cache.getItem(key)||'null')
  let current,listener,notice=()=>{},running=false,timer,started=false
  const busy=()=>document.querySelector('.fieldDialog[open],.sheet.show,.modal.show,.drawer.show')||document.querySelector('[data-editing]')
  function load(){
    let saved=read()
    if(!saved){
      let data=complete(sample&&!blank?Ledger.demo():{})
      saved={data,base:null}
      cache.setItem(key,JSON.stringify(saved))
    }
    current=complete(saved.data)
    return structuredClone(current)
  }
  function save(data){
    try{
      const saved=read()
      const names={sales:'收银流水',orders:'采购订单',revenueDays:'营收日报',expenses:'费用报销',movements:'库存流水',shipments:'配送单',workOrders:'生产工单',stores:'门店',dishes:'菜品',suppliers:'供应商',boms:'成本卡',params:'业务参数',plans:'采购计划',recons:'对账单',staff:'员工',members:'会员'}
      Object.assign(names,{inspections:'巡检',attendanceRows:'考勤',schedules:'排班',contracts:'劳动合同',payroll:'薪资',cleaning:'清洁',campaigns:'活动',stocktakes:'盘点',transfers:'调拨',approvals:'审批配置',roles:'角色',vouchers:'凭证月结',wallet:'储值流水',coupons:'优惠券',schemes:'订货方案',materials:'物料',budgets:'预算',recipes:'配方',quizzes:'题库',docs:'资料',exams:'考试'})
      const action=Object.keys(data).filter(k=>k!=='logs').filter(k=>!same(current[k],data[k])).map(k=>names[k]||k).join('、')
      if(action){
        const who=document.querySelector('#roleSwitch option:checked')?.textContent||document.title.split(' · ')[0]
        data.logs.unshift({no:Ledger.id('L'),time:new Date().toLocaleString('zh-CN'),who,action:'更新',target:action,ip:'—'})
      }
      const base=complete(saved.data)
      saved.data=merge(current,data,base)
      const error=Rules.validate(base,saved.data)
      if(error)throw Error(error)
      if(!sample && !saved.base)throw Error('请等待云端加载完成')
      cache.setItem(key,JSON.stringify(saved))
      current=structuredClone(data)
      document.querySelectorAll('[data-editing]').forEach(x=>x.removeAttribute('data-editing'))
      if(!sample)notice('待同步')
      clearTimeout(timer)
      timer=setTimeout(sync,window.PRIVATE?0:180)
    }catch(e){
      alert('本次未保存。'+(e.name==='QuotaExceededError'?'浏览器存储空间不足，请减少图片。':e.message))
      for(const k of Object.keys(data))delete data[k]
      Object.assign(data,structuredClone(current))
      throw e
    }
  }
  function refresh(){
    const saved=read()
    if(!busy()&&saved&&!same(current,complete(saved.data))){
      current=complete(saved.data)
      listener?.(structuredClone(current))
    }
  }
  async function sync(){
    if(running)return false
    running=true
    try{
      if(!sample){
        const result=await API.getState()
        const remote=complete(JSON.parse(result.payload||'{}'))
        const before=read()
        const data=before.base?merge(before.base,before.data,remote):remote
        const invalid=Rules.validate(remote,data)
        if(invalid)throw Error('冲突 '+invalid)
        if(!same(data,remote))await API.putState(JSON.stringify(data),result.updatedAt)
        const latest=read()
        if(same(before.base,latest.base)){
          latest.data=merge(before.data,latest.data,data)
          latest.base=data
          cache.setItem(key,JSON.stringify(latest))
        }
        if(window.PRIVATE&&same(latest.base,latest.data))window.Drafts?.synced()
        notice(same(latest.base,latest.data)?(window.PRIVATE?'已同步':'共享测试 · 已同步'):'待同步')
      }else notice(blank?'本机工作区':'本机演示')
      refresh()
      return true
    }catch(e){
      if(window.PRIVATE){notice('未同步 · '+e.message);return false}
      notice(e.message.includes('冲突')?'同步冲突 · 请备份':'未同步 · 将重试')
      return false
    }finally{running=false}
  }
  function watch(fn,status){
    listener=fn
    notice=status
    if(started)return
    started=true
    addEventListener('storage',e=>{if(e.key===key)refresh()})
    addEventListener('online',sync)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
    setInterval(()=>{if(!document.hidden)sync()},15000)
  }
  if(window.PRIVATE){
    addEventListener('beforeunload',event=>{
      const state=read()
      if(state?.base&&!same(state.base,state.data)){event.preventDefault();event.returnValue=''}
    })
    setInterval(()=>{const state=read();if(state?.base&&!same(state.base,state.data))sync()},1500)
  }
  return {load,watch,save,sync,merge,key,sample,blank,read,
    reset:()=>{if(sample){window.Drafts?.clearAll();cache.setItem(key,JSON.stringify({base:null,data:BLANK()}));location.reload()}},
    link:path=>path+location.search}
})()

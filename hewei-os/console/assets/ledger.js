// 单据统一用元展示，金额运算先转成分。
window.Ledger = (() => {
  const num = v => Number(String(v ?? '').replace(/,/g,'')) || 0
  const cents = v => Math.round(num(v)*100)
  function day(offset=0) {
    const d = new Date()
    d.setDate(d.getDate()-offset)
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  }
  const id = prefix => prefix + day().replaceAll('-','') + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase()
  const validMoney = value => /^\d+(\.\d{1,2})?$/.test(String(value).replace(/,(?=\d{3}(?:[,\.]|$))/g,'')) && cents(value)>0 && Number.isSafeInteger(cents(value))
  // 日报允许零收入。金额按分校验，不将格式错误默认为零。
  function reportAmount(value){
    let s=String(value??'').normalize('NFKC').trim().replace(/^(?:¥|人民币|CNY|RMB)\s*/i,'')
      .replace(/\s*元$/,'').replace(/。/g,'.').trim()
    if(/^\d{1,3}(?:[ ,]\d{3})+(?:\.\d*)?$/.test(s))s=s.replace(/[ ,]/g,'')
    else if(/^\d+,\d{1,2}$/.test(s))s=s.replace(',','.')
    if(!/^(?:\d+\.?|\d*\.\d{1,2}0*)$/.test(s))return null
    const [whole,fraction='']=s.split('.')
    const amount=Number((whole||'0')+fraction.padEnd(2,'0').slice(0,2))
    return Number.isSafeInteger(amount)&&Math.round(amount/100*100)===amount?amount/100:null
  }
  function readReport(g,store,photos=[]){
    const amounts={},counts={}
    for(const key of ['net','gross','cashtotal','free','discount','refund','pay_cash','pay_wechat','pay_alipay','pay_meituan','pay_douyin','pay_member','tm_rev','tb_rev','jd_rev']){
      const raw=g(key)
      if(!raw&&key==='net')return {field:key,error:'请填写实收金额，零营收可填 0'}
      const n=raw?reportAmount(raw):0
      if(n===null)return {field:key,error:'请填写非负金额，精确到分，例如 1234.50'}
      amounts[key]=n
    }
    for(const key of ['guests','bills','refundcnt','tm_orders','tb_orders','jd_orders']){
      const raw=g(key).normalize('NFKC')
      if(!/^\d*$/.test(raw)||!Number.isSafeInteger(+raw))return {field:key,error:'请填写非负整数'}
      counts[key]=+raw
    }
    const {net,cashtotal,free,discount,refund}=amounts,{bills,guests}=counts
    const gross=g('gross')?amounts.gross:net
    const pay={}
    for(const key of ['cash','wechat','alipay','meituan','douyin','member'])pay[key]=amounts['pay_'+key]
    const platform=k=>({orders:counts[k+'_orders'],revenue:amounts[k+'_rev']})
    return {record:{store,date:g('date')||day(),weather:g('weather'),revenue:net,net,gross,
      cashTotal:cashtotal,bills,guests,avgBill:bills?(gross/bills).toFixed(2):'0.00',
      avgGuest:guests?(net/guests).toFixed(2):'0.00',free,discount,refund,refundCount:counts.refundcnt,
      pay,takeout:{meituan:platform('tm'),taobao:platform('tb'),jd:platform('jd')},note:g('note'),photos}}
  }
  function submitReport(d,store,prefix,photos=[],edit){
    const input=k=>document.getElementById(prefix+k)
    const result=readReport(k=>input(k)?.value.trim()||'',store,photos)
    if(result.error){
      const el=input(result.field)
      const title=el.closest('.field').querySelector('label,span')?.textContent||'金额'
      el.setAttribute('aria-invalid','true')
      let hint=el.parentElement.querySelector('[data-report-hint]')
      if(!hint){
        hint=document.createElement('small')
        hint.setAttribute('role','alert')
        hint.style.color='#a12323'
        hint.dataset.reportHint='1'
        el.after(hint)
        el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');hint.remove()},{once:true})
      }
      hint.textContent=result.error
      el.focus({preventScroll:true})
      el.scrollIntoView({block:'center'})
      return title+' · '+result.error
    }
    return report(d,result.record,edit)
  }
  const approved=r=>['已复核','已完成'].includes(r.status)
  const pending=r=>['已提交','待复核'].includes(r.status)
  function track(r,action,who,reason=''){
    r.revision=id('R')
    r.history=[...(r.history||[]),{action,who,reason,date:r.date,net:r.net??r.revenue,time:new Date().toLocaleString('zh-CN')}]
  }
  function review(d,r,who,reason=null){
    if(!d.revenueDays.includes(r)||!pending(r))return '日报状态已变更，请刷新后核对'
    if(Rules.locked(d,r.store,r.date))return '此月已结账，请先反结账'
    if(reason!==null&&!reason.trim())return '请填写退回原因'
    if(reason===null&&reportAmount(r.net??r.revenue)===null)return '请先编辑实收金额'
    r.status=reason===null?'已复核':'已退回'
    r.returnReason=reason?.trim()||''
    track(r,r.status,who,r.returnReason)
  }
  function report(d,r,edit) {
    if(Rules.locked(d,r.store,r.date))return '此月已结账，无法补改日报'
    if([r.bills,r.guests].some(x=>x!=null&&(!Number.isInteger(+x)||x<0))||Object.values(r.pay||{}).some(x=>+x<0))return '请核对人数、单数及支付金额'
    const net=reportAmount(r.net)
    if(net===null)return '请填写有效的实收金额'
    r.net=r.revenue=net
    const old=d.revenueDays.find(x=>x.store===r.store&&x.date===(edit?.source||r.date))
    if(old&&Rules.locked(d,old.store,old.date))return '原营业月份已结账，请先反结账'
    if(old&&approved(old)&&!edit)return '这天的日报已经复核，请打开原日报更正'
    if(edit?.target)r.date=edit.target
    if(!r.date||Rules.locked(d,r.store,r.date))return '请核对营业日期和结账状态'
    if(d.revenueDays.some(x=>x!==old&&x.store===r.store&&x.date===r.date))return '目标日期已有日报，不能覆盖，请先核对'
    if(old){
      if(!confirm(old.date+' 的日报将'+(r.date!==old.date?'更正为 '+r.date:'被更新')+'，重新复核后计入统计。确认提交？'))return '已取消'
      r.history=old.history||[{action:old.status,date:old.date,net:old.net??old.revenue}]
      if(old.date!==r.date)r.movedFrom=old.date
      d.revenueDays.splice(d.revenueDays.indexOf(old),1)
    }
    if(edit?.receipt)r.receipt=edit.receipt
    track(r,old?'修改送审':'提交',edit?.who||'门店')
    const payments=Object.values(r.pay).reduce((s,v)=>s+cents(v),0)
    r.diff=payments ? ((payments-cents(r.net))/100).toFixed(2) : '未填'
    r.status='待复核'
    d.revenueDays.unshift(r)
  }
  function order(d,store,supplier,item,qty,unit,amount,scheme='',extra={}){
    if(!item.trim()||!supplier||!d.suppliers.some(s=>s.name===supplier)) return '请填写品项并选择已建档的供应商'
    if(!Number.isFinite(+qty)||+qty<=0||!validMoney(amount))return '请核对数量和总金额，均需大于零'
    const order={...extra,scheme,no:id('PO'),store,supplier,item:item.trim(),unit:unit.trim()||'份',qty:+qty,items:1,
      amount:(cents(amount)/100).toFixed(2),status:'待接单',time:day(),erp:false}
    const error=Rules.orderCheck(d,order)
    if(error)return error
    d.orders.unshift(order)
  }
  const ready=o=>o.status==='已发货'||(o.status==='待收货'&&!o.statusText?.includes('待发货'))
  function receive(d,o){
    if(!o||!ready(o))return false
    o.status='已完成'
    o.receivedQty=o.receivedQty??o.qty
    if(o.qty&&o.receivedQty<o.qty)o.payable=(num(o.amount)*o.receivedQty/o.qty).toFixed(2)
    delete o.statusText
    o.received=day()
    if(o.item&&o.qty&&o.receivedQty>0){
      const mat=d.materials?.find(x=>x.material===o.item&&x.pack===o.unit)
      move(d,o.store,o.item,mat?.unit||o.unit,Rules.round(+o.receivedQty*(mat?.factor||1)),o.no)
    }
    return true
  }
  function move(d,store,material,unit,qty,source){
    const no=/^(PO|SH)/.test(source)?'IN-'+source:id('IN')
    if(d.movements.some(x=>x.no===no))return
    d.movements.unshift({no,date:day(),store,material,unit,qty,source})
  }
  function stock(d){
    const list=d.inventory.map(x=>({...x,store:x.store||'未分店'}))
    for(const m of d.movements){
      let x=list.find(x=>x.material===m.material&&x.store===m.store&&x.unit===m.unit)
      if(!x)list.push(x={store:m.store,material:m.material,unit:m.unit,begin:0,inbound:0,outbound:0,stock:0,safe:0})
      const k=m.qty>0?'inbound':'outbound'
      x[k]=num(x[k])+Math.abs(m.qty)
      x.stock=+(num(x.stock)+m.qty).toFixed(4)
    }
    return list
  }
  // 已报日报包含本店当天的收银小票，不再重复加总。
  function daily(d) {
    const rows=new Map(), key=x=>JSON.stringify([x.store,x.date])
    for(const r of d.revenueDays){
      if(!approved(r))continue
      if(!rows.has(key(r)))rows.set(key(r),{...r,net:num(r.net??r.revenue),guests:num(r.guests),bills:num(r.bills)})
    }
    for(const s of d.sales){
      if(s.status==='已退款')continue
      const k=key(s)
      if(!rows.has(k))rows.set(k,{store:s.store,date:s.date,net:0,guests:0,bills:0,pay:{},pos:true})
      const r=rows.get(k)
      if(!r.pos)continue
      r.net=(cents(r.net)+cents(s.amount))/100
      r.guests+=s.guests
      r.bills++
      r.pay[s.pay]=(cents(r.pay[s.pay])+cents(s.amount))/100
    }
    return [...rows.values()].sort((a,b)=>b.date.localeCompare(a.date))
  }
  function demo(){
    const d=structuredClone(SEED)
    d.schemes=d.suppliers.map((s,i)=>({no:'SC'+i,supplier:s.name,name:s.name+'常规订货',status:'启用'}))
    d.org.month=day().slice(0,7)
    d.inventory.forEach(x=>x.store=d.stores[0].name)
    d.revenueDays=[]
    // 只在独立示例空间生成数据，便于比较连续两个周期。
    for(let i=0;i<60;i++)d.stores.forEach((s,j)=>{
      const net=Math.round((10700-520*j)*(1+.14*Math.cos(i*1.63)+.08*Math.sin(i*3)+.05*Math.sin(j+i*.4))*(i<7?1.09:1))
      const guests=Math.round(net/(40+4*Math.sin(i*1.3+j)))
      const bills=Math.round(guests/(1.38+.06*Math.sin(i*2.1)))
      const pay={wechat:Math.round(net*.48),alipay:Math.round(net*.25),meituan:Math.round(net*.15),cash:Math.round(net*.07)}
      pay.member=net-Object.values(pay).reduce((a,b)=>a+b,0)
      d.revenueDays.push({store:s.name,date:day(i),net,revenue:net,gross:net,bills,guests,pay,diff:'0.00',
        avgGuest:(net/guests).toFixed(2),avgBill:(net/bills).toFixed(2),status:i===0&&j<4?'待复核':'已复核'})
    })
    return d
  }
  return {num,cents,day,id,validMoney,order,report,review,approved,pending,reportAmount,readReport,submitReport,move,receive,ready,stock,daily,demo}
})()

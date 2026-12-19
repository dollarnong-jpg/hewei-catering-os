// Forms shared by the mobile workspaces.
window.fieldExtras=(kind,tab,entity,render)=>{
  const {D:d,esc,toast}=H5,{day,id,validMoney,cents}=Ledger
  const view=document.getElementById('view')
  const btn=(key,title,no='')=>`<button type="button" class="btn sm" data-field="${key}" data-ref="${esc(no)}">${esc(title)}</button>`
  const card=(title,body)=>body?`<section class="card"><h3>${title}</h3><div class="bd">${body}</div></section>`:''
  const row=(title,sub,action='')=>`<div class="row"><div class="grow"><div class="t">${esc(title)}</div><div class="s">${esc(sub)}</div></div>${action}</div>`
  const actions={}
  let context
  function form(title,fields,submit){
    const el=document.createElement('dialog')
    el.className='fieldDialog'
    el.innerHTML=`<form><h3>${esc(title)}</h3>${fields.map(([key,label,type='text',value=''])=>type==='photo'?`<label class="field">${label}<input type="file" accept="image/*" capture="environment"></label>`:`<label class="field">${label}${Array.isArray(type)?
      `<select name="${key}" required>${type.map(s=>`<option>${esc(s)}</option>`).join('')}</select>`:
      `<input name="${key}" value="${esc(value)}" type="${type}" ${type==='number'?'min="0" step="any"':''} required>`}</label>`).join('')}
      <p role="alert"></p><div class="fieldActions"><button type="button" class="btn">取消</button><button class="btn primary">确认提交</button></div></form>`
    document.body.append(el)
    const photo=el.querySelector('[type=file]')
    let evidence
    const draft=Drafts.bind(el.querySelector('form'),[kind,entity,title,context],()=>({evidence}))
    evidence=draft.saved?.evidence
    if(photo){
      const preview=new Image()
      preview.style.maxWidth='100%'
      preview.hidden=!evidence
      if(evidence)preview.src=evidence
      photo.after(preview)
      photo.onchange=async()=>{
        if(!photo.files[0])return
        const submitBtn=el.querySelector('.primary')
        try{
          submitBtn.disabled=photo.disabled=true
          const image=await createImageBitmap(photo.files[0])
          const scale=Math.min(1,960/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
          canvas.width=image.width*scale;canvas.height=image.height*scale
          canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
          image.close()
          evidence=canvas.toDataURL('image/jpeg',.7)
          preview.src=evidence;preview.hidden=false;draft.save()
          el.querySelector('[role=alert]').textContent=''
        }catch{el.querySelector('[role=alert]').textContent='照片读取失败，请重新选择'}
        finally{submitBtn.disabled=photo.disabled=false}
      }
    }
    el.onclose=()=>el.remove()
    el.querySelector('button').onclick=()=>el.close()
    el.querySelector('form').onsubmit=async e=>{
      e.preventDefault()
      const values=Object.fromEntries(new FormData(e.target))
      if(photo?.disabled)return
      if(evidence)values.evidence=evidence
      for(const [key,,type] of fields)if(type!=='photo')values[key]=type==='number'?Number(values[key]):values[key].trim()
      const error=Object.values(values).includes('')?'请填写完整':submit(values)
      if(error){el.querySelector('[role=alert]').textContent=error;return}
      H5.save();draft.done();el.close();render();toast('已保存')
    }
    el.showModal()
  }
  const add=(key,values)=>{d[key].unshift({no:id('MB'),store:entity,date:day(),...values})}
  const own=k=>d[k].filter(x=>x.store===entity)
  if(kind==='store'){
    if(tab==='home'||tab==='mine'){
      const staff=own('staff').filter(x=>x.status!=='离职').map(x=>x.name)
      const employee=['name','员工',staff.length?staff:'text']
      const services=[['requests','门店要货'],['shifts','交接班'],['checks','食安留样'],['utilities','能耗抄表'],['punches','上下班打卡'],['leaves','考勤申请']]
      const tasks=own('tasks').filter(x=>x.status==='待完成').map(t=>row(t.name,t.owner+' · '+t.due,btn('finish','完成',t.no))).join('')
      const notices=d.notices.filter(x=>[entity,'全部门店'].includes(x.store)&&x.status==='已发布'&&x.date<=day()).map(x=>row(x.title,x.body)).join('')
      const history=own('requests').slice(0,5).map(x=>row(x.material+' × '+x.qty+x.unit,x.date+' · '+x.target+' · '+(x.posted?'已下达':'待审核'))).join('')+
        own('leaves').slice(0,5).map(x=>row(x.name+' · '+x.kind,x.date+' · '+(x.status||'待审批'))).join('')+
        own('punches').slice(0,5).map(x=>row(x.name+' · '+x.kind,x.date+' '+x.time)).join('')
      const block=card('门店事务','<div class="fieldActions">'+services.map(([k,t])=>btn(k,t)).join('')+'</div>')+card('待办',tasks)+card('门店公告',notices)
      view.firstElementChild?.insertAdjacentHTML('afterend',block+(tab==='mine'?card('近期提交',history):''))
      actions.finish=no=>form('完成任务',[['feedback','处理反馈']],v=>{
        const x=own('tasks').find(t=>t.no===no);Object.assign(x,v,{status:'已完成',finished:day()})
      })
      actions.requests=()=>form('门店要货',[['material','物料'],['qty','数量','number'],['unit','单位'],['amount','预计总额（元）','number'],['target','去向',['采购','加工']]],v=>{
        if(!validMoney(v.amount)||!(v.qty>0))return '请核对数量及金额'
        if(v.target==='加工'&&(!Number.isInteger(v.qty)||v.unit!=='份'))return '加工按整份下达，请填写整数并用份作单位'
        add('requests',v)
      })
      actions.shifts=()=>form('交接班',[employee,['start','备用金（元）','number',0],['income','现金收入（元）','number'],['cost','现金支出（元）','number',0],['end','实盘现金（元）','number'],['why','交接说明','text','账实相符']],v=>{
        if(cents(v.start+v.income-v.cost)!==cents(v.end)&&v.why==='账实相符')return '账实有差异，请修改交接说明'
        add('shifts',v)
      })
      actions.checks=()=>form('食安留样',[['food','菜品'],['weight','克数','number'],employee],v=>{
        if(v.weight<=0)return '请核对克数'
        add('checks',{...v,status:'留样中',time:new Date().toTimeString().slice(0,5)})
      })
      actions.utilities=()=>form('能耗抄表',[['kind','类型',['水','电','燃气']],['start','上期读数','number'],['end','本期读数','number'],['price','单价（元）','number']],v=>{
        if(v.end<v.start||Rules.locked(d,entity,day()))return '请核对读数与结账状态'
        add('utilities',v)
      })
      actions.punches=()=>form('上下班打卡',[employee,['kind','类型',['上班','下班']]],v=>{
        const prev=own('punches').find(x=>x.name===v.name)
        if((prev?.kind||'下班')===v.kind)return '请核对上次打卡类型'
        add('punches',{...v,time:new Date().toTimeString().slice(0,8),posted:true})
      })
      actions.leaves=()=>form('考勤申请',[employee,['kind','申请事项',['请假','补卡','加班','调休']],['date','日期','date',day()],['hours','工时','number'],['reason','事由']],v=>{
        if(v.hours<=0)return '请填写有效工时'
        add('leaves',v)
      })
    }
    if(tab==='receive'){
      const pending=[...view.querySelectorAll('[data-receive]')]
      if(pending.length){
        view.insertAdjacentHTML('afterbegin',card('查找待收货单','<div class="field"><input type="search" id="receiveLookup" placeholder="输入单号、品项或扫描物料条码" aria-label="查找待收货单"></div><small id="matches"></small>'))
        document.getElementById('receiveLookup').oninput=e=>{
          const k=e.target.value.trim().toLowerCase()
          let matched=0
          for(const b of pending){
            const o=d.orders[b.dataset.receive],m=d.materials.find(x=>x.material===o.item)
            const visible=!k||[o.no,o.item,m?.barcode].some(v=>v&&v.toLowerCase().includes(k))
            if(visible)matched++
            b.closest('.row').style.display=visible?'':'none'
          }
          document.getElementById('matches').textContent='匹配 '+matched+' 单'
        }
      }
      actions.diff=i=>{
        const o=d.orders[i]
        form('差异验收 · '+o.item,[['receivedQty','实收数量（'+esc(o.unit)+'）','number',o.qty],['quality','验收结果',['短少','部分退回','全部拒收']],['reason','差异原因'],['evidence','验收照片（可选）','photo']],v=>{
          if(!Ledger.ready(o)||Rules.locked(d,entity,day()))return '请核对订单状态及账期'
          if(v.receivedQty>=o.qty||(v.quality==='全部拒收')!==(v.receivedQty===0))return '请核对差异数量，全拒收时填写 0'
          Object.assign(o,v);Ledger.receive(d,o)
        })
      }
    }
    if(tab==='revenue'){
      actions.fill=()=>{
        const date=document.querySelector('#r_date').value
        const x=Ledger.daily({...d,revenueDays:[]}).find(x=>x.store===entity&&x.date===date)
        if(!x)return toast('当日没有有效小票')
        const values={net:x.net,gross:x.net,bills:x.bills,guests:x.guests,cashtotal:x.pay.cash||0}
        for(const k of ['cash','wechat','alipay','meituan','douyin','member'])values['pay_'+k]=x.pay[k]||0
        for(const [k,v] of Object.entries(values))document.getElementById('r_'+k).value=v
        document.getElementById('r_net').dispatchEvent(new Event('input',{bubbles:true}))
        toast('已带入实收，请核对折前金额')
      }
    }
  }
  if(kind==='supplier'&&tab==='home'&&d.suppliers.some(s=>s.name===entity&&s.status!=='暂停')){
    const asks=d.asks.filter(x=>!x.posted&&x.deadline>=day()).map(x=>{
      const q=d.quotations.find(q=>q.supplier===entity&&q.ask===x.no)
      return row(x.material+' × '+x.qty+x.unit,'截止 '+x.deadline,q?'¥'+esc(q.price):btn('quote','报价',x.no))
    }).join('')
    view.firstElementChild?.insertAdjacentHTML('afterend',card('采购询价',asks))
    actions.quote=ask=>form('提交报价',[['price','含税单价（元）','number']],v=>{
      if(!validMoney(v.price))return '报价须大于零，最多两位小数'
      d.quotations.unshift({no:id('QT'),supplier:entity,date:day(),ask,price:v.price})
    })
  }
  if(kind==='supplier'&&tab==='recon'&&Rules.flag(d,'supplierRecon')&&d.suppliers.some(s=>s.name===entity)){
    view.insertAdjacentHTML('afterbegin',card('供应商对账',btn('reconcile','按收货月份发起对账')))
    actions.reconcile=()=>form('发起对账',[['period','收货月份','month',day().slice(0,7)]],({period})=>{
      if(d.recons.some(x=>x.period===period&&x.supplier===entity))return '本期已有对账单'
      const list=d.orders.filter(x=>x.supplier===entity&&x.status==='已完成'&&x.received?.startsWith(period))
      if(!list.length)return '本期没有已签收订单'
      const payable=(list.reduce((a,x)=>a+cents(x.payable??x.amount),0)/100).toFixed(2)
      d.recons.unshift({supplier:entity,period,payable,diff:'0.00',status:'待确认',date:day(),origin:'供应商'})
    })
  }
  if(kind==='factory'&&['home','ship'].includes(tab)){
    view.insertAdjacentHTML('beforeend',card('成品可配送量',d.workOrders.filter(w=>w.status==='已完成').map(w=>{
      const reserved=d.shipments.filter(s=>s.work===w.no).reduce((a,x)=>a+Number(x.items),0)
      return row(w.product+' · '+w.no,'完工 '+w.output+' 份 · 已分派 '+reserved+' 份','剩 '+esc(w.output-reserved)+' 份')
    }).join('')))
  }
  for(const b of view.querySelectorAll('[data-reject]'))b.onclick=()=>{
    const order=d.orders[b.dataset.reject]
    context=order.no
    form('拒单原因',[['reason','请填写拒单原因']],v=>{
      if(order.status!=='待接单')return '订单状态已变更'
      order.reason=v.reason;order.status='已拒单';delete order.statusText
    })
  }
  for(const el of view.querySelectorAll('[data-field]'))el.onclick=()=>{
    context=el.dataset.field==='diff'?d.orders[el.dataset.ref]?.no:el.dataset.ref
    actions[el.dataset.field]?.(el.dataset.ref)
  }
}

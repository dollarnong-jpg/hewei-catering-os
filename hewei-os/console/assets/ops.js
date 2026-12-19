window.Operations=ctx=>{
  const {get,NAV,PAGES,PAGE_PERMS,TITLES,SUBTITLES,MODULES:M,AUTH,state,can,go,render,persist,card,table,book,tag,esc,money,fmt,options,ctl,jump,exportBtn,kpiRow,toast,openModal,closeModal,openDrawer,closeDrawer,openForm,downloadText,storePicker}=ctx
  const {day,num,cents,id,validMoney,stock,move,daily}=Ledger
  const {flag,locked,round,requirements,walletBalance,activeBom}=Rules
  const $=s=>document.querySelector(s), val=k=>$('#'+k)?.value.trim()||''
  const sum=(list,k)=>list.reduce((a,x)=>a+cents(x[k]),0)/100
  const month=()=>day().slice(0,7)
  const sumBy=(arr,fn)=>arr.reduce((a,x)=>a+fn(x),0)
  const stores=()=>get().stores.map(x=>x.name), suppliers=()=>get().suppliers.filter(x=>x.status!=='暂停').map(x=>x.name)
  const act=(a,name,key='',style='sm')=>`<button class="btn ${style}" data-act="op-${a}" data-key="${esc(key)}">${esc(name)}</button>`
  const select=(k,label,list,required=true)=>({k,label,required,type:'select',options:list})
  const field=(k,label,type,required=false,ph='')=>({k,label,type,required,ph})
  const txt=(k,l)=>field(k,l,'text',true),qty=(k,l)=>field(k,l,'number',true)
  const shop=()=>select('store','门店',stores),sup=()=>select('supplier','供应商',suppliers)
  const number=()=>txt('no','单号'), date=()=>field('date','日期','date',true),period=()=>field('period','月份','month',true)
  const source=(name,list)=>()=>get()[name].map(x=>x[list])
  function page(group,key,title,perm,sub,fn){
    NAV[group].items.push({id:key,label:title,perm})
    PAGE_PERMS[key]=perm;TITLES[key]=title;SUBTITLES[key]=sub;PAGES[key]=fn
  }
  function register(group,key,title,perm,help,fields,ops,visible){
    M[key]={name:title,fields,list:()=>get()[key],cells:x=>fields.filter(f=>!visible||visible.includes(f.k)).map(f=>f.k==='status'?tag(x[f.k]):esc(x[f.k]??'—')),extraRowOps:ops}
    page(group,key,title,perm,help,()=>{
      const rows=get()[key];M[key].visible=rows
      const controls=(key==='quotations'?act('batch','导入报价',key):'')+`<button class="btn" data-act="export" data-mod="${key}">导出</button><button class="btn primary" data-act="new" data-mod="${key}">新建${title}</button>`
      return card(title,rows.length+' 条',controls,table([...fields.filter(f=>!visible||visible.includes(f.k)).map(f=>f.label),'操作'],rows.map((x,i)=>[...M[key].cells(x),(ops?.(x,i)||'')+(x.posted?'已过账':`<button class="btn sm" data-act="edit" data-mod="${key}" data-idx="${i}">编辑</button> <button class="btn sm negative" data-act="del" data-mod="${key}" data-idx="${i}">删除</button>`)])))
    })
  }
  const status=list=>select('status','状态',list)
  const use=()=>status(['启用','停用'])
  const material=()=>txt('material','物料'),unit=()=>txt('unit','单位')
  for(const key of ['plans','stocktakes','expenses','staff','contracts','members']){
    const f=M[key].fields.find(x=>x.k==='store')
    if(f)Object.assign(f,shop())
  }
  for(const k of ['from','to'])Object.assign(M.transfers.fields.find(f=>f.k===k),select(k,k==='from'?'调出门店':'调入门店',stores))
  M.transfers.fields=M.transfers.fields.filter(f=>f.k!=='items').concat([material(),qty('qty','数量'),unit()])
  M.transfers.fields.find(x=>x.k==='time').type='date'
  const tc=M.transfers.cells
  M.transfers.cells=x=>tc({...x,items:x.material?x.material+' × '+x.qty+x.unit:x.items})
  M.stocktakes.fields.push(material(),unit(),qty('counted','实盘数量'),qty('price','单位成本（元）'))
  M.stocktakes.fields.find(f=>f.k==='diff').label='差异金额（自动计算）'
  M.stocktakes.fields.find(f=>f.k==='type').options.push('抽盘')
  M.stocktakes.extraRowOps=x=>x.material?act('countDetail','差异',x.no):''
  M.boms.fields.push(select('store','指定门店（门店版）',()=>['',...stores()],false),field('recipeText','配方明细（每行物料,净量,单位,净料率%,进价）','textarea',false,'丝苗米,0.2,kg,100,6\n菜心,0.1,kg,80,5'))
  M.boms.extraRowOps=(x,i)=>act('bom','查看',i)+(x.status==='待审批'?act('approveBom','批准生效',i,'sm primary'):'')
  M.boms.fields.find(f=>f.k==='rate').label='成本率（自动计算）'
  M.stores.fields.push(field('hours','营业时间'),field('company','结算主体'),field('wh','默认仓库'),field('posId','收银门店编码'))
  M.stores.fields.find(f=>f.k==='status').options.push('暂停营业','已关店')
  M.suppliers.fields.push(field('tax','开票抬头'),field('license','资质编号'),field('expiry','资质到期','date'))
  M.dishes.fields.push(field('spec','规格'),field('method','做法'),field('channel','销售渠道'),field('posId','外部收银编码'))
  M.staff.fields.push(field('birthday','生日','date'),field('exit','离职日','date'),field('handover','离职交接说明'))
  M.members.fields.push(field('tags','标签'),field('birthday','生日','date'))
  M.approvals.fields.find(f=>f.k==='cond').label='条件（采购支持 金额 > 数值）'
  M.inspections.fields.push(field('issue','问题与分级'),field('owner','整改责任人'),field('deadline','整改期限','date'),field('review','复查结论'))
  M.cleaning.fields.push(field('detail','任务及责任人'))
  M.campaigns.fields.push(field('budget','投入（元）','number'))
  M.docs.fields.push(field('body','正文','textarea'))
  M.docs.extraRowOps=(x,i)=>act('read','阅读确认',i)
  M.quizzes.extraRowOps=x=>act('quiz','开始答题',x.name,'sm primary')
  M.members.extraRowOps=x=>act('wallet','储值与消费',x.phone,'sm primary')+act('coupon','发券',x.phone)
  const memberCells=M.members.cells
  M.members.cells=x=>memberCells({...x,balance:money(walletBalance(get(),x)/100)})
  register(2,'schemes','订货方案','purchase','订货时校验供应商、单位、时段、倍数与限额',[number(),txt('name','方案名称'),sup(),select('store','限定门店',()=>['',...stores()],false),field('item','限定品项'),field('unit','限定单位'),field('min','最少数量','number'),field('max','最多数量','number'),field('multiple','订货倍数','number'),field('floor','起订金额（元）','number'),field('start','开始时间','time'),field('end','截单时间','time'),use()],null,['name','supplier','store','item','min','floor','status'])
  register(2,'materials','物料档案','inventory','采购单位乘换算系数后按库存单位入账',[number(),material(),txt('category','类别'),select('level','分级',['A','B','C']),unit(),txt('pack','采购单位'),qty('factor','采购换算系数'),field('shelf','保质期（天）','number'),sup(),field('barcode','条码')])
  register(2,'warehouses','仓库档案','inventory','设置门店及仓库的核算资料',[number(),shop(),txt('name','仓库名称'),select('kind','仓库类型',['原料','包材','半成品','成品']),select('pricing','计价方法',['移动平均','先进先出','固定成本']),use()])
  register(2,'batches','批次入库','inventory','保存即入账，按批号和到期日跟踪',[number(),shop(),material(),unit(),qty('qty','入库数量'),qty('price','进价（元）'),txt('lot','批号'),field('expiry','到期日','date',true),date()],x=>tag(x.expiry<day()?'已过期':x.expiry<=day(-7)?'7 天内到期':'正常'))
  register(2,'prices','价格方案','purchase','采购、供货及配送定价',[number(),material(),unit(),sup(),select('kind','类型',['采购','供货','配送']),qty('price','单价（元）'),date(),use()])
  register(2,'asks','采购询价','purchase','收集供应商报价并比价',[number(),material(),unit(),qty('qty','询价数量'),field('deadline','报价截至','date',true)],x=>act('compare','比价定标',x.no))
  register(2,'quotations','供应商报价','purchase','按询价单比较报价及历次变化',[number(),select('ask','询价单',source('asks','no')),sup(),qty('price','报价（元）'),date()])
  register(2,'adjustments','库存调整','inventory','退货、其他入库、出库及报损，审核后记账',[number(),shop(),material(),unit(),qty('qty','数量'),select('kind','业务',['报损','销售退货','采购退货','其他入库','加工入库','赠品入库','销售出库','加工领料','赠送出库','其他出库']),txt('reason','原因'),qty('price','单位成本（元）'),date()],x=>x.posted?'':act('adjust','审核过账',x.no,'sm primary'))
  register(2,'requests','门店要货','purchase','审核后将需求转成可分派的采购计划或生产工单',[number(),shop(),material(),unit(),qty('qty','数量'),qty('amount','预计金额（元）'),select('target','去向',['采购','加工']),date()],x=>x.posted?'':act('request','审核下达',x.no,'sm primary'))
  register(2,'yields','加工成本','purchase','原料、人工、能耗和其他费用按实际产量分摊',[number(),select('work','完成工单',()=>get().workOrders.filter(w=>w.status==='已完成').map(x=>x.no)),qty('materialCost','原料（元）'),qty('labor','人工（元）'),qty('power','能耗（元）'),qty('other','其他（元）'),qty('standard','标准得率 %'),field('reason','损耗原因')],x=>{const w=get().workOrders.find(w=>w.no===x.work);return w?.output?`${money((x.materialCost+x.labor+x.power+x.other)/w.output)} 元/份 · 得率 ${(w.output/w.qty*100).toFixed(1)}% `:''})
  register(3,'budgets','月度预算','finance','预算与实际按门店和月份核对',[number(),shop(),period(),qty('income','收入预算（元）'),qty('expense','费用预算（元）')])
  register(3,'payments','往来账款','finance','按到期日计算未结清余额和逾期天数',[number(),shop(),txt('partner','往来方'),select('kind','类别',['应收','应付']),qty('amount','金额（元）'),field('paid','已结金额（元）','number'),date(),field('due','到期日期','date',true)],x=>x.paid===x.amount?'已结清':act('settle','收付款',x.no))
  register(3,'invoices','发票登记','finance','关联往来账款和进销项发票',[number(),shop(),select('ref','往来单号',source('payments','no')),select('kind','类型',['进项','销项']),qty('amount','价税合计（元）'),qty('tax','税额（元）'),date()])
  register(3,'journal','手工凭证','voucher','借贷双方按同一金额记账，单位为人民币元',[number(),shop(),date(),txt('summary','摘要'),txt('debit','借方科目'),txt('credit','贷方科目'),qty('amount','金额（元）')])
  register(1,'utilities','能耗抄表','ops','按期初、期末读数和单价计算费用',[number(),shop(),date(),select('kind','类型',['水','电','燃气']),qty('start','上期读数'),qty('end','本期读数'),qty('price','单价（元）')],x=>'¥'+money((x.end-x.start)*x.price))
  register(1,'shifts','交接班','ops','按备用金、现金收支和实盘现金核对差异',[number(),shop(),date(),txt('name','交接人'),qty('start','备用金（元）'),qty('income','现金收入'),qty('cost','现金支出'),qty('end','实盘现金'),field('why','差异说明')],x=>'差额 ¥'+money(x.end-x.start-x.income+x.cost))
  register(1,'checks','食安留样','ops','记录留样时间、责任人及处理情况',[number(),shop(),date(),field('time','留样时间','time',true),txt('food','菜品'),qty('weight','克数'),txt('name','责任人'),status(['留样中','已处理'])])
  register(1,'tasks','门店任务','ops','下发到店并跟进到期情况',[number(),shop(),txt('name','任务'),txt('owner','执行人'),field('due','期限','date',true),status(['待完成','已完成']),field('feedback','反馈')],x=>x.status==='待完成'&&x.due<day()?tag('已过期'):'')
  register(4,'punches','打卡记录','staff','门店端登记的上下班时间',[number(),shop(),txt('name','员工'),date(),field('time','打卡时间','time',true),select('kind','类型',['上班','下班'])])
  register(4,'leaves','考勤审批','staff','处理请假、补卡、加班和调休',[number(),shop(),txt('name','员工'),select('kind','类型',['请假','补卡','加班','调休']),date(),qty('hours','工时'),txt('reason','原因')],x=>x.status?tag(x.status):act('allow','通过',x.no)+act('deny','驳回',x.no))
  register(5,'questions','试题管理','quiz','用英文逗号分隔备选答案，多选题答案如 AC',[number(),select('bank','题库',source('quizzes','name')),select('kind','题型',['单选','多选','判断']),txt('title','题干'),txt('choices','选项'),txt('answer','正确选项字母')])
  register(6,'reviews','顾客评价','campaign','登记多渠道反馈与回复处理结果',[number(),shop(),date(),txt('channel','渠道'),qty('rating','评分（1 至 5）'),txt('detail','评价'),field('reply','回复内容','textarea'),status(['待处理','已回复'])])
  register(8,'notices','门店公告','setting','发布到指定门店或全部门店',[number(),select('store','发送范围',()=>['全部门店',...stores()]),txt('title','标题'),field('body','正文','textarea',true),date(),status(['已发布','已撤回'])])
  register(1,'plants','加工厂档案','setting','维护所属区域、负责人和供应门店',[number(),txt('name','加工厂名称'),txt('region','区域'),txt('manager','负责人'),field('address','地址'),use()])
  M.stores.fields.push(select('plant','默认加工厂',()=>['',...get().plants.map(x=>x.name)],false))
  M.stocktakes.fields.find(x=>x.k==='wh').options=()=>[...new Set(['原料仓','包材仓',...get().warehouses.map(x=>x.name)])]
  page(1,'tree','组织架构','setting','门店和仓库按所属区域汇总，加工厂在区域下单列',()=>{
    const d=get(),regions=[...new Set([...d.stores,...d.plants].map(x=>x.region||'未分区'))]
    return card(esc(d.org.name||'组织架构'),regions.length+' 个区域',jump('门店管理','stores')+jump('仓库档案','warehouses')+jump('加工厂档案','plants'),
      '<div class="card-b">'+(regions.map(region=>{
        const match=x=>(x.region||'未分区')===region
        const sites=d.stores.filter(match)
        const rows=sites.map(s=>[esc(s.name),esc(s.manager||'—'),esc(s.plant||'—'),esc(d.warehouses.filter(w=>w.store===s.name).map(w=>w.name).join('、')||s.wh||'—'),tag(s.status)])
        return `<details open><summary>${esc(region)} · ${sites.length} 家店</summary><p>加工厂　${esc(d.plants.filter(match).map(x=>x.name).join('、')||'暂无')}</p>${table(['门店','店长','配送工厂','仓库','状态'],rows)}</details>`
      }).join('')||'请先建立门店或加工厂')+'</div>')
  })
  page(0,'inbox','待办中心','dash','按当前岗位汇总审批、收货、对账与异常',()=>{
    const d=get(),rows=[]
    const collect=(page,list,filter,status,label)=>{if(can(PAGE_PERMS[page]))for(const x of list.filter(filter))
      rows.push([esc(status(x)),esc(x.store||x.supplier||'集团'),esc(label(x)),esc(x.date||x.time||x.period||x.due||'—'),jump(TITLES[page],page)])}
    collect('purchase',d.orders,x=>Ledger.ready(x)||/审批|待审核|已拒单/.test(x.status),x=>x.status,x=>x.no)
    collect('purchase',d.orders,x=>x.status==='待接单'&&x.time<day(),()=>'接单跨日',x=>x.no+' · '+x.supplier)
    collect('requests',d.requests,x=>!x.posted,()=>'待审核要货',x=>x.material+' × '+x.qty)
    collect('plans',d.plans,x=>x.status==='待审核',()=>'计划审核',x=>x.no)
    collect('dispatch',d.plans,x=>x.status==='已审核'&&Rules.planBalance(d,x).items>0,()=>'待分派',x=>x.no)
    collect('stocktakes',d.stocktakes,x=>!x.posted&&x.status!=='已完成',x=>x.status,x=>x.no)
    collect('recons',d.recons,x=>x.status!=='已确认',x=>'对账 '+x.status,x=>'¥'+x.payable)
    collect('boms',d.boms,x=>x.status==='待审批',()=>'成本卡审批',x=>x.dish)
    collect('expenses',d.expenses,x=>x.status==='待审批',()=>'费用审批',x=>'¥'+x.amount)
    collect('revenue',d.revenueDays,x=>['待复核','已提交'].includes(x.status),()=>'日报复核',x=>'¥'+x.net)
    collect('tasks',d.tasks,x=>x.status==='待完成',x=>x.due<day()?'任务已逾期':'门店任务',x=>x.name)
    collect('leaves',d.leaves,x=>!x.status,()=>'考勤审批',x=>x.name+' · '+x.kind)
    return card('待办中心',rows.length+' 条',exportBtn('待办中心'),table(['类型','归属','内容','日期','前往'],rows))
  })
  page(2,'acceptance','验收差异','purchase','按实收数量计算应付，原单保留订购金额',()=>{
    const rows=get().orders.filter(o=>o.quality)
    return card('差异验收',rows.length+' 单',exportBtn('验收差异'),table(['单号','门店','品项','订购','实收','差额（元）','原因','附件'],rows.map(x=>[esc(x.no),esc(x.store),esc(x.item),x.qty,x.receivedQty,money(num(x.amount)-num(x.payable)),esc(x.quality+' · '+x.reason),x.evidence?act('evidence','查看照片',x.no):'—'])))
  })

  function costRate(b){
    const price=num(get().dishes.find(x=>x.name===b.dish)?.price)
    return price&&b.cost!==''&&b.cost!=null?(num(b.cost)/price*100).toFixed(1)+'%':'—'
  }
  function voucherCount(store,period){
    const d=get(),ok=x=>x.store===store
    return daily(d).filter(x=>ok(x)&&x.date.startsWith(period)).length+d.expenses.filter(x=>ok(x)&&x.status==='已通过'&&x.time?.startsWith(period)).length+d.journal.filter(x=>ok(x)&&x.date.startsWith(period)).length
  }
  function balance(store,material,unit){
    return num(stock(get()).find(x=>x.store===store&&x.material===material&&x.unit===unit)?.stock)
  }
  function prepareRecord(key,r,old){
    const d=get()
    if(old?.posted&&key!=='transfers'||old?.received)return '已过账，不能编辑'
    if(r.store&&r.store!=='全部门店'&&!stores().includes(r.store))return '请选择已有门店'
    if(key==='stores'&&old&&old.name!==r.name&&d.vouchers.some(v=>v.store===old.name&&v.status==='已结账'))return '门店已结账，请先核对历史资料'
    if(key==='plans'){
      if(!Number.isInteger(r.items)||r.items<1||!validMoney(r.amount)||cents(r.amount)<r.items)return '请输入正整数品项数和有效总额'
      if(old&&d.orders.some(x=>x.plan===old.no))return '计划已分派，无法修改'
    }
    if(key==='expenses'&&(locked(d,r.store,r.time)||old&&locked(d,old.store,old.time)))return '该月已结账'
    if(key==='approvals'&&r.doc==='采购订单'&&!/(>|超过|大于)\s*[\d,]+/.test(r.cond))return '采购条件请使用 金额 > 5000 这样的格式'
    if(key==='members'){
      if(!r.phone||d.members.some(x=>x!==old&&x.phone===r.phone))return '请填写唯一会员手机号'
      if(r.balance&&(!Number.isFinite(num(r.balance))||num(r.balance)<0))return '请填写有效余额'
      if(old&&d.wallet.some(x=>x.member===old.phone)&&(num(r.balance)!==num(old.balance)||r.phone!==old.phone))return '已有交易，请使用储值与消费调整余额'
    }
    if(key==='boms'){
      if(!r.dish||!d.dishes.some(x=>x.name===r.dish))return '请先建立菜品或半成品'
      if(r.scope==='门店版'&&!r.store)return '请选择适用门店'
      if(r.scope!=='门店版')r.store=''
      try{r.recipe=Rules.formula(r.recipeText)}catch(e){return e.message}
      if(r.recipe.length){
        if(r.recipe.some(x=>x.material==='@'+r.dish))return '配方不能引用自身'
        r.cost=sum(r.recipe,'amount')
      }
      if(r.cost===''||r.cost<0)return '请填写汇总成本或配方'
      r.rate=costRate(r)
      if(flag(d,'bomApprove')&&r.status==='生效')r.status='待审批'
    }
    if(key==='schemes'&&(r.max&&r.max<r.min||r.start&&r.end&&r.end<r.start))return '请核对方案上下限和时段'
    if(key==='stocktakes'){
      if(r.counted<0||r.price<0)return '数量和成本不可为负'
      const base=balance(r.store,r.material,r.unit)
      r.book=base;r.delta=round(r.counted-base);r.diff=(r.delta*r.price).toFixed(2)
      const review=flag(d,'stocktakeReview')&&Math.abs(r.delta)>Math.abs(base)*0.05
      if(review&&(!old?.review||old.book!==base||old.counted!==r.counted||old.material!==r.material||old.unit!==r.unit||old.store!==r.store)){
        r.review=true;r.status='差异待复盘'
      }
      if(r.status==='已完成'){
        if(locked(d,r.store,day()))return '已结账'
        if(r.delta)move(d,r.store,r.material,r.unit,r.delta,'盘点 '+r.no)
        r.posted=true;r.date=day()
      }
    }
    if(key==='transfers'){
      if(r.from===r.to||!stores().includes(r.from)||!stores().includes(r.to)||!(r.qty>0))return '请选择不同门店并填写正数数量'
      if(locked(d,r.from,day())||locked(d,r.to,day()))return '该月已结账'
      r.items=1
      if(!old?.sent){
        if(old&&old.status==='在途'&&!old.material&&!confirm('历史单据无物料明细，将从调出方扣减库存，确认继续？'))return '已取消'
        if(!flag(d,'negativeStock')&&balance(r.from,r.material,r.unit)<r.qty)return '调出门店库存不足'
        move(d,r.from,r.material,r.unit,-r.qty,'调出 '+r.no);r.sent=true;r.posted=true
      }
      if(r.status==='已签收'){
        move(d,r.to,r.material,r.unit,r.qty,'调入 '+r.no);r.received=day()
      }
    }
    if(key==='questions'){
      const opts=r.choices.split(/[,，]/).map(x=>x.trim())
      if(opts.length<2||opts.length>26||opts.includes(''))return '至少需要两个有效选项'
      r.answer=[...new Set(r.answer.toUpperCase())].sort().join('')
      if(!/^[A-Z]+$/.test(r.answer)||r.answer.at(-1).charCodeAt(0)>64+opts.length||r.kind!=='多选'&&r.answer.length!==1)return '请用对应选项字母填写答案'
    }
    if(key==='shifts'&&cents(r.start+r.income-r.cost)!==cents(r.end)&&!r.why)return '请说明交接差异'
    if(key==='utilities'&&r.end<r.start)return '本期读数不能小于上期'
    if(key==='payments'&&r.paid>r.amount)return '已结金额超出应结金额'
    if(key==='invoices'){
      const bill=d.payments.find(x=>x.no===r.ref)
      if(!bill||bill.store!==r.store)return '请选本门店的往来单'
      if(r.tax>r.amount)return '税额超出价税合计'
      const used=d.invoices.filter(x=>x!==old&&x.ref===r.ref).reduce((a,x)=>a+cents(x.amount),0)
      if(used+cents(r.amount)>cents(bill.amount))return '累计发票金额超过往来单金额'
    }
    if(key==='payments'&&old&&d.invoices.some(x=>x.ref===old.no))return '已有发票，请先核对关联单据'
    if(key==='requests'&&(!(r.amount>0)||r.target==='加工'&&(r.unit!=='份'||!Number.isInteger(r.qty))))return '请填写有效金额，加工按整份下达'
    if(key==='asks'&&old&&d.quotations.some(x=>x.ask===old.no))return '已有报价，请重新询价'
    if(key==='schemes'&&old&&d.orders.some(x=>x.scheme===old.no)&&old.no!==r.no)return '关联订单的方案编号不可修改'
    if(key==='reviews'&&(r.rating<1||r.rating>5))return '评分为 1 至 5 分'
    if(key==='materials'&&(!(r.factor>0)||d.materials.some(x=>x!==old&&x.material===r.material)))return '请检查物料重名和换算系数'
    if(key==='budgets'&&d.budgets.some(x=>x!==old&&x.store===r.store&&x.period===r.period))return '该月预算已存在'
    if(key==='attendanceRows'&&r.actual>r.should||key==='cleaning'&&r.done>r.total)return '数量超出计划'
    if(key==='quotations'){
      const ask=d.asks.find(x=>x.no===r.ask)
      if(!ask||ask.posted||ask.deadline<day())return '询价已截止'
      if(!validMoney(r.price)||d.quotations.some(x=>x!==old&&x.ask===r.ask&&x.supplier===r.supplier))return '请核对金额及重复报价'
    }
    if(key==='batches'){
      if(!(r.qty>0)||r.expiry<r.date||r.price<0||locked(d,r.store,day()))return '请核对数量、单价、有效期与结账状态'
      move(d,r.store,r.material,r.unit,r.qty,'批次 '+r.lot+' '+r.no);r.posted=true
    }
  }
  function schemeField(key,store){
    return `<label class="field">订货方案<select class="select" id="${key}"><option value="">请选择订货方案</option>${get().schemes.filter(x=>x.status==='启用'&&(!x.store||x.store===store)).map(x=>`<option value="${esc(x.no)}">${esc(x.name+' / '+x.supplier)}</option>`).join('')}</select></label>`
  }
  document.addEventListener('change',e=>{
    if(!['woScheme','dispatchScheme'].includes(e.target.id))return
    const x=get().schemes.find(x=>x.no===e.target.value)
    if(!x)return
    const keys=e.target.id==='woScheme'?['wo_sup','wo_item','wo_unit','wo_qty']:['dispatchSup','dItem','dUnit','dQty']
    ;[x.supplier,x.item,x.unit,x.min].forEach((v,i)=>{if(v)$('#'+keys[i]).value=v})
  })
  function orderActions(o){
    const key=o.no
    if(o.status==='待区域审批'||o.status==='待总监审批'){
      const eligible=AUTH.role==='HQ_ADMIN'||AUTH.role==='REGION_MANAGER'&&o.status==='待区域审批'
      return eligible?act('accept','批准',key,'primary sm')+act('reject','驳回',key,'sm negative'):''
    }
    if(o.status==='待接单')return act('cancel','取消订单',key)+`<button class="btn sm" data-act="detail-order" data-idx="${get().orders.indexOf(o)}">查看</button>`
    return ''
  }
  const actionMap={}
  const input=(key,title,type='text',value='',attrs='')=>`<label class="field">${esc(title)}<input class="input" id="op_${key}" type="${type}" value="${esc(value)}" ${attrs}></label>`
  const pick=(key,label,items)=>`<label class="field">${label}<select id="op_${key}" class="select">${options(items)}</select></label>`
  let submit,reference
  function dialog(title,body,fn,label='确认'){
    submit=fn
    openModal(title,body,ctl('取消','close-modal')+act('submit',label,'','primary'),reference)
  }
  const done=(msg='已保存')=>{persist();closeModal();closeDrawer();render();toast(msg)}
  const record=(what,values)=>get()[what].unshift({no:id(what.toUpperCase()),date:day(),...values})
  const find=(what,no)=>get()[what].find(x=>x.no===no)
  Object.assign(actionMap,{
    submit:()=>submit?.(),
    evidence:no=>{
      const src=find('orders',no).evidence
      if(src?.startsWith('data:image/jpeg;base64,'))openDrawer('验收照片',`<img alt="验收凭据" style="max-width:100%" src="${esc(src)}">`)
    },
    bom:i=>ctx.bomView(get().boms[i].code),
    approveBom:i=>{
      const b=get().boms[i]
      if(b.status!=='待审批'||!(num(b.cost)>0))return toast('请先核对待审批成本')
      if(!confirm('批准 '+b.dish+' 成本 '+b.cost+' 元？'))return
      b.status='生效';b.effective=b.effective||day()
      try{requirements(get(),b.dish,b.effective,b.store)}catch(e){b.status='待审批';return toast(e.message)}
      done('成本卡已批准')
    },
    countDetail:no=>{
      const r=find('stocktakes',no)
      openDrawer(no,table(['物料','账面','实盘','差异','单位'],[[esc(r.material),r.book,r.counted,r.delta,esc(r.unit)]]))
    },
    accept:no=>{
      const o=find('orders',no)
      if(!confirm('批准 '+no+' 金额 '+o.amount+' 元？'))return
      o.status=o.status==='待区域审批'&&get().approvals.some(x=>x.doc==='采购订单'&&x.status==='启用'&&x.approver.includes('总监'))?'待总监审批':'待接单'
      done(o.status)
    },
    reject:no=>reason(no,'已驳回'),cancel:no=>reason(no,'已取消'),
    adjust:no=>{
      const x=find('adjustments',no)
      if(x.posted)return
      const q=['销售退货','其他入库','加工入库','赠品入库'].includes(x.kind)?x.qty:-x.qty
      if(!flag(get(),'negativeStock')&&balance(x.store,x.material,x.unit)+q<0)return toast('库存不足')
      if(!confirm('确认过账 '+x.kind+' '+x.material+' '+q+x.unit+'？'))return
      move(get(),x.store,x.material,x.unit,q,x.kind+' '+no);x.posted=true;done()
    },
    request:no=>{
      const x=find('requests',no)
      if(x.posted)return
      if(x.target==='采购')record('plans',{store:x.store,items:1,item:x.material,qty:x.qty,unit:x.unit,amount:x.amount,status:'已审核',time:day(),request:no})
      else record('workOrders',{product:x.material,qty:x.qty,planDate:day(),status:'待开工',ts:day(),output:0,loss:0,request:no})
      x.posted=true;done('已生成'+(x.target==='采购'?'采购计划':'生产工单'))
    },
    compare:no=>{
      const x=find('asks',no),all=get().quotations.filter(q=>q.ask===no).sort((a,b)=>a.price-b.price)
      if(!all.length)return toast('请先录入报价')
      const lowest=all[0],tie=lowest.price===all[1]?.price
      const body=table(['供应商','报价（元）','上次报价'],all.map(o=>{
        const prev=get().quotations.find(q=>q.date<o.date&&q.supplier===o.supplier&&find('asks',q.ask)?.material===x.material)
        return [esc(o.supplier),money(o.price),prev?money(prev.price):'—']
      }))
      if(tie||x.posted)return openDrawer(tie?'最低价并列，请重新询价':'已定标',body)
      dialog('按最低报价定标',body,()=>{
        record('prices',{material:x.material,unit:x.unit,supplier:lowest.supplier,price:lowest.price,kind:'采购',status:'启用'})
        x.posted=true;done('已生成采购价格方案')
      })
    },
    settle:no=>{
      const row=find('payments',no)
      dialog('登记已发生的收付款',input('amount','实结金额（元）','number',row.amount-num(row.paid)),()=>{
        const n=cents(val('op_amount'))
        if(!validMoney(val('op_amount'))||n+cents(row.paid)>cents(row.amount))return toast('请核对未结余额')
        row.paid=(cents(row.paid)+n)/100
        record('settlements',{ref:no,store:row.store,partner:row.partner,amount:n/100,kind:row.kind});row.posted=true;done()
      })
    },
    allow:no=>leave(no,'已通过'),deny:no=>leave(no,'已驳回'),
    read:i=>{
      const doc=get().docs[i]
      dialog(doc.title,`<p style="white-space:pre-wrap">${esc(doc.body||'尚未添加正文')}</p>`+input('who','阅读人'),()=>{
        const who=val('op_who')
        if(!doc.body||!who)return toast('缺少正文或阅读人')
        if(get().readings.some(x=>x.title===doc.title&&x.version===doc.version&&x.who===who))return toast('已确认阅读')
        record('readings',{title:doc.title,who,version:doc.version});done()
      },'确认已读')
    },
    quiz:bank=>{
      const rows=get().questions.filter(q=>q.bank===bank)
      if(!rows.length)return toast('请先在试题管理录入题目')
      dialog(bank,input('name','姓名')+rows.map((q,i)=>`<h3>${i+1}. ${esc(q.title)}（${q.kind}）</h3>`+q.choices.split(/[,，]/).map((text,j)=>`<label class="kv"><input name="item${i}" type="${q.kind==='多选'?'checkbox':'radio'}" value="${String.fromCharCode(65+j)}">${esc(text)}</label>`).join('')).join(''),()=>{
        if(!val('op_name'))return toast('请填写考生姓名')
        const answers=rows.map((q,i)=>[...document.querySelectorAll('[name=item'+i+']:checked')].map(e=>e.value).join(''))
        if(answers.includes(''))return toast('尚有题目未作答')
        const score=Math.round(100*rows.filter((q,i)=>answers[i]===q.answer).length/rows.length)
        record('exams',{bank,name:val('op_name'),score,result:score>=60?'通过':'未通过',time:day(),answers,posted:true})
        done('成绩 '+score+' 分，已保存考试记录')
      },'提交判分')
    }
  })
  function reason(no,status){
    dialog(status+'原因 · '+no,input('reason','原因'),()=>{
      if(!val('op_reason'))return toast('请填写原因')
      Object.assign(find('orders',no),{status,reason:val('op_reason')});done(status)
    })
  }
  function leave(no,status){Object.assign(find('leaves',no),{status,posted:true});done(status)}
  const member=phone=>get().members.find(x=>x.phone===phone)
  actionMap.wallet=phone=>{
    if(!phone)return toast('请先补充手机号')
    dialog('会员交易 · 余额 ¥'+money(walletBalance(get(),member(phone))/100),pick('store','门店',stores())+pick('kind','类型',['充值','消费'])+input('amount','实收或扣款（元）','number')+input('note','外部凭证号 / 说明'),()=>{
      if(!validMoney(val('op_amount'))||!val('op_store')||!val('op_note'))return toast('请核对金额、门店及凭证')
      const value=cents(val('op_amount'))*(val('op_kind')==='消费'?-1:1)
      if(get().wallet.some(x=>x.ref===val('op_note')))return toast('该交易凭证已登记')
      if(walletBalance(get(),member(phone))+value<0)return toast('余额不足')
      record('wallet',{member:phone,kind:val('op_kind'),store:val('op_store'),cents:value,ref:val('op_note')});done()
    })
  }
  actionMap.coupon=phone=>{
    if(!phone)return toast('请先补充手机号')
    dialog('发放抵扣券',pick('campaign','关联活动',['',...get().campaigns.map(x=>x.name)])+input('value','抵扣额（元）','number')+input('minimum','使用门槛（元）','number','0')+input('end','有效期至','date',day(-30)),()=>{
      if(!validMoney(val('op_value'))||!val('op_minimum')||num(val('op_minimum'))<0||val('op_end')<day())return toast('请核对金额和日期')
      record('coupons',{member:phone,amount:num(val('op_value')),min:num(val('op_minimum')),campaign:val('op_campaign'),end:val('op_end'),status:'未使用'});done()
    })
  }
  function pos(st,items){
    const d=get(),phone=state.posMember||''
    const vouchers=d.coupons.filter(x=>x.member===phone&&x.end>=day()&&x.status==='未使用')
    return `<label>会员<select id="posMember" class="select"><option value="">散客</option>${d.members.filter(x=>x.phone).map(x=>`<option value="${esc(x.phone)}" ${x.phone===phone?'selected':''}>${esc(x.name)} · ${esc(x.phone.slice(-4))}</option>`).join('')}</select></label>
      ${phone&&member(phone)?'<small>可用余额 ¥'+money(walletBalance(d,member(phone))/100)+'</small>':''}
      ${vouchers.length?`<label>抵扣券<select id="posCoupon" class="select"><option value="">不使用</option>${vouchers.map(x=>`<option value="${esc(x.no)}" ${state.posCoupon===x.no?'selected':''}>满 ${x.min} 减 ${x.amount}</option>`).join('')}</select></label>`:''}`
  }
  function due(items){return Math.max(0,sum(items,'amount')-num(find('coupons',state.posCoupon)?.amount))}
  function postSale(sale){
    const d=get(),m=member(val('posMember')),coupon=find('coupons',state.posCoupon)
    if(state.posCoupon&&(!coupon||coupon.status!=='未使用'||coupon.member!==m?.phone||coupon.end<day()||sale.amount<coupon.min||sale.amount<coupon.amount)){toast('不符合抵扣条件，请核对会员及门槛');return false}
    const net=cents(sale.amount)-cents(coupon?.amount)
    if(sale.pay==='member'&&(!m||walletBalance(d,m)<net)){toast('请选余额充足的会员');return false}
    const used=[]
    try{
      for(const x of sale.lines){
        const b=activeBom(d,x.name,day(),sale.store)
        if(flag(d,'deduct')&&!b?.recipe?.length){toast(x.name+' 缺少生效配方，无法自动扣库存');return false}
        x.unitCost=b?.cost??x.cost
        used.push(...requirements(d,x.name,day(),sale.store,x.qty))
      }
    }catch(e){toast(e.message);return false}
    if(flag(d,'deduct')){
      const needed=new Map()
      for(const x of used){
        const k=JSON.stringify([x.material,x.unit])
        needed.set(k,round((needed.get(k)||0)+x.qty))
        if(!flag(d,'negativeStock')&&balance(sale.store,x.material,x.unit)<needed.get(k)){toast(x.material+' 库存不足');return false}
      }
      for(const x of used)move(d,sale.store,x.material,x.unit,-x.qty,'销售 '+sale.no)
      sale.deducted=true
    }
    sale.materials=used;sale.member=m?.phone||'';sale.gross=sale.amount;sale.amount=net/100
    if(coupon){coupon.status='已核销';coupon.sale=sale.no;sale.coupon=coupon.no}
    if(sale.pay==='member')record('wallet',{store:sale.store,member:m.phone,kind:'消费',cents:-net,ref:sale.no})
    state.posCoupon='';state.posMember=''
    return true
  }
  function reverse(sale){
    if(sale.deducted)for(const x of sale.materials)move(get(),sale.store,x.material,x.unit,x.qty,'退单 '+sale.no)
    const coupon=find('coupons',sale.coupon)
    if(coupon){coupon.status='未使用';delete coupon.sale}
    if(sale.pay==='member'&&sale.member)record('wallet',{store:sale.store,member:sale.member,kind:'退款',cents:cents(sale.amount),ref:sale.no})
  }
  const grid=(title,heads,rows,sub='',buttons='')=>card(title,sub,buttons,table(heads,rows.map(r=>r.map(x=>esc(x??'—')))))
  function consumption(){
    const d=get(),rows=new Map()
    function line(store,m,u){
      const key=JSON.stringify([store,m,u])
      if(!rows.has(key))rows.set(key,{store,m,u,actual:0,planned:0})
      return rows.get(key)
    }
    for(const s of d.sales.filter(x=>x.status!=='已退款'&&x.date.startsWith(month())))for(const x of s.materials||[])line(s.store,x.material,x.unit).planned+=x.qty
    for(const x of d.movements.filter(x=>x.date.startsWith(month())&&/^(领用|报损|销售 |退单 |加工领料)/.test(x.source)))line(x.store,x.material,x.unit).actual-=x.qty
    return grid('耗用对照',['门店','原料','单位','理论用量','已记出库','差异'],[...rows.values()].map(x=>[x.store,x.m,x.u,round(x.planned),round(x.actual),round(x.actual-x.planned)]),'本月按有配方的小票与领用、报损、销售净出库计算',exportBtn('耗用对照'))
  }
  page(7,'consumption','耗用差异','inventory','销售小票保存当时配方，历史无配方小票不补算',consumption)
  page(6,'loyalty','储值与核销','member','充值及消费只登记已发生交易，未接实际支付',()=>{
    const d=get()
    return grid('储值流水',['日期','会员','门店','类型','变动（元）','凭证号'],d.wallet.map(x=>[x.date,member(x.member)?.name,x.store,x.kind,money(x.cents/100),x.ref]),'',exportBtn('储值流水'))+
      grid('优惠券',['券号','会员','活动','面额','有效期','状态'],d.coupons.map(x=>[x.no,member(x.member)?.name,x.campaign,x.amount,x.end,x.end<day()&&x.status==='未使用'?'已过期':x.status]))
  })
  page(7,'analysis','经营查询','report','按已登记数据查询，可选择时间、门店和指标',()=>{
    const d=get(),k=state.ask||'营收',from=state.from||day(6),end=state.end||day(),scope=state.queryStore||'全部门店'
    const inRange=x=>x.date>=from&&x.date<=end&&(scope==='全部门店'||x.store===scope)
    const rows=daily(d).filter(inRange)
    const group=stores().filter(s=>s===scope||scope==='全部门店').map(s=>{
      const r=rows.filter(x=>x.store===s),sales=sum(r,'net'),n=sum(r,'guests')
      return [s,r.length,r.length?money(sales):'—',n,n?money(sales/n):'—',r.length?money(sales/r.length):'—']
    })
    const criteria=`<div class="filters">${storePicker('queryStore',scope).replace('<select class="select" aria-label="选择门店" id="queryStore">','<select class="select" aria-label="选择门店" id="queryStore"><option>全部门店</option>')}<input class="input" type="date" id="queryFrom" aria-label="开始" value="${from}"><input class="input" type="date" id="queryEnd" aria-label="结束" value="${end}"><input class="input" id="queryText" aria-label="问题" placeholder="营收、客流、补货或毛利" value="${esc(k)}">${act('query','查询','','primary')}</div>`
    const qty=sum(rows,'guests'),net=sum(rows,'net')
    let answer=rows.length?`实收 ¥${money(net)}，来客 ${qty} 人，客单价 ${qty?'¥'+money(net/qty):'暂无'}。`:'所选日期没有日报或小票。'
    let detail=grid('门店汇总',['门店','有记录天数','实收（元）','来客','客单价（元）','日均实收（元）'],group,'只对有记录的天数取平均',exportBtn('门店汇总'))
    if(/库存|补货/.test(k)&&can('inventory')){
      const low=stock(d).filter(x=>(scope==='全部门店'||scope===x.store)&&x.stock<x.safe)
      answer='当前有 '+low.length+' 项库存低于安全线。'
      detail=grid('当前补货建议',['门店','物料','单位','结存','建议补足'],low.map(x=>[x.store,x.material,x.unit,x.stock,round(x.safe-x.stock)]),'按当前库存，不回溯日期',exportBtn('补货建议'))
    }else if(/毛利|菜品|销量/.test(k)&&can('margin')){
      const list=new Map()
      for(const s of d.sales.filter(x=>x.status!=='已退款'&&inRange(x)))for(const x of s.lines){
        const info=list.get(x.name)||{name:x.name,qty:0,gross:0,known:true}
        info.qty+=x.qty;info.gross+=x.amount*s.amount/(s.gross||s.amount||1)-num(x.unitCost)*x.qty
        if(x.unitCost==null||x.unitCost==='')info.known=false
        list.set(x.name,info)
      }
      const a=[...list.values()],avg=sumBy(a,x=>x.qty)/(a.length||1),known=a.filter(x=>x.known),m=sumBy(known,x=>x.gross/x.qty)/(known.length||1)
      answer='按销量及单份毛利相对均值分组，优惠按各菜品原价占比分摊。'
      detail=grid('菜品分析',['菜品','销量','毛利贡献（元）','分组'],a.map(x=>[x.name,x.qty,x.known?money(x.gross):'—',x.known?(x.qty>=avg?'高销量':'低销量')+(x.gross/x.qty>=m?'高毛利':'低毛利'):'缺销售时成本']),'按收银小票',exportBtn('菜品分析'))
    }else if(!/营收|客流|来客|客单|收入|销售/.test(k))answer='目前支持营收、来客、客单价、库存补货和菜品毛利查询。'
    return card('经营查询','本地规则计算',criteria,'<div class="card-b">'+answer+'</div>')+detail
  })
  actionMap.query=()=>{
    if(!val('queryFrom')||!val('queryEnd')||val('queryFrom')>val('queryEnd'))return toast('请核对日期范围')
    Object.assign(state,{queryStore:val('queryStore'),from:val('queryFrom'),end:val('queryEnd'),ask:val('queryText')||'营收'});render()
  }
  function extra(key){
    const d=get()
    switch(key){
    case 'plans':case 'purchase':return card('订货控制',flag(d,'poApprove')?'超过 ¥'+money(Rules.threshold(d))+' 须审批':'采购金额审批已关闭',jump('管理订货方案','schemes'),'')
    case 'settings':return (Space.sample?card('本机恢复','独立演示或空白工作区支持恢复 JSON 备份',Space.sample?act('restore','从备份恢复'):'',''):'')+grid('外部服务',['服务','连接状态','当前可用'],[['收银平台','待配置','Excel / CSV 文件导入'],['支付渠道','待配置','已收款与退款登记'],['AI 助手','待配置','经营查询'],['ERP','待配置','单据导出']])
    case 'members':return ''
    case 'campaigns':return grid('活动核销统计',['活动','发放','已核销','核销实收（元）','投入（元）','实收 / 投入'],d.campaigns.map(c=>{
      const coupons=d.coupons.filter(x=>x.campaign===c.name),sales=d.sales.filter(x=>x.status!=='已退款'&&coupons.some(t=>t.sale===x.no)),income=sum(sales,'amount')
      return [c.name,coupons.length,sales.length,money(income),c.budget||'—',c.budget?(income/c.budget).toFixed(2):'—']
    }),'按实际小票核销计算，独立于历史手工登记')
    case 'finance':{
      const m=state.finMonth||month(),store=state.finStore||'全部门店'
      return grid('预算与实际',['门店','收入预算','收入差异','费用预算','费用差异','已登记工资','能耗估算'],stores().filter(s=>store==='全部门店'||store===s).map(s=>{
        const a=d.budgets.find(x=>x.store===s&&x.period===m)
        const inc=sum(daily(d).filter(x=>x.store===s&&x.date.startsWith(m)),'net')
        const cost=sum(d.expenses.filter(x=>x.store===s&&x.status==='已通过'&&x.time?.startsWith(m)),'amount')
        return [s,a?.income,a?money(inc-a.income):'—',a?.expense,a?money(cost-a.expense):'—',money(sum(d.payroll.filter(x=>x.period===m&&x.store===s),'gross')),money(sumBy(d.utilities.filter(x=>x.store===s&&x.date.startsWith(m)),x=>(x.end-x.start)*x.price))]
      }),'人民币元，差异为实际减预算。工资和能耗单列以免重复扣减')
    }
    case 'payments':return grid('余额及账龄',['往来方','类型','未结金额（元）','到期日','逾期天数'],d.payments.map(x=>[x.partner,x.kind,money(x.amount-num(x.paid)),x.due,x.amount>num(x.paid)?Math.max(0,Math.floor((Date.parse(day())-Date.parse(x.due))/86400000)):0]))+grid('结算记录',['日期','单号','往来方','类型','金额（元）'],d.settlements.map(x=>[x.date,x.ref,x.partner,x.kind,x.amount]))
    case 'docs':return grid('阅读记录',['资料','版本','阅读人','日期'],d.readings.map(x=>[x.title,x.version,x.who,x.date]))
    case 'exams':return grid('成绩排名',['姓名','题库','得分','结果'],d.exams.slice().sort((a,b)=>b.score-a.score).map(x=>[x.name,x.bank,x.score,x.result]))
    case 'suppliers':return grid('资质到期提醒',['供应商','资质编号','到期日'],d.suppliers.filter(x=>x.expiry&&x.expiry<=day(-30)).map(x=>[x.name,x.license,x.expiry]))
    default:return ''
    }
  }
  const handle=(act,el)=>{
    if(!act.startsWith('op-'))return false
    const action=actionMap[act.slice(3)]
    if(action){reference=el.dataset.key;action(reference)}
    return true
  }
  installImports(ctx,actionMap,dialog,done,prepareRecord)
  return {due,handle,orderActions,prepareRecord,schemeField,voucherCount,costRate,extra,pos,postSale,reverse}
}

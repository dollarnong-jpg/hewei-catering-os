// Local-only reader. Handles quoted UTF-8 CSV and ordinary single-table Excel workbooks.
window.installImports=(ctx,actions,dialog,done,prepareRecord)=>{
  const {get,downloadText,toast,table,esc,render,openDrawer,closeModal}=ctx
  const {day,validMoney,num,cents}=Ledger
  function csv(text){
    const rows=[];let row=[],cell='',quoted=false
    for(let i=0;i<text.length;i++){
      const c=text[i]
      if(c==='"'){
        if(quoted&&text[i+1]==='"'){cell+='"';i++}
        else quoted=!quoted
      }else if(!quoted&&(c===','||c==='\t')){row.push(cell);cell=''}
      else if(!quoted&&c==='\n'){rows.push([...row,cell]);row=[];cell=''}
      else if(c!=='\r')cell+=c
    }
    if(quoted)throw Error('CSV 引号未闭合')
    return rows.concat([[...row,cell]])
  }
  async function excel(file){
    const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer)
    const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true),decode=b=>new TextDecoder().decode(b)
    let pos=bytes.length-22
    while(pos>=0&&u32(pos)!==0x06054b50)pos--
    if(pos<0)throw Error('请使用未加密的 xlsx 工作簿')
    const count=u16(pos+10);pos=u32(pos+16)
    const entries=new Map()
    for(let i=0;i<count;i++){
      if(u32(pos)!==0x02014b50)throw Error('Excel 文件目录无效')
      const n=u16(pos+28),name=decode(bytes.slice(pos+46,pos+46+n))
      entries.set(name,{off:u32(pos+42),size:u32(pos+20),len:u32(pos+24),method:u16(pos+10)})
      pos+=46+n+u16(pos+30)+u16(pos+32)
    }
    async function xml(name){
      const e=entries.get(name)
      if(!e||e.len>12e6||![0,8].includes(e.method))throw Error('请检查工作表格式或另存为 CSV')
      const start=e.off+30+u16(e.off+26)+u16(e.off+28)
      let data=bytes.slice(start,start+e.size)
      if(e.method===8){
        const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
        const result=new Uint8Array(e.len);let offset=0
        while(true){const {done,value}=await reader.read();if(done)break;result.set(value,offset);offset+=value.length}
        data=result
      }
      const doc=new DOMParser().parseFromString(decode(data),'application/xml')
      if(doc.querySelector('parsererror'))throw Error('工作表格式异常')
      return doc
    }
    const sheet=await xml('xl/worksheets/sheet1.xml')
    const strings=entries.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(x=>x.textContent):[]
    return [...sheet.querySelectorAll('sheetData row')].map(row=>{
      const list=[]
      for(const c of row.querySelectorAll('c')){
        const letters=c.getAttribute('r').match(/^[A-Z]+/)[0]
        const k=[...letters].reduce((i,x)=>i*26+x.charCodeAt(0)-64,0)-1
        const v=c.querySelector('v')?.textContent||c.querySelector('is')?.textContent||''
        list[k]=c.getAttribute('t')==='s'?strings[+v]:v
      }
      return list
    })
  }
  const head=['营业日期','门店','实收','折前收入','账单数','来客数','现金','微信','支付宝','美团团购','抖音团购','会员卡']
  const aliases=[['日期','营业日'],['门店名称','门店编码'],['实收金额','实收营业额','产品实收营业额'],['营业额','原价金额'],['订单数'],['顾客数','人数'],[],['微信支付'],['支付宝支付'],[],[],[]]
  actions.sample=()=>downloadText('营收日报模板.csv',head.join(',')+'\r\n','text/csv;charset=utf-8')
  async function readTable(file){
    if(file.size>6e6)throw Error('文件不能超过 6 MB')
    const rows=/\.xlsx$/i.test(file.name)?await excel(file):csv((await file.text()).replace(/^\uFEFF/,''))
    const first=rows.shift().map(x=>String(x).trim().replace(/[（(]元[）)]/g,''))
    if(rows.length>5001)throw Error('单次最多 5000 行')
    if(new Set(first.filter(Boolean)).size!==first.filter(Boolean).length)throw Error('表头存在重复列')
    return {first,rows}
  }
  async function prepare(file){
    const {first,rows}=await readTable(file)
    const cols=head.map((name,i)=>first.findIndex(k=>k===name||aliases[i].includes(k)))
    if(cols.slice(0,3).includes(-1))throw Error('需要营业日期、门店和实收列，请下载模板')
    if(rows.length>5001)throw Error('单次最多 5000 行')
    const found=new Set(),output=[],d=get()
    rows.forEach((r,i)=>{
      if(!r.some(x=>String(x).trim()))return
      const fail=msg=>{throw Error('第 '+(i+2)+' 行，'+msg)}
      const fields=cols.map(j=>String(r[j]??'').trim())
      let [date,name,net,gross,bills,guests]=fields
      const s=d.stores.find(x=>[x.name,x.code,x.posId].includes(name)&&name)
      if(!s)fail('门店未建档')
      if(/^\d{5}(\.0+)?$/.test(date))date=new Date((+date-25569)*86400000).toISOString().slice(0,10)
      date=date.replaceAll('/','-').replace(/-(\d)(?=-|$)/g,'-0$1')
      if(!/^\d{4}-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail('营业日期无效')
      const key=s.name+' '+date
      if(found.has(key)||d.revenueDays.some(x=>x.store===s.name&&x.date===date))fail('重复日报 '+key)
      if(Rules.locked(d,s.name,date))fail('已结账')
      found.add(key)
      if(!net||fields.slice(2).some(x=>x&&!validMoney(x)&&!/^0(\.0{1,2})?$/.test(x))||![bills,guests].every(x=>Number.isInteger(num(x))))fail('请检查金额、单数和人数')
      const pay=Object.fromEntries(['cash','wechat','alipay','meituan','douyin','member'].map((k,j)=>[k,num(fields[j+6])]))
      const sum=Object.values(pay).reduce((s,x)=>s+cents(x),0)
      output.push({date,store:s.name,net:num(net),revenue:num(net),gross:num(gross||net),guests:num(guests),bills:num(bills),pay,status:'待复核',note:'文件导入',diff:sum?((sum-cents(net))/100).toFixed(2):'未填'})
    })
    if(!output.length)throw Error('没有可导入的日报')
    return output
  }
  actions.import=()=>{
    let pending=null
    dialog('导入营收日报','<p>第一张表按门店和营业日期汇总，每店每天一行。选择文件后检查预览，再确认写入。</p><label class="field">文件<input type="file" accept=".csv,.xlsx" id="dailyFile"></label><div id="preview" role="status"></div>',()=>{
      if(!pending)return toast('请先选择并检查文件')
      const d=get()
      if(pending.some(y=>d.revenueDays.some(x=>x.store===y.store&&x.date===y.date)))return toast('已存在相同日报')
      d.revenueDays.unshift(...pending);done('已导入 '+pending.length+' 条日报，等待复核')
    },'确认导入')
    const el=document.querySelector('#dailyFile'),preview=document.querySelector('#preview')
    el.onchange=async()=>{
      pending=null;const file=el.files[0];if(!file)return
      preview.textContent='正在校验…'
      try{
        const rows=await prepare(file)
        if(el.files[0]!==file)return
        pending=rows
        preview.innerHTML=`<p>${rows.length} 行，实收合计 ¥${ctx.money(rows.reduce((s,x)=>s+cents(x.net),0)/100)}，预览前 10 行</p>`+table(['日期','门店','实收','支付差额'],rows.slice(0,10).map(x=>[x.date,esc(x.store),x.net,x.diff]))
      }catch(e){preview.textContent=e.message}
    }
  }
  const formats={
    boms:['成本卡配方','成本卡编码,菜品,版本,物料,净用量,单位,净料率%,进价,门店','同卡多行，净料率按百分数填写。门店留空为集团版，导入后待审批。'],
    quotations:['供应商报价','询价单,供应商,报价','按未截止的询价单填报，报价为人民币元，日期为今天。'],
    sales:['收银小票','营业日期,门店,小票号,支付方式,来客数,菜品,数量,行实收','同票多行，每行填该菜品实收小计。支持现金、微信、支付宝、美团团购、抖音团购、会员卡。只记外部已收款流水和理论用量，不扣本地储值和库存，已有复核通过的日报时以日报为准。']
  }
  const lookup=(items,v,props=['name','code','posId'])=>{
    const found=items.filter(x=>v&&props.some(k=>x[k]===v))
    if(found.length!==1)throw Error('未建档或编码不唯一 '+v)
    return found[0]
  }
  async function parseBatch(key,file){
    const {first,rows}=await readTable(file), d=get(),batch=new Map()
    const cols=formats[key][1].split(',').map(x=>first.indexOf(x))
    if(cols.includes(-1))throw Error('缺少必填列，请按模板填写')
    rows.forEach((row,i)=>{
      if(!row.some(x=>String(x).trim()))return
      try{
        const values=cols.map(j=>String(row[j]??'').trim())
        if(values.slice(0,key==='boms'?8:values.length).includes(''))throw Error('缺少必填值')
        if(key==='boms'){
          const [code,name,version,material,qty,unit,rate,price,shop]=values
          const dish=lookup(d.dishes,name).name,store=shop?lookup(d.stores,shop).name:''
          if(d.boms.some(x=>x.code===code))throw Error('成本卡编码已存在')
          const b=batch.get(code)||{code,dish,store,version,scope:store?'门店版':'集团版',status:'待审批',effective:day(),recipeText:''}
          if(b.dish!==dish||store!==b.store||version!==b.version)throw Error('同张卡的菜品、版本或门店不一致')
          const line=[material,qty,unit,rate,price].join(',')
          if(/[\r\n]/.test(line))throw Error('请勿在明细内换行')
          Rules.formula(line)
          b.recipeText+=(b.recipeText?'\n':'')+line
          batch.set(code,b)
        }else if(key==='quotations'){
          const [ask,name,price]=values,supplier=lookup(d.suppliers,name,['name','code'])
          const q=lookup(d.asks,ask,['no'])
          if(q.deadline<day()||q.posted||supplier.status==='暂停'||!validMoney(price))throw Error('请核对报价、供应商和询价状态')
          const code=JSON.stringify([ask,supplier.name])
          if(batch.has(code)||d.quotations.some(x=>x.ask===ask&&x.supplier===supplier.name))throw Error('已有报价，请在列表核对')
          batch.set(code,{ask,supplier:supplier.name,price:num(price),date:day(),no:Ledger.id('QT')})
        }else{
          const [dt,shop,receipt,method,count,name,qty,value]=values
          const store=lookup(d.stores,shop).name,dish=lookup(d.dishes,name)
          const date=/^\d{5}$/.test(dt)?new Date((+dt-25569)*86400000).toISOString().slice(0,10):dt.replaceAll('/','-').replace(/-(\d)(?=-|$)/g,'-0$1')
          const pay=({现金:'cash',微信:'wechat',微信支付:'wechat',支付宝:'alipay',美团团购:'meituan',抖音团购:'douyin',会员卡:'member'})[method]
          if(!/^\d{4}-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||Rules.locked(d,store,date))throw Error('日期无效或已结账')
          if(typeof pay!=='string'||!(+qty>0&&Number.isFinite(+qty))||!Number.isSafeInteger(+count)||+count<0||(!validMoney(value)&&!/^0(\.0{1,2})?$/.test(value)))throw Error('请核对支付方式、人数、数量和实收')
          const no='POS-'+store+'-'+date+'-'+receipt
          if(d.sales.some(x=>x.no===no))throw Error('小票已导入 '+receipt)
          const sale=batch.get(no)||{no,store,date,time:'',guests:+count,pay,lines:[],materials:[],service:'外部小票',status:'已收款',amount:0,external:true}
          if(sale.pay!==pay||sale.guests!==+count)throw Error('同一小票的支付方式和来客数须一致')
          sale.lines.push({code:dish.code,name:dish.name,qty:+qty,amount:num(value),unitCost:Rules.activeBom(d,dish.name,date,store)?.cost??dish.cost})
          sale.materials.push(...Rules.requirements(d,dish.name,date,store,+qty))
          sale.amount=(cents(sale.amount)+cents(value))/100
          batch.set(no,sale)
        }
      }catch(e){throw Error('第 '+(i+2)+' 行，'+e.message)}
    })
    if(!batch.size)throw Error('没有可导入的数据')
    if(key==='boms')for(const card of batch.values()){
      const error=prepareRecord(key,card)
      if(error)throw Error(card.code+' '+error)
    }
    return [...batch.values()]
  }
  actions.template=key=>downloadText(formats[key][0]+'模板.csv',formats[key][1]+'\r\n','text/csv;charset=utf-8')
  actions.batch=key=>{
    const [name,,intro]=formats[key]
    let pending
    dialog('导入'+name,`<p>${intro}</p><button class="btn sm" data-act="op-template" data-key="${key}">下载模板</button><label class="field">文件<input type="file" id="batchFile" accept=".csv,.xlsx"></label><div id="preview" role="status"></div>`,()=>{
      if(!pending)return toast('请先选择并校验文件')
      get()[key].unshift(...pending)
      done('已导入 '+pending.length+' 条'+name)
    },'确认导入')
    const el=document.querySelector('#batchFile'),preview=document.querySelector('#preview')
    el.onchange=async()=>{
      pending=null
      const file=el.files[0]
      preview.textContent=file?'正在校验…':''
      if(!file)return
      try{
        const list=await parseBatch(key,file)
        if(el.files[0]!==file)return
        preview.innerHTML='<p>共 '+list.length+' 条，预览前 10 条</p>'+table(['单据','对象','金额（元）'],list.slice(0,10).map(x=>[esc(x.ask||x.code||x.no),esc(x.supplier||x.dish||x.store),ctx.money(x.price??x.cost??x.amount)]))
        pending=list
      }catch(e){if(el.files[0]===file)preview.textContent=e.message}
    }
  }
  actions.restore=()=>{
    if(!Space.sample)return
    dialog('恢复本机备份','<input type="file" id="restoreFile" accept=".json"><p>仅替换当前本机空间。原数据将先下载备份。</p>',async()=>{
      try{
        const file=document.querySelector('#restoreFile').files[0]
        if(!file||file.size>6e6)throw Error('请选择 6 MB 内的 JSON 备份')
        const obj=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
        if(!obj.org||!Array.isArray(obj.stores)||!Array.isArray(obj.sales)||!Array.isArray(obj.revenueDays))throw Error('备份格式不符')
        for(const [key,v] of Object.entries(BLANK()))if(Array.isArray(v)&&key in obj&&(!Array.isArray(obj[key])||obj[key].some(x=>!x||typeof x!=='object')))throw Error('数据格式异常 '+key)
        if(!confirm('只恢复自己导出的可信备份。确认替换当前本机空间？'))return
        downloadText('恢复前备份-'+day()+'.json',JSON.stringify(get()),'application/json')
        localStorage.setItem(Space.key,JSON.stringify({base:null,data:obj}))
        Drafts.clearAll();localStorage.removeItem(Space.key+'-draft');location.reload()
      }catch(e){toast('恢复失败 '+e.message)}
    },'恢复本机数据')
  }
}

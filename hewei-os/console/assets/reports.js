// One form per workspace, store and business day. Browsing and moving a report are separate actions.
window.ReportForm=({d,store,prefix,who,toast,date})=>{
  const el=k=>document.getElementById(prefix+k),picker=el('date')
  const fields=[...picker.closest('#view,#modalBody').querySelectorAll('input,select,textarea')]
    .filter(e=>e.id.startsWith(prefix)&&e!==picker&&e.type!=='file')
  const defaults=Object.fromEntries(fields.map(e=>[e.id.slice(prefix.length),e.value]))
  const scope=['daily',prefix,who,store],last=[...scope,'last']
  const draftKey=day=>[...scope,day]
  picker.parentElement.insertAdjacentHTML('afterend',`
    <div class="reportTools">
      <strong></strong><div role="status" class="draftStatus"></div>
      <button class="btn sm" type="button" data-discard hidden>放弃本机草稿</button>
      <label class="field" hidden><span>更正营业日期至（仅填错日期时选择）</span><input class="input" type="date" id="${prefix}target"></label>
    </div>`)
  const tools=picker.parentElement.nextElementSibling,hint=tools.querySelector('strong')
  const status=tools.querySelector('[role=status]'),discard=tools.querySelector('button'),target=el('target')
  let day,row,photos,receipt,conflict,busy=false,version=0
  const stamp=r=>r?JSON.stringify([r.revision,r.status,r.net,r.note,r.diff]):''
  function values(r){
    if(!r)return defaults
    const out={...defaults,...r,net:r.net??r.revenue,cashtotal:r.cashTotal,refundcnt:r.refundCount}
    for(const k of ['cash','wechat','alipay','meituan','douyin','member'])out['pay_'+k]=r.pay?.[k]
    for(const [k,name] of Object.entries({tm:'meituan',tb:'taobao',jd:'jd'})){
      out[k+'_orders']=r.takeout?.[name]?.orders
      out[k+'_rev']=r.takeout?.[name]?.revenue
    }
    return out
  }
  function read(){
    if(!day)return
    version++
    busy=false
    picker.value=day
    row=d.revenueDays.find(r=>r.store===store&&r.date===day)
    const saved=Drafts.get(draftKey(day))
    conflict=saved&&saved.stamp!==stamp(row)
    const draft=conflict?null:saved
    const data=draft?.fields||values(row)
    fields.forEach(e=>{
      const k=e.id.slice(prefix.length)
      e.value=data[k]??defaults[k]
      e.removeAttribute('aria-invalid')
      e.parentElement.querySelector('[data-report-hint]')?.remove()
    })
    target.value=draft?.target||''
    target.parentElement.hidden=!row&&!draft
    target.parentElement.querySelector('span').textContent=row?'更正营业日期至（仅填错日期时选择）':'填错日期？可将本次填报改至'
    hint.textContent=row?(row.status+(row.returnReason?' · 退回原因：'+row.returnReason:'')+(Ledger.approved(row)?' · 修改提交后须重新复核':'')):'本日尚未填报'
    if(Rules.locked(d,store,day))hint.textContent+=' · 已结账，须先反结账'
    status.textContent=conflict?'原日报有更新，当前显示最新记录。可恢复旧草稿核对。':draft?'已恢复本机草稿 · 尚未提交':''
    discard.hidden=!saved
    discard.textContent=conflict?'恢复旧草稿':'放弃本机草稿'
    photos=draft?.photos??row?.photos??[]
    receipt=draft?draft.receipt:row?.receipt
    preview()
  }
  function save(){
    if(!day||picker.value!==day)return
    if(conflict){
      if(!confirm('原日报已更新。用当前填写内容替换本机旧草稿？')){read();return}
      conflict=false
    }
    const data=Object.fromEntries(fields.map(e=>[e.id.slice(prefix.length),e.value]))
    const ok=Drafts.put(draftKey(day),{stamp:stamp(row),fields:data,target:target.value,photos,receipt})
    if(ok)Drafts.put(last,day)
    status.textContent=ok?'草稿已自动保存到本机 · 尚未提交':'本次未保存，请检查本机空间'
    if(!row)target.parentElement.hidden=false
    discard.hidden=false
    discard.textContent='放弃本机草稿'
    preview()
  }
  discard.onclick=()=>{
    if(conflict){
      const old=Drafts.get(draftKey(day))
      if(old)Drafts.put(draftKey(day),{...old,stamp:stamp(row)})
    }else if(confirm('放弃本日未提交的修改，重新读取日报？'))Drafts.put(draftKey(day),null)
    read()
  }
  function open(value){
    if(!value){picker.value=day;return}
    day=value
    read()
  }
  picker.onchange=()=>open(picker.value)
  for(const e of [...fields,target]){
    e.oninput=save
    e.onchange=save
  }
  function preview(){
    const box=el('photo_preview')
    if(!box)return
    if(box._photos!==photos){
      box._photos=photos
      box.replaceChildren()
      for(const src of photos){
        if(!/^data:image\/(jpeg|png|webp);base64,/.test(src))continue
        const img=new Image()
        img.loading='lazy'
        img.alt='日报附件'
        img.src=src
        box.append(img)
      }
      if(photos.length){
        const remove=document.createElement('button')
        remove.className='btn sm'
        remove.textContent='移除照片'
        remove.onclick=()=>{version++;busy=false;photos=[];receipt=null;save()}
        box.append(remove)
      }
    }
    const msg=el('check')
    if(!msg)return
    if(busy==='reading')msg.textContent='正在读取照片并检查清晰度…'
    else if(busy==='recognizing')msg.textContent='清晰度初检通过，正在本机识别日期和金额。首次加载可能较慢，可以继续填写。'
    else msg.textContent=Receipt.check(receipt,target.value||day,el('net').value,d,store)
  }
  async function capture(e){
    const file=e.target.files[0]
    if(!file)return
    e.target.value=''
    const token=++version
    const active=()=>token===version&&picker.isConnected
    busy='reading'
    picker.dataset.editing='1'
    preview()
    try{
      const result=await Receipt.photo(file)
      if(!active())return
      photos=[result.url]
      receipt={quality:result.quality}
      if(!result.quality)busy='recognizing'
      save()
      if(!result.quality){
        const info=await Receipt.recognize(result.canvas)
        if(active())receipt=info
      }
    }catch{
      if(active())toast('无法读取照片，请重拍或选择 JPEG、PNG 图片')
    }finally{
      if(active()){busy=false;save()}
    }
  }
  for(const k of ['camera','photo'])if(el(k))el(k).onchange=capture
  const previous=Drafts.get(last)
  open(date||(previous&&Drafts.get(draftKey(previous))?previous:picker.value))
  return {open,save,submit(){
    if(busy==='reading')return '请等待照片读取完成'
    if(conflict)return '请先核对旧草稿与最新日报'
    if(target.value&&day!==target.value&&Drafts.get(draftKey(target.value)))return '目标日期已有未提交草稿，请先核对'
    if(!day||picker.value!==day)return '请先选择营业日期'
    if(busy==='recognizing'&&!confirm('小票文字仍在识别中。已人工核对日期和金额，确认直接提交并保留照片吗？'))return '已保留草稿，继续识别中'
    return Ledger.submitReport(d,store,prefix,photos,{source:day,target:target.value,receipt,who})
  },done(){Drafts.done(draftKey(day))}}
}

// Unsubmitted fields stay on this device. Never use an authentication token as an identity.
window.Drafts=(()=>{
  const user=window.PRIVATE
  const prefix='duoduo-input-v1:'+JSON.stringify(user?[user.tenant,user.login,user.role,user.scope]:[Space.key])+':'
  const key=id=>prefix+JSON.stringify(id)
  let warned=false
  function warn(){
    if(warned)return
    warned=true
    alert('本机草稿保存失败，请检查浏览器存储空间或隐私设置。请勿关闭页面。')
  }
  function get(id){
    try{return JSON.parse(localStorage.getItem(key(id))||'null')}catch{warn();return null}
  }
  function put(id,value){
    try{
      if(value==null)localStorage.removeItem(key(id))
      else localStorage.setItem(key(id),JSON.stringify(value))
      return true
    }catch{warn();return false}
  }
  function clearAll(){
    for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k)
  }
  // For the private service a write is initially in memory. Retain the draft until acknowledged.
  const pending=new Map()
  function done(id){
    if(!user)return put(id,null)
    pending.set(key(id),localStorage.getItem(key(id)))
  }
  function synced(){
    for(const [k,value] of pending)if(localStorage.getItem(k)===value)localStorage.removeItem(k)
    pending.clear()
  }
  function bind(root,id,extra=()=>({})){
    const fields=[...root.querySelectorAll('input,select,textarea')].filter(e=>
      (e.id||e.name)&&!['password','file','search','hidden'].includes(e.type)&&!e.disabled)
    if(!fields.length)return
    const saved=get(id)
    const hint=document.createElement('small')
    hint.className='draftStatus'
    hint.setAttribute('role','status')
    root.prepend(hint)
    if(saved)hint.textContent='已恢复本机草稿 · 尚未提交'
    function save(){
      const values=fields.map(e=>[e.id||e.name,['checkbox','radio'].includes(e.type)?e.checked:e.value])
      hint.textContent=put(id,{values,...extra()})?'草稿已自动保存到本机':'草稿未保存'
    }
    fields.forEach((e,i)=>{
      const pair=saved?.values?.[i]
      if(pair?.[0]===(e.id||e.name)){
        if(['checkbox','radio'].includes(e.type))e.checked=pair[1]
        else e.value=pair[1]
      }
      e.addEventListener('input',save)
      e.addEventListener('change',()=>queueMicrotask(save))
    })
    return {save,done:()=>done(id),saved}
  }
  return {get,put,bind,done,synced,clearAll}
})()

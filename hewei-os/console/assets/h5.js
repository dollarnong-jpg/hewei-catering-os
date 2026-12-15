window.H5=(()=>{
  let D
  function toast(msg){
    const t=document.getElementById('toast')
    t.textContent=msg
    t.classList.add('show')
    clearTimeout(t._t)
    t._t=setTimeout(()=>t.classList.remove('show'),2600)
  }
  function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
  function orderColor(order){
    if(order.status==='已完成')return 'ok'
    if(Ledger.ready(order))return 'blue'
    return order.status==='已取消'?'':'warn'
  }
  const sheet=document.getElementById('sheet')
  if(sheet){
    let lastFocus
    new MutationObserver(()=>{
      const open=sheet.classList.contains('show')
      if(open)lastFocus=document.activeElement
      for(const el of document.querySelectorAll('.portals,header,#view,#tabs'))el.inert=open
      if(open){
        sheet.scrollTop=0
        sheet.querySelector('.close').focus({preventScroll:true})
      }else lastFocus?.focus({preventScroll:true})
    }).observe(sheet,{attributes:true,attributeFilter:['class']})
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&sheet.classList.contains('show'))document.getElementById('mask').click()
    })
  }
  const portal=document.createElement('div')
  portal.className='portals'
  portal.innerHTML=['','store/','supplier/','factory/'].map((path,i)=>
    '<a class="'+(path&&location.pathname.includes('/'+path)?'on':'')+'" href="'+esc(Space.link('../'+path+'index.html'))+'">'+['总部','门店','供应商','加工厂'][i]+'</a>').join('')+'<small></small>'
  if(window.PRIVATE){
    if(PRIVATE.role!=='HQ_ADMIN')portal.querySelectorAll('a:not(.on)').forEach(el=>el.remove())
    const logout=document.createElement('a');logout.href='/logout';logout.textContent='退出';portal.append(logout)
  }
  document.body.prepend(portal)
  async function watch(render){
    if(API.mode==='api') await API.login()
    Space.watch(data=>{D=data;render(data)},s=>portal.querySelector('small').textContent=s)
    if(!await Space.sync()&&window.PRIVATE)return toast("暂未同步，请刷新重试")
    render(D)
  }
  document.addEventListener('input',e=>{if(e.target.closest('#view .field'))e.target.dataset.editing='1'})
  return {get D(){return D},load(){D=Space.load();return D},watch,save:()=>Space.save(D),
    toast,orderColor,fmt:n=>Number(n||0).toLocaleString('zh-CN'),num:Ledger.num,today:Ledger.day,esc}
})()
for(const el of document.querySelectorAll('#tabs button')){
  el.querySelector('i').innerHTML=icon(({home:'LayoutDashboard',order:'ShoppingCart',orders:'ClipboardList',receive:'PackageCheck',revenue:'ReceiptText',mine:'CircleUserRound',ship:'Truck',work:'Factory',recon:'FileCheck'})[el.dataset.tab]||'ClipboardList',19)
}

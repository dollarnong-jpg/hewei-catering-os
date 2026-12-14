window.H5=(()=>{
  let D
  function toast(msg){
    const t=document.getElementById('toast')
    t.textContent=msg
    t.classList.add('show')
    clearTimeout(t._t)
    t._t=setTimeout(()=>t.classList.remove('show'),2400)
  }
  function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
  const portal=document.createElement('div')
  portal.className='portals'
  portal.innerHTML=['','store/','supplier/','factory/'].map((path,i)=>
    '<a class="'+(path&&location.pathname.includes('/'+path)?'on':'')+'" href="'+esc(Space.link('../'+path+'index.html'))+'">'+['总部','门店','供应商','加工厂'][i]+'</a>').join('')+'<small></small>'
  document.body.prepend(portal)
  async function watch(render){
    if(API.mode==='api') await API.login()
    Space.watch(data=>{D=data;render(data)},s=>portal.querySelector('small').textContent=s)
    await Space.sync()
    render(D)
  }
  document.addEventListener('input',e=>{if(e.target.closest('#view .field'))e.target.dataset.editing='1'})
  return {get D(){return D},load(){D=Space.load();return D},watch,save:()=>Space.save(D),
    toast,fmt:n=>Number(n||0).toLocaleString('zh-CN'),num:Ledger.num,today:Ledger.day,esc}
})()
for(const el of document.querySelectorAll('#tabs button')){
  el.querySelector('i').innerHTML=icon(({home:'LayoutDashboard',order:'ShoppingCart',orders:'ClipboardList',receive:'PackageCheck',revenue:'ReceiptText',mine:'CircleUserRound',ship:'Truck',work:'Factory',recon:'FileCheck'})[el.dataset.tab]||'ClipboardList',19)
}

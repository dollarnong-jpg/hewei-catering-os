// Two isolated browser stores and a versioned mock of the shared test database.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
let version=1,cloud={stores:[{code:'S',name:'店'}]},writes=0
function browser(){
  const values=new Map()
  const context=vm.createContext({
    structuredClone,URLSearchParams,location:{search:''},crypto:global.crypto,
    document:{querySelector:()=>null,querySelectorAll:()=>[],title:'测试'},
    localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},
    setTimeout(){},clearTimeout(){},alert:console.log,
    API:{
      isDemo:()=>false,SUPABASE:true,
      getState:async()=>({payload:JSON.stringify(cloud),updatedAt:version}),
      putState:async(payload,expected)=>{
        if(expected!==version)throw Error('版本已变化')
        cloud=JSON.parse(payload)
        version++
        writes++
      }
    }
  })
  context.window=context
  for(const f of ['data','rules','ledger','sync'])vm.runInContext(fs.readFileSync(__dirname+'/../console/assets/'+f+'.js','utf8'),context)
  return context.Space
}
;(async()=>{
  const a=browser(),b=browser()
  a.load();b.load()
  await Promise.all([a.sync(),b.sync()])
  assert.equal(writes,0)
  const x=a.load(),y=b.load()
  x.orders.push({no:'A',status:'待接单',store:'店'})
  y.orders.push({no:'B',status:'待接单',store:'店'})
  a.save(x);b.save(y)
  const results=await Promise.all([a.sync(),b.sync()])
  assert.equal(results.filter(Boolean).length,1)
  await a.sync();await b.sync();await a.sync()
  assert.equal(cloud.orders.length,2)
  const p=a.load(),q=b.load()
  p.orders[0].status='待发货'
  q.orders[0].status='已取消'
  a.save(p);b.save(q)
  assert.ok(await a.sync())
  assert.equal(await b.sync(),false)
  assert.equal(cloud.orders[0].status,'待发货')
  assert.equal(b.read().data.orders[0].status,'已取消')
  console.log('Two-browser concurrency, retry and conflict preservation passed')
})()

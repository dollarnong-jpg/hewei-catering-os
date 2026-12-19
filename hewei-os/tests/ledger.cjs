const assert=require('node:assert/strict')
global.window=global
global.localStorage={}
global.location={search:'?demo=1'}
global.API={isDemo:()=>true}
global.Rules=require('../console/assets/rules.js')
require('../console/assets/ledger.js')
require('../console/assets/sync.js')
const d={orders:[],movements:[],inventory:[],sales:[],revenueDays:[],suppliers:[{name:'甲'}]}
assert.ok(Ledger.order(d,'店','甲','米',-1,'袋',100))
assert.equal(Ledger.order(d,'店','甲','米',5,'袋','100.07'),undefined)
const o=d.orders[0]
assert.equal(Ledger.receive(d,o),false)
o.status='已发货'
assert.ok(Ledger.receive(d,o))
assert.equal(Ledger.receive(d,o),false)
assert.equal(Ledger.stock(d)[0].stock,5)
const sale={store:'店',date:Ledger.day(),amount:'10.23',pay:'cash',guests:2}
d.sales.push(sale,{...sale,amount:'0.02'})
assert.equal(Ledger.daily(d)[0].net,10.25)
Ledger.report(d,{store:'店',date:Ledger.day(),net:'19.88',pay:{wechat:15,cash:5}})
assert.equal(Ledger.daily(d)[0].net,10.25)
assert.ok(!Ledger.review(d,d.revenueDays[0],'总部','需核对'))
assert.equal(Ledger.daily(d)[0].net,10.25)
assert.ok(Ledger.review(d,d.revenueDays[0],'总部'))
d.revenueDays[0].status='待复核'
assert.ok(!Ledger.review(d,d.revenueDays[0],'总部'))
assert.equal(Ledger.daily(d)[0].net,19.88)
assert.equal(d.revenueDays[0].diff,'0.12')
const a={orders:[{no:'1',status:'待接单'}]},b={orders:[{no:'2'},...a.orders]},c={orders:[{no:'1',status:'待发货'}]}
assert.deepEqual(Space.merge(a,b,c),{orders:[{no:'2'},...c.orders]})
assert.deepEqual(Space.merge(a,{orders:[]},b),{orders:[{no:'2'}]})
assert.throws(()=>Space.merge(a,{orders:[]},c),/冲突/)
console.log('订单、库存、营收去重、冲突检测通过')

for(const [raw,expected] of [['0.00',0],['￥１，９２０。１４ 元',1920.14],['12,50',12.5],[' 1,234.50 ',1234.5],['.50',0.5],['1252.6600',1252.66]])assert.equal(Ledger.reportAmount(raw),expected)
for(const raw of ['1.2.3','1.005','12abc','-5','1,23,456','', '¥','亿'])assert.equal(Ledger.reportAmount(raw),null)
assert.equal(Ledger.validMoney('0.00'),false)
assert.equal(Ledger.readReport(k=>({net:'100',tm_rev:'3.33.3'})[k]||'','店').field,'tm_rev')
assert.equal(Ledger.readReport(k=>({net:'100',guests:'1.5'})[k]||'','店').field,'guests')
const locked={vouchers:[{store:'店',status:'已结账',period:'2025-10'}],revenueDays:[]}
assert.match(Ledger.report(locked,{store:'店',date:'2025-10-01',net:'0.00'}),/已结账/)
assert.match(Ledger.report({revenueDays:[{store:'店',date:'2025-10-01',status:'已复核'}]},{store:'店',date:'2025-10-01',net:'0.00'}),/已经复核/)
console.log('日报金额、异常输入、复核与结账保护通过')

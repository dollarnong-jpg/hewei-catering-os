const api = require('../../utils/api')

function daysLeft(expire) {
  if (!expire || expire === '长期') return 9999
  const d = new Date(expire.replace(/-/g, '/'))
  const diff = d.getTime() - Date.now()
  return Math.ceil(diff / 86400000)
}

Page({
  data: {
    list: [],
    soon: 0
  },

  onLoad() {
    api.getBatches().then(res => {
      const list = (res.list || []).map(b => {
        const left = daysLeft(b.expire)
        return Object.assign({}, b, {
          daysLeft: left === 9999 ? '长期' : left + ' 天',
          urgent: left <= 7,
          initial: (b.name || '批').slice(0, 1)
        })
      })
      this.setData({
        list,
        soon: list.filter(b => b.urgent).length
      })
    })
  }
})

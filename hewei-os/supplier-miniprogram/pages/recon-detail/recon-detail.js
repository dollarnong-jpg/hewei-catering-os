const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    period: '',
    total: '0.00',
    list: []
  },

  onLoad(options) {
    const period = (options && options.period) || '2026-11'
    this.setData({ period })
    api.getReconDetail(period).then(res => {
      this.setData({
        total: res.total,
        list: res.list.map(o => Object.assign({}, o, {
          statusText: o.status === 'COMPLETED' ? '已完成' : '进行中'
        }))
      })
    })
  }
})

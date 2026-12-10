const api = require('../../utils/api')

Page({
  data: {
    avgYield: '—',
    list: []
  },

  onLoad() {
    api.getYield().then(res => {
      this.setData({
        avgYield: res.avgYield || '—',
        list: (res.list || []).map(w => Object.assign({}, w, {
          up: String(w.delta || '').indexOf('-') !== 0
        }))
      })
    })
  }
})

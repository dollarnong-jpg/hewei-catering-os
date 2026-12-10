const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    stats: [],
    pending: [],
    changes: [],
    care: []
  },

  onLoad() {
    api.getHr().then(res => {
      this.setData({
        stats: res.stats,
        pending: res.pending,
        changes: res.changes,
        care: res.care
      })
    })
  },

  onItem(e) {
    const name = e.currentTarget.dataset.title
    util.toast(name + '：详情页待接人事模块接口')
  },

  onMonth() {
    util.toast('可切换到其他月份查看异动')
  }
})

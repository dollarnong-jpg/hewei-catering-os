const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: []
  },

  onLoad() {
    api.getStock().then(res => {
      this.setData({ list: res.list.map(x => Object.assign({}, x, { initial: x.name[0] })) })
    })
  },

  onBatch(e) {
    util.toast(e.currentTarget.dataset.name + ' 批次 ' + e.currentTarget.dataset.batch)
  }
})

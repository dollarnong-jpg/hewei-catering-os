const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: []
  },

  onLoad() {
    this.load()
  },

  load() {
    api.getLosses().then(res => {
      this.setData({ list: res.list })
    })
  },

  onAdd() {
    wx.showModal({
      title: '登记损耗',
      editable: true,
      placeholderText: '例：煲仔酱油 2L，灌装洒漏',
      success: res => {
        if (!res.confirm) return
        if (!res.content) {
          util.toast('请填写损耗内容')
          return
        }
        api.addLoss({ content: res.content }).then(() => {
          util.toast('已登记，成本计入工单')
          this.load()
        })
      }
    })
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    order: {},
    materials: []
  },

  onLoad(options) {
    const no = (options && options.no) || 'MO2026120901'
    this.setData({ no })
    this.load(no)
  },

  onShow() {
    if (this.data.no) this.load(this.data.no)
  },

  load(no) {
    api.getOrder(no).then(res => {
      this.setData({ order: res.order, materials: res.materials })
    })
  },

  onPick() {
    wx.navigateTo({ url: '/pages/pick/pick?no=' + this.data.no })
  },

  onReport() {
    wx.navigateTo({ url: '/pages/report/report?no=' + this.data.no })
  },

  onRelease() {
    api.releaseWorkorder(this.data.no).then(() => {
      util.toast('工单已下达')
      this.load(this.data.no)
    }).catch(err => util.toast((err && err.message) || '操作失败'))
  },

  onClose() {
    wx.showModal({
      title: '关闭工单',
      content: '关闭后不可再报工，确认已核对产出与损耗？',
      success: res => {
        if (!res.confirm) return
        api.closeWorkorder(this.data.no).then(() => {
          util.toast('工单已关闭')
          this.load(this.data.no)
        }).catch(err => util.toast((err && err.message) || '操作失败'))
      }
    })
  },

  onPrint() {
    util.toast('已发送到车间打印机')
  }
})

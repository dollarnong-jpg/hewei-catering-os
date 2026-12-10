const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    order: {},
    lines: [],
    loading: true
  },

  onLoad(options) {
    const no = (options && options.no) || 'PO2026120901'
    this.setData({ no })
    this.load(no)
  },

  load(no) {
    api.getOrder(no).then(res => {
      this.setData({
        order: res.order,
        lines: res.lines,
        loading: false
      })
    })
  },

  onAccept() {
    api.acceptOrder(this.data.no).then(() => {
      util.toast('已接单，请按时发货')
      setTimeout(() => wx.navigateBack(), 900)
    })
  },

  onReject() {
    wx.showModal({
      title: '拒绝接单',
      editable: true,
      placeholderText: '请填写拒单原因，例如缺货、价格调整',
      success: res => {
        if (!res.confirm) return
        if (!res.content) {
          util.toast('请填写拒单原因')
          return
        }
        api.rejectOrder(this.data.no, res.content).then(() => {
          util.toast('已拒单，采购方会收到通知')
          setTimeout(() => wx.navigateBack(), 900)
        })
      }
    })
  },

  onShip() {
    wx.navigateTo({ url: '/pages/ship/ship?no=' + this.data.no })
  },

  onCall() {
    util.toast('拨打采购员电话')
  }
})

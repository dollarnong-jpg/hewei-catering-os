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
    api.getRecons().then(res => {
      this.setData({ list: res.list })
    })
  },

  onConfirm(e) {
    const period = e.currentTarget.dataset.period
    wx.showModal({
      title: '确认对账',
      content: '确认 ' + period + ' 的对账金额无误？确认后进入结算流程。',
      success: res => {
        if (res.confirm) {
          api.confirmRecon(period).then(() => {
            util.toast('已确认，等待采购方付款')
            this.load()
          })
        }
      }
    })
  },

  onDispute(e) {
    const period = e.currentTarget.dataset.period
    wx.showModal({
      title: '发起差异申诉',
      editable: true,
      placeholderText: '请说明差异原因与金额',
      success: res => {
        if (res.confirm) util.toast('申诉已提交，采购方会在 1 个工作日内处理')
      }
    })
  },

  onDetail(e) {
    const period = (e && e.currentTarget && e.currentTarget.dataset.period) || this.data.list[0] && this.data.list[0].period
    if (!period) {
      util.toast('暂无可查看的对账期')
      return
    }
    wx.navigateTo({ url: '/pages/recon-detail/recon-detail?period=' + period })
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    order: {},
    lines: [],
    submitting: false
  },

  onLoad(options) {
    const no = (options && options.no) || 'MO2026120901'
    this.setData({ no })
    api.getOrder(no).then(res => {
      this.setData({
        order: res.order,
        lines: res.materials.map(m => Object.assign({}, m, { picked: m.need.replace(/[^\d.]/g, '') }))
      })
    })
  },

  onInput(e) {
    const index = Number(e.currentTarget.dataset.index)
    const v = e.detail.value
    const lines = this.data.lines.slice()
    lines[index] = Object.assign({}, lines[index], { picked: v })
    this.setData({ lines })
  },

  onScan() {
    wx.scanCode({
      success: res => {
        util.toast('已识别物料码：' + (res.result || 'OK'))
      },
      fail: () => util.toast('扫码需要相机权限')
    })
  },

  onSubmit() {
    const empty = this.data.lines.some(l => !l.picked || Number(l.picked) <= 0)
    if (empty) {
      util.toast('请填写全部物料的实领数量')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.pick(this.data.no, this.data.lines).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('领料完成，工单进入生产中')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  }
})

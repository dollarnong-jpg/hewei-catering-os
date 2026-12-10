const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    lines: [],
    driver: '',
    plate: '',
    eta: '12-10 09:00',
    remark: '',
    submitting: false
  },

  onLoad(options) {
    const no = (options && options.no) || 'PO2026120901'
    this.setData({ no })
    api.getOrder(no).then(res => {
      this.setData({
        lines: res.lines.map(l => Object.assign({}, l, { shipped: l.qty }))
      })
    })
  },

  onStep(e) {
    const index = Number(e.currentTarget.dataset.index)
    const delta = Number(e.currentTarget.dataset.delta)
    const lines = this.data.lines.slice()
    const max = Number(lines[index].qty)
    const next = Math.max(0, Math.min(max, Number(lines[index].shipped) + delta))
    lines[index] = Object.assign({}, lines[index], { shipped: next })
    this.setData({ lines })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const patch = {}
    patch[field] = e.detail.value
    this.setData(patch)
  },

  onPhoto() {
    util.toast('可拍照上传装车与随货单据')
  },

  onSubmit() {
    const empty = this.data.lines.some(l => !Number(l.shipped))
    if (empty) {
      util.toast('还有品项未填写发货数量')
      return
    }
    if (!this.data.driver) {
      util.toast('请填写司机姓名')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.shipOrder(this.data.no, {
      driver: this.data.driver,
      plate: this.data.plate,
      eta: this.data.eta,
      lines: this.data.lines
    }).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('已发货，采购方与门店会收到通知')
      setTimeout(() => {
        wx.navigateBack({ delta: 2 })
      }, 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  }
})

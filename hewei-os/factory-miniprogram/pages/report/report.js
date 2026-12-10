const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    order: {},
    output: '',
    loss: '',
    byproduct: '',
    rate: '—',
    stdRate: '95.0',
    submitting: false
  },

  onLoad(options) {
    const no = (options && options.no) || 'MO2026120901'
    this.setData({ no })
    api.getOrder(no).then(res => {
      this.setData({ order: res.order, output: res.order.qty.replace(/[^\d.]/g, '') })
      this.calc()
    })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const patch = {}
    patch[field] = e.detail.value
    this.setData(patch, this.calc)
  },

  calc() {
    const out = util.num(this.data.output)
    const loss = util.num(this.data.loss)
    const total = out + loss
    if (!total) {
      this.setData({ rate: '—' })
      return
    }
    this.setData({ rate: (out / total * 100).toFixed(1) })
  },

  onSubmit() {
    if (!Number(this.data.output)) {
      util.toast('请填写实际产出数量')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.report(this.data.no, {
      output: this.data.output,
      loss: this.data.loss,
      byproduct: this.data.byproduct,
      rate: this.data.rate
    }).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('报工完成，半成品已入库')
      setTimeout(() => wx.navigateBack({ delta: 2 }), 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  }
})

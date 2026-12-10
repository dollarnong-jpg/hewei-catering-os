const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    no: '',
    quote: {},
    lines: [],
    filled: 0,
    submitting: false
  },

  onLoad(options) {
    const no = (options && options.no) || 'RFQ2026120901'
    this.setData({ no })
    api.getQuote(no).then(res => {
      this.setData({
        quote: res.quote,
        lines: res.lines.map(l => Object.assign({}, l, { mine: l.mine || '' }))
      })
    })
  },

  onPrice(e) {
    const index = Number(e.currentTarget.dataset.index)
    const v = e.detail.value
    const lines = this.data.lines.slice()
    lines[index] = Object.assign({}, lines[index], { mine: v })
    const filled = lines.filter(l => l.mine && Number(l.mine) > 0).length
    this.setData({ lines, filled })
  },

  onSubmit() {
    const missing = this.data.lines.some(l => !l.mine || Number(l.mine) <= 0)
    if (missing) {
      util.toast('请填写全部品项的报价')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.submitQuote(this.data.no, this.data.lines).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('报价已提交，等待采购方比价')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    supplier: '中央厨房',
    period: '天',
    periods: ['月', '天', '日'],
    estimate: '9,000.00',
    items: [],
    total: 0,
    totalText: '0.00',
    count: 0,
    remark: '',
    submitting: false
  },

  onLoad() {
    api.getOrderDraft().then(res => {
      this.setData({
        supplier: res.supplier,
        period: res.period,
        estimate: res.estimate.toLocaleString('zh-CN', { minimumFractionDigits: 2 }),
        items: res.items,
        remark: res.remark
      })
      this.calc()
    })
  },

  onPeriod(e) {
    this.setData({ period: e.currentTarget.dataset.value })
  },

  onStep(e) {
    const index = Number(e.currentTarget.dataset.index)
    const delta = Number(e.currentTarget.dataset.delta)
    const items = this.data.items.slice()
    const qty = Math.max(0, Number(items[index].qty) + delta)
    items[index] = Object.assign({}, items[index], { qty })
    this.setData({ items }, this.calc)
  },

  calc() {
    let total = 0
    let count = 0
    this.data.items.forEach(it => {
      total += Number(it.price) * Number(it.qty)
      if (Number(it.qty) > 0) count += 1
    })
    this.setData({ total, totalText: util.money(total), count })
  },

  onSubmit() {
    if (this.data.count === 0) {
      util.toast('请先选择要订的物料')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.submitOrder({
      supplier: this.data.supplier,
      period: this.data.period,
      total: this.data.total,
      items: this.data.items
    }).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('订单已提交，等待复核')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  },

  onSave() {
    util.toast('已存为草稿')
  }
})

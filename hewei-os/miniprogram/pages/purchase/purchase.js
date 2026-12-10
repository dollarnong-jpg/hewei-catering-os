const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: [],
    cart: {},
    count: 0,
    total: '0.00',
    submitting: false
  },

  onLoad() {
    api.getPurchaseCatalog().then(res => {
      this.setData({ list: res.list })
    })
  },

  onAdd(e) {
    const id = e.currentTarget.dataset.id
    const cart = Object.assign({}, this.data.cart)
    cart[id] = (cart[id] || 0) + 1
    this.setData({ cart }, this.calc)
  },

  onMinus(e) {
    const id = e.currentTarget.dataset.id
    const cart = Object.assign({}, this.data.cart)
    if (!cart[id]) return
    cart[id] -= 1
    if (cart[id] <= 0) delete cart[id]
    this.setData({ cart }, this.calc)
  },

  calc() {
    let count = 0
    let total = 0
    this.data.list.forEach(g => {
      const q = this.data.cart[g.id] || 0
      count += q
      total += q * Number(g.price)
    })
    this.setData({ count, total: util.money(total) })
  },

  onSubmit() {
    if (!this.data.count) {
      util.toast('请先选择要采购的物品')
      return
    }
    if (this.data.submitting) return
    const items = this.data.list
      .filter(g => this.data.cart[g.id])
      .map(g => ({
        materialId: g.id,
        name: g.name,
        qty: this.data.cart[g.id],
        amount: util.money(Number(g.price) * this.data.cart[g.id])
      }))
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.submitPurchaseApply({ reason: '铺食材采购', items })
      .then(() => {
        wx.hideLoading()
        this.setData({ submitting: false, cart: {}, count: 0, total: '0.00' })
        util.toast('采购申请已提交，等待审批')
        setTimeout(() => wx.navigateBack(), 900)
      })
      .catch(err => {
        wx.hideLoading()
        this.setData({ submitting: false })
        util.toast((err && err.message) || '提交失败')
      })
  }
})

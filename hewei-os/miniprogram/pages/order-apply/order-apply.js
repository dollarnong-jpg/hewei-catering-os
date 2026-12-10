const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    types: ['临时采购', '紧急采购'],
    type: '临时采购',
    reason: '',
    amount: '',
    submitting: false
  },

  onType(e) {
    this.setData({ type: e.currentTarget.dataset.value })
  },

  onInput(e) {
    const patch = {}
    patch[e.currentTarget.dataset.field] = e.detail.value
    this.setData(patch)
  },

  onSubmit() {
    if (!this.data.reason) {
      util.toast('请填写申请事由')
      return
    }
    if (!Number(this.data.amount)) {
      util.toast('请填写预算金额')
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.submitPurchaseApply({
      reason: this.data.type + '：' + this.data.reason,
      items: [{ amount: this.data.amount }]
    }).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('申请已提交，等待审批')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(err => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast((err && err.message) || '提交失败')
    })
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    reason: '',
    date: '',
    details: [],
    total: '',
    flow: [],
    submitting: false
  },

  onLoad() {
    api.getExpense().then(res => {
      this.setData({
        reason: res.reason,
        date: res.date,
        details: res.details,
        total: res.total,
        flow: res.flow
      })
    })
  },

  onReason(e) {
    this.setData({ reason: e.detail.value })
  },

  onAdd() {
    util.toast('新增明细：选择费用类别后填物品、数量、单价')
  },

  onUpload() {
    util.toast('可拍照或从相册选择凭证')
  },

  onSaveDraft() {
    util.toast('已存为草稿')
  },

  onSubmit() {
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中' })
    api.submitExpense({
      reason: this.data.reason,
      details: this.data.details
    }).then(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('费用申请已提交，进入区域经理审批')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(() => {
      wx.hideLoading()
      this.setData({ submitting: false })
      util.toast('提交失败，请重试')
    })
  }
})

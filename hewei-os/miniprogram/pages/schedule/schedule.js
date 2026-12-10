const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    week: '2026-W51',
    people: 12,
    hours: '2496',
    eff: '412',
    status: '待提交',
    suggestion: ''
  },

  onLoad() {
    api.getSchedule().then(res => {
      this.setData({
        week: res.week || '2026-W51',
        people: res.people || 12,
        hours: res.hours || '2496',
        eff: res.eff || '412',
        status: res.status || '待提交'
      })
    })
  },

  onInput(e) {
    const patch = {}
    patch[e.currentTarget.dataset.field] = e.detail.value
    this.setData(patch)
  },

  onAuto() {
    api.autoSchedule().then(res => {
      this.setData({ suggestion: res.suggestion || '按历史营业额，周五周六各加 1 人' })
      util.toast('已生成建议班表')
    })
  },

  onSubmit() {
    wx.showLoading({ title: '提交中' })
    api.saveSchedule({
      week: this.data.week,
      people: this.data.people,
      hours: this.data.hours,
      eff: this.data.eff
    }).then(() => {
      wx.hideLoading()
      this.setData({ status: '已提交' })
      util.toast('排班已提交')
    }).catch(err => {
      wx.hideLoading()
      util.toast((err && err.message) || '提交失败')
    })
  }
})

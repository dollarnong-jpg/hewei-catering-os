const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: [],
    checks: [],
    done: 0,
    total: 0,
    percent: 0
  },

  onLoad() {
    api.getQc().then(res => {
      this.setData({ list: res.list, checks: res.checks }, this.calc)
    })
  },

  onToggle(e) {
    const { group, index } = e.currentTarget.dataset
    const key = group === 'list' ? 'list' : 'checks'
    const arr = this.data[key].slice()
    arr[index] = Object.assign({}, arr[index], { checked: !arr[index].checked })
    const patch = {}
    patch[key] = arr
    this.setData(patch, this.calc)
  },

  calc() {
    const all = this.data.list.concat(this.data.checks)
    const done = all.filter(i => i.checked).length
    this.setData({
      done,
      total: all.length,
      percent: all.length ? Math.round(done / all.length * 100) : 0
    })
  },

  onReport() {
    util.toast('可拍照并指派整改责任人')
  },

  onSubmit() {
    if (this.data.done < this.data.total) {
      wx.showModal({
        title: '还有未完成项',
        content: '未完成的 ' + (this.data.total - this.data.done) + ' 项会进入明日待办，确认提交？',
        confirmText: '提交',
        success: res => {
          if (res.confirm) this.doSubmit()
        }
      })
      return
    }
    this.doSubmit()
  },

  doSubmit() {
    wx.showLoading({ title: '提交中' })
    api.submitQc({
      list: this.data.list,
      checks: this.data.checks
    }).then(() => {
      wx.hideLoading()
      util.toast('今日检查已提交')
    }).catch(() => {
      wx.hideLoading()
      util.toast('提交失败，请重试')
    })
  }
})

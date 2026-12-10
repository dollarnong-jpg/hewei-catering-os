const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    sections: [],
    tabs: ['全部 5', '待我审批 3', '今日检查 4'],
    activeTab: 0
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return api.getTodos().then(res => {
      this.setData({ sections: res.sections })
    })
  },

  onTab(e) {
    this.setData({ activeTab: Number(e.currentTarget.dataset.index) })
  },

  onItem(e) {
    const { target, tip } = e.currentTarget.dataset
    util.go(target, tip)
  },

  onReadAll() {
    util.toast('已全部标记为已读')
  }
})

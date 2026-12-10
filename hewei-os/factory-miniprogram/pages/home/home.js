const app = getApp()
const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    statusBarHeight: 20,
    dateText: '',
    factory: {},
    stats: [],
    todayWork: [],
    plans: []
  },

  onLoad() {
    this.setData({
      statusBarHeight: (app.globalData && app.globalData.statusBarHeight) || 20,
      dateText: util.today().cn
    })
    this.load()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return api.getHome().then(res => {
      this.setData({
        factory: res.factory,
        stats: res.stats,
        todayWork: res.todayWork,
        plans: res.plans
      })
    })
  },

  onStat(e) {
    util.go(e.currentTarget.dataset.target, e.currentTarget.dataset.tip)
  },

  onQuick(e) {
    util.go(e.currentTarget.dataset.target)
  },

  goPlans() {
    wx.navigateTo({ url: '/pages/plans/plans' })
  }
})

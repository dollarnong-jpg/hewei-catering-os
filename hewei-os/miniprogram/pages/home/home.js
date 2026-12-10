const app = getApp()
const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    statusBarHeight: 20,
    store: {},
    dateText: '',
    overview: [],
    quickTodos: [],
    groups: []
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
        store: res.store,
        overview: res.overview,
        quickTodos: res.quickTodos,
        groups: res.groups
      })
    })
  },

  onQuick(e) {
    util.go(e.currentTarget.dataset.target)
  },

  onGroupItem(e) {
    const { target, tip } = e.currentTarget.dataset
    util.go(target, tip)
  },

  goRevenue() {
    wx.navigateTo({ url: '/pages/revenue/revenue' })
  },

  goTodo() {
    wx.switchTab({ url: '/pages/todo/todo' })
  },

  goMessage() {
    wx.switchTab({ url: '/pages/message/message' })
  },

  onStore() {
    util.toast('多店店长可在此切换门店')
  },

  onScan() {
    wx.scanCode({
      success: () => util.toast('已识别单据码'),
      fail: () => util.toast('扫码需要相机权限')
    })
  },

  onEdit() {
    util.toast('首页卡片可在 PC 后台按角色配置')
  }
})

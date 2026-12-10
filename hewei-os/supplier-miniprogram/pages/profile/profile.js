const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    supplier: {},
    performance: [],
    qualifications: [],
    menus: [
      { label: '消息通知', target: 'messages' },
      { label: '供货商品与价格', target: 'products' },
      { label: '对账单', target: 'recon' },
      { label: '资质与证照', target: 'qualifications' },
      { label: '子账号管理', target: 'account' }
    ]
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 })
    }
    this.load()
  },

  load() {
    api.getProfile().then(res => {
      this.setData({
        supplier: Object.assign({}, res.supplier, { initial: res.supplier.name[0] }),
        performance: res.performance,
        qualifications: res.qualifications
      })
    })
  },

  onMenu(e) {
    util.go(e.currentTarget.dataset.target, e.currentTarget.dataset.tip)
  },

  onQual(e) {
    util.toast(e.currentTarget.dataset.name + '：' + e.currentTarget.dataset.status)
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确认退出当前供应商账号？',
      success: res => { if (res.confirm) util.toast('已退出登录') }
    })
  }
})

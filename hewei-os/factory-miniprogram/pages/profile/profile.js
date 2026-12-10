const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    factory: {},
    stats: [],
    menus: [
      { label: '生产计划', target: 'plans' },
      { label: '半成品库存', target: 'stock' },
      { label: '批次与效期', target: 'batches' },
      { label: '得率分析', target: 'yield' },
      { label: '损耗登记', target: 'loss' },
      { label: '产线设置', target: 'tip', tip: '产线、班组与标准工时配置' },
      { label: '账号与权限', target: 'tip', tip: '厂长、计划员、车间、仓管的权限分配' }
    ]
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 })
    }
    api.getProfile().then(res => {
      this.setData({
        factory: Object.assign({}, res.factory, { initial: res.factory.name[0] }),
        stats: res.stats
      })
    })
  },

  onMenu(e) {
    util.go(e.currentTarget.dataset.target, e.currentTarget.dataset.tip)
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确认退出中央厨房账号？',
      success: res => { if (res.confirm) util.toast('已退出登录') }
    })
  }
})

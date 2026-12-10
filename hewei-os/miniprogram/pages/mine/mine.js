Page({
  data: {
    user: { name: '陈店长', role: '店长', store: '霞姐瓦煲饭 · 天河店', avatar: '陈' },
    items: [
      { label: '我的门店', value: '天河店', target: 'tip', tip: '多店店长可在此切换门店' },
      { label: '本月排班', value: '26 天 / 208 小时', target: 'schedule' },
      { label: '我的培训', value: '2 门待考', target: 'quiz' },
      { label: '会员与储值', value: '本月新增 38', target: 'member' }
    ]
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 })
    }
  },

  onItem(e) {
    const { target, tip } = e.currentTarget.dataset
    if (target === 'tip') {
      wx.showToast({ title: tip, icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/' + target + '/' + target })
  },

  onSetting() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  }
})

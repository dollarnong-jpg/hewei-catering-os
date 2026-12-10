const app = getApp()

Component({
  properties: {
    title: { type: String, value: '' },
    showBack: { type: Boolean, value: true },
    rightText: { type: String, value: '' }
  },

  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    menuRight: 10
  },

  lifetimes: {
    attached() {
      const g = (app && app.globalData) || {}
      this.setData({
        statusBarHeight: g.statusBarHeight || 20,
        navBarHeight: g.navBarHeight || 44,
        menuRight: g.menuRight || 10
      })
    }
  },

  methods: {
    onBack() {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        wx.navigateBack()
      } else {
        wx.switchTab({ url: '/pages/home/home' })
      }
    },
    onRight() {
      this.triggerEvent('right')
    }
  }
})

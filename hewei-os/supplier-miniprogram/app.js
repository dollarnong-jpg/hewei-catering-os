App({
  globalData: {
    statusBarHeight: 20,
    navBarHeight: 44,
    menuRight: 10,
    supplier: {
      id: 1,
      name: '华南生鲜',
      contact: '王磊'
    }
  },

  onLaunch() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const statusBarHeight = info.statusBarHeight || 20
    let navBarHeight = 44
    let menuRight = 10

    try {
      const menu = wx.getMenuButtonBoundingClientRect()
      if (menu && menu.top) {
        navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height
        menuRight = info.windowWidth - menu.left + 8
      }
    } catch (e) {
      // 个别版本拿不到胶囊信息，走默认值
    }

    this.globalData.statusBarHeight = statusBarHeight
    this.globalData.navBarHeight = navBarHeight
    this.globalData.menuRight = menuRight
  }
})

Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/home/home', text: '工作台', icon: '⌂' },
      { pagePath: '/pages/orders/orders', text: '订单', icon: '▤' },
      { pagePath: '/pages/quotes/quotes', text: '报价', icon: '✎' },
      { pagePath: '/pages/profile/profile', text: '我的', icon: '☺' }
    ]
  },

  methods: {
    switchTab(e) {
      const index = Number(e.currentTarget.dataset.index)
      if (index === this.data.selected) return
      wx.switchTab({ url: e.currentTarget.dataset.path })
      this.setData({ selected: index })
    }
  }
})

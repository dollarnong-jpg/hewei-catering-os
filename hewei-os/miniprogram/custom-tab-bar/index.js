Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/home/home', text: '首页', icon: '⌂' },
      { pagePath: '/pages/todo/todo', text: '待办', icon: '☑' },
      { pagePath: '/pages/message/message', text: '消息', icon: '✉' },
      { pagePath: '/pages/mine/mine', text: '我的', icon: '☺' }
    ]
  },

  methods: {
    switchTab(e) {
      const index = Number(e.currentTarget.dataset.index)
      const path = e.currentTarget.dataset.path
      if (index === this.data.selected) return
      wx.switchTab({ url: path })
      this.setData({ selected: index })
    }
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: [],
    unread: 0
  },

  onLoad() {
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return api.getMessages().then(res => {
      const list = res.list.map(m => Object.assign({}, m, {
        initial: (m.tag || m.title).slice(0, 1)
      }))
      this.setData({
        list,
        unread: list.filter(m => !m.read).length
      })
    })
  },

  onItem(e) {
    const id = e.currentTarget.dataset.id
    const list = this.data.list.map(m => m.id === id ? Object.assign({}, m, { read: true }) : m)
    this.setData({ list, unread: list.filter(m => !m.read).length })
    util.toast('消息详情：' + e.currentTarget.dataset.title)
  },

  onReadAll() {
    api.readAll()
    const list = this.data.list.map(m => Object.assign({}, m, { read: true }))
    this.setData({ list, unread: 0 })
    util.toast('已全部标记为已读')
  }
})

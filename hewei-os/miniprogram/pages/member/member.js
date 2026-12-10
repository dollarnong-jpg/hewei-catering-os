const api = require('../../utils/api')

Page({
  data: {
    stats: [
      { label: '会员总数', value: '0', unit: '人' },
      { label: '金卡会员', value: '0', unit: '人' },
      { label: '储值余额', value: '0', unit: '元' },
      { label: '本月新增', value: '0', unit: '人' }
    ],
    list: []
  },

  onLoad() {
    api.getMembers().then(res => {
      const list = (res.list || []).map(m => Object.assign({}, m, {
        initial: m.name.slice(0, 1)
      }))
      const gold = list.filter(m => m.level === '金卡').length
      const balance = list.reduce((s, m) => s + Number(m.balance || 0), 0)
      this.setData({
        list,
        stats: [
          { label: '会员总数', value: String(list.length), unit: '人' },
          { label: '金卡会员', value: String(gold), unit: '人' },
          { label: '储值余额', value: balance.toFixed(2), unit: '元' },
          { label: '本月新增', value: '0', unit: '人' }
        ]
      })
    })
  },

  onMember(e) {
    wx.showModal({
      title: e.currentTarget.dataset.name,
      content: '等级：' + e.currentTarget.dataset.level + '\n储值余额：¥' + e.currentTarget.dataset.balance,
      showCancel: false
    })
  }
})

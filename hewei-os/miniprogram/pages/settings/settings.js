const util = require('../../utils/util')

Page({
  data: {
    switches: [
      { key: 'notify', label: '审批与待办通知', value: true },
      { key: 'alert', label: '经营异常预警', value: true },
      { key: 'sound', label: '消息声音提醒', value: false }
    ],
    version: 'v1.2'
  },

  onSwitch(e) {
    const key = e.currentTarget.dataset.key
    const value = e.detail.value
    const switches = this.data.switches.map(s =>
      s.key === key ? Object.assign({}, s, { value }) : s
    )
    this.setData({ switches })
    wx.setStorageSync('setting_' + key, value)
  },

  onClear() {
    wx.showModal({
      title: '清除缓存',
      content: '将清除本地缓存的草稿与图片，不影响已提交数据。',
      success: res => {
        if (res.confirm) {
          wx.clearStorageSync()
          util.toast('缓存已清除')
        }
      }
    })
  },

  onAbout() {
    wx.showModal({
      title: '关于',
      content: '门店工作台 · ' + this.data.version + '\n由总部数字化中心维护',
      showCancel: false
    })
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      success: res => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          util.toast('已退出登录')
        }
      }
    })
  }
})

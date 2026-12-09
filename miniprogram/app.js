// app.js
App({
  globalData: {
    // 后端接口前缀: 部署后替换为你的域名, 例如 https://api.example.com/api/v1
    baseUrl: 'https://your-domain.com/api/v1',
    userInfo: null,
    token: ''
  },

  onLaunch() {
    const token = wx.getStorageSync('access_token')
    const userInfo = wx.getStorageSync('user_info')
    if (token) this.globalData.token = token
    if (userInfo) this.globalData.userInfo = userInfo
  }
})

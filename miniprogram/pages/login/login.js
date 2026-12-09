const { login } = require('../../api/auth')
Page({
  data: { username: '', password: '' },
  onInput(e) { this.setData({ [e.currentTarget.dataset.k]: e.detail.value }) },
  async onSubmit() {
    const { username, password } = this.data
    if (!username || !password) return wx.showToast({ title: '请输入账号密码', icon: 'none' })
    try {
      const res = await login({ username, password })
      wx.setStorageSync('access_token', res.access_token)
      wx.setStorageSync('user_info', res.user)
      wx.switchTab({ url: '/pages/home/home' })
    } catch (e) {}
  }
})
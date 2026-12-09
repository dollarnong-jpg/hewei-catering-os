// api/request.js 统一请求封装
const app = getApp()

function getBaseUrl() {
  return (app && app.globalData.baseUrl) || 'https://your-domain.com/api/v1'
}

function request(method, url, data = {}) {
  const token = wx.getStorageSync('access_token')
  return new Promise((resolve, reject) => {
    wx.request({
      url: getBaseUrl() + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        Authorization: token ? 'Bearer ' + token : ''
      },
      success(res) {
        const body = res.data || {}
        if (res.statusCode === 401 || body.code === 401) {
          wx.removeStorageSync('access_token')
          wx.removeStorageSync('user_info')
          wx.redirectTo({ url: '/pages/login/login' })
          return reject(new Error('未登录'))
        }
        if (body.code === 0) {
          resolve(body.data)
        } else {
          wx.showToast({ title: body.message || '请求失败', icon: 'none' })
          reject(new Error(body.message || 'biz error'))
        }
      },
      fail(err) {
        wx.showToast({ title: '网络异常', icon: 'none' })
        reject(err)
      }
    })
  })
}

export const http = {
  get: (url, data) => request('GET', url, data),
  post: (url, data) => request('POST', url, data),
  put: (url, data) => request('PUT', url, data),
  delete: (url, data) => request('DELETE', url, data)
}

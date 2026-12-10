const pad = n => (n < 10 ? '0' + n : '' + n)

function today() {
  const d = new Date()
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()]
  return {
    iso: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
    cn: (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + week,
    week
  }
}

function money(n) {
  const v = Number(n) || 0
  return v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function num(v) {
  const n = parseFloat(String(v == null ? '' : v).replace(/[^\d.-]/g, ''))
  return isNaN(n) ? 0 : n
}

function toast(title, icon) {
  wx.showToast({ title, icon: icon || 'none', duration: 1600 })
}

const TAB_PAGES = ['home', 'orders', 'quotes', 'profile']

function go(target, tip) {
  if (!target || target === 'tip') {
    if (tip) toast(tip)
    return
  }
  if (TAB_PAGES.indexOf(target) >= 0) {
    wx.switchTab({ url: '/pages/' + target + '/' + target })
  } else {
    wx.navigateTo({ url: '/pages/' + target + '/' + target })
  }
}

module.exports = { today, money, num, toast, pad, go }

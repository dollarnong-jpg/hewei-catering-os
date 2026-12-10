const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    loaded: false,
    date: '',
    weather: '多云 24°',
    gross: 0,
    discount: 0,
    free: 0,
    bills: 0,
    guests: 0,
    refund: '',
    net: 0,
    netText: '0.00',
    avgBill: '—',
    avgGuest: '—',
    pays: [],
    paySum: 0,
    payOk: true,
    payDiffText: '',
    takeout: [],
    remark: ''
  },

  onLoad() {
    const t = util.today()
    this.setData({ date: t.iso + ' ' + t.week })
    api.getRevenue(t.iso).then(res => {
      this.setData({
        loaded: true,
        gross: res.gross,
        discount: res.discount,
        free: res.free,
        bills: res.bills,
        guests: res.guests,
        refund: res.refund,
        pays: res.pays,
        takeout: res.takeout,
        remark: res.remark
      })
      this.calc()
    })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    const patch = {}
    patch[field] = value
    this.setData(patch, this.calc)
  },

  onPayInput(e) {
    const index = Number(e.currentTarget.dataset.index)
    const pays = this.data.pays.slice()
    pays[index] = Object.assign({}, pays[index], { value: e.detail.value })
    this.setData({ pays }, this.calc)
  },

  calc() {
    const d = this.data
    const gross = util.num(d.gross)
    const discount = util.num(d.discount)
    const free = util.num(d.free)
    const net = gross - discount - free

    const bills = util.num(d.bills)
    const guests = util.num(d.guests)

    let paySum = 0
    d.pays.forEach(p => { paySum += util.num(p.value) })
    const diff = Math.round((paySum - net) * 100) / 100

    this.setData({
      net: net,
      netText: util.money(net),
      avgBill: bills ? util.money(net / bills) : '—',
      avgGuest: guests ? util.money(net / guests) : '—',
      paySum: paySum,
      payOk: Math.abs(diff) < 0.01,
      payDiffText: diff >= 0 ? '+' + util.money(diff) : util.money(diff)
    })
  },

  onSaveDraft() {
    util.toast('已存为草稿')
  },

  onSubmit() {
    const d = this.data
    if (!d.payOk) {
      wx.showModal({
        title: '支付结构对不上',
        content: '六项支付合计与实收相差 ' + d.payDiffText + '，确认提交？',
        confirmText: '继续提交',
        success: res => {
          if (res.confirm) this.doSubmit()
        }
      })
      return
    }
    this.doSubmit()
  },

  doSubmit() {
    wx.showLoading({ title: '提交中' })
    api.submitRevenue({
      bizDate: String(this.data.date).slice(0, 10),
      grossAmount: String(util.num(this.data.gross).toFixed(2)),
      discountAmount: String(util.num(this.data.discount).toFixed(2)),
      freeAmount: String(util.num(this.data.free).toFixed(2)),
      bills: Number(util.num(this.data.bills)),
      guests: Number(util.num(this.data.guests)),
      payments: this.data.pays.map(p => ({
        channel: p.code || 'CASH',
        amount: String(util.num(p.value).toFixed(2))
      })),
      remark: this.data.remark
    }).then(() => {
      wx.hideLoading()
      util.toast('营收报表已提交，等待总部复核')
      setTimeout(() => wx.navigateBack(), 900)
    }).catch(err => {
      wx.hideLoading()
      const msg = (err && err.message) || '提交失败，请重试'
      wx.showModal({
        title: '提交未通过',
        content: msg,
        showCancel: false
      })
    })
  }
})

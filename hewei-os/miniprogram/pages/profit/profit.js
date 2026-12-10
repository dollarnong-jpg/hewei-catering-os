const api = require('../../utils/api')

Page({
  data: {
    month: '',
    storeName: '',
    sections: [],
    settlement: '0.00',
    operating: '0.00',
    settlementRate: '0',
    operatingRate: '0',
    perCapita: '0.00',
    perHour: '0.00'
  },

  onLoad() {
    api.getProfit().then(p => {
      if (!p || !p.month) return
      this.setData({
        month: p.month,
        storeName: p.storeName,
        sections: (p.sections || []).map(sec => ({
          title: sec.title,
          rows: sec.rows
        })),
        settlement: p.settlementProfit,
        operating: p.operatingProfit,
        settlementRate: p.ratios.settlementRate,
        operatingRate: p.ratios.operatingRate,
        perCapita: p.perCapita,
        perHour: p.perHour
      })
    })
  }
})

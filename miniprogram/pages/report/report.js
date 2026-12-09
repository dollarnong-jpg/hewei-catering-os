const { getPlSnapshot, listPlLines } = require('../../api/finance')
Page({
  data: { snapshot: {}, lines: [] },
  onLoad() { this.load() },
  async load() {
    try {
      const [snap, lines] = await Promise.all([getPlSnapshot(''), listPlLines('')])
      this.setData({ snapshot: snap || {}, lines: lines.items || [] })
    } catch (e) {}
  }
})
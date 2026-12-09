const { listOrders } = require('../../api/order')
Page({
  data: { orders: [] },
  onLoad() { this.load() },
  async load() {
    try { const d = await listOrders({}); this.setData({ orders: d.items || [] }) } catch (e) {}
  }
})
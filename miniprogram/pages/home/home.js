const { listCategories, listProducts } = require('../../api/catalog')
Page({
  data: { categories: [], products: [] },
  onLoad() { this.loadCategories(); this.loadProducts() },
  async loadCategories() {
    try { const d = await listCategories({}); this.setData({ categories: d.items || [] }) } catch (e) {}
  },
  async loadProducts() {
    try { const d = await listProducts({}); this.setData({ products: d.items || [] }) } catch (e) {}
  }
})
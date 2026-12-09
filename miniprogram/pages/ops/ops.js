const { listTasks, submitRecord } = require('../../api/ops')
Page({
  data: { tasks: [] },
  onLoad() { this.load() },
  async load() {
    try { const d = await listTasks({}); this.setData({ tasks: d.items || [] }) } catch (e) {}
  },
  async onDone(e) {
    const id = e.currentTarget.dataset.id
    try { await submitRecord(id, { result: 'ok' }); wx.showToast({ title: '已提交' }); this.load() } catch (e) {}
  }
})
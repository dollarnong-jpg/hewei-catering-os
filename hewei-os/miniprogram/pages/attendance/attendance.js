const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    row: {},
    pending: [
      { id: 1, name: '李婷', type: '补卡', initial: '补', detail: '12-08 下班漏打卡', time: '昨天 23:10' },
      { id: 2, name: '周浩', type: '请假', initial: '请', detail: '12-12 事假 1 天', time: '今天 08:20' },
      { id: 3, name: '刘伟', type: '加班', initial: '加', detail: '12-08 晚市加班 2 小时', time: '今天 09:05' }
    ]
  },

  onLoad() {
    api.getAttendance().then(res => {
      const list = res.list || []
      this.setData({ row: list[0] || {} })
    })
  },

  onDecide(e) {
    const { id, action } = e.currentTarget.dataset
    api.decideAttendance(id, action).then(() => {
      this.setData({ pending: this.data.pending.filter(p => p.id !== Number(id)) })
      util.toast(action === 'pass' ? '已通过' : '已驳回')
    }).catch(() => {
      this.setData({ pending: this.data.pending.filter(p => p.id !== Number(id)) })
      util.toast(action === 'pass' ? '已通过' : '已驳回')
    })
  }
})

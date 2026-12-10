const api = require('../../utils/api')
const util = require('../../utils/util')

const ROLES = ['业务员', '司机', '管理员']

Page({
  data: {
    list: [],
    name: '',
    phone: '',
    role: '业务员',
    roles: ROLES
  },

  onLoad() {
    this.load()
  },

  load() {
    api.getStaff().then(res => {
      this.setData({
        list: res.list.map(s => Object.assign({}, s, { initial: s.name.slice(0, 1) }))
      })
    })
  },

  onInput(e) {
    const patch = {}
    patch[e.currentTarget.dataset.field] = e.detail.value
    this.setData(patch)
  },

  onRole(e) {
    this.setData({ role: ROLES[Number(e.detail.value)] })
  },

  onInvite() {
    if (!this.data.name || !this.data.phone) {
      util.toast('请填写姓名和手机号')
      return
    }
    api.createStaff({ name: this.data.name, phone: this.data.phone, role: this.data.role })
      .then(() => {
        util.toast('已邀请，对方用手机号登录即可接单')
        this.setData({ name: '', phone: '', role: '业务员' })
        this.load()
      })
      .catch(err => util.toast((err && err.message) || '邀请失败'))
  }
})

const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: []
  },

  onLoad() {
    api.getProducts().then(res => {
      this.setData({ list: res.list.map(x => Object.assign({}, x, { initial: x.name[0] })) })
    })
  },

  onEdit(e) {
    util.toast('调整价格：' + e.currentTarget.dataset.name + '，提交后需采购方确认')
  },

  onAdd() {
    util.toast('新增供货品项：需采购方审核')
  }
})

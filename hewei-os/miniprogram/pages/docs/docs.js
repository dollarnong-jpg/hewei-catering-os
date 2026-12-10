const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    cats: ['全部', '安全', '制度', '产品', '管理'],
    active: 0,
    list: [],
    detail: null
  },

  onLoad() {
    this.load('全部')
  },

  load(cat) {
    api.getDocs(cat).then(res => {
      this.setData({
        list: (res.list || []).map(d => Object.assign({}, d, { initial: (d.category || '资').slice(0, 1) }))
      })
    })
  },

  onCat(e) {
    const i = Number(e.currentTarget.dataset.index)
    this.setData({ active: i })
    this.load(this.data.cats[i])
  },

  onOpen(e) {
    const id = e.currentTarget.dataset.id
    api.getDoc(id).then(res => {
      this.setData({ detail: res })
      api.readDoc(id)
    })
  },

  onClose() {
    this.setData({ detail: null })
  },

  noop() {}
})

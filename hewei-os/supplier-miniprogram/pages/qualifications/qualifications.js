const api = require('../../utils/api')
const util = require('../../utils/util')

const TYPES = ['营业执照', '食品经营许可证', '农产品检验报告', '开户许可证']

Page({
  data: {
    list: []
  },

  onLoad() {
    this.load()
  },

  load() {
    api.getQualifications().then(res => {
      this.setData({ list: res.list })
    })
  },

  onUpload() {
    wx.showActionSheet({
      itemList: TYPES,
      success: res => {
        const name = TYPES[res.tapIndex]
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          success: r => {
            const file = r.tempFiles[0].tempFilePath
            api.uploadQualification({ name, expire: '', fileId: file })
              .then(() => {
                util.toast('已上传，等待采购方审核')
                this.load()
              })
              .catch(err => util.toast((err && err.message) || '上传失败'))
          },
          fail: () => util.toast('需要相机或相册权限')
        })
      }
    })
  },

  onItem(e) {
    const { name, status, expire } = e.currentTarget.dataset
    wx.showModal({
      title: name,
      content: '状态：' + status + '\n有效期至：' + (expire || '未填写'),
      confirmText: '重新上传',
      success: res => { if (res.confirm) this.onUpload() }
    })
  }
})

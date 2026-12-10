const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    mode: 'list',
    banks: [],
    bank: {},
    questions: [],
    index: 0,
    q: {},
    selected: -1,
    answers: [],
    score: 0,
    correct: 0,
    letters: ['A', 'B', 'C', 'D']
  },

  onLoad() {
    api.getQuizBanks().then(res => {
      this.setData({ banks: res.list || [] })
    })
  },

  onStart(e) {
    const id = e.currentTarget.dataset.id
    const bank = this.data.banks.find(b => b.id === String(id))
    api.getQuizQuestions(id).then(res => {
      const questions = res.list || []
      if (!questions.length) {
        util.toast('该题库暂无题目')
        return
      }
      this.setData({
        mode: 'exam', bank,
        questions, index: 0, q: questions[0],
        selected: -1, answers: [], score: 0, correct: 0
      })
    })
  },

  onPick(e) {
    this.setData({ selected: Number(e.currentTarget.dataset.index) })
  },

  onNext() {
    const { index, selected, answers, questions } = this.data
    if (selected < 0) {
      util.toast('请先选择一个答案')
      return
    }
    const next = answers.concat([selected])
    if (index === questions.length - 1) {
      api.submitQuiz(this.data.bank.id, next).then(res => {
        this.setData({
          answers: next, score: res.score || 0,
          correct: res.correct || 0, mode: 'result'
        })
      }).catch(() => {
        this.setData({ answers: next, mode: 'result' })
      })
      return
    }
    this.setData({
      answers: next, index: index + 1,
      q: questions[index + 1], selected: -1
    })
  },

  onBack() {
    this.setData({ mode: 'list' })
  }
})

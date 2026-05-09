const RING_RADIUS = 120
const WORK_DURATION = 25 * 60
const BREAK_DURATION = 5 * 60
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const timerDisplay = document.getElementById('timerDisplay')
const progressRing = document.getElementById('progressRing')
const startBtn = document.getElementById('startBtn')
const resetBtn = document.getElementById('resetBtn')
const skipBtn = document.getElementById('skipBtn')
const modeBadge = document.getElementById('modeBadge')
const tomatoIcons = document.getElementById('tomatoIcons')
const countNum = document.getElementById('countNum')

// 单一来源：从 JS 设置 SVG 圆环周长，与 CIRCUMFERENCE 常量保持同步
progressRing.style.strokeDasharray = CIRCUMFERENCE

let mode = 'work'
let remaining = WORK_DURATION
let running = false
let intervalId = null
let tomatoCount = parseInt(localStorage.getItem('tomatoCount'), 10) || 0

function durationFor(m) {
  return m === 'work' ? WORK_DURATION : BREAK_DURATION
}

// 更新番茄计数显示，并处理跨天自动清零
function updateTomatoDisplay() {
  const today = new Date().toDateString()
  if (localStorage.getItem('tomatoDate') !== today) {
    tomatoCount = 0
    localStorage.setItem('tomatoDate', today)
    localStorage.setItem('tomatoCount', '0')
  }
  countNum.textContent = tomatoCount
  // 最多显示 8 个🍅图标，避免撑破布局
  tomatoIcons.textContent = '🍅'.repeat(Math.min(tomatoCount, 8))
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function updateRing() {
  progressRing.style.strokeDashoffset = CIRCUMFERENCE * (1 - remaining / durationFor(mode))
}

function setMode(newMode) {
  mode = newMode
  remaining = durationFor(mode)
  const isBreak = mode === 'break'
  modeBadge.textContent = isBreak ? '☕️ 休息一下' : '🍅 专注时间'
  ;[modeBadge, progressRing, startBtn].forEach(el => el.classList.toggle('break', isBreak))
  timerDisplay.textContent = formatTime(remaining)
  updateRing()
}

function stop() {
  clearInterval(intervalId)
  running = false
  startBtn.textContent = '开始'
}

function tick() {
  if (remaining <= 0) {
    stop()
    if (mode === 'work') {
      tomatoCount++
      localStorage.setItem('tomatoCount', tomatoCount)
      updateTomatoDisplay()
      notify('专注结束！', '很棒，休息 5 分钟吧 ☕️')
      setMode('break')
    } else {
      notify('休息结束！', '准备好了吗？开始下一个番茄 🍅')
      setMode('work')
    }
    return
  }
  remaining--
  timerDisplay.textContent = formatTime(remaining)
  updateRing()
}

// 使用 Web Notifications API（标准浏览器 API，无需 nodeIntegration）
function notify(title, body) {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    new Notification(title, { body })
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') new Notification(title, { body })
    })
  }
}

startBtn.addEventListener('click', () => {
  if (running) {
    clearInterval(intervalId)
    running = false
    startBtn.textContent = '继续'
  } else {
    intervalId = setInterval(tick, 1000)
    running = true
    startBtn.textContent = '暂停'
  }
})

resetBtn.addEventListener('click', () => {
  stop()
  setMode(mode)
})

skipBtn.addEventListener('click', () => {
  stop()
  setMode(mode === 'work' ? 'break' : 'work')
})

updateTomatoDisplay()
setMode('work')

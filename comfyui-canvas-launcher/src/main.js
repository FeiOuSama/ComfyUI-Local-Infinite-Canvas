import { invoke } from '@tauri-apps/api/core'

const statusIndicator = document.getElementById('statusIndicator')
const statusText = document.getElementById('statusText')
const startBtn = document.getElementById('startBtn')
const openBtn = document.getElementById('openBtn')
const stopBtn = document.getElementById('stopBtn')
const message = document.getElementById('message')

let isRunning = false

async function updateStatus() {
  try {
    isRunning = await invoke('get_status')
    
    if (isRunning) {
      statusIndicator.classList.add('running')
      statusText.textContent = '服务运行中'
      startBtn.disabled = true
      openBtn.disabled = false
      stopBtn.disabled = false
    } else {
      statusIndicator.classList.remove('running')
      statusText.textContent = '服务已停止'
      startBtn.disabled = false
      openBtn.disabled = true
      stopBtn.disabled = true
    }
  } catch (error) {
    showMessage('状态检查失败: ' + error, 'error')
  }
}

function showMessage(text, type = 'success') {
  message.textContent = text
  message.className = 'message show ' + type
  
  setTimeout(() => {
    message.classList.remove('show')
  }, 3000)
}

startBtn.addEventListener('click', async () => {
  startBtn.disabled = true
  startBtn.textContent = '启动中...'
  
  try {
    const result = await invoke('start_launcher')
    showMessage(result, 'success')
    
    // 等待 3 秒后检查状态(给启动器时间拉起服务)
    setTimeout(() => {
      updateStatus()
      startBtn.textContent = '启动服务'
    }, 3000)
  } catch (error) {
    showMessage('启动失败: ' + error, 'error')
    startBtn.disabled = false
    startBtn.textContent = '启动服务'
  }
})

stopBtn.addEventListener('click', async () => {
  stopBtn.disabled = true
  stopBtn.textContent = '停止中...'
  
  try {
    const result = await invoke('stop_launcher')
    showMessage(result, 'success')
    await updateStatus()
    stopBtn.textContent = '停止服务'
  } catch (error) {
    showMessage('停止失败: ' + error, 'error')
    stopBtn.disabled = false
    stopBtn.textContent = '停止服务'
  }
})

openBtn.addEventListener('click', async () => {
  try {
    await invoke('open_canvas')
    showMessage('已在浏览器中打开画布', 'success')
  } catch (error) {
    showMessage('打开失败: ' + error, 'error')
  }
})

// 初始化时检查状态
updateStatus()

// 每 5 秒自动刷新状态
setInterval(updateStatus, 5000)

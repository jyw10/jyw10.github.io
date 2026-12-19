import { initNav, icon, drawBoard, parseFen } from './board.js'
import { game } from './game.js'
initNav()
const el = (id) => document.getElementById(id)
const board = el('replay'),
  range = el('timeline'),
  run = el('run')
const end = game.positions.length - 1
const requested = Number.parseInt(new URLSearchParams(location.search).get('ply'), 10)
let index = requested >= 0 && requested <= end ? requested : game.start,
  timer = 0,
  flip = false
range.max = end

function display(n) {
  index = Math.max(0, Math.min(end, n))
  const { fen, move, san } = game.positions[index]
  const previous = game.positions[Math.max(0, index - 1)].fen.split(' ')
  const text = index ? previous[5] + (previous[1] === 'w' ? '. ' : '… ') + san : 'Start'
  el('notation').textContent = text
  range.value = index
  range.setAttribute('aria-valuetext', text)
  range.style.setProperty('--progress', (index / end) * 100 + '%')
  drawBoard(board, fen, { flip, last: move })
  const list = Object.entries(parseFen(fen))
    .map(([sq, c]) => c + ' ' + sq)
    .join(', ')
  board.setAttribute('aria-label', game.white + ' versus ' + game.black + '. ' + text + '. ' + list)
  for (const id of ['prev', 'start']) el(id).disabled = !index
  for (const id of ['next', 'end']) el(id).disabled = index === end
  if (index === end) stop()
}

function state() {
  const label = timer ? 'Pause replay' : 'Play replay'
  run.setAttribute('aria-label', label)
  run.title = label
  run.innerHTML = icon(timer ? 'pause' : 'play')
}
function stop() {
  clearInterval(timer)
  timer = 0
  state()
}
function jump(n) {
  stop()
  display(n)
}
function toggle() {
  if (timer) return stop()
  display(index === end ? 0 : index + 1)
  if (index !== end) timer = setInterval(() => display(index + 1), 1250)
  state()
}
el('start').onclick = () => jump(0)
el('prev').onclick = () => jump(index - 1)
el('next').onclick = () => jump(index + 1)
el('end').onclick = () => jump(end)
run.onclick = toggle
el('turn').onclick = () => {
  flip = !flip
  display(index)
}
range.oninput = () => jump(Number(range.value))
board.onkeydown = (e) => {
  const commands = {
    ArrowLeft: () => jump(index - 1),
    ArrowRight: () => jump(index + 1),
    Home: () => jump(0),
    End: () => jump(end),
    ' ': toggle,
  }
  if (Object.hasOwn(commands, e.key)) {
    e.preventDefault()
    commands[e.key]()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
display(index)
const notice = el('notice')
let reset
for (const button of document.querySelectorAll('.clip')) {
  button.onclick = async () => {
    clearTimeout(reset)
    try {
      await navigator.clipboard.writeText(button.dataset.copy)
      notice.textContent =
        'SHA-256 copied for ' + button.closest('article').querySelector('strong').textContent
      reset = setTimeout(() => (notice.textContent = ''), 2400)
    } catch {
      notice.textContent = 'SHA-256  ' + button.dataset.copy
    }
  }
}

function revealSection() {
  if (location.hash === '#testing' || location.hash === '#stash') el(location.hash.slice(1)).open = true
}
document.querySelector('[href="#testing"]').onclick = () => {
  el('testing').open = true
}
window.addEventListener('hashchange', revealSection)
revealSection()

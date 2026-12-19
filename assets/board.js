// All artwork uses the same 56-unit canvas and baseline.
const foot = '<path d="M11 45q0-4 5-5h24q5 1 5 5l2 4H9Z"/><path class="line" d="M16 44h24"/>'
const art = {
  p: '<path d="M14 47c0-6 2-11 8-14-4-2-6-6-5-11 1-4 3-6 6-7a7 7 0 1 1 10 0c3 1 5 3 6 7 1 5-1 9-5 11 6 3 8 8 8 14Z" transform="translate(0 2)"/><path class="line" d="M20 45h16"/>',
  r:
    '<path d="M10 8h7v6h7V8h8v6h7V8h7v12l-6 5v12l3 5H13l3-5V25l-6-5Z"/><path class="line" d="M13 20h30M17 25h22M17 37h22"/>' +
    foot,
  b:
    '<circle cx="28" cy="8" r="4"/><path d="M28 11c-7 6-15 11-15 18 0 5 5 8 8 9l-5 4h24l-5-4c3-1 8-4 8-9 0-7-8-12-15-18Z"/><path class="line" d="M34 16 24 28m-7 6h22M22 38h12" stroke-width="3"/>' +
    foot,
  n: '<path d="M12 43c0-8 13-10 15-20l-8 5-6 6-7-4 2-6L18 12l3-8 7 5c12 0 20 12 18 34Z"/><path class="line" d="M28 9c12 6 11 19 11 30M8 24l4 2m7-12-2 3m9 7 3-5"/><path d="M11 42h34l2 7H9Z"/><path class="line" d="M23 13h.5" stroke-width="3"/>',
  q:
    '<path d="M15 38 7 16l12 9-1-14 10 13 10-13-1 14 12-9-8 22-2 4H17Z"/><g><circle cx="7" cy="15" r="3.2"/><circle cx="17" cy="10" r="3.2"/><circle cx="39" cy="10" r="3.2"/><circle cx="49" cy="15" r="3.2"/><circle cx="28" cy="7" r="3.2"/></g><path d="m24 21 4-11 4 11-4 5Z" stroke="none"/><path class="line" d="M15 34q13-5 26 0m-25 4q12-4 24 0"/>' +
    foot,
  k:
    '<path d="M28 3v13m-6-8h12" stroke-width="3.3"/><path d="M28 13c-6 2-10 8-7 14h14c3-6-1-12-7-14Z"/><path d="M16 40C11 36 6 32 6 25c0-8 10-11 16-5l6 7 6-7c6-6 16-3 16 5 0 7-5 11-10 15l-1 3H17Z"/><path class="line" d="M28 28v5M14 36q14-6 28 0m-26 4q12-5 24 0"/>' +
    foot,
}
const pieces = { p: 'pawn', b: 'bishop', n: 'knight', q: 'queen', k: 'king', r: 'rook' }
export function pieceImage(code) {
  const color = code === code.toLowerCase() ? 'black' : 'white'
  return (
    '<svg aria-hidden="true" viewBox="0 0 56 56" class="piece ' +
    color +
    '">' +
    art[code.toLowerCase()] +
    '</svg>'
  )
}
export function icon(name) {
  return '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#' + name + '"/></svg>'
}
export const files = 'abcdefgh'
export function parseFen(fen) {
  const pos = {}
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let f = 0
      for (const ch of row) {
        if (Number(ch)) f += Number(ch)
        else pos[files[f++] + (8 - r)] = ch
      }
    })
  return pos
}
export function drawBoard(
  board,
  fen,
  { flip = false, last = '', selected = '', legal = [], focus, interactive = false } = {},
) {
  const pos = parseFen(fen)
  const targets = legal.filter((m) => m.startsWith(selected)).map((m) => m.slice(2, 4))
  const fragment = document.createDocumentFragment()
  for (let i = 0; i < 64; i++) {
    const k = flip ? 63 - i : i
    const f = k % 8,
      r = 8 - Math.floor(k / 8)
    const id = files[f] + r,
      code = pos[id]
    const cell = document.createElement(interactive ? 'button' : 'span')
    cell.className = 'square ' + ((f + r) % 2 ? 'dark' : 'light')
    cell.dataset.sq = id
    if (id === last.slice(0, 2) || id === last.slice(2, 4)) cell.classList.add('last')
    if (id === selected) cell.classList.add('selected')
    if (selected && targets.includes(id)) cell.classList.add(code ? 'capture' : 'target')
    const desc = code
      ? (code === code.toLowerCase() ? 'Black ' : 'White ') + pieces[code.toLowerCase()]
      : 'empty'
    if (interactive) {
      cell.setAttribute(
        'aria-label',
        id + ', ' + desc + (selected && targets.includes(id) ? ', legal destination' : ''),
      )
      cell.setAttribute('aria-pressed', String(id === selected))
      cell.tabIndex = id === (focus || selected || (flip ? 'e7' : 'e2')) ? 0 : -1
    }
    if (code) cell.innerHTML = pieceImage(code)
    if (i % 8 === 0) cell.dataset.rank = String(r)
    if (i >= 56) cell.dataset.file = files[f]
    fragment.append(cell)
  }
  board.replaceChildren(fragment)
}
export function initNav() {
  const toggle = document.querySelector('.nav-toggle'),
    menu = document.querySelector('.navigation')
  const show = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    menu.classList.toggle('open', open)
    toggle.innerHTML = icon(open ? 'close' : 'menu')
  }
  toggle.onclick = () => show(!menu.classList.contains('open'))
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !e.composedPath().includes(toggle)) show(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      show(false)
      toggle.focus()
    }
  })
}

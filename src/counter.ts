import { pulse, setExpanded } from './movement'

const key = 'money:counts:v1'
const format = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const currency = (cents: number) => format.format(cents / 100)
const total = document.querySelector('output')!
const dialog = document.querySelector('dialog')!
const warning = document.querySelector<HTMLElement>('#warning')!
const copyLabel = document.querySelector('#copy span')!
let feedbackTimer: number

function storageWarning() {
  warning.hidden = false
}

function load(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') ?? {}
  } catch {
    storageWarning()
    return {}
  }
}

const stored = load()
const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-cents]'), element => {
  const cents = Number(element.dataset.cents)
  const value = stored[cents] ?? 0
  const row = {
    cents,
    count: Number.isSafeInteger(value) && value >= 0 && value <= 999999 ? value : 0,
    quantity: element.querySelector<HTMLInputElement>('.quantity')!,
    subtotal: element.querySelector('.subtotal')!,
    minus: element.querySelector<HTMLButtonElement>('[data-step="-1"]')!,
    plus: element.querySelector<HTMLButtonElement>('[data-step="1"]')!,
  }
  row.minus.onclick = () => { row.count--; update() }
  row.plus.onclick = () => { row.count++; update() }
  const input = row.quantity
  let edited = false
  input.onfocus = () => {
    edited = false
    input.select()
  }
  input.oninput = () => {
    edited = true
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, 6)
    row.count = Number(input.value)
    update()
  }
  input.onkeydown = event => {
    if (event.key === 'Enter') input.blur()
  }
  input.onblur = () => {
    input.value = String(row.count)
    if (edited && !rows.some(item => item.count)) setExpanded(false)
  }
  return row
})

function render() {
  let notesAmount = 0, notesCount = 0, coinsCount = 0, coinsAmount = 0
  for (const row of rows) {
    const { count, cents } = row
    const amount = count * cents
    if (cents >= 200) {
      notesCount += count
      notesAmount += amount
    } else {
      coinsCount += count
      coinsAmount += amount
    }
    if (row.quantity !== document.activeElement && row.quantity.value !== String(count)) {
      row.quantity.value = String(count)
      pulse(row.quantity)
    }
    row.quantity.style.setProperty('--digits', String(row.quantity.value.length))
    row.subtotal.textContent = currency(amount)
    row.minus.disabled = count === 0
    row.plus.disabled = count === 999999
  }
  document.querySelector('#notes-count')!.textContent = notesCount + (notesCount === 1 ? ' nota' : ' notas')
  document.querySelector('#coins-count')!.textContent = coinsCount + (coinsCount === 1 ? ' moeda' : ' moedas')
  document.querySelector('#notes-amount')!.textContent = currency(notesAmount)
  document.querySelector('#coins-amount')!.textContent = currency(coinsAmount)
  const sum = notesAmount + coinsAmount
  total.value = currency(sum)
  copyLabel.textContent = 'Copiar'
  if (!sum && !document.activeElement?.matches('.quantity')) setExpanded(false)
}

function update() {
  render()
  pulse(total)
  try {
    const counts = Object.fromEntries(rows.map(row => [row.cents, row.count]))
    localStorage.setItem(key, JSON.stringify(counts))
  } catch {
    storageWarning()
  }
}

document.querySelector<HTMLButtonElement>('#clear')!.onclick = () => {
  dialog.returnValue = ''
  dialog.showModal()
}
dialog.onclose = () => {
  if (dialog.returnValue !== 'clear') return
  for (const row of rows) row.count = 0
  update()
}

document.querySelector<HTMLButtonElement>('#copy')!.onclick = async () => {
  const value = total.value
  try {
    await navigator.clipboard.writeText(value.replaceAll('\u00a0', ' '))
    if (value !== total.value) return
    copyLabel.textContent = 'Copiado!'
    clearTimeout(feedbackTimer)
    feedbackTimer = window.setTimeout(() => copyLabel.textContent = 'Copiar', 1800)
  } catch {
    window.prompt('Copie o total abaixo', value)
  }
}

render()

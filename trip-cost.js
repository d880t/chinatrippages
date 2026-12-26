/* Two full-fare adults. Keep each currency separate until a rate is supplied. */
'use strict'
function dayTripCost(settings) {
  function value(key, places, allowZero) {
    const text = (settings[key] || '').trim()
    if (!text) return null
    const valid = new RegExp('^[0-9]{1,7}(?:\\.[0-9]{1,' + places + '})?$')
    if (!valid.test(text) || (!allowZero && Number(text) === 0)) throw new RangeError(key)
    return Number(text)
  }
  const fares = value('bus', 2, true)
  const car = value('car', 2, false) ?? 176
  const guide = value('guide', 2, false) ?? 260
  const rate = value('rate', 5, false)
  const cable = settings.cable ? 280 : 0
  const shuttle = settings.shuttle ? 30 : 0
  const park = 80 + cable + shuttle
  const amount = n => (Math.round((n + 1e-9) * 100) / 100).toFixed(2).replace(/\.00$/, '')
  function total(usd, extras, spread) {
    let low = extras
    let prefix = 'CNY '
    if (rate !== null) {
      prefix = '≈ CNY '
      low += usd * rate
    } else {
      prefix = 'USD ' + amount(usd)
      if (!extras && !spread) return prefix
      prefix += ' + CNY '
    }
    return prefix + amount(low) + (spread ? '–' + amount(low + spread) : '')
  }
  return {
    coach: 'CNY ' + (160 + park),
    bus: 'CNY ' + amount(park + (fares ?? 0)) + (fares === null ? ' + bus fares' : ''),
    car: total(car, cable, shuttle),
    guide: total(guide, cable, 0)
  }
}

function connectTripCost(root) {
  const byId = key => root.querySelector('#trip-' + key)
  const controls = byId('choices')
  const names = ['coach', 'bus', 'car', 'guide']
  const numbers = ['bus', 'car', 'guide', 'rate']
  const note = byId('note')
  function update() {
    const options = {cable:byId('cable').checked, shuttle:byId('shuttle').checked}
    for (const key of numbers) {
      const field = byId('input-' + key)
      options[key] = field.value
      field.removeAttribute('aria-invalid')
    }
    try {
      const costs = dayTripCost(options)
      for (const name of names) byId(name).textContent = costs[name]
      const edits = numbers.some(key => options[key].trim()) || !options.cable || !options.shuttle
      byId('label').textContent = edits ? 'Your estimate for two' : 'Two adults · Round-trip examples'
      note.textContent = [
        options.shuttle ? 'The car may cost CNY 30 more for the shuttle.' :
          'Only skip the shuttle if your drop-off allows it.',
        options.cable ? '' : 'Allow time to walk up and down.',
        options.rate.trim() ? 'Converted at your rate, before fees.' : '',
        options.bus.trim() === '0' ? 'Use zero only if all four legs are covered.' : ''
      ].filter(Boolean).join(' ')
    } catch (error) {
      if (!(error instanceof RangeError) || !numbers.includes(error.message)) throw error
      const key = error.message
      byId('input-' + key).setAttribute('aria-invalid','true')
      byId('label').textContent = 'Check your numbers'
      for (const name of names) byId(name).textContent = '—'
      const label = {bus:'bus total',car:'car quote',guide:'guided tour quote',rate:'exchange rate'}[key]
      note.textContent = 'Check the ' + label + '. Use ' +
        (key === 'bus' ? 'zero or a positive amount' : 'a positive number') +
        ' with up to seven digits and ' + (key === 'rate' ? 'five' : 'two') + ' decimal places. Leave it blank to reset.'
    }
  }
  controls.addEventListener('input', update)
  byId('reset').addEventListener('click', () => {
    for (const key of numbers) byId('input-' + key).value = ''
    byId('cable').checked = byId('shuttle').checked = true
    update()
  })
  update()
  controls.hidden = false
  window.addEventListener('pageshow',update)
}

if (typeof module !== 'undefined') module.exports = {dayTripCost,connectTripCost}
if (typeof document !== 'undefined') connectTripCost(document.getElementById('costs'))

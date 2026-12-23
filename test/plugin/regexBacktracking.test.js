import dayjs from '../../src'
import advancedFormat from '../../src/plugin/advancedFormat'
import buddhistEra from '../../src/plugin/buddhistEra'
import customParseFormat from '../../src/plugin/customParseFormat'
import { t } from '../../src/plugin/localizedFormat/utils'

// Each regex these plugins run on a format or an input must take linear time (javascript:S8786):
// a long input that used to backtrack takes well under 200 ms.
const brackets = '['.repeat(50000)
const digits = `${'1'.repeat(50000)}-`

const cases = [
  ['advancedFormat formats unclosed brackets', advancedFormat, () => dayjs().format(brackets), brackets],
  ['buddhistEra formats unclosed brackets', buddhistEra, () => dayjs().format(brackets), brackets],
  ['localizedFormat adapts unclosed brackets', null, () => t(brackets), brackets],
  ['customParseFormat looks for a word in digits', customParseFormat, () => dayjs(digits, 'A').isValid(), false]
]

cases.forEach(([name, plugin, run, expected]) => {
  it(`${name} in linear time`, () => {
    if (plugin) dayjs.extend(plugin)
    const start = process.hrtime()
    expect(run()).toBe(expected)
    const [seconds, nanoseconds] = process.hrtime(start)
    expect((seconds * 1e3) + (nanoseconds / 1e6)).toBeLessThan(200)
  })
})

import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { ScatterChart } from '../src'

const data = [
  { x: 10, y: 4200, label: 'A' },
  { x: 20, y: 5600, label: 'B' },
  { x: 35, y: 3100, label: 'C' },
]

async function mountChart(props: Record<string, unknown> = {}) {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { value: 600, configurable: true })
  const wrapper = mount(ScatterChart, { props: { data, ...props }, attachTo: document.body })
  await nextTick()
  return wrapper
}

function points(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('g[clip-path] circle')
}

describe('scatterChart', () => {
  it('draws one circle per point, further right for a bigger x and higher for a bigger y', async () => {
    const wrapper = await mountChart()
    const [a, b] = points(wrapper)
    expect(points(wrapper)).toHaveLength(3)
    expect(Number(b!.attributes('cx'))).toBeGreaterThan(Number(a!.attributes('cx')))
    expect(Number(b!.attributes('cy'))).toBeLessThan(Number(a!.attributes('cy')))
  })

  it('leaves a point with a missing coordinate off the plot but in the table', async () => {
    const wrapper = await mountChart({ data: [...data, { x: null, y: 1, label: 'D' }] })
    expect(points(wrapper)).toHaveLength(3)
    expect(wrapper.findAll('tbody tr')).toHaveLength(4)
  })

  it('colours points by series and drops those matching none', async () => {
    const wrapper = await mountChart({
      data: [{ x: 1, y: 1, series: 'a' }, { x: 2, y: 2, series: 'b' }, { x: 3, y: 3, series: 'zzz' }],
      series: [{ key: 'a', name: 'A' }, { key: 'b', name: 'B', slot: 2 }],
    })
    const [first, second] = points(wrapper)
    expect(points(wrapper)).toHaveLength(2)
    expect(first!.attributes('style')).toContain('--iryx-chart-1')
    expect(second!.attributes('style')).toContain('--iryx-chart-3')
  })

  it('warns past the three colours that stay apart in every pair', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const four = ['a', 'b', 'c', 'd'].map(key => ({ key }))
    await mountChart({ series: four })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('exceeds the 3 colours'))
    warn.mockRestore()
  })

  it('picks the nearest point under the pointer and names both axes in the tooltip', async () => {
    const wrapper = await mountChart({ xLabel: 'Visits', yLabel: 'Revenue' })
    const target = points(wrapper)[1]!
    const svg = wrapper.get('svg').element
    svg.getBoundingClientRect = () => ({ left: 0, top: 0 }) as DOMRect

    await wrapper.get('rect.fill-transparent').trigger('pointermove', {
      clientX: Number(target.attributes('cx')) + 3,
      clientY: Number(target.attributes('cy')) - 3,
    })
    const tooltip = wrapper.get('.pointer-events-none').text()
    expect(tooltip).toContain('B')
    expect(tooltip).toContain('Visits')
    expect(tooltip).toContain('5,600')

    await wrapper.get('rect.fill-transparent').trigger('pointermove', { clientX: 9999, clientY: 9999 })
    expect(wrapper.find('.pointer-events-none').exists()).toBe(false)
  })

  it('formats x on its own when xFormat is set', async () => {
    const wrapper = await mountChart({ format: { style: 'percent' }, xFormat: { maximumFractionDigits: 0 } })
    const cells = wrapper.findAll('tbody tr')[0]!.findAll('td')
    expect(cells[0]!.text()).toBe('10')
    expect(cells[1]!.text()).toContain('%')
  })

  it('exposes the data as a table for assistive tech', async () => {
    const wrapper = await mountChart({ label: 'Visits against revenue' })
    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('caption').text()).toBe('Visits against revenue')
  })
})

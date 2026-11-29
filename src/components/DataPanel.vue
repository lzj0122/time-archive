<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

const props = defineProps({
  data: { type: Array, required: true },
  title: { type: String, default: '档案数据面板' },
})
const emit = defineEmits(['source'])
const sourceIds = computed(() => [...new Set(props.data.map((item) => item.sourceId))])
const chartRef = ref(null)
const chart = shallowRef(null)
let resizeObserver = null

async function loadChart() {
  const [core, custom, grid, tooltip, renderer] = await Promise.all([
    import('echarts/core'),
    import('echarts/lib/chart/custom/install.js'),
    import('echarts/lib/component/grid/install.js'),
    import('echarts/lib/component/tooltip/install.js'),
    import('echarts/lib/renderer/installSVGRenderer.js'),
  ])
  core.use([custom.install, grid.install, tooltip.install, renderer.install])
  return core
}

function render() {
  if (!chart.value) return
  const count = Math.max(props.data.length, 1)
  chart.value.setOption({
    animationDuration: 320,
    tooltip: {
      trigger: 'item',
      confine: true,
      formatter: (params) => `${params.data.label}<br/><strong>${params.data.rawValue}${params.data.unit || ''}</strong><br/>${params.data.year} · ${params.data.sourceId}`,
    },
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
    xAxis: { type: 'category', data: props.data.map((item) => item.label), show: false },
    yAxis: { type: 'value', min: 0, max: 1, show: false },
    series: [{
      type: 'custom',
      renderItem(params, api) {
        const categoryIndex = api.value(0)
        const width = api.getWidth()
        const height = api.getHeight()
        const rowHeight = height / count
        const y = categoryIndex * rowHeight
        const item = props.data[categoryIndex]
        const valueX = Math.min(width * 0.46, 178)
        return {
          type: 'group',
          children: [
            { type: 'rect', shape: { x: 0, y: y + 2, width, height: rowHeight - 5, r: 5 }, style: { fill: categoryIndex % 2 === 0 ? '#f8f6f0' : '#eef2f3', stroke: '#2a4b6e', lineWidth: .7, opacity: 0.94 } },
            { type: 'text', style: { x: 10, y: y + rowHeight / 2 + 4, text: item.label, fill: '#53616a', fontSize: 10, verticalAlign: 'middle', overflow: 'truncate', width: valueX - 18 } },
            { type: 'text', style: { x: valueX, y: y + rowHeight / 2 + 4, text: `${item.value}${item.unit || ''}`, fill: '#18344f', fontSize: 15, fontFamily: 'Noto Serif SC, serif', verticalAlign: 'middle', overflow: 'truncate', width: width - valueX - 64 } },
            { type: 'text', style: { x: width - 8, y: y + rowHeight / 2 + 4, text: `${item.year} · ${item.sourceId}`, fill: '#c23525', fontSize: 9, verticalAlign: 'middle', align: 'right' } },
          ],
        }
      },
      data: props.data.map((item, index) => ({ ...item, rawValue: item.value, value: index })),
      encode: { x: 0, y: 0 },
    }],
  }, { notMerge: true })
}

onMounted(async () => {
  const core = await loadChart()
  await nextTick()
  if (!chartRef.value) return
  chart.value = core.init(chartRef.value, null, { renderer: 'svg' })
  chart.value.on('click', (params) => {
    if (params.data?.sourceId) emit('source', params.data.sourceId)
  })
  render()
  resizeObserver = new ResizeObserver(() => {
    chart.value?.resize()
    render()
  })
  resizeObserver.observe(chartRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chart.value?.disconnect()
})
</script>

<template>
  <div class="data-panel">
    <div ref="chartRef" class="data-chart" role="img" :aria-label="`${title}，${data.length} 项`"></div>
    <dl class="sr-only">
      <div v-for="item in data" :key="`${item.label}-${item.year}`">
        <dt>{{ item.label }}</dt><dd>{{ item.value }}{{ item.unit }}，{{ item.year }}，{{ item.sourceId }}</dd>
      </div>
    </dl>
    <div class="data-chart-sources" aria-label="数据史料来源">
      <span>史料</span>
      <button v-for="sourceId in sourceIds" :key="`source-${sourceId}`" class="fact-source" type="button" :aria-label="`查看档案数据史料 ${sourceId}`" @click="emit('source', sourceId)">
        {{ sourceId }}
      </button>
    </div>
  </div>
</template>

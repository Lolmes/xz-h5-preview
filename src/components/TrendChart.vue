<script setup>
import { computed, ref, watch } from 'vue'
import {
  CHART_VIEW,
  EXPENSE_DASH,
  MONTH_CENTERS,
  RECEIVED_AREA,
  RECEIVED_LINE,
} from '../data/chartPaths'
import { FORMAT_TREND, MONTHLY, PROJECT_TREND, formatWan } from '../data/dashboard'

const props = defineProps({
  mode: { type: String, default: 'month' },
  scopeLabel: { type: String, default: '4 园区汇总' },
  scale: { type: Number, default: 1 },
})

const hoverIndex = ref(10)
const locked = ref(true)

watch(
  () => props.mode,
  (mode) => {
    hoverIndex.value = mode === 'month' ? 10 : 0
    locked.value = mode === 'month'
  },
)

const categories = computed(() => {
  if (props.mode === 'project') return PROJECT_TREND.map((item) => item.name)
  if (props.mode === 'format') return FORMAT_TREND.map((item) => item.name)
  return MONTHLY.receivable.map((_, index) => `${index + 1}月`)
})

const series = computed(() => {
  const scale = props.scale
  if (props.mode === 'project') {
    return PROJECT_TREND.map((item) => ({
      receivable: item.receivable * (props.scale === 1 ? 1 : scale),
      received: item.received * (props.scale === 1 ? 1 : scale),
      expense: item.expense * (props.scale === 1 ? 1 : scale),
    }))
  }
  if (props.mode === 'format') {
    return FORMAT_TREND.map((item) => ({
      receivable: item.receivable * scale,
      received: item.received * scale,
      expense: item.expense * scale,
    }))
  }
  return MONTHLY.receivable.map((receivable, index) => ({
    receivable: receivable * scale,
    received: MONTHLY.received[index] * scale,
    expense: MONTHLY.expense[index] * scale,
  }))
})

const useExactMonthly = computed(() => props.mode === 'month' && props.scale === 1)

const centers = computed(() => {
  const count = series.value.length
  if (count === 12) return MONTH_CENTERS
  const width = CHART_VIEW.width
  const gap = width / count
  return Array.from({ length: count }, (_, index) => gap * index + gap / 2)
})

function yOf(value) {
  return CHART_VIEW.height - (value / 600) * CHART_VIEW.height
}

function smoothPath(points) {
  if (!points.length) return ''
  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += `C${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`
  }
  return d
}

const receivedPoints = computed(() =>
  centers.value.map((x, index) => ({ x, y: yOf(series.value[index].received) })),
)
const expensePoints = computed(() =>
  centers.value.map((x, index) => ({ x, y: yOf(series.value[index].expense) })),
)

const receivedLine = computed(() => (useExactMonthly.value ? RECEIVED_LINE : smoothPath(receivedPoints.value)))
const receivedArea = computed(() => {
  if (useExactMonthly.value) return RECEIVED_AREA
  const points = receivedPoints.value
  if (!points.length) return ''
  const line = smoothPath(points)
  const last = points[points.length - 1]
  const first = points[0]
  return `${line}L${last.x} ${CHART_VIEW.height}L${first.x} ${CHART_VIEW.height}Z`
})
const expenseLine = computed(() => (useExactMonthly.value ? '' : smoothPath(expensePoints.value)))

const activeIndex = computed(() => Math.min(hoverIndex.value, series.value.length - 1))
const active = computed(() => series.value[activeIndex.value])
const activeCenter = computed(() => centers.value[activeIndex.value])

const tooltipStyle = computed(() => {
  const leftPct = ((64 + activeCenter.value) / 1096) * 100
  const preferLeft = activeCenter.value > 620
  return {
    left: preferLeft ? `calc(${leftPct}% - 239px)` : `calc(${leftPct}% + 16px)`,
    top: '64px',
  }
})

function onEnter(index) {
  hoverIndex.value = index
  locked.value = false
}

function onLeave() {
  if (props.mode === 'month') {
    hoverIndex.value = 10
    locked.value = true
  }
}

function rateText(item) {
  if (!item.receivable) return '0.0%'
  return `${((item.received / item.receivable) * 100).toFixed(1)}%`
}

function titleText() {
  if (props.mode === 'month') return `2026 年 ${activeIndex.value + 1} 月 · ${props.scopeLabel}`
  return `${categories.value[activeIndex.value]} · ${props.scopeLabel}`
}
</script>

<template>
  <div class="chart-plot" @mouseleave="onLeave">
    <div class="chart-unit">单位：万元</div>
    <div class="chart-y" style="top: 32px">600</div>
    <div class="chart-grid" style="top: 40px"></div>
    <div class="chart-y" style="top: 112px">450</div>
    <div class="chart-grid" style="top: 120px"></div>
    <div class="chart-y" style="top: 192px">300</div>
    <div class="chart-grid" style="top: 200px"></div>
    <div class="chart-y" style="top: 272px">150</div>
    <div class="chart-grid" style="top: 280px"></div>
    <div class="chart-y" style="top: 352px">0</div>
    <div class="chart-grid" style="top: 360px"></div>

    <svg class="chart-svg" viewBox="0 0 1012 320" preserveAspectRatio="none">
      <defs>
        <linearGradient id="receivedFill" x1="37" y1="60" x2="37" y2="320" gradientUnits="userSpaceOnUse">
          <stop stop-color="#165DFF" stop-opacity="0.18" />
          <stop offset="1" stop-color="#165DFF" stop-opacity="0.02" />
        </linearGradient>
      </defs>

      <rect
        v-for="(item, index) in series"
        :key="`bar-${index}`"
        :x="centers[index] - 11"
        :y="yOf(item.receivable)"
        width="22"
        :height="Math.max(0, 320 - yOf(item.receivable))"
        rx="4"
        :fill="index === activeIndex ? '#BEDAFF' : '#E8F3FF'"
      />

      <path :d="receivedArea" fill="url(#receivedFill)" />
      <path :d="receivedLine" fill="none" stroke="#165DFF" stroke-width="2.4" />

      <path
        v-if="useExactMonthly"
        :d="EXPENSE_DASH"
        fill="#FF7D00"
      />
      <path
        v-else
        :d="expenseLine"
        fill="none"
        stroke="#FF7D00"
        stroke-width="2"
        stroke-dasharray="6 5"
      />

      <line
        :x1="activeCenter"
        :x2="activeCenter"
        y1="8"
        y2="320"
        stroke="#94BFFF"
        stroke-width="1.5"
        stroke-dasharray="3 4"
      />
      <circle :cx="activeCenter" :cy="yOf(active.received)" r="5" fill="#165DFF" stroke="#fff" stroke-width="2" />
      <circle :cx="activeCenter" :cy="yOf(active.expense)" r="4" fill="#FF7D00" stroke="#fff" stroke-width="2" />
      <circle
        v-if="mode === 'month' && activeIndex !== series.length - 1"
        :cx="centers[series.length - 1]"
        :cy="yOf(series[series.length - 1].received)"
        r="4"
        fill="#165DFF"
        stroke="#fff"
        stroke-width="2"
      />
    </svg>

    <div class="chart-hits">
      <button
        v-for="(label, index) in categories"
        :key="`hit-${label}`"
        class="chart-hit"
        type="button"
        @mouseenter="onEnter(index)"
      />
    </div>

    <div
      v-for="(label, index) in categories"
      :key="label"
      class="chart-x"
      :class="{ active: index === activeIndex }"
      :style="{ left: `calc(64px + (100% - 84px) * ${centers[index] / 1012})` }"
    >
      {{ label }}
    </div>

    <div class="tooltip" :style="tooltipStyle">
      <h3>{{ titleText() }}</h3>
      <div class="tooltip-row">
        <span class="k"><i style="background:#bedaff"></i>本月应收</span>
        <span class="v num">{{ formatWan(active.receivable) }}</span>
      </div>
      <div class="tooltip-row">
        <span class="k"><i style="background:#165dff"></i>本月实收</span>
        <span class="v num">{{ formatWan(active.received) }} ({{ rateText(active) }})</span>
      </div>
      <div class="tooltip-row">
        <span class="k"><i style="background:#ff7d00"></i>经营支出</span>
        <span class="v num">{{ formatWan(active.expense) }}</span>
      </div>
      <div class="tooltip-row">
        <span class="k"><i style="background:#00b42a"></i>净结余</span>
        <span class="v num">{{ formatWan(active.received - active.expense) }}</span>
      </div>
    </div>
  </div>
</template>

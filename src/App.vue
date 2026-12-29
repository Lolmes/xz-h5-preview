<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import TrendChart from './components/TrendChart.vue'
import brandLogo from './assets/brand-logo.svg'
import iconChart from './assets/icon-chart.svg'
import iconWallet from './assets/icon-wallet.svg'
import iconCard from './assets/icon-card.svg'
import iconAlert from './assets/icon-alert.svg'
import iconSearch from './assets/icon-search.svg'
import iconBell from './assets/icon-bell.svg'
import iconChevron from './assets/icon-chevron.svg'
import iconPlus from './assets/icon-plus.svg'
import iconInfo from './assets/icon-info.svg'
import iconTrend from './assets/icon-trend.svg'
import unreadDot from './assets/unread-dot.svg'
import avatar from './assets/avatar.png'
import sparkline from './assets/sparkline.svg'
import ringChart from './assets/ring-chart.svg'
import alertDotRed from './assets/alert-dot-red.svg'
import alertDotOrange from './assets/alert-dot-orange.svg'
import {
  ALERTS,
  BILLS,
  KPI_BASE,
  PARKS,
  PROJECTS,
  formatYuan,
} from './data/dashboard'

const moduleTab = ref('工作台')
const nav = ref('经营看板')
const viewMode = ref('collect')
const chartMode = ref('month')
const alertFilter = ref('all')
const projectId = ref('all')
const scopeOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const toast = ref('')
const drawer = ref(null)
let toastTimer = 0

const selectedProject = computed(() => PROJECTS.find((item) => item.id === projectId.value) || PROJECTS[0])
const scale = computed(() => (projectId.value === 'all' ? 1 : selectedProject.value.share || 1))

const kpi = computed(() => {
  if (projectId.value === 'all') return KPI_BASE
  const park = PARKS.find((item) => item.id === projectId.value)
  const factor = scale.value
  return {
    received: Math.round(KPI_BASE.received * factor),
    receivedTrend: KPI_BASE.receivedTrend,
    collectRate: park.rate,
    collectTrend: KPI_BASE.collectTrend,
    receivableWan: Number((KPI_BASE.receivableWan * factor).toFixed(1)),
    overdueAmount: Math.round(KPI_BASE.overdueAmount * factor),
    overdueHouseholds: Math.max(1, Math.round(KPI_BASE.overdueHouseholds * factor)),
    owners: Math.max(1, Math.round(KPI_BASE.owners * factor)),
    customers: Math.max(1, Math.round(KPI_BASE.customers * factor)),
    occupancy: park.occupancy,
    leased: park.leased,
    units: Math.round(park.leased / (park.occupancy / 100)),
  }
})

const visibleAlerts = computed(() => {
  if (alertFilter.value === 'all') return ALERTS.filter((item) => item.featured)
  return ALERTS.filter((item) => item.type === alertFilter.value)
})

const visibleBills = computed(() => {
  if (projectId.value === 'all') return BILLS
  return BILLS.filter((item) => item.project === projectId.value)
})

const visibleParks = computed(() => PARKS)

const searchHits = computed(() => {
  const q = searchQuery.value.trim()
  if (!q) return []
  const bills = BILLS.filter((item) => `${item.owner}${item.no}`.includes(q)).map((item) => ({
    id: item.id,
    label: `${item.owner} · ${item.no}`,
  }))
  const alerts = ALERTS.filter((item) => item.title.includes(q)).map((item) => ({
    id: item.id,
    label: item.title,
  }))
  return [...bills, ...alerts].slice(0, 6)
})

const scopeLabel = computed(() => (projectId.value === 'all' ? '4 园区汇总' : selectedProject.value.name))

function showToast(message) {
  toast.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toast.value = ''
  }, 2200)
}

function openDrawer(title, body) {
  drawer.value = { title, body }
}

function closeDrawer() {
  drawer.value = null
}

function selectProject(id) {
  projectId.value = id
  scopeOpen.value = false
  const name = PROJECTS.find((item) => item.id === id)?.name
  showToast(`已切换至 ${name}`)
}

function onNav(label) {
  nav.value = label
  if (label !== '经营看板') showToast(`${label} 为预览入口，当前停留在经营看板`)
  nav.value = '经营看板'
}

function onModule(label) {
  moduleTab.value = label
  if (label !== '工作台') showToast(`${label} 模块为预览入口`)
  moduleTab.value = '工作台'
}

function onKey(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = true
    document.getElementById('global-search')?.focus()
  }
  if (event.key === 'Escape') {
    scopeOpen.value = false
    searchOpen.value = false
    closeDrawer()
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="app-shell" @click="scopeOpen = false; searchOpen = false">
    <aside class="sidebar">
      <div class="brand">
        <img :src="brandLogo" width="32" height="32" alt="高科物业" />
        <div>
          <div class="brand-name">高科物业</div>
          <div class="brand-sub">物业经营系统</div>
        </div>
      </div>
      <div class="sidebar-divider"></div>
      <nav class="nav-list">
        <button class="nav-item active" type="button" @click="onNav('经营看板')">
          <img :src="iconChart" width="16" height="16" alt="" />
          <span>经营看板</span>
        </button>
        <button class="nav-item" type="button" @click="onNav('经营收入')">
          <img :src="iconWallet" width="16" height="16" alt="" />
          <span>经营收入</span>
        </button>
        <button class="nav-item" type="button" @click="onNav('经营支出')">
          <img :src="iconCard" width="16" height="16" alt="" />
          <span>经营支出</span>
        </button>
        <button class="nav-item" type="button" @click="onNav('预警中心')">
          <img :src="iconAlert" width="16" height="16" alt="" />
          <span>预警中心</span>
          <em class="nav-badge">8</em>
        </button>
      </nav>
      <div class="park-card">
        <div class="park-card-top">
          <span class="label">在管项目</span>
          <span class="value">4园区 · 352套</span>
        </div>
        <div class="occupancy-track"><div class="occupancy-fill"></div></div>
        <div class="park-card-meta">
          <div>综合出租率 88.6%</div>
          <div>账期 2026-12</div>
        </div>
      </div>
    </aside>

    <div class="main-col">
      <header class="topbar">
        <div class="topbar-left">
          <div class="module-tabs">
            <button
              v-for="item in ['工作台', '资产', '物业', '经营', '管理']"
              :key="item"
              class="module-tab"
              :class="{ active: item === '工作台' }"
              type="button"
              @click="onModule(item)"
            >
              {{ item }}
            </button>
          </div>
          <div class="v-split"></div>
          <div class="scope-pill" @click.stop>
            <button class="scope-btn" type="button" @click="scopeOpen = !scopeOpen">
              <i class="scope-dot"></i>
              <span>{{ selectedProject.name }}</span>
              <img :src="iconChevron" width="14" height="14" alt="" />
            </button>
            <div v-if="scopeOpen" class="dropdown">
              <button
                v-for="item in PROJECTS"
                :key="item.id"
                type="button"
                :class="{ active: item.id === projectId }"
                @click="selectProject(item.id)"
              >
                {{ item.name }}
              </button>
            </div>
          </div>
        </div>
        <div class="topbar-right">
          <div class="search-box" @click.stop>
            <img :src="iconSearch" width="16" height="16" alt="" />
            <input
              id="global-search"
              v-model="searchQuery"
              placeholder="搜索合同、账单、房源…"
              @focus="searchOpen = true"
            />
            <span class="kbd">⌘K</span>
            <div v-if="searchOpen" class="search-panel">
              <button
                v-for="hit in searchHits"
                :key="hit.id"
                type="button"
                @click="openDrawer('检索结果', hit.label); searchOpen = false"
              >
                {{ hit.label }}
              </button>
              <div v-if="searchQuery && !searchHits.length" class="search-empty">没有匹配的合同、账单或预警</div>
              <div v-if="!searchQuery" class="search-empty">输入合同、账单号或房源关键字</div>
            </div>
          </div>
          <button class="icon-btn" type="button" @click="showToast('有 8 条待关注预警')">
            <img class="bell" :src="iconBell" width="16" height="16" alt="通知" />
            <img class="unread-dot" :src="unreadDot" width="7" height="7" alt="" />
          </button>
          <div class="v-split"></div>
          <button class="user-chip" type="button" @click="showToast('廖经理 · 经营负责人')">
            <img class="avatar" :src="avatar" width="28" height="28" alt="廖经理" />
            <span>廖经理</span>
            <img class="chev" :src="iconChevron" width="14" height="14" alt="" />
          </button>
        </div>
      </header>

      <main class="content">
        <section class="hero-card" :class="{ 'profit-kpis': viewMode === 'profit' }">
          <div class="welcome-bar">
            <div class="greeting-row">
              <h1 class="greeting">上午好，廖经理</h1>
              <p class="greeting-sub">2026年12月28日 · 星期一 · {{ projectId === 'all' ? '4 个经营项目运行中' : `${selectedProject.name} 运行中` }}</p>
            </div>
            <div class="welcome-actions">
              <div class="segmented">
                <button type="button" :class="{ active: viewMode === 'collect' }" @click="viewMode = 'collect'">收缴监控</button>
                <button type="button" :class="{ active: viewMode === 'profit' }" @click="viewMode = 'profit'">板块盈亏</button>
              </div>
              <button class="primary-btn" type="button" @click="openDrawer('发起签约 / 出账', '可在此发起新签合同或生成本月应收账单。当前为静态预览，提交后仅作演示。')">
                <img :src="iconPlus" width="16" height="16" alt="" />
                发起签约 / 出账
              </button>
            </div>
          </div>

          <div v-if="viewMode === 'collect'" class="kpi-row">
            <article class="kpi">
              <div>
                <div class="kpi-label">本月实收总额 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">{{ formatYuan(kpi.received) }}</div>
                <div class="kpi-foot">
                  <span class="trend-pill"><img :src="iconTrend" width="16" height="16" alt="" /><span class="num">+{{ kpi.receivedTrend }}%</span></span>
                  <span class="kpi-note">较上月</span>
                </div>
              </div>
              <img class="sparkline" :src="sparkline" width="118" height="60" alt="" />
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">本月综合收缴率 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">{{ kpi.collectRate }}%</div>
                <div class="kpi-foot">
                  <span class="trend-pill"><img :src="iconTrend" width="16" height="16" alt="" /><span class="num">+{{ kpi.collectTrend }}%</span></span>
                  <span class="kpi-note">应收 ¥{{ kpi.receivableWan }}万</span>
                </div>
              </div>
              <div class="donut-wrap">
                <img class="ring" :src="ringChart" width="54" height="54" alt="" />
                <div class="legend-col">
                  <div class="legend-item"><i style="background:#00b42a"></i>已结清 84%</div>
                  <div class="legend-item"><i style="background:#ff7d00"></i>部分收 8%</div>
                  <div class="legend-item"><i style="background:#f53f3f"></i>已逾期 8%</div>
                </div>
              </div>
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">累计逾期金额 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">{{ formatYuan(kpi.overdueAmount) }}</div>
                <div class="kpi-foot">
                  <span class="soft-pill danger">{{ kpi.overdueHouseholds }} 户</span>
                  <span class="kpi-note">业主 {{ kpi.owners }} · 客户 {{ kpi.customers }}</span>
                </div>
              </div>
              <div class="aging">
                <div class="aging-title">账龄分布</div>
                <div class="aging-bars">
                  <div class="aging-col"><b style="height:38px;background:#f53f3f"></b><span class="num">30d</span></div>
                  <div class="aging-col"><b style="height:28px;background:#ff7d00"></b><span class="num">60d</span></div>
                  <div class="aging-col"><b style="height:20px;background:#bedaff"></b><span class="num">90d</span></div>
                  <div class="aging-col"><b style="height:14px;background:#bedaff"></b><span class="num">180</span></div>
                  <div class="aging-col"><b style="height:9px;background:#f2f3f5"></b><span class="num">180+</span></div>
                </div>
              </div>
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">在管资产出租率 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">{{ kpi.occupancy }}%</div>
                <div class="kpi-foot">
                  <span class="soft-pill info">{{ kpi.leased }} / {{ kpi.units }} 套</span>
                  <span class="kpi-note">{{ projectId === 'all' ? '4 大经营项目' : selectedProject.name }}</span>
                </div>
              </div>
              <div class="occ-bars">
                <div v-for="park in PARKS" :key="park.id" class="occ-row">
                  <span class="name">{{ { gk: '高科', zg: '智谷', sw: '沙文', ql: '青龙' }[park.id] }}</span>
                  <span class="occ-track"><i :style="{ width: `${park.occupancy}%` }"></i></span>
                  <span class="pct num">{{ park.occupancy }}%</span>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="kpi-row">
            <article class="kpi">
              <div>
                <div class="kpi-label">经营总收入 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">¥ 11,011,000</div>
                <div class="kpi-foot"><span class="kpi-note">本年累计 · 4 大经营项目</span></div>
              </div>
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">经营总支出 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">¥ 7,808,782</div>
                <div class="kpi-foot"><span class="kpi-note">成本 ¥4,540,476 · 费用及其他</span></div>
              </div>
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">经营净结余 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">¥ 3,202,218</div>
                <div class="kpi-foot"><span class="soft-pill info">4 大板块全盈利</span></div>
              </div>
            </article>
            <article class="kpi">
              <div>
                <div class="kpi-label">综合利润率 <img :src="iconInfo" width="14" height="14" alt="" /></div>
                <div class="kpi-value num">29.1%</div>
                <div class="kpi-foot"><span class="kpi-note">收入减支出后结余占比</span></div>
              </div>
            </article>
          </div>

          <div class="hero-divider"></div>
          <div class="kpi-divider" style="left: 25%"></div>
          <div class="kpi-divider" style="left: 50%"></div>
          <div class="kpi-divider" style="left: 75%"></div>
        </section>

        <section class="middle-row">
          <article class="panel">
            <div class="panel-head">
              <div class="panel-title">
                <h2>经营收支与收缴趋势</h2>
                <p>含物业板块（业主）与经营板块（客户） · 2026 年度</p>
              </div>
              <div class="panel-tools">
                <div class="chart-legend">
                  <span><i style="background:#165dff"></i>实收金额</span>
                  <span><i style="background:#bedaff"></i>应收金额</span>
                  <span><i style="background:#ff7d00"></i>经营支出</span>
                </div>
                <div class="mini-seg">
                  <button type="button" :class="{ active: chartMode === 'month' }" @click="chartMode = 'month'">按月度</button>
                  <button type="button" :class="{ active: chartMode === 'project' }" @click="chartMode = 'project'">按经营项目</button>
                  <button type="button" :class="{ active: chartMode === 'format' }" @click="chartMode = 'format'">按业态</button>
                </div>
              </div>
            </div>
            <TrendChart :mode="chartMode" :scope-label="scopeLabel" :scale="scale" />
          </article>

          <article class="panel">
            <div class="panel-head">
              <div class="panel-title">
                <h2>待关注预警</h2>
                <span class="count-pill">8</span>
              </div>
              <div class="alert-filters">
                <button type="button" :class="{ active: alertFilter === 'all' }" @click="alertFilter = 'all'">全部</button>
                <button type="button" :class="{ active: alertFilter === 'overdue' }" @click="alertFilter = 'overdue'">逾期</button>
                <button type="button" :class="{ active: alertFilter === 'due' }" @click="alertFilter = 'due'">到期</button>
                <button type="button" :class="{ active: alertFilter === 'maintain' }" @click="alertFilter = 'maintain'">维保</button>
              </div>
            </div>
            <div class="alert-list">
              <div v-for="item in visibleAlerts" :key="item.id" class="alert-row">
                <div class="alert-main">
                  <img :src="item.severity === 'danger' ? alertDotRed : alertDotOrange" width="8" height="15" alt="" />
                  <div>
                    <div class="alert-title-row">
                      <div class="alert-title">{{ item.title }}</div>
                      <span class="role-tag">{{ item.role }}</span>
                    </div>
                    <div class="alert-meta">{{ item.meta }}</div>
                  </div>
                </div>
                <button class="chip-btn" type="button" @click="openDrawer(item.action, `${item.title}。${item.meta}`)">{{ item.action }}</button>
              </div>
            </div>
            <div class="alert-foot">
              <span>4 项逾期 · 2 份合同临期 · 2 项设施异常</span>
              <button class="link-btn" type="button" @click="openDrawer('预警中心', '预警中心汇总逾期、合同临期与设施异常，可在此继续处理。')">预警中心 →</button>
            </div>
          </article>
        </section>

        <section class="bottom-row">
          <article class="panel">
            <div class="panel-head compact">
              <div class="panel-title">
                <h2>四大经营项目</h2>
                <p>本月收缴率与利润结余</p>
              </div>
              <button class="link-btn" type="button" @click="viewMode = 'profit'">板块盈亏 →</button>
            </div>
            <div class="project-grid">
              <article
                v-for="park in visibleParks"
                :key="park.id"
                class="project-card"
                :class="{ dim: projectId !== 'all' && projectId !== park.id }"
              >
                <header>
                  <h3>{{ park.name }}</h3>
                  <span class="status-pill"><i></i>收缴正常</span>
                </header>
                <div class="progress-row">
                  <div class="progress-track">
                    <i :style="{ width: '93.9%', background: park.tone === 'warning' ? '#ff7d00' : '#00b42a' }"></i>
                  </div>
                  <strong class="num">{{ park.rate }}%</strong>
                </div>
                <footer>
                  <span>本月实收 ¥{{ park.received }}万 · 利润率 {{ park.margin }}%</span>
                  <span><span class="leased">在租 {{ park.leased }} 套 · </span><span class="overdue">逾期 {{ park.overdue }} 笔</span></span>
                </footer>
              </article>
            </div>
          </article>

          <article class="panel">
            <div class="panel-head compact" style="border-bottom: 1px solid var(--color-border-1)">
              <div class="panel-title">
                <h2>近期账单</h2>
                <p>最近生成的应收账单</p>
              </div>
              <button class="link-btn" type="button" @click="openDrawer('全部账单', '近期应收账单列表。当前展示最近生成的 4 笔。')">全部账单 →</button>
            </div>
            <div class="bill-list">
              <button
                v-for="bill in visibleBills"
                :key="bill.id"
                class="bill-row"
                type="button"
                @click="openDrawer(bill.owner, `${bill.no} · ${bill.amount} · ${bill.status}`)"
              >
                <div class="bill-info">
                  <strong>{{ bill.owner }}</strong>
                  <span>账单号 {{ bill.no }}</span>
                </div>
                <div class="bill-amount num">{{ bill.amount }}</div>
                <div class="status-tag"><em :class="bill.tone">{{ bill.status }}</em></div>
              </button>
            </div>
          </article>
        </section>
      </main>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
    <div v-if="drawer" class="drawer-mask" @click="closeDrawer"></div>
    <aside v-if="drawer" class="drawer">
      <header>
        <h2>{{ drawer.title }}</h2>
        <button class="ghost-btn" type="button" @click="closeDrawer">关闭</button>
      </header>
      <div class="body">{{ drawer.body }}</div>
      <footer>
        <button class="ghost-btn" type="button" @click="closeDrawer">取消</button>
        <button class="primary-btn" type="button" @click="showToast('已记录本次预览操作'); closeDrawer()">确认</button>
      </footer>
    </aside>
  </div>
</template>

export const PROJECTS = [
  {
    id: 'all',
    name: '全部经营项目（4 园区）',
    short: '4 园区',
  },
  { id: 'gk', name: '高科一号', short: '高科一号', share: 0.383 },
  { id: 'zg', name: '科学城智谷', short: '科学城智谷', share: 0.294 },
  { id: 'sw', name: '沙文园区', short: '沙文园区', share: 0.188 },
  { id: 'ql', name: '青龙花园', short: '青龙花园', share: 0.135 },
]

export const PARKS = [
  {
    id: 'gk',
    name: '高科一号',
    rate: 95.2,
    received: 186.4,
    margin: 34.2,
    leased: 94,
    overdue: 2,
    occupancy: 94,
    tone: 'success',
  },
  {
    id: 'zg',
    name: '科学城智谷',
    rate: 93.8,
    received: 142.8,
    margin: 31.6,
    leased: 86,
    overdue: 3,
    occupancy: 91,
    tone: 'success',
  },
  {
    id: 'sw',
    name: '沙文园区',
    rate: 86.5,
    received: 91.2,
    margin: 24.8,
    leased: 74,
    overdue: 5,
    occupancy: 86,
    tone: 'warning',
  },
  {
    id: 'ql',
    name: '青龙花园',
    rate: 91.4,
    received: 65.8,
    margin: 28.5,
    leased: 58,
    overdue: 4,
    occupancy: 83,
    tone: 'success',
  },
]

export const MONTHLY = {
  receivable: [330, 345, 370, 390, 380, 420, 430, 440, 465, 485, 512, 525],
  received: [295.0, 320.0, 345.0, 365.0, 355.0, 395.0, 405.0, 420.0, 445.0, 465.0, 476.8, 487.5],
  expense: [130.8, 144.9, 150.0, 160.0, 157.5, 169.9, 165.0, 172.4, 167.6, 170.0, 168.4, 176.8],
}

export const PROJECT_TREND = [
  { name: '高科一号', receivable: 196.0, received: 186.4, expense: 58.2 },
  { name: '科学城智谷', receivable: 152.2, received: 142.8, expense: 46.8 },
  { name: '沙文园区', receivable: 105.4, received: 91.2, expense: 38.6 },
  { name: '青龙花园', receivable: 72.0, received: 65.8, expense: 24.8 },
]

export const FORMAT_TREND = [
  { name: '写字楼', receivable: 248.6, received: 232.4, expense: 72.1 },
  { name: '商业', receivable: 146.8, received: 132.5, expense: 48.6 },
  { name: '公寓', receivable: 86.4, received: 78.2, expense: 29.4 },
  { name: '车位及其他', receivable: 30.2, received: 33.7, expense: 18.3 },
]

export const ALERTS = [
  {
    id: 'a1',
    type: 'overdue',
    severity: 'danger',
    title: '高科一号 B座302 物业费逾期 18 天',
    meta: '应缴 ¥42,600 · 滞纳金按日万分之五计息',
    role: '业主',
    action: '发催缴函',
    featured: true,
  },
  {
    id: 'a2',
    type: 'due',
    severity: 'warning',
    title: '科学城智谷 停车运营部合同 12 天到期',
    meta: '经营合同 · 年租金 ¥36.0万 · 待发起续签',
    role: '业主',
    action: '去续签',
    featured: true,
  },
  {
    id: 'a3',
    type: 'maintain',
    severity: 'danger',
    title: '沙文园区 2#配电房 水电抄表异常',
    meta: '本月读数环比 +186% · 需现场复核表底',
    role: '业主',
    action: '核查',
    featured: true,
  },
  {
    id: 'a4',
    type: 'maintain',
    severity: 'warning',
    title: '青龙花园 A1-405 装修申报待验收',
    meta: '施工许可证已上传 · 押金 ¥5,000 待核退',
    role: '业主',
    action: '审核',
    featured: true,
  },
  {
    id: 'a5',
    type: 'maintain',
    severity: 'warning',
    title: '高科一号 3#电梯 季度维保工单超时',
    meta: '超预期 6 小时 · 维保商：迅达机电',
    role: '业主',
    action: '催办',
    featured: true,
  },
  {
    id: 'a6',
    type: 'overdue',
    severity: 'danger',
    title: '科学城智谷 A座1208 租金逾期 9 天',
    meta: '应缴 ¥28,400 · 客户已读未缴',
    role: '客户',
    action: '发催缴函',
    featured: false,
  },
  {
    id: 'a7',
    type: 'overdue',
    severity: 'warning',
    title: '沙文园区 C栋 物业费逾期 6 天',
    meta: '应缴 ¥6,800 · 已电话提醒 1 次',
    role: '业主',
    action: '发催缴函',
    featured: false,
  },
  {
    id: 'a8',
    type: 'due',
    severity: 'warning',
    title: '高科一号 餐饮铺位合同 8 天到期',
    meta: '经营合同 · 年租金 ¥18.6万 · 待确认续签意向',
    role: '客户',
    action: '去续签',
    featured: false,
  },
]

export const BILLS = [
  { id: 'b1', owner: '赵先生', no: 'BI202611130001', amount: '¥ 1,280.00', status: '已支付', tone: 'success', project: 'gk' },
  { id: 'b2', owner: '孙女士', no: 'BI202611130002', amount: '¥ 680.50', status: '待支付', tone: 'warning', project: 'zg' },
  { id: 'b3', owner: 'XX 餐饮公司', no: 'BI202611120003', amount: '¥ 5,680.00', status: '已支付', tone: 'success', project: 'sw' },
  { id: 'b4', owner: '周先生', no: 'BI202611120004', amount: '¥ 2,380.00', status: '已逾期', tone: 'danger', project: 'ql' },
]

export const KPI_BASE = {
  received: 4862500,
  receivedTrend: 8.4,
  collectRate: 92.4,
  collectTrend: 2.1,
  receivableWan: 526.2,
  overdueAmount: 398400,
  overdueHouseholds: 14,
  owners: 9,
  customers: 5,
  occupancy: 88.6,
  leased: 312,
  units: 352,
}

export function formatYuan(value) {
  return `¥ ${Math.round(value).toLocaleString('en-US')}`
}

export function formatWan(value) {
  return `¥ ${value.toFixed(1)} 万`
}

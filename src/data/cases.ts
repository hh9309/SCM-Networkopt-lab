import { SupplyChainCase } from '../types/supplyChain';

export const SUPPLY_CHAIN_CASES: SupplyChainCase[] = [
  {
    id: 'auto-ev',
    industry: '汽车制造',
    title: '新能源汽车三电与整车五级协同网络',
    subtitle: '长三角 · 珠三角 · 成渝多基地生产与区域配件分拨',
    description:
      '涵盖动力电池、电驱总成与车身冲压供应商，联动华东、华南与西南整车总装厂，经由区域配送中心（RDC）与区域配件仓直达全国核心城市交付中心。重点解决长距离干线运费高、电池包温控仓储固定成本高及突发断供缓冲问题。',
    unitName: '套',
    serviceLevelTarget: 0.96,
    demandStdDevRatio: 0.16,
    keyChallenge: '平衡区域RDC固定建设成本与高货值三电部件干线运输成本，防范单一基地断供风险。',
    nodes: [
      { id: 's1', code: 'S1', name: '宁德电芯基地', tier: 'supplier', region: '华东', x: 95, y: 120, capacity: 4200, demand: 0, supply: 4200, fixedCost: 0, unitProcCost: 1150, holdingRate: 18, leadTimeDays: 3, safetyStockDays: 4, isCandidate: false, isOpen: true, disrupted: false },
      { id: 's2', code: 'S2', name: '苏州电驱总成', tier: 'supplier', region: '华东', x: 95, y: 280, capacity: 3800, demand: 0, supply: 3800, fixedCost: 0, unitProcCost: 980, holdingRate: 15, leadTimeDays: 2, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },
      { id: 's3', code: 'S3', name: '惠州车身冲压', tier: 'supplier', region: '华南', x: 95, y: 440, capacity: 3600, demand: 0, supply: 3600, fixedCost: 0, unitProcCost: 890, holdingRate: 12, leadTimeDays: 3, safetyStockDays: 4, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'p1', code: 'P1', name: '上海临港总装厂', tier: 'plant', region: '华东', x: 300, y: 140, capacity: 4500, demand: 0, supply: 0, fixedCost: 260, unitProcCost: 420, holdingRate: 24, leadTimeDays: 2, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'p2', code: 'P2', name: '深圳坪山制造基地', tier: 'plant', region: '华南', x: 300, y: 310, capacity: 4000, demand: 0, supply: 0, fixedCost: 240, unitProcCost: 405, holdingRate: 22, leadTimeDays: 2, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'p3', code: 'P3', name: '成都经开区工厂', tier: 'plant', region: '西南', x: 300, y: 460, capacity: 3200, demand: 0, supply: 0, fixedCost: 195, unitProcCost: 390, holdingRate: 20, leadTimeDays: 3, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'r1', code: 'RDC1', name: '华东无锡中心仓', tier: 'rdc', region: '华东', x: 525, y: 110, capacity: 3800, demand: 0, supply: 0, fixedCost: 145, unitProcCost: 95, holdingRate: 16, leadTimeDays: 1.5, safetyStockDays: 5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'r2', code: 'RDC2', name: '华中武汉枢纽仓', tier: 'rdc', region: '华中', x: 525, y: 270, capacity: 3500, demand: 0, supply: 0, fixedCost: 120, unitProcCost: 85, holdingRate: 14, leadTimeDays: 1.5, safetyStockDays: 5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'r3', code: 'RDC3', name: '华南佛山分拨中心', tier: 'rdc', region: '华南', x: 525, y: 430, capacity: 3400, demand: 0, supply: 0, fixedCost: 135, unitProcCost: 90, holdingRate: 15, leadTimeDays: 1.5, safetyStockDays: 5, isCandidate: true, isOpen: false, disrupted: false },

      { id: 'w1', code: 'W1', name: '天津空港备件库', tier: 'warehouse', region: '华北', x: 725, y: 130, capacity: 2800, demand: 0, supply: 0, fixedCost: 85, unitProcCost: 60, holdingRate: 12, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'w2', code: 'W2', name: '郑州中转前置仓', tier: 'warehouse', region: '华中', x: 725, y: 280, capacity: 2600, demand: 0, supply: 0, fixedCost: 75, unitProcCost: 55, holdingRate: 11, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'w3', code: 'W3', name: '重庆两江前置仓', tier: 'warehouse', region: '西南', x: 725, y: 440, capacity: 2600, demand: 0, supply: 0, fixedCost: 78, unitProcCost: 58, holdingRate: 11, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'c1', code: 'C1', name: '京津冀交付中心', tier: 'customer', region: '华北', x: 910, y: 90, capacity: 9999, demand: 1850, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'c2', code: 'C2', name: '沪杭宁城市群', tier: 'customer', region: '华东', x: 910, y: 205, capacity: 9999, demand: 2450, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'c3', code: 'C3', name: '广深莞交付中心', tier: 'customer', region: '华南', x: 910, y: 330, capacity: 9999, demand: 2100, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'c4', code: 'C4', name: '成渝双城终端群', tier: 'customer', region: '西南', x: 910, y: 455, capacity: 9999, demand: 1600, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 'e1', source: 's1', target: 'p1', mode: 'road', distanceKm: 640, unitCostPerKm: 0.28, capacity: 2800, transitDays: 1.5, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e2', source: 's1', target: 'p2', mode: 'sea_air', distanceKm: 820, unitCostPerKm: 0.22, capacity: 2400, transitDays: 2.2, disrupted: false, co2PerUnitKm: 0.09 },
      { id: 'e3', source: 's2', target: 'p1', mode: 'road', distanceKm: 110, unitCostPerKm: 0.30, capacity: 2600, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e4', source: 's2', target: 'p3', mode: 'rail', distanceKm: 1850, unitCostPerKm: 0.16, capacity: 2200, transitDays: 3.0, disrupted: false, co2PerUnitKm: 0.05 },
      { id: 'e5', source: 's3', target: 'p2', mode: 'road', distanceKm: 85, unitCostPerKm: 0.32, capacity: 2500, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.15 },
      { id: 'e6', source: 's3', target: 'p3', mode: 'rail', distanceKm: 1520, unitCostPerKm: 0.17, capacity: 2000, transitDays: 2.8, disrupted: false, co2PerUnitKm: 0.05 },

      { id: 'e7', source: 'p1', target: 'r1', mode: 'road', distanceKm: 145, unitCostPerKm: 0.32, capacity: 3600, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.15 },
      { id: 'e8', source: 'p1', target: 'r2', mode: 'rail', distanceKm: 820, unitCostPerKm: 0.18, capacity: 2600, transitDays: 1.8, disrupted: false, co2PerUnitKm: 0.06 },
      { id: 'e9', source: 'p2', target: 'r2', mode: 'rail', distanceKm: 1080, unitCostPerKm: 0.18, capacity: 2400, transitDays: 2.0, disrupted: false, co2PerUnitKm: 0.06 },
      { id: 'e10', source: 'p2', target: 'r3', mode: 'road', distanceKm: 135, unitCostPerKm: 0.31, capacity: 3200, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.15 },
      { id: 'e11', source: 'p3', target: 'r2', mode: 'rail', distanceKm: 1150, unitCostPerKm: 0.17, capacity: 2200, transitDays: 2.2, disrupted: false, co2PerUnitKm: 0.06 },
      { id: 'e12', source: 'p3', target: 'w3', mode: 'road', distanceKm: 310, unitCostPerKm: 0.29, capacity: 2400, transitDays: 0.8, disrupted: false, co2PerUnitKm: 0.14 },

      { id: 'e13', source: 'r1', target: 'w1', mode: 'rail', distanceKm: 1050, unitCostPerKm: 0.16, capacity: 2500, transitDays: 2.0, disrupted: false, co2PerUnitKm: 0.05 },
      { id: 'e14', source: 'r1', target: 'w2', mode: 'road', distanceKm: 820, unitCostPerKm: 0.26, capacity: 2200, transitDays: 1.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e15', source: 'r1', target: 'c2', mode: 'road', distanceKm: 165, unitCostPerKm: 0.33, capacity: 2800, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.15 },
      { id: 'e16', source: 'r2', target: 'w1', mode: 'rail', distanceKm: 1120, unitCostPerKm: 0.17, capacity: 2100, transitDays: 2.2, disrupted: false, co2PerUnitKm: 0.05 },
      { id: 'e17', source: 'r2', target: 'w2', mode: 'road', distanceKm: 520, unitCostPerKm: 0.27, capacity: 2400, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e18', source: 'r2', target: 'w3', mode: 'road', distanceKm: 860, unitCostPerKm: 0.27, capacity: 1800, transitDays: 1.5, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e19', source: 'r2', target: 'c3', mode: 'road', distanceKm: 980, unitCostPerKm: 0.28, capacity: 2200, transitDays: 1.6, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e20', source: 'r3', target: 'c3', mode: 'road', distanceKm: 65, unitCostPerKm: 0.34, capacity: 3000, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.15 },

      { id: 'e21', source: 'w1', target: 'c1', mode: 'road', distanceKm: 135, unitCostPerKm: 0.32, capacity: 2600, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e22', source: 'w2', target: 'c1', mode: 'road', distanceKm: 690, unitCostPerKm: 0.27, capacity: 2000, transitDays: 1.2, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e23', source: 'w2', target: 'c2', mode: 'road', distanceKm: 840, unitCostPerKm: 0.26, capacity: 2000, transitDays: 1.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e24', source: 'w3', target: 'c4', mode: 'road', distanceKm: 110, unitCostPerKm: 0.30, capacity: 2400, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'e25', source: 'p2', target: 'c3', mode: 'road', distanceKm: 95, unitCostPerKm: 0.35, capacity: 1400, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.16 },
    ],
  },
  {
    id: 'electronics',
    industry: '消费电子',
    title: '消费电子与智能终端敏捷交付网络',
    subtitle: '芯片封测 · SMT总装 · 航空/陆运多式联运分拨',
    description:
      '针对高迭代速率、高货值与季节性脉冲明显的消费电子产品（笔记本/智能手机模组），整合芯片封装与显示面板上游资源，在郑州、深圳、成都布局组装厂，优化高时效分拨中心与城市前置仓配置。',
    unitName: '千台',
    serviceLevelTarget: 0.98,
    demandStdDevRatio: 0.22,
    keyChallenge: '高货值库存资金占用极大，需通过RDC风险池化效应压缩安全库存同时保证48小时达。',
    nodes: [
      { id: 'es1', code: 'S1', name: '上海晶圆封测厂', tier: 'supplier', region: '华东', x: 95, y: 140, capacity: 5000, demand: 0, supply: 5000, fixedCost: 0, unitProcCost: 620, holdingRate: 26, leadTimeDays: 2, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'es2', code: 'S2', name: '京东方成都面板', tier: 'supplier', region: '西南', x: 95, y: 310, capacity: 4500, demand: 0, supply: 4500, fixedCost: 0, unitProcCost: 540, holdingRate: 22, leadTimeDays: 2.5, safetyStockDays: 4, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'es3', code: 'S3', name: '东莞精密结构件', tier: 'supplier', region: '华南', x: 95, y: 460, capacity: 4800, demand: 0, supply: 4800, fixedCost: 0, unitProcCost: 310, holdingRate: 14, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'ep1', code: 'P1', name: '郑州航空港组装厂', tier: 'plant', region: '华中', x: 300, y: 150, capacity: 5200, demand: 0, supply: 0, fixedCost: 210, unitProcCost: 260, holdingRate: 28, leadTimeDays: 1.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'ep2', code: 'P2', name: '深圳龙华智造园', tier: 'plant', region: '华南', x: 300, y: 380, capacity: 4800, demand: 0, supply: 0, fixedCost: 235, unitProcCost: 275, holdingRate: 30, leadTimeDays: 1.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'er1', code: 'RDC1', name: '北京亦庄枢纽RDC', tier: 'rdc', region: '华北', x: 520, y: 110, capacity: 3600, demand: 0, supply: 0, fixedCost: 130, unitProcCost: 70, holdingRate: 22, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'er2', code: 'RDC2', name: '昆山保税分拨中心', tier: 'rdc', region: '华东', x: 520, y: 270, capacity: 4200, demand: 0, supply: 0, fixedCost: 140, unitProcCost: 75, holdingRate: 23, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'er3', code: 'RDC3', name: '广州白云空运枢纽', tier: 'rdc', region: '华南', x: 520, y: 440, capacity: 3800, demand: 0, supply: 0, fixedCost: 135, unitProcCost: 72, holdingRate: 22, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: false, disrupted: false },

      { id: 'ew1', code: 'W1', name: '沈阳东北区域仓', tier: 'warehouse', region: '华北', x: 720, y: 120, capacity: 2200, demand: 0, supply: 0, fixedCost: 65, unitProcCost: 48, holdingRate: 16, leadTimeDays: 0.8, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'ew2', code: 'W2', name: '杭州电商前置仓', tier: 'warehouse', region: '华东', x: 720, y: 280, capacity: 3000, demand: 0, supply: 0, fixedCost: 78, unitProcCost: 52, holdingRate: 18, leadTimeDays: 0.6, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'ew3', code: 'W3', name: '西安西北中转仓', tier: 'warehouse', region: '西南', x: 720, y: 440, capacity: 2400, demand: 0, supply: 0, fixedCost: 62, unitProcCost: 46, holdingRate: 15, leadTimeDays: 0.8, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'ec1', code: 'C1', name: '华北核心渠道群', tier: 'customer', region: '华北', x: 910, y: 100, capacity: 9999, demand: 2100, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.4, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'ec2', code: 'C2', name: '长三角零售终端', tier: 'customer', region: '华东', x: 910, y: 230, capacity: 9999, demand: 2950, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.4, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'ec3', code: 'C3', name: '珠三角线下旗舰', tier: 'customer', region: '华南', x: 910, y: 360, capacity: 9999, demand: 2250, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.4, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'ec4', code: 'C4', name: '中西部省会市场', tier: 'customer', region: '西南', x: 910, y: 475, capacity: 9999, demand: 1500, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.4, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 'ee1', source: 'es1', target: 'ep1', mode: 'sea_air', distanceKm: 920, unitCostPerKm: 0.24, capacity: 3200, transitDays: 0.8, disrupted: false, co2PerUnitKm: 0.28 },
      { id: 'ee2', source: 'es1', target: 'ep2', mode: 'sea_air', distanceKm: 1380, unitCostPerKm: 0.22, capacity: 2800, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.28 },
      { id: 'ee3', source: 'es2', target: 'ep1', mode: 'rail', distanceKm: 1180, unitCostPerKm: 0.14, capacity: 3000, transitDays: 1.8, disrupted: false, co2PerUnitKm: 0.05 },
      { id: 'ee4', source: 'es2', target: 'ep2', mode: 'road', distanceKm: 1560, unitCostPerKm: 0.20, capacity: 2500, transitDays: 2.2, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee5', source: 'es3', target: 'ep1', mode: 'road', distanceKm: 1450, unitCostPerKm: 0.18, capacity: 2600, transitDays: 2.0, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee6', source: 'es3', target: 'ep2', mode: 'road', distanceKm: 65, unitCostPerKm: 0.28, capacity: 3600, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.14 },

      { id: 'ee7', source: 'ep1', target: 'er1', mode: 'road', distanceKm: 690, unitCostPerKm: 0.21, capacity: 3200, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee8', source: 'ep1', target: 'er2', mode: 'rail', distanceKm: 880, unitCostPerKm: 0.15, capacity: 3200, transitDays: 1.4, disrupted: false, co2PerUnitKm: 0.05 },
      { id: 'ee9', source: 'ep1', target: 'ew3', mode: 'road', distanceKm: 480, unitCostPerKm: 0.22, capacity: 2200, transitDays: 0.8, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee10', source: 'ep2', target: 'er2', mode: 'sea_air', distanceKm: 1350, unitCostPerKm: 0.22, capacity: 2800, transitDays: 0.9, disrupted: false, co2PerUnitKm: 0.26 },
      { id: 'ee11', source: 'ep2', target: 'er3', mode: 'road', distanceKm: 120, unitCostPerKm: 0.25, capacity: 3400, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee12', source: 'ep2', target: 'ec3', mode: 'road', distanceKm: 80, unitCostPerKm: 0.30, capacity: 1600, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.14 },

      { id: 'ee13', source: 'er1', target: 'ew1', mode: 'road', distanceKm: 680, unitCostPerKm: 0.21, capacity: 2200, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee14', source: 'er1', target: 'ec1', mode: 'road', distanceKm: 45, unitCostPerKm: 0.30, capacity: 2800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee15', source: 'er2', target: 'ew2', mode: 'road', distanceKm: 165, unitCostPerKm: 0.26, capacity: 3000, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee16', source: 'er2', target: 'ec2', mode: 'road', distanceKm: 90, unitCostPerKm: 0.28, capacity: 2600, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee17', source: 'er3', target: 'ec3', mode: 'road', distanceKm: 55, unitCostPerKm: 0.29, capacity: 3000, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee18', source: 'er3', target: 'ew3', mode: 'sea_air', distanceKm: 1450, unitCostPerKm: 0.20, capacity: 2000, transitDays: 0.9, disrupted: false, co2PerUnitKm: 0.25 },

      { id: 'ee19', source: 'ew1', target: 'ec1', mode: 'road', distanceKm: 690, unitCostPerKm: 0.22, capacity: 1800, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'ee20', source: 'ew2', target: 'ec2', mode: 'road', distanceKm: 145, unitCostPerKm: 0.26, capacity: 2600, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'ee21', source: 'ew3', target: 'ec4', mode: 'road', distanceKm: 320, unitCostPerKm: 0.24, capacity: 2200, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.14 },
    ],
  },
  {
    id: 'retail-fmcg',
    industry: '新零售快消',
    title: '全渠道快消商超与即时零售仓配网络',
    subtitle: '高频补货 · 中心仓+城市前置仓两级协同',
    description:
      '面向高频刚需快消品，打通联合工厂直供、区域中心大仓（RDC）、城市网格前置仓与大型商超门店，解决末梢高频小批量补货带来的配送路径碎片化与仓库爆仓瓶颈。',
    unitName: '百箱',
    serviceLevelTarget: 0.95,
    demandStdDevRatio: 0.18,
    keyChallenge: '如何在高密度城市订单下优化前置仓选址数量，并降低末梢车辆调度空驶率。',
    nodes: [
      { id: 'rs1', code: 'S1', name: '太仓日化原料港', tier: 'supplier', region: '华东', x: 95, y: 150, capacity: 6000, demand: 0, supply: 6000, fixedCost: 0, unitProcCost: 140, holdingRate: 6, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'rs2', code: 'S2', name: '廊坊包材产业园', tier: 'supplier', region: '华北', x: 95, y: 310, capacity: 4500, demand: 0, supply: 4500, fixedCost: 0, unitProcCost: 95, holdingRate: 4, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'rs3', code: 'S3', name: '佛山日化产业带', tier: 'supplier', region: '华南', x: 95, y: 460, capacity: 5200, demand: 0, supply: 5200, fixedCost: 0, unitProcCost: 130, holdingRate: 5, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'rp1', code: 'P1', name: '昆山智能灌装厂', tier: 'plant', region: '华东', x: 295, y: 150, capacity: 5800, demand: 0, supply: 0, fixedCost: 135, unitProcCost: 82, holdingRate: 7, leadTimeDays: 1.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rp2', code: 'P2', name: '天津武清日化厂', tier: 'plant', region: '华北', x: 295, y: 310, capacity: 4200, demand: 0, supply: 0, fixedCost: 110, unitProcCost: 78, holdingRate: 6, leadTimeDays: 1.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rp3', code: 'P3', name: '广州从化生产基地', tier: 'plant', region: '华南', x: 295, y: 460, capacity: 4800, demand: 0, supply: 0, fixedCost: 120, unitProcCost: 80, holdingRate: 6, leadTimeDays: 1.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'rr1', code: 'RDC1', name: '嘉兴华东中心仓', tier: 'rdc', region: '华东', x: 515, y: 130, capacity: 4800, demand: 0, supply: 0, fixedCost: 92, unitProcCost: 34, holdingRate: 5, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rr2', code: 'RDC2', name: '武汉华中区域仓', tier: 'rdc', region: '华中', x: 515, y: 290, capacity: 4000, demand: 0, supply: 0, fixedCost: 78, unitProcCost: 30, holdingRate: 4.5, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rr3', code: 'RDC3', name: '东莞华南分拨仓', tier: 'rdc', region: '华南', x: 515, y: 450, capacity: 4400, demand: 0, supply: 0, fixedCost: 86, unitProcCost: 32, holdingRate: 5, leadTimeDays: 1, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'rw1', code: 'W1', name: '北京朝阳前置仓', tier: 'warehouse', region: '华北', x: 720, y: 100, capacity: 3200, demand: 0, supply: 0, fixedCost: 58, unitProcCost: 22, holdingRate: 4, leadTimeDays: 0.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rw2', code: 'W2', name: '上海浦东网格仓', tier: 'warehouse', region: '华东', x: 720, y: 230, capacity: 3800, demand: 0, supply: 0, fixedCost: 65, unitProcCost: 24, holdingRate: 4.5, leadTimeDays: 0.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'rw3', code: 'W3', name: '长沙中转分发仓', tier: 'warehouse', region: '华中', x: 720, y: 360, capacity: 2800, demand: 0, supply: 0, fixedCost: 48, unitProcCost: 20, holdingRate: 4, leadTimeDays: 0.6, safetyStockDays: 2, isCandidate: true, isOpen: false, disrupted: false },
      { id: 'rw4', code: 'W4', name: '深圳宝安即时仓', tier: 'warehouse', region: '华南', x: 720, y: 480, capacity: 3200, demand: 0, supply: 0, fixedCost: 60, unitProcCost: 23, holdingRate: 4.2, leadTimeDays: 0.5, safetyStockDays: 2, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'rc1', code: 'C1', name: '北京商超便利集群', tier: 'customer', region: '华北', x: 910, y: 95, capacity: 9999, demand: 2500, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'rc2', code: 'C2', name: '沪杭即时零售集群', tier: 'customer', region: '华东', x: 910, y: 220, capacity: 9999, demand: 3300, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'rc3', code: 'C3', name: '鄂湘赣区域门店群', tier: 'customer', region: '华中', x: 910, y: 345, capacity: 9999, demand: 2100, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.3, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'rc4', code: 'C4', name: '广深港全渠道门店', tier: 'customer', region: '华南', x: 910, y: 470, capacity: 9999, demand: 2700, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 're1', source: 'rs1', target: 'rp1', mode: 'road', distanceKm: 75, unitCostPerKm: 0.18, capacity: 5000, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're2', source: 'rs1', target: 'rp2', mode: 'sea_air', distanceKm: 1080, unitCostPerKm: 0.11, capacity: 2500, transitDays: 2.0, disrupted: false, co2PerUnitKm: 0.04 },
      { id: 're3', source: 'rs2', target: 'rp2', mode: 'road', distanceKm: 115, unitCostPerKm: 0.17, capacity: 3800, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're4', source: 'rs2', target: 'rp1', mode: 'rail', distanceKm: 1120, unitCostPerKm: 0.10, capacity: 2200, transitDays: 1.8, disrupted: false, co2PerUnitKm: 0.03 },
      { id: 're5', source: 'rs3', target: 'rp3', mode: 'road', distanceKm: 95, unitCostPerKm: 0.18, capacity: 4500, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.08 },

      { id: 're6', source: 'rp1', target: 'rr1', mode: 'road', distanceKm: 115, unitCostPerKm: 0.18, capacity: 4600, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're7', source: 'rp1', target: 'rr2', mode: 'rail', distanceKm: 820, unitCostPerKm: 0.11, capacity: 2600, transitDays: 1.5, disrupted: false, co2PerUnitKm: 0.03 },
      { id: 're8', source: 'rp2', target: 'rw1', mode: 'road', distanceKm: 130, unitCostPerKm: 0.19, capacity: 3200, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're9', source: 'rp2', target: 'rr2', mode: 'rail', distanceKm: 1150, unitCostPerKm: 0.11, capacity: 2400, transitDays: 1.8, disrupted: false, co2PerUnitKm: 0.03 },
      { id: 're10', source: 'rp3', target: 'rr3', mode: 'road', distanceKm: 105, unitCostPerKm: 0.18, capacity: 4400, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're11', source: 'rp3', target: 'rr2', mode: 'rail', distanceKm: 980, unitCostPerKm: 0.11, capacity: 2200, transitDays: 1.6, disrupted: false, co2PerUnitKm: 0.03 },

      { id: 're12', source: 'rr1', target: 'rw2', mode: 'road', distanceKm: 95, unitCostPerKm: 0.19, capacity: 3800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're13', source: 'rr1', target: 'rw1', mode: 'rail', distanceKm: 1240, unitCostPerKm: 0.10, capacity: 2200, transitDays: 1.9, disrupted: false, co2PerUnitKm: 0.03 },
      { id: 're14', source: 'rr2', target: 'rw3', mode: 'road', distanceKm: 340, unitCostPerKm: 0.17, capacity: 2600, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're15', source: 'rr2', target: 'rc3', mode: 'road', distanceKm: 280, unitCostPerKm: 0.20, capacity: 2400, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.09 },
      { id: 're16', source: 'rr3', target: 'rw4', mode: 'road', distanceKm: 75, unitCostPerKm: 0.19, capacity: 3200, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.08 },
      { id: 're17', source: 'rr3', target: 'rw3', mode: 'road', distanceKm: 680, unitCostPerKm: 0.16, capacity: 2000, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.08 },

      { id: 're18', source: 'rw1', target: 'rc1', mode: 'road', distanceKm: 35, unitCostPerKm: 0.24, capacity: 3200, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.09 },
      { id: 're19', source: 'rw2', target: 'rc2', mode: 'road', distanceKm: 40, unitCostPerKm: 0.24, capacity: 3800, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.09 },
      { id: 're20', source: 'rw3', target: 'rc3', mode: 'road', distanceKm: 180, unitCostPerKm: 0.20, capacity: 2600, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.09 },
      { id: 're21', source: 'rw4', target: 'rc4', mode: 'road', distanceKm: 45, unitCostPerKm: 0.24, capacity: 3200, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.09 },
    ],
  },
  {
    id: 'pharma-cold',
    industry: '医药冷链',
    title: '生物制剂与GMP全程温控医药直配网络',
    subtitle: '2–8℃全程验证 · 99.2%高服务水平约束',
    description:
      '聚焦疫苗、单抗等高敏生物医药，严格遵守GMP合规验证与2–8℃冷链时效约束，连接生物原料基地、无菌灌装工厂、合规冷链枢纽与省级医院药房配送点。',
    unitName: '冷链箱',
    serviceLevelTarget: 0.99,
    demandStdDevRatio: 0.12,
    keyChallenge: '极高的缺货惩罚与冷链断链风险，要求极高的服务水平（≥99%）与紧凑直达路径。',
    nodes: [
      { id: 'ps1', code: 'S1', name: '上海张江生物原料', tier: 'supplier', region: '华东', x: 95, y: 170, capacity: 2800, demand: 0, supply: 2800, fixedCost: 0, unitProcCost: 920, holdingRate: 34, leadTimeDays: 1.5, safetyStockDays: 5, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'ps2', code: 'S2', name: '北京大兴试剂中心', tier: 'supplier', region: '华北', x: 95, y: 390, capacity: 2400, demand: 0, supply: 2400, fixedCost: 0, unitProcCost: 880, holdingRate: 32, leadTimeDays: 1.5, safetyStockDays: 5, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'pp1', code: 'P1', name: '苏州工业园GMP厂', tier: 'plant', region: '华东', x: 295, y: 170, capacity: 2800, demand: 0, supply: 0, fixedCost: 280, unitProcCost: 480, holdingRate: 38, leadTimeDays: 2, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'pp2', code: 'P2', name: '武汉光谷生物制药', tier: 'plant', region: '华中', x: 295, y: 390, capacity: 2600, demand: 0, supply: 0, fixedCost: 245, unitProcCost: 460, holdingRate: 36, leadTimeDays: 2, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'pr1', code: 'RDC1', name: '上海虹桥冷链枢纽', tier: 'rdc', region: '华东', x: 515, y: 120, capacity: 2500, demand: 0, supply: 0, fixedCost: 165, unitProcCost: 120, holdingRate: 28, leadTimeDays: 0.8, safetyStockDays: 5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'pr2', code: 'RDC2', name: '北京顺义温控RDC', tier: 'rdc', region: '华北', x: 515, y: 280, capacity: 2200, demand: 0, supply: 0, fixedCost: 155, unitProcCost: 115, holdingRate: 26, leadTimeDays: 0.8, safetyStockDays: 5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'pr3', code: 'RDC3', name: '广州黄埔GMP冷库', tier: 'rdc', region: '华南', x: 515, y: 440, capacity: 2200, demand: 0, supply: 0, fixedCost: 150, unitProcCost: 112, holdingRate: 26, leadTimeDays: 0.8, safetyStockDays: 5, isCandidate: true, isOpen: false, disrupted: false },

      { id: 'pw1', code: 'W1', name: '杭州省级医药冷库', tier: 'warehouse', region: '华东', x: 720, y: 140, capacity: 1600, demand: 0, supply: 0, fixedCost: 82, unitProcCost: 70, holdingRate: 22, leadTimeDays: 0.5, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'pw2', code: 'W2', name: '成都高新冷链前置库', tier: 'warehouse', region: '西南', x: 720, y: 310, capacity: 1500, demand: 0, supply: 0, fixedCost: 78, unitProcCost: 68, holdingRate: 20, leadTimeDays: 0.6, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'pw3', code: 'W3', name: '深圳南山医药物流库', tier: 'warehouse', region: '华南', x: 720, y: 460, capacity: 1600, demand: 0, supply: 0, fixedCost: 85, unitProcCost: 72, holdingRate: 22, leadTimeDays: 0.5, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'pc1', code: 'C1', name: '京津冀三甲医院群', tier: 'customer', region: '华北', x: 910, y: 105, capacity: 9999, demand: 1050, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.3, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'pc2', code: 'C2', name: '江浙沪临床医学中心', tier: 'customer', region: '华东', x: 910, y: 235, capacity: 9999, demand: 1350, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.3, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'pc3', code: 'C3', name: '成渝西南医疗中心', tier: 'customer', region: '西南', x: 910, y: 365, capacity: 9999, demand: 820, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.4, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'pc4', code: 'C4', name: '大湾区专科药房群', tier: 'customer', region: '华南', x: 910, y: 480, capacity: 9999, demand: 980, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.3, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 'pe1', source: 'ps1', target: 'pp1', mode: 'road', distanceKm: 95, unitCostPerKm: 0.45, capacity: 2600, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe2', source: 'ps1', target: 'pp2', mode: 'sea_air', distanceKm: 840, unitCostPerKm: 0.34, capacity: 1600, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.32 },
      { id: 'pe3', source: 'ps2', target: 'pp2', mode: 'road', distanceKm: 1140, unitCostPerKm: 0.36, capacity: 1800, transitDays: 1.3, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe4', source: 'ps2', target: 'pp1', mode: 'sea_air', distanceKm: 1180, unitCostPerKm: 0.32, capacity: 1500, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.30 },

      { id: 'pe5', source: 'pp1', target: 'pr1', mode: 'road', distanceKm: 85, unitCostPerKm: 0.46, capacity: 2500, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe6', source: 'pp1', target: 'pr2', mode: 'sea_air', distanceKm: 1150, unitCostPerKm: 0.35, capacity: 1800, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.31 },
      { id: 'pe7', source: 'pp2', target: 'pr2', mode: 'road', distanceKm: 1120, unitCostPerKm: 0.38, capacity: 1600, transitDays: 1.2, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe8', source: 'pp2', target: 'pr3', mode: 'road', distanceKm: 980, unitCostPerKm: 0.38, capacity: 1800, transitDays: 1.1, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe9', source: 'pp2', target: 'pw2', mode: 'sea_air', distanceKm: 1080, unitCostPerKm: 0.33, capacity: 1500, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.30 },

      { id: 'pe10', source: 'pr1', target: 'pw1', mode: 'road', distanceKm: 175, unitCostPerKm: 0.44, capacity: 1600, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe11', source: 'pr1', target: 'pc2', mode: 'road', distanceKm: 65, unitCostPerKm: 0.48, capacity: 1800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.19 },
      { id: 'pe12', source: 'pr1', target: 'pw3', mode: 'sea_air', distanceKm: 1380, unitCostPerKm: 0.34, capacity: 1400, transitDays: 0.7, disrupted: false, co2PerUnitKm: 0.31 },
      { id: 'pe13', source: 'pr2', target: 'pc1', mode: 'road', distanceKm: 45, unitCostPerKm: 0.48, capacity: 2000, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.19 },
      { id: 'pe14', source: 'pr3', target: 'pw3', mode: 'road', distanceKm: 110, unitCostPerKm: 0.44, capacity: 1800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.18 },

      { id: 'pe15', source: 'pw1', target: 'pc2', mode: 'road', distanceKm: 160, unitCostPerKm: 0.44, capacity: 1500, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe16', source: 'pw2', target: 'pc3', mode: 'road', distanceKm: 55, unitCostPerKm: 0.46, capacity: 1500, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.18 },
      { id: 'pe17', source: 'pw3', target: 'pc4', mode: 'road', distanceKm: 40, unitCostPerKm: 0.48, capacity: 1600, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.19 },
    ],
  },
  {
    id: 'fresh-food',
    industry: '生鲜食品',
    title: '产地直采与多温层生鲜冷链配送网络',
    subtitle: '田间预冷 · 保鲜损耗控制 · 跨区干线调度',
    description:
      '围绕蔬菜瓜果、乳制品与冷鲜肉等强时效、易腐损产品，构建山东寿光、云南昆明与东北原产地直采网络，经预冷分选加工中心及区域生鲜RDC直抵主要都市圈农批及生鲜超市。',
    unitName: '吨',
    serviceLevelTarget: 0.94,
    demandStdDevRatio: 0.20,
    keyChallenge: '缩短流通节点层级与在途时间，降低货损与高昂冷藏车能耗成本。',
    nodes: [
      { id: 'fs1', code: 'S1', name: '寿光蔬菜直采基地', tier: 'supplier', region: '华北', x: 95, y: 120, capacity: 4500, demand: 0, supply: 4500, fixedCost: 0, unitProcCost: 220, holdingRate: 14, leadTimeDays: 0.8, safetyStockDays: 1, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'fs2', code: 'S2', name: '昆明高原鲜果基地', tier: 'supplier', region: '西南', x: 95, y: 290, capacity: 3600, demand: 0, supply: 3600, fixedCost: 0, unitProcCost: 260, holdingRate: 16, leadTimeDays: 1.0, safetyStockDays: 1.5, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'fs3', code: 'S3', name: '湛江冷链水产港', tier: 'supplier', region: '华南', x: 95, y: 455, capacity: 3800, demand: 0, supply: 3800, fixedCost: 0, unitProcCost: 340, holdingRate: 18, leadTimeDays: 0.8, safetyStockDays: 1, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'fp1', code: 'P1', name: '潍坊预冷净菜中心', tier: 'plant', region: '华北', x: 295, y: 140, capacity: 4400, demand: 0, supply: 0, fixedCost: 115, unitProcCost: 95, holdingRate: 12, leadTimeDays: 0.6, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fp2', code: 'P2', name: '贵阳西南冷链分选', tier: 'plant', region: '西南', x: 295, y: 310, capacity: 3500, demand: 0, supply: 0, fixedCost: 98, unitProcCost: 88, holdingRate: 11, leadTimeDays: 0.7, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fp3', code: 'P3', name: '东莞水产加工中心', tier: 'plant', region: '华南', x: 295, y: 460, capacity: 3800, demand: 0, supply: 0, fixedCost: 110, unitProcCost: 105, holdingRate: 14, leadTimeDays: 0.6, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'fr1', code: 'RDC1', name: '徐州淮海冷链枢纽', tier: 'rdc', region: '华东', x: 515, y: 130, capacity: 3800, demand: 0, supply: 0, fixedCost: 95, unitProcCost: 48, holdingRate: 10, leadTimeDays: 0.5, safetyStockDays: 1.5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fr2', code: 'RDC2', name: '长沙华中鲜配RDC', tier: 'rdc', region: '华中', x: 515, y: 295, capacity: 3500, demand: 0, supply: 0, fixedCost: 88, unitProcCost: 45, holdingRate: 10, leadTimeDays: 0.5, safetyStockDays: 1.5, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fr3', code: 'RDC3', name: '广州南沙冷链中心', tier: 'rdc', region: '华南', x: 515, y: 450, capacity: 3600, demand: 0, supply: 0, fixedCost: 92, unitProcCost: 46, holdingRate: 10, leadTimeDays: 0.5, safetyStockDays: 1.5, isCandidate: true, isOpen: false, disrupted: false },

      { id: 'fw1', code: 'W1', name: '北京新发地冷库', tier: 'warehouse', region: '华北', x: 720, y: 120, capacity: 2800, demand: 0, supply: 0, fixedCost: 62, unitProcCost: 30, holdingRate: 9, leadTimeDays: 0.3, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fw2', code: 'W2', name: '上海江桥生鲜前置仓', tier: 'warehouse', region: '华东', x: 720, y: 270, capacity: 3200, demand: 0, supply: 0, fixedCost: 70, unitProcCost: 34, holdingRate: 10, leadTimeDays: 0.3, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'fw3', code: 'W3', name: '深圳平湖生鲜仓', tier: 'warehouse', region: '华南', x: 720, y: 430, capacity: 2800, demand: 0, supply: 0, fixedCost: 64, unitProcCost: 32, holdingRate: 9.5, leadTimeDays: 0.3, safetyStockDays: 1, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'fc1', code: 'C1', name: '京津社区生鲜网', tier: 'customer', region: '华北', x: 910, y: 100, capacity: 9999, demand: 2150, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'fc2', code: 'C2', name: '长三角生鲜超市群', tier: 'customer', region: '华东', x: 910, y: 230, capacity: 9999, demand: 2850, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'fc3', code: 'C3', name: '华中武汉都市圈', tier: 'customer', region: '华中', x: 910, y: 360, capacity: 9999, demand: 1750, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'fc4', code: 'C4', name: '大湾区生鲜终端', tier: 'customer', region: '华南', x: 910, y: 475, capacity: 9999, demand: 2350, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 0.2, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 'fe1', source: 'fs1', target: 'fp1', mode: 'road', distanceKm: 60, unitCostPerKm: 0.30, capacity: 4200, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe2', source: 'fs2', target: 'fp2', mode: 'road', distanceKm: 490, unitCostPerKm: 0.26, capacity: 3500, transitDays: 0.7, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe3', source: 'fs3', target: 'fp3', mode: 'road', distanceKm: 440, unitCostPerKm: 0.27, capacity: 3600, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.16 },

      { id: 'fe4', source: 'fp1', target: 'fw1', mode: 'road', distanceKm: 480, unitCostPerKm: 0.28, capacity: 2800, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe5', source: 'fp1', target: 'fr1', mode: 'road', distanceKm: 390, unitCostPerKm: 0.27, capacity: 3400, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe6', source: 'fp2', target: 'fr2', mode: 'rail', distanceKm: 780, unitCostPerKm: 0.18, capacity: 2800, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.06 },
      { id: 'fe7', source: 'fp2', target: 'fr3', mode: 'road', distanceKm: 960, unitCostPerKm: 0.26, capacity: 2000, transitDays: 1.2, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe8', source: 'fp3', target: 'fr2', mode: 'rail', distanceKm: 710, unitCostPerKm: 0.18, capacity: 2400, transitDays: 0.9, disrupted: false, co2PerUnitKm: 0.06 },
      { id: 'fe9', source: 'fp3', target: 'fr3', mode: 'road', distanceKm: 85, unitCostPerKm: 0.30, capacity: 3400, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe10', source: 'fp3', target: 'fw3', mode: 'road', distanceKm: 70, unitCostPerKm: 0.31, capacity: 2600, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.16 },

      { id: 'fe11', source: 'fr1', target: 'fw1', mode: 'road', distanceKm: 660, unitCostPerKm: 0.26, capacity: 2000, transitDays: 0.8, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe12', source: 'fr1', target: 'fw2', mode: 'road', distanceKm: 580, unitCostPerKm: 0.26, capacity: 3200, transitDays: 0.7, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe13', source: 'fr2', target: 'fw2', mode: 'road', distanceKm: 1020, unitCostPerKm: 0.25, capacity: 2200, transitDays: 1.2, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe14', source: 'fr2', target: 'fc3', mode: 'road', distanceKm: 340, unitCostPerKm: 0.28, capacity: 2400, transitDays: 0.5, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe15', source: 'fr3', target: 'fw3', mode: 'road', distanceKm: 110, unitCostPerKm: 0.29, capacity: 2800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.16 },

      { id: 'fe16', source: 'fw1', target: 'fc1', mode: 'road', distanceKm: 35, unitCostPerKm: 0.32, capacity: 2800, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe17', source: 'fw2', target: 'fc2', mode: 'road', distanceKm: 40, unitCostPerKm: 0.32, capacity: 3200, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.16 },
      { id: 'fe18', source: 'fw3', target: 'fc4', mode: 'road', distanceKm: 45, unitCostPerKm: 0.32, capacity: 2800, transitDays: 0.2, disrupted: false, co2PerUnitKm: 0.16 },
    ],
  },
  {
    id: 'cross-border',
    industry: '跨境电商',
    title: '跨境出海海外仓与海空多式联运网络',
    subtitle: '产业带集货 · 保税港枢纽 · 海外RDC本土派送',
    description:
      '构建义乌/深圳产业带供应商、国内出口集货加工中心、宁波/盐田出海保税港、欧美海外仓RDC及境外本土派送站的全链路网络。支持海运慢线与空运快线弹性切换与关税/滞港风险模拟。',
    unitName: '标准箱',
    serviceLevelTarget: 0.95,
    demandStdDevRatio: 0.24,
    keyChallenge: '海运长提前期（22天）与空运高运价（6倍海运）之间的动态库存及运输方式协同。',
    nodes: [
      { id: 'xs1', code: 'S1', name: '义乌小商品产业带', tier: 'supplier', region: '华东', x: 95, y: 150, capacity: 4500, demand: 0, supply: 4500, fixedCost: 0, unitProcCost: 320, holdingRate: 12, leadTimeDays: 2, safetyStockDays: 5, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'xs2', code: 'S2', name: '珠三角3C智造带', tier: 'supplier', region: '华南', x: 95, y: 390, capacity: 4200, demand: 0, supply: 4200, fixedCost: 0, unitProcCost: 480, holdingRate: 18, leadTimeDays: 2, safetyStockDays: 5, isCandidate: false, isOpen: true, disrupted: false },

      { id: 'xp1', code: 'P1', name: '杭州跨境集货中心', tier: 'plant', region: '华东', x: 295, y: 150, capacity: 4200, demand: 0, supply: 0, fixedCost: 130, unitProcCost: 75, holdingRate: 12, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'xp2', code: 'P2', name: '东莞虎门出口加工区', tier: 'plant', region: '华南', x: 295, y: 390, capacity: 4000, demand: 0, supply: 0, fixedCost: 135, unitProcCost: 82, holdingRate: 14, leadTimeDays: 1.5, safetyStockDays: 3, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'xr1', code: 'RDC1', name: '宁波舟山出口保税港', tier: 'rdc', region: '跨境港', x: 510, y: 130, capacity: 4200, demand: 0, supply: 0, fixedCost: 160, unitProcCost: 65, holdingRate: 12, leadTimeDays: 2, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'xr2', code: 'RDC2', name: '深圳盐田港保税枢纽', tier: 'rdc', region: '跨境港', x: 510, y: 310, capacity: 4000, demand: 0, supply: 0, fixedCost: 165, unitProcCost: 68, holdingRate: 12, leadTimeDays: 2, safetyStockDays: 4, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'xr3', code: 'RDC3', name: '郑州中欧班列枢纽', tier: 'rdc', region: '华中', x: 510, y: 465, capacity: 2600, demand: 0, supply: 0, fixedCost: 115, unitProcCost: 58, holdingRate: 11, leadTimeDays: 2.5, safetyStockDays: 5, isCandidate: true, isOpen: false, disrupted: false },

      { id: 'xw1', code: 'W1', name: '美西洛杉矶海外仓', tier: 'warehouse', region: '跨境港', x: 720, y: 130, capacity: 3600, demand: 0, supply: 0, fixedCost: 145, unitProcCost: 110, holdingRate: 20, leadTimeDays: 3, safetyStockDays: 10, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'xw2', code: 'W2', name: '欧洲鹿特丹中心仓', tier: 'warehouse', region: '跨境港', x: 720, y: 300, capacity: 3200, demand: 0, supply: 0, fixedCost: 138, unitProcCost: 105, holdingRate: 18, leadTimeDays: 3, safetyStockDays: 9, isCandidate: true, isOpen: true, disrupted: false },
      { id: 'xw3', code: 'W3', name: '东京千叶海外前置仓', tier: 'warehouse', region: '跨境港', x: 720, y: 460, capacity: 2400, demand: 0, supply: 0, fixedCost: 110, unitProcCost: 92, holdingRate: 16, leadTimeDays: 2, safetyStockDays: 6, isCandidate: true, isOpen: true, disrupted: false },

      { id: 'xc1', code: 'C1', name: '北美终端派送群', tier: 'customer', region: '跨境港', x: 910, y: 130, capacity: 9999, demand: 2700, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 1.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'xc2', code: 'C2', name: '西欧本土客户群', tier: 'customer', region: '跨境港', x: 910, y: 300, capacity: 9999, demand: 2400, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 1.5, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
      { id: 'xc3', code: 'C3', name: '日韩海外电商群', tier: 'customer', region: '跨境港', x: 910, y: 460, capacity: 9999, demand: 1500, supply: 0, fixedCost: 0, unitProcCost: 0, holdingRate: 0, leadTimeDays: 1.0, safetyStockDays: 0, isCandidate: false, isOpen: true, disrupted: false },
    ],
    edges: [
      { id: 'xe1', source: 'xs1', target: 'xp1', mode: 'road', distanceKm: 130, unitCostPerKm: 0.25, capacity: 4200, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.12 },
      { id: 'xe2', source: 'xs2', target: 'xp2', mode: 'road', distanceKm: 85, unitCostPerKm: 0.26, capacity: 4000, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.12 },

      { id: 'xe3', source: 'xp1', target: 'xr1', mode: 'road', distanceKm: 160, unitCostPerKm: 0.24, capacity: 4000, transitDays: 0.4, disrupted: false, co2PerUnitKm: 0.12 },
      { id: 'xe4', source: 'xp1', target: 'xr3', mode: 'rail', distanceKm: 920, unitCostPerKm: 0.15, capacity: 2200, transitDays: 1.5, disrupted: false, co2PerUnitKm: 0.04 },
      { id: 'xe5', source: 'xp2', target: 'xr2', mode: 'road', distanceKm: 95, unitCostPerKm: 0.25, capacity: 3800, transitDays: 0.3, disrupted: false, co2PerUnitKm: 0.12 },
      { id: 'xe6', source: 'xp2', target: 'xr3', mode: 'rail', distanceKm: 1450, unitCostPerKm: 0.14, capacity: 1800, transitDays: 2.0, disrupted: false, co2PerUnitKm: 0.04 },

      { id: 'xe7', source: 'xr1', target: 'xw1', mode: 'sea_air', distanceKm: 9800, unitCostPerKm: 0.055, capacity: 3000, transitDays: 16, disrupted: false, co2PerUnitKm: 0.02 },
      { id: 'xe8', source: 'xr1', target: 'xw2', mode: 'sea_air', distanceKm: 18200, unitCostPerKm: 0.045, capacity: 2400, transitDays: 24, disrupted: false, co2PerUnitKm: 0.02 },
      { id: 'xe9', source: 'xr1', target: 'xw3', mode: 'sea_air', distanceKm: 1680, unitCostPerKm: 0.09, capacity: 2400, transitDays: 3.5, disrupted: false, co2PerUnitKm: 0.03 },
      { id: 'xe10', source: 'xr2', target: 'xw1', mode: 'sea_air', distanceKm: 11200, unitCostPerKm: 0.052, capacity: 2800, transitDays: 18, disrupted: false, co2PerUnitKm: 0.02 },
      { id: 'xe11', source: 'xr2', target: 'xw2', mode: 'sea_air', distanceKm: 17500, unitCostPerKm: 0.046, capacity: 2400, transitDays: 23, disrupted: false, co2PerUnitKm: 0.02 },
      { id: 'xe12', source: 'xr3', target: 'xw2', mode: 'rail', distanceKm: 9600, unitCostPerKm: 0.078, capacity: 2200, transitDays: 14, disrupted: false, co2PerUnitKm: 0.03 },

      { id: 'xe13', source: 'xw1', target: 'xc1', mode: 'road', distanceKm: 280, unitCostPerKm: 0.45, capacity: 3600, transitDays: 1.2, disrupted: false, co2PerUnitKm: 0.14 },
      { id: 'xe14', source: 'xw2', target: 'xc2', mode: 'road', distanceKm: 240, unitCostPerKm: 0.42, capacity: 3200, transitDays: 1.0, disrupted: false, co2PerUnitKm: 0.13 },
      { id: 'xe15', source: 'xw3', target: 'xc3', mode: 'road', distanceKm: 95, unitCostPerKm: 0.40, capacity: 2400, transitDays: 0.6, disrupted: false, co2PerUnitKm: 0.12 },
    ],
  },
];

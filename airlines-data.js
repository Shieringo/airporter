'use strict';

const AIRLINES = {
  JAL: { name: 'JAL',                 color: '#DC2626' },
  ANA: { name: 'ANA',                 color: '#3B82F6' },
  SKY: { name: 'Skymark',             color: '#EAB308' },
  FDA: { name: 'FDA',                 color: '#F97316' },
  AMX: { name: '天草エアライン',       color: '#38BDF8' },
  ORC: { name: 'オリエンタルブリッジ', color: '#1E3A8A' },
  SCS: { name: '新中央航空',           color: '#67E8F9' },
  DAI: { name: '第一航空',             color: '#F472B6' },
};

// 各空港の就航航空会社 (J-Air・HAC は JAL、RAC は JAL に統合)
const AIRPORT_AIRLINES = {
  // ===== 北海道 =====
  WKJ: ['ANA'],
  RIS: ['JAL', 'ANA'],
  MBE: ['ANA'],
  SHB: ['JAL', 'ANA'],
  MMB: ['JAL', 'ANA'],
  AKJ: ['JAL', 'ANA'],
  OKD: ['JAL', 'FDA'],
  KUH: ['JAL', 'ANA'],
  CTS: ['JAL', 'ANA', 'SKY', 'FDA'],
  OBO: ['JAL', 'ANA'],
  OIR: ['JAL'],
  HKD: ['JAL', 'ANA'],

  // ===== 東北 =====
  AOJ: ['JAL', 'ANA', 'FDA'],
  MSJ: ['JAL'],
  ONJ: ['ANA'],
  AXT: ['JAL', 'ANA'],
  HNA: ['JAL', 'FDA'],
  SYO: ['ANA'],
  GAJ: ['JAL', 'ANA', 'FDA'],
  SDJ: ['JAL', 'ANA', 'FDA', 'SKY'],
  FKS: ['ANA'],

  // ===== 北信越 =====
  KIJ: ['JAL', 'ANA', 'FDA'],
  NTQ: ['ANA'],
  TOY: ['ANA'],
  KMQ: ['JAL', 'ANA'],
  MMJ: ['JAL', 'FDA'],

  // ===== 関東 =====
  IBR: ['SKY'],
  NRT: ['JAL', 'ANA'],
  CHO: ['SCS'],
  HND: ['JAL', 'ANA', 'SKY'],

  // ===== 関東（伊豆諸島） =====
  OIM: ['SCS'],
  NIJ: ['SCS'],
  KZS: ['SCS'],
  MYE: ['SCS'],
  HAC: ['ANA'],

  // ===== 中部 =====
  NKM: ['FDA'],
  NGO: ['JAL', 'ANA', 'FDA', 'SKY'],
  FSZ: ['FDA'],

  // ===== 関西 =====
  TJH: ['JAL'],
  ITM: ['JAL', 'ANA'],
  UKB: ['SKY', 'ANA', 'FDA'],
  KIX: ['JAL', 'ANA'],
  SHM: ['JAL'],

  // ===== 中国 =====
  OKI: ['JAL'],
  TTJ: ['ANA'],
  YGJ: ['ANA'],
  IZO: ['JAL', 'FDA'],
  OKJ: ['JAL', 'ANA'],
  IWJ: ['ANA'],
  HIJ: ['JAL', 'ANA'],
  IWK: ['ANA'],
  UBJ: ['JAL', 'ANA'],

  // ===== 四国 =====
  TAK: ['JAL', 'ANA'],
  TKS: ['JAL', 'ANA'],
  MYJ: ['JAL', 'ANA'],
  KCZ: ['JAL', 'ANA', 'FDA'],

  // ===== 九州 =====
  TSJ: ['ANA'],
  KKJ: ['JAL', 'ANA'],
  IKI: ['ANA'],
  FUK: ['JAL', 'ANA', 'SKY', 'FDA'],
  OIT: ['JAL', 'ANA'],
  NGS: ['JAL', 'ANA', 'SKY'],
  KMJ: ['JAL', 'ANA', 'AMX'],
  FUJ: ['ANA'],
  AXJ: ['AMX'],
  KMI: ['JAL', 'ANA'],
  KOJ: ['JAL', 'ANA', 'SKY', 'FDA'],

  // ===== 鹿児島離島 =====
  TNE: ['JAL'],
  KUM: ['JAL'],
  ASJ: ['JAL', 'SKY'],
  KKX: ['JAL'],
  TKN: ['JAL'],
  OKE: ['JAL'],
  RNJ: ['JAL'],

  // ===== 沖縄 =====
  AGJ: ['DAI'],
  UEO: ['JAL'],
  OKA: ['JAL', 'ANA', 'SKY'],
  KTD: ['JAL'],
  MMD: ['JAL'],
  SHI: ['SKY'],
  MMY: ['JAL', 'ANA'],
  TRA: ['JAL'],
  OGN: ['JAL'],
  ISG: ['JAL', 'ANA'],
  HTR: ['DAI'],
};

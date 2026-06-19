'use strict';

// 定期便あり 全空港リスト（北から順）
const AIRPORTS = [
  // ===== 北海道 =====
  { code:'WKJ', name:'稚内空港',        region:'北海道',     lat:45.4042, lon:141.8008, goshouin:false },
  { code:'RIS', name:'利尻空港',        region:'北海道',     lat:45.2417, lon:141.1861, goshouin:true  },
  { code:'MBE', name:'紋別空港',        region:'北海道',     lat:44.3039, lon:143.3044, goshouin:false },
  { code:'SHB', name:'根室中標津空港',  region:'北海道',     lat:43.5772, lon:144.9619, goshouin:true  },
  { code:'MMB', name:'女満別空港',      region:'北海道',     lat:43.8806, lon:144.1642, goshouin:true  },
  { code:'AKJ', name:'旭川空港',        region:'北海道',     lat:43.6708, lon:142.4475, goshouin:true  },
  { code:'OKD', name:'丘珠空港',        region:'北海道',     lat:43.1175, lon:141.3806, goshouin:true  },
  { code:'KUH', name:'釧路空港',        region:'北海道',     lat:43.0410, lon:144.1929, goshouin:true  },
  { code:'CTS', name:'新千歳空港',      region:'北海道',     lat:42.7752, lon:141.6922, goshouin:true  },
  { code:'OBO', name:'帯広空港',        region:'北海道',     lat:42.7333, lon:143.2169, goshouin:true  },
  { code:'OIR', name:'奥尻空港',        region:'北海道',     lat:42.0733, lon:139.4328, goshouin:true  },
  { code:'HKD', name:'函館空港',        region:'北海道',     lat:41.7701, lon:140.8220, goshouin:true  },

  // ===== 東北 =====
  { code:'AOJ', name:'青森空港',        region:'東北',       lat:40.7347, lon:140.6908, goshouin:true  },
  { code:'MSJ', name:'三沢飛行場',      region:'東北',       lat:40.7033, lon:141.3678, goshouin:true  },
  { code:'ONJ', name:'大館能代空港',    region:'東北',       lat:40.1919, lon:140.3711, goshouin:false },
  { code:'AXT', name:'秋田空港',        region:'東北',       lat:39.6156, lon:140.2189, goshouin:true  },
  { code:'HNA', name:'花巻空港',        region:'東北',       lat:39.4286, lon:141.1353, goshouin:true  },
  { code:'SYO', name:'庄内空港',        region:'東北',       lat:38.8122, lon:139.7872, goshouin:false },
  { code:'GAJ', name:'山形空港',        region:'東北',       lat:38.4119, lon:140.3714, goshouin:true  },
  { code:'SDJ', name:'仙台空港',        region:'東北',       lat:38.1397, lon:140.9172, goshouin:true  },
  { code:'FKS', name:'福島空港',        region:'東北',       lat:37.2275, lon:140.4311, goshouin:false },

  // ===== 北信越 =====
  { code:'KIJ', name:'新潟空港',        region:'北信越',     lat:37.9558, lon:139.1211, goshouin:true  },
  { code:'NTQ', name:'能登空港',        region:'北信越',     lat:37.2933, lon:136.9619, goshouin:false },
  { code:'TOY', name:'富山空港',        region:'北信越',     lat:36.6483, lon:137.1883, goshouin:false },
  { code:'KMQ', name:'小松空港',        region:'北信越',     lat:36.3946, lon:136.4069, goshouin:true  },
  { code:'MMJ', name:'松本空港',        region:'北信越',     lat:36.1667, lon:137.9231, goshouin:false },

  // ===== 関東 =====
  { code:'IBR', name:'茨城空港',        region:'関東',       lat:36.1811, lon:140.4150, goshouin:false },
  { code:'NRT', name:'成田国際空港',    region:'関東',       lat:35.7647, lon:140.3864, goshouin:true  },
  { code:'CHO', name:'調布飛行場',      region:'関東',       lat:35.6689, lon:139.5277, goshouin:false, noIata:true },
  { code:'HND', name:'東京国際空港',    region:'関東',       lat:35.5493, lon:139.7798, goshouin:true  },

  // ===== 関東（伊豆諸島） =====
  { code:'OIM', name:'大島空港',        region:'関東（伊豆）', lat:34.7822, lon:139.3608, goshouin:false },
  { code:'NIJ', name:'新島空港',        region:'関東（伊豆）', lat:34.3697, lon:139.1261, goshouin:false },
  { code:'KZS', name:'神津島空港',      region:'関東（伊豆）', lat:34.1958, lon:139.1264, goshouin:false },
  { code:'MYE', name:'三宅島空港',      region:'関東（伊豆）', lat:34.0736, lon:139.5597, goshouin:false },
  { code:'HAC', name:'八丈島空港',      region:'関東（伊豆）', lat:33.1150, lon:139.7878, goshouin:false },

  // ===== 中部 =====
  { code:'NKM', name:'名古屋飛行場',    region:'中部',       lat:35.2550, lon:136.9239, goshouin:false, noIata:true },
  { code:'NGO', name:'中部国際空港',    region:'中部',       lat:34.8583, lon:136.8053, goshouin:true  },
  { code:'FSZ', name:'静岡空港',        region:'中部',       lat:34.7961, lon:138.1894, goshouin:false },

  // ===== 関西 =====
  { code:'TJH', name:'但馬空港',        region:'関西',       lat:35.5128, lon:134.7869, goshouin:true  },
  { code:'ITM', name:'大阪国際空港',    region:'関西',       lat:34.7855, lon:135.4385, goshouin:true  },
  { code:'UKB', name:'神戸空港',        region:'関西',       lat:34.6328, lon:135.2239, goshouin:false },
  { code:'KIX', name:'関西国際空港',    region:'関西',       lat:34.4272, lon:135.2441, goshouin:true  },
  { code:'SHM', name:'南紀白浜空港',    region:'関西',       lat:33.6622, lon:135.3644, goshouin:true  },

  // ===== 中国 =====
  { code:'OKI', name:'隠岐空港',        region:'中国',       lat:36.1817, lon:133.3247, goshouin:true  },
  { code:'TTJ', name:'鳥取空港',        region:'中国',       lat:35.5303, lon:134.1675, goshouin:false },
  { code:'YGJ', name:'米子空港',        region:'中国',       lat:35.4922, lon:133.2361, goshouin:false },
  { code:'IZO', name:'出雲空港',        region:'中国',       lat:35.4136, lon:132.8900, goshouin:true  },
  { code:'OKJ', name:'岡山空港',        region:'中国',       lat:34.7569, lon:133.8553, goshouin:true  },
  { code:'IWJ', name:'萩・石見空港',    region:'中国',       lat:34.6764, lon:131.7939, goshouin:false },
  { code:'HIJ', name:'広島空港',        region:'中国',       lat:34.4361, lon:132.9194, goshouin:true  },
  { code:'IWK', name:'岩国空港',        region:'中国',       lat:34.1764, lon:132.2364, goshouin:false },
  { code:'UBJ', name:'山口宇部空港',    region:'中国',       lat:33.9300, lon:131.2789, goshouin:true  },

  // ===== 四国 =====
  { code:'TAK', name:'高松空港',        region:'四国',       lat:34.2142, lon:134.0161, goshouin:true  },
  { code:'TKS', name:'徳島空港',        region:'四国',       lat:34.1308, lon:134.6067, goshouin:true  },
  { code:'MYJ', name:'松山空港',        region:'四国',       lat:33.8272, lon:132.6997, goshouin:true  },
  { code:'KCZ', name:'高知空港',        region:'四国',       lat:33.5461, lon:133.6697, goshouin:true  },

  // ===== 九州 =====
  { code:'TSJ', name:'対馬空港',        region:'九州',       lat:34.2847, lon:129.3306, goshouin:false },
  { code:'KKJ', name:'北九州空港',      region:'九州',       lat:33.8456, lon:131.0350, goshouin:true  },
  { code:'IKI', name:'壱岐空港',        region:'九州',       lat:33.7492, lon:129.7853, goshouin:false },
  { code:'FUK', name:'福岡空港',        region:'九州',       lat:33.5853, lon:130.4511, goshouin:true  },
  { code:'OIT', name:'大分空港',        region:'九州',       lat:33.4794, lon:131.7372, goshouin:true  },
  { code:'NGS', name:'長崎空港',        region:'九州',       lat:32.9169, lon:129.9142, goshouin:true  },
  { code:'KMJ', name:'熊本空港',        region:'九州',       lat:32.8372, lon:130.8553, goshouin:true  },
  { code:'FUJ', name:'福江空港',        region:'九州',       lat:32.6633, lon:128.8328, goshouin:false },
  { code:'AXJ', name:'天草飛行場',      region:'九州',       lat:32.4831, lon:130.1586, goshouin:false },
  { code:'KMI', name:'宮崎空港',        region:'九州',       lat:31.8772, lon:131.4483, goshouin:true  },
  { code:'KOJ', name:'鹿児島空港',      region:'九州',       lat:31.8034, lon:130.7194, goshouin:true  },

  // ===== 鹿児島離島 =====
  { code:'TNE', name:'種子島空港',      region:'鹿児島離島', lat:30.6053, lon:130.9906, goshouin:true  },
  { code:'KUM', name:'屋久島空港',      region:'鹿児島離島', lat:30.3856, lon:130.6589, goshouin:true  },
  { code:'ASJ', name:'奄美空港',        region:'鹿児島離島', lat:28.4306, lon:129.7125, goshouin:true  },
  { code:'KKX', name:'喜界空港',        region:'鹿児島離島', lat:28.3214, lon:129.9278, goshouin:true  },
  { code:'TKN', name:'徳之島空港',      region:'鹿児島離島', lat:27.8364, lon:128.8814, goshouin:true  },
  { code:'OKE', name:'沖永良部空港',    region:'鹿児島離島', lat:27.4253, lon:128.7014, goshouin:true  },
  { code:'RNJ', name:'与論空港',        region:'鹿児島離島', lat:27.0442, lon:128.4019, goshouin:true  },

  // ===== 沖縄 =====
  { code:'AGJ', name:'粟国空港',        region:'沖縄',       lat:26.5928, lon:127.2403, goshouin:false },
  { code:'UEO', name:'久米島空港',      region:'沖縄',       lat:26.3636, lon:126.7144, goshouin:true  },
  { code:'OKA', name:'那覇空港',        region:'沖縄',       lat:26.1958, lon:127.6461, goshouin:true  },
  { code:'KTD', name:'北大東空港',      region:'沖縄',       lat:25.9447, lon:131.3269, goshouin:true  },
  { code:'MMD', name:'南大東空港',      region:'沖縄',       lat:25.8463, lon:131.2633, goshouin:true  },
  { code:'SHI', name:'下地島空港',      region:'沖縄',       lat:24.8267, lon:125.1447, goshouin:false },
  { code:'MMY', name:'宮古空港',        region:'沖縄',       lat:24.7828, lon:125.2944, goshouin:true  },
  { code:'TRA', name:'多良間空港',      region:'沖縄',       lat:24.6539, lon:124.6742, goshouin:true  },
  { code:'OGN', name:'与那国空港',      region:'沖縄',       lat:24.4669, lon:122.9778, goshouin:true  },
  { code:'ISG', name:'石垣空港',        region:'沖縄',       lat:24.3967, lon:124.2433, goshouin:true  },
  { code:'HTR', name:'波照間空港',      region:'沖縄',       lat:24.0606, lon:123.8100, goshouin:false },
];

// 御翔印特別枠（空港以外）
const SPECIAL_GOSHOUIN = [
  {
    code: 'JAL_HANGAR',
    name: 'JAL整備センター',
    region: '関東',
    lat: 35.5530, lon: 139.7720,
    goshouin: true
  }
];

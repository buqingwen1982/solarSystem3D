/**
 * 太阳系数据：真实天文数据 + 为可视化压缩后的尺寸参数 + 儿童向文案。
 *
 * 真实比例无法观看（太阳直径是地球 109 倍，海王星距离是日地距离 30 倍），
 * 因此：
 *   - visualRadius：行星视觉半径，按「直径比^0.42」压缩再整体放大，地球 = 1.6，太阳 = 7
 *   - orbitRadius： 轨道半径手工排布（20~162），保证内行星不挤、外行星不出画
 * 真实数据全部原样保留在 stats 与 facts 中，比例只为画面服务。
 */

export const SUN = {
  id: 'sun',
  name: '太阳',
  en: 'Sun',
  kind: '恒星 · 太阳系的中心',
  accent: '#ffb53d',
  texture: '/textures/sun.webp',
  radius: 7,
  spinSeconds: 18, // 展示用自转速度
  intro: '太阳是一颗恒星，是太阳系的中心，所有行星都绕着它转。',
  stats: [
    ['直径', '约 139 万公里'],
    ['表面温度', '约 5,500℃'],
    ['自转一圈', '约 25 天'],
    ['占太阳系质量', '99.86%'],
  ],
  facts: [
    '太阳大得惊人，可以装下大约 130 万个地球。',
    '太阳发出的光要跑 8 分 20 秒才能到地球——你看到的阳光，其实是 8 分钟前从太阳出发的。',
    '太阳是一颗会发光的恒星，地球上的光和热几乎全部来自它。',
  ],
};

export const PLANETS = [
  {
    id: 'mercury',
    name: '水星',
    en: 'Mercury',
    kind: '岩质行星 · 距太阳第 1 颗',
    accent: '#b8aea2',
    texture: '/textures/mercury.webp',
    visualRadius: 1.07,
    orbitRadius: 20,
    periodYears: 0.241,
    spinDays: 58.65,
    tiltDeg: 0.03,
    angleDeg: 40,
    stats: [
      ['直径', '4,879 公里'],
      ['距太阳', '约 5,790 万公里'],
      ['公转一圈', '88 天'],
      ['自转一圈', '58.6 天'],
      ['卫星', '0 颗'],
      ['类型', '岩质行星'],
    ],
    intro: '水星是离太阳最近、也是最小的行星。',
    facts: [
      '水星是离太阳最近的行星，也是八大行星里最小的一个，比月球大不了多少。',
      '它绕太阳一圈只要 88 天，可自转一圈要 59 天，所以在水星上，一年只有一天半。',
      '水星几乎没有大气层，白天热到 430℃，夜里冷到零下 180℃，是温差最大的行星。',
    ],
  },
  {
    id: 'venus',
    name: '金星',
    en: 'Venus',
    kind: '岩质行星 · 距太阳第 2 颗',
    accent: '#f0c987',
    texture: '/textures/venus.webp',
    visualRadius: 1.56,
    orbitRadius: 28,
    periodYears: 0.615,
    spinDays: -243.02,
    tiltDeg: 177.4,
    angleDeg: 135,
    stats: [
      ['直径', '12,104 公里'],
      ['距太阳', '约 1.08 亿公里'],
      ['公转一圈', '225 天'],
      ['自转一圈', '243 天（倒着转）'],
      ['卫星', '0 颗'],
      ['类型', '岩质行星'],
    ],
    intro: '金星是太阳系里最热的行星。',
    facts: [
      '金星是太阳系里最热的行星，表面大约 465℃，连铅都能熔化。',
      '它被厚厚的黄色云层包住，那些云是二氧化碳和硫酸组成的。',
      '金星转得特别慢，方向还和别的行星相反：在金星上，太阳是从西边升起来的。',
    ],
  },
  {
    id: 'earth',
    name: '地球',
    en: 'Earth',
    kind: '岩质行星 · 我们的家',
    accent: '#5fa8ff',
    texture: '/textures/earth.webp',
    visualRadius: 1.6,
    orbitRadius: 38,
    periodYears: 1,
    spinDays: 0.997,
    tiltDeg: 23.44,
    angleDeg: 220,
    stats: [
      ['直径', '12,756 公里'],
      ['距太阳', '约 1.5 亿公里'],
      ['公转一圈', '365 天'],
      ['自转一圈', '约 24 小时'],
      ['卫星', '1 颗（月球）'],
      ['类型', '岩质行星'],
    ],
    intro: '地球是我们住的地方，也是目前唯一发现有生命的星球。',
    facts: [
      '地球是我们住的地方，也是目前已知唯一有生命的星球。',
      '地球表面大约 70% 被海水覆盖，所以从太空看，它是一颗蓝色的球。',
      '月亮绕着地球转一圈大约 27 天，它是地球唯一的天然卫星。',
    ],
  },
  {
    id: 'mars',
    name: '火星',
    en: 'Mars',
    kind: '岩质行星 · 距太阳第 4 颗',
    accent: '#e07a4f',
    texture: '/textures/mars.webp',
    visualRadius: 1.23,
    orbitRadius: 48,
    periodYears: 1.881,
    spinDays: 1.026,
    tiltDeg: 25.19,
    angleDeg: 305,
    stats: [
      ['直径', '6,792 公里'],
      ['距太阳', '约 2.28 亿公里'],
      ['公转一圈', '687 天'],
      ['自转一圈', '24.6 小时'],
      ['卫星', '2 颗'],
      ['类型', '岩质行星'],
    ],
    intro: '火星是一颗红色的行星。',
    facts: [
      '火星是红色的，因为它的泥土里含有大量像铁锈一样的铁氧化物。',
      '火星上有太阳系最高的火山——奥林帕斯山，高约 22 公里，是珠穆朗玛峰的两倍半。',
      '火星的一天和地球差不多，大约是 24 小时 37 分钟；它有两颗小小的卫星：火卫一和火卫二。',
    ],
  },
  {
    id: 'jupiter',
    name: '木星',
    en: 'Jupiter',
    kind: '气态巨行星 · 太阳系老大',
    accent: '#e3b78a',
    texture: '/textures/jupiter.webp',
    visualRadius: 4.42,
    orbitRadius: 72,
    periodYears: 11.86,
    spinDays: 0.414,
    tiltDeg: 3.13,
    angleDeg: 70,
    stats: [
      ['直径', '142,984 公里'],
      ['距太阳', '约 7.78 亿公里'],
      ['公转一圈', '11.9 年'],
      ['自转一圈', '9.9 小时'],
      ['卫星', '95 颗以上'],
      ['类型', '气态巨行星'],
    ],
    intro: '木星是太阳系里最大的行星。',
    facts: [
      '木星是太阳系最大的行星，可以装下 1300 多个地球。',
      '它身上的大红斑是一场刮了几百年的超级风暴，比整个地球还要大。',
      '木星自转得飞快，不到 10 小时就是一天，所以它的腰被甩得微微鼓了起来。',
    ],
  },
  {
    id: 'saturn',
    name: '土星',
    en: 'Saturn',
    kind: '气态巨行星 · 带环的大家伙',
    accent: '#ecd9a4',
    texture: '/textures/saturn.webp',
    visualRadius: 4.11,
    orbitRadius: 102,
    periodYears: 29.46,
    spinDays: 0.444,
    tiltDeg: 26.73,
    angleDeg: 170,
    stats: [
      ['直径', '120,536 公里'],
      ['距太阳', '约 14.3 亿公里'],
      ['公转一圈', '29.5 年'],
      ['自转一圈', '10.7 小时'],
      ['卫星', '146 颗以上'],
      ['类型', '气态巨行星'],
    ],
    ring: {
      texture: '/textures/saturn_ring.png',
      innerScale: 1.22,
      outerScale: 2.32,
    },
    intro: '土星最出名的是它美丽的环。',
    facts: [
      '土星最出名的是它的环，由数不清的冰块和岩石碎片组成，宽度能放下好几个地球。',
      '土星是密度最小的行星，比水还轻——如果有一个足够大的浴缸，它能浮起来。',
      '土星有一颗卫星叫泰坦，上面有浓厚的大气，还会下甲烷雨。',
    ],
  },
  {
    id: 'uranus',
    name: '天王星',
    en: 'Uranus',
    kind: '冰巨行星 · 躺着转',
    accent: '#9fe3e8',
    texture: '/textures/uranus.webp',
    visualRadius: 2.86,
    orbitRadius: 132,
    periodYears: 84.01,
    spinDays: -0.718,
    tiltDeg: 97.77,
    angleDeg: 260,
    stats: [
      ['直径', '51,118 公里'],
      ['距太阳', '约 28.7 亿公里'],
      ['公转一圈', '84 年'],
      ['自转一圈', '17.2 小时（倒着转）'],
      ['卫星', '28 颗以上'],
      ['类型', '冰巨行星'],
    ],
    intro: '天王星是一颗躺着自转的行星。',
    facts: [
      '天王星是躺着转的：它的自转轴歪了大约 98 度，像滚动的皮球一样绕着太阳走。',
      '它的大气里含有甲烷，会吸收阳光里的红光，所以看起来是淡淡的蓝绿色。',
      '天王星是太阳系最冷的行星，最低温度大约零下 224℃。',
    ],
  },
  {
    id: 'neptune',
    name: '海王星',
    en: 'Neptune',
    kind: '冰巨行星 · 最远的一颗',
    accent: '#6d8cff',
    texture: '/textures/neptune.webp',
    visualRadius: 2.83,
    orbitRadius: 162,
    periodYears: 164.8,
    spinDays: 0.671,
    tiltDeg: 28.32,
    angleDeg: 330,
    stats: [
      ['直径', '49,528 公里'],
      ['距太阳', '约 45 亿公里'],
      ['公转一圈', '165 年'],
      ['自转一圈', '16.1 小时'],
      ['卫星', '16 颗以上'],
      ['类型', '冰巨行星'],
    ],
    intro: '海王星是离太阳最远的行星。',
    facts: [
      '海王星的风是太阳系里最快的，风速能超过每小时 2000 公里。',
      '它离太阳太远又太暗，人们先用数学算出它的位置，再用望远镜找到了它。',
      '海王星绕太阳一圈要 165 年，从 1846 年被发现到现在，才刚刚绕完一圈多一点。',
    ],
  },
];

export const MOON = {
  id: 'moon',
  name: '月球',
  en: 'Moon',
  kind: '卫星 · 地球的邻居',
  accent: '#cfd6e4',
  texture: '/textures/moon.webp',
  visualRadius: 0.93,
  orbitRadius: 4.6, // 绕地球的轨道半径（相对地球视觉半径 1.6）
  orbitSeconds: 9, // 展示用：绕地球一圈的秒数
  spinSeconds: 9, // 与公转同步（潮汐锁定）
  stats: [
    ['直径', '3,475 公里'],
    ['距地球', '约 38.4 万公里'],
    ['绕地球一圈', '27.3 天'],
    ['自转一圈', '27.3 天'],
    ['引力', '地球的 1/6'],
    ['身份', '地球的卫星'],
  ],
  intro: '月球是地球唯一的天然卫星。',
  facts: [
    '月球是地球唯一的天然卫星，离我们大约 38 万公里。',
    '月球绕地球转一圈约 27 天，自转也是 27 天，所以它永远用同一面朝着地球。',
    '1969 年，阿波罗 11 号的宇航员第一次登上了月球。',
  ],
};

/** 按 id 索引全部可点击天体（用于读数据、拼朗读文本） */
export const BODIES_BY_ID = {
  [SUN.id]: SUN,
  ...Object.fromEntries(PLANETS.map((p) => [p.id, p])),
  [MOON.id]: MOON,
};

/** 公转速度档位：1× 时地球 30 秒绕太阳一圈 */
export const ORBIT_SECONDS_PER_YEAR = 30;

/** 自转展示速度：真实自转周期 → 秒/圈（压缩后 2.5~25 秒，肉眼可辨） */
export function spinSecondsFromDays(days) {
  return 4 * Math.pow(Math.abs(days), 0.35);
}

/** 公转初相位（弧度） */
export function initialAngleRad(planet) {
  return (planet.angleDeg * Math.PI) / 180;
}

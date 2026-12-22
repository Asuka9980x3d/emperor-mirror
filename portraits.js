const heroPortrait = 'kangxi';

const portraits = Object.fromEntries([
  ['qin', 'Qin Shi Huang.jpg', '50% 42%'],
  ['gao', 'Liu Bang.jpg', '50% 25%'],
  ['wen', 'Portraits of Famous Men - Liu Heng.jpg', '51% 10%', null, '费城艺术博物馆藏 · 后世绘像'],
  ['wu', '漢武帝.jpg', '50% 12%', null, '传统绘像 · 后世绘制'],
  ['xuan-han', 'HanXuanDi (cropped).jpg', '50% 0%', null, '明代《三才图会》插图'],
  ['guangwu', 'Han Guangwu Di (cropped1to1) (cropped).jpg', '50% 4%', null, '《历代帝王图》局部 · 后世绘像'],
  ['sui', 'Sui Wendi Tang.jpg', '50% 6%', null, '《历代帝王图》局部 · 后世绘像'],
  ['taizong', 'TangTaizong.jpg', '50% 14%'],
  ['zetian', 'Wuhou (2).jpg', '54% 15%', null, '大英图书馆藏 · 18 世纪绘像'],
  ['xuanzong', '李隆基像.jpg', '50% 6%', null, '明代绘像'],
  ['song-taizu', 'Song Taizu.jpg', '50% 9%'],
  ['renzong', 'Song Renzong.jpg', '50% 10%'],
  ['kublai', 'YuanEmperorAlbumKhubilaiPortrait.jpg', '50% 55%'],
  ['hongwu', 'Ming Taizu.jpg', '50% 6%'],
  ['yongle', 'Ming Chengzu.jpg', '50% 21%'],
  ['xuande', 'Ming Xuanzong.jpg', '50% 12%'],
  ['hongzhi', "Portrait de l'empereur Ming Xiaozong.jpg", '50% 30%', null, '台北故宫博物院藏 · 明代绘像'],
  ['kangxi', 'Kangxi Emperor.jpg', '50% 1%', '50% 3%'],
  ['yongzheng', 'Portrait of the Yongzheng Emperor in Court Dress.jpg', '50% 7%'],
  ['qianlong', 'Portrait of the Qianlong Emperor in Court Dress.jpg', '50% 11%'],
].map(([id, title, position, mobile, attribution]) => [id, {
  file: `${id}.jpg`, position, mobile,
  source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title.replaceAll(' ', '_'))}`,
  credit: [attribution, 'Wikimedia Commons · 公有领域'].filter(Boolean).join(' · '),
}]));

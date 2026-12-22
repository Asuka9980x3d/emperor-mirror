const advantages = [
  ['能及早发现会改变决定的关键信息。', '能用一轮实际尝试验证设想，较快得到反馈。'],
  ['便于减少交接处的误解和重复工作。', '能让离任务最近的人利用现场信息调整做法。'],
  ['向同伴同步时，通常能说清问题和可行选项。', '能让同伴及早做预案，也容易更快汇集信息。'],
  ['能让现有安排在预期变化时继续运转。', '能集中时间和预算判断一项新机会是否站得住。'],
  ['有助于避免受零散意见干扰，保持持续投入。', '肯及时重排任务，减少在失效假设上的投入。'],
  ['有机会找到几件卡住的事背后的共同原因。', '能用一个明确进展恢复节奏，为后续行动创造条件。'],
  ['能利用已有配合经验减少沟通和接手成本。', '能让复杂任务较快获得它所需要的专业判断。'],
  ['能按统一标准发现过程和材料中的漏洞。', '能及早找到实际使用者遇到的问题。'],
  ['改动较易落地，也方便观察哪一步产生了收益。', '有机会处理零碎优化一直绕不开的问题。'],
  ['能减少把错误信息传给下游造成的返工。', '能让下游尽早开始工作，缩短整体等待时间。'],
];

const risks = [
  ['如果想等全部信息齐备，小而可逆的决定也可能拖过合适的时机。', '如果试做前没有核对约束，可能在不适用的方案上返工。'],
  ['如果连细节都统一，熟悉任务的人发现机会时也得重新协调。', '如果没有说清交付和责任，组员可能分别做出彼此不兼容的决定。'],
  ['如果等到有结论才说，同伴可能错过调整自己安排的机会。', '如果未标明哪些内容仍待确认，早期消息可能被当作既定安排。'],
  ['如果每次都等新方法积累足够证据，可能长期无法得到本地试验结果。', '如果几项尝试同时加码，累计成本可能超过预留空间。'],
  ['如果原来的前提已经改变，按旧计划推进可能消耗后续资源。', '如果频繁按新反馈改目标，几个方案可能都试不到足够久。'],
  ['如果花太久梳理卡点，下游可能一直拿不到可以先用的成果。', '如果只解最容易的问题，决定整体进度的障碍可能迟迟未处理。'],
  ['如果总沿用熟悉的组合，困难可能来自团队缺少某项专长。', '如果不约定交接规则，独特的能力可能难以转化成共同进展。'],
  ['如果审查总用同一套标准，可能反复漏掉使用者在意的环节。', '如果过早收集多方意见，可能在目标未定时反复修改。'],
  ['如果问题来自职责或协作设计，只修最表面的步骤可能效果有限。', '如果同时调整太多环节，团队可能分不清哪项改动产生了效果。'],
  ['如果延期核对成为常态，下游就难以安排接手时间。', '如果未明确待核对项和补齐时间，未完成的内容容易被当成定稿。'],
];

function answerRecord(answers) {
  return questions.map(([question, ...choices], index) =>
    `第 ${index + 1} 题｜${question} 你的选择为「${choices[answers[index]]}」。`);
}

function rankAxes(values, person) {
  return values.map((value, index) => ({ index, gap: Math.abs(value - person.vector[index]) }))
    .sort((a, b) => a.gap - b.gap);
}

function describe(index, value) {
  const [, low, high] = dimensions[index];
  if (value === 1.5) return `${low}与${high}之间`;
  return value < 1.5 ? low : high;
}

function buildReport(answers) {
  if (answers.length !== questions.length || questions.some((_, index) =>
    !Number.isInteger(answers[index]) || answers[index] < 0 || answers[index] > 3)) {
    throw new Error('答题记录不完整或选项无效。');
  }

  const values = dimensions.map((_, index) => (answers[index * 2] + answers[index * 2 + 1]) / 2);
  const ranked = rulers.map(person => {
    const distance = values.reduce((sum, value, index) => sum + (value - person.vector[index]) ** 2, 0);
    return { ...person, distance, score: Math.round(100 * (1 - Math.sqrt(distance / dimensions.length) / 3)) };
  }).sort((a, b) => a.distance - b.distance);
  const [first, ...others] = ranked;
  const tied = ranked.filter(person => person.distance === first.distance);
  const tieNote = tied.length > 1 ? `这次有 ${tied.length} 位并列，主报告按档案顺序展示其中一位。` : '';
  const record = answerRecord(answers);
  const evidence = index => record.slice(index * 2, index * 2 + 2).join(' ');
  const closest = rankAxes(values, first);
  const different = [...closest].reverse().filter(({ gap }) => gap > 0);
  const mixed = values.map((_, index) => index).filter(index =>
    Math.abs(answers[index * 2] - answers[index * 2 + 1]) >= 2);
  const strongest = values.map((value, index) => ({ index, strength: Math.abs(value - 1.5) }))
    .filter(({ index, strength }) => strength > 0 && !mixed.includes(index))
    .sort((a, b) => b.strength - a.strength);
  const near = closest.find(({ index, gap }) => gap <= 1 && values[index] !== 1.5 && !mixed.includes(index)) ?? closest[0];
  const axisName = dimensions[near.index][0];
  const summary = values[near.index] === 1.5 || mixed.includes(near.index)
    ? `你在「${axisName}」上的两次选择随情境而变，可以在报告里对照具体做法。${tieNote}`
    : `你在「${axisName}」上的选择偏向「${describe(near.index, values[near.index])}」。${tieNote}`;
  const quote = strongest.length ? `我在「${dimensions[strongest[0].index][0]}」上更倾向于${describe(strongest[0].index, values[strongest[0].index])}。` : '我会依据情境调整做法。';
  const comparison = ({ index, gap }) => [
    dimensions[index][0],
    `你的落点为「${describe(index, values[index])}」，${first.title}的档案落点为「${describe(index, first.vector[index])}」。${gap === 0 ? '两个分数相同。' : '两个分数有差距。'} ${evidence(index)}`,
  ];
  const grounded = table => strongest.length ? strongest.slice(0, 3).map(({ index }) => [
    dimensions[index][0], `${table[index][Number(values[index] > 1.5)]} ${evidence(index)}`,
  ]) : [['', '同一维度的两次选择较为分散，可以结合实际经历核对这些做法。']];
  const suggestions = [...new Set([
    ...strongest.map(({ index }) => index), ...mixed, ...different.map(({ index }) => index),
  ])].slice(0, 4);
  const sections = [
    ['本次结果', [['', `${first.title} · ${first.style} · ${first.score}/100`], ['', summary],
      ['', '匹配分按你的十维落点与站内档案设定的距离计算。人物档案为历史编辑解读，分数仅供娱乐参考。']]],
    ['历史参照', [['代表史事', `${first.fact} 参见${first.source}。`], ['做事方式', first.reading]]],
    ['相近做法', closest.slice(0, 3).map(comparison)],
    ['主要差别', different.length ? different.slice(0, 3).map(comparison) : [['', '十个维度的落点都重合。']]],
    ['可能的优势', grounded(advantages)],
    ['容易卡住的地方', grounded(risks)],
    ['另外两位接近的帝王', others.slice(0, 2).map(person => {
      const index = rankAxes(values, person)[0].index;
      return [`${person.title} · ${person.score}/100`, `最接近的维度为「${dimensions[index][0]}」。${person.reading} ${evidence(index)}`];
    })],
    ['随情境变化的做法', mixed.length ? mixed.map(index => [dimensions[index][0],
      `这两题的取舍相距较大，可以回看各自的限制条件。 ${evidence(index)}`]) : [['', '同一维度的两次选择相对接近。']]],
    ['下次可以怎么做', (suggestions.length ? suggestions : closest.slice(0, 3).map(({ index }) => index))
      .map(index => [dimensions[index][0], dimensions[index][3]])],
    ['答题记录', record.map(item => ['', item])],
  ].map(([title, entries]) => ({ title, entries }));

  return { first, matches: ranked.slice(0, 3), tied, summary, quote, sections, values };
}

export type AnalyzeRequest = {
  gender: string;
  year: string;
  month: string;
  day: string;
  hour?: string;
  topic: '感情' | '事业' | '财运' | '人际' | '综合';
  question: string;
};

export type AnalyzeResponse = {
  coreJudgement: string;
  currentState: string;
  riskWarning: string;
  actionAdvice: string;
  conclusion: string;
};

type TopicTemplate = {
  core: string[];
  state: string[];
  risk: string[];
  action: string[];
  conclusion: string[];
};

const templates: Record<AnalyzeRequest['topic'], TopicTemplate> = {
  感情: {
    core: ['你当下的核心课题是稳定感，而不是立刻求结果。', '这段关系最关键的问题是沟通节奏，而不是感情基础。'],
    state: ['你仍然重视这段关系，但情绪波动影响了判断。', '你目前是“在意很多、表达不足”的状态。'],
    risk: ['反复猜测对方想法，会放大误解。', '在情绪高点做决定，后续容易后悔。'],
    action: ['先把诉求聚焦成一个问题，再沟通。', '建议给彼此一个短观察周期，看行动而不是听承诺。'],
    conclusion: ['先稳住节奏，关系才有机会回到正轨。'],
  },
  事业: {
    core: ['你不是能力不够，而是当前方向需要校准。', '你的事业处于可突破阶段，关键是把精力集中。'],
    state: ['你有目标感，但最近决策压力较大。', '你正在经历“机会增多但选择更难”的时期。'],
    risk: ['同时推进太多目标，会稀释产出质量。', '被短期反馈牵引，容易偏离长期路线。'],
    action: ['设定未来三周的单一优先级，先出一个可见成果。', '将任务拆成每日可执行步骤，减少拖延成本。'],
    conclusion: ['方向清晰后，你的上升速度会明显加快。'],
  },
  财运: {
    core: ['你的财务走势更适合稳健累积，不适合激进决策。', '现阶段关键是优化结构，而不是追逐短期收益。'],
    state: ['你有提升收入的机会，但支出管理仍需收紧。', '你的现金流稳定性比收益率更值得优先关注。'],
    risk: ['冲动投入陌生领域，容易出现回撤。', '预算边界不清晰，容易在关键节点承压。'],
    action: ['先建立固定/弹性/储备三层预算。', '优先投入可提升长期能力的方向，而非短线波动。'],
    conclusion: ['守住现金流，就是你当前最有效的财运策略。'],
  },
  人际: {
    core: ['你的人际课题是建立边界，而不是迎合每个人。', '你的人缘基础不错，关键是筛选高质量连接。'],
    state: ['你近期社交能见度上升，但有效支持感不足。', '你对他人情绪较敏感，容易承担额外压力。'],
    risk: ['对低价值关系投入过多，会消耗主线精力。', '长期压抑真实感受，会让关系失衡。'],
    action: ['把时间留给互相成就的人，减少无效社交。', '表达时先描述事实与感受，降低冲突成本。'],
    conclusion: ['有边界的人际关系，才能真正为你加分。'],
  },
  综合: {
    core: ['你处在调整窗口期，先稳节奏比急突破更重要。', '整体走势不差，关键是把事情分优先级。'],
    state: ['你有行动力，但近期略显分散。', '你当前呈现“外忙内耗”，需要做减法。'],
    risk: ['抓得太多会导致每件事都不够深。', '忽略休息与复盘，会影响后续判断。'],
    action: ['仅保留两个最关键目标，其他延后。', '每周固定复盘30分钟，动态修正路径。'],
    conclusion: ['先把节奏稳住，结果会比预期更好。'],
  },
};

function pickBySeed(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

function keywordTail(text: string): string {
  if (/(分手|冷战|离职|焦虑|压力)/.test(text)) {
    return '现在最需要先稳情绪，再做关键决定。';
  }
  if (/(复合|涨薪|创业|副业|投资)/.test(text)) {
    return '机会是有的，建议先小范围验证再扩大投入。';
  }
  return '保持稳定执行，你会看到逐步转好的反馈。';
}

/**
 * 后续接入真实 AI 时，只需要替换这个函数的内部实现即可。
 */
export async function generateAnalysis(input: AnalyzeRequest): Promise<AnalyzeResponse> {
  return generateMockAnalysis(input);
}

export async function generateMockAnalysis(input: AnalyzeRequest): Promise<AnalyzeResponse> {
  const year = Number(input.year) || 2000;
  const age = new Date().getFullYear() - year;
  const seed = (year + Number(input.month || 0) + Number(input.day || 0) + input.question.length) % 997;

  const template = templates[input.topic] ?? templates.综合;
  const hourNote = input.hour ? `你填写了${input.hour}，本次判断会更聚焦细节。` : '你暂未填写时辰，本次以整体趋势为主。';

  return {
    coreJudgement: `${pickBySeed(template.core, seed)} 结合你目前约${age}岁的阶段，建议采用“先稳后进”的策略。`,
    currentState: `${pickBySeed(template.state, seed + 1)} ${hourNote}`,
    riskWarning: `${pickBySeed(template.risk, seed + 2)} 尤其要避免在情绪波动时仓促定结论。`,
    actionAdvice: `${pickBySeed(template.action, seed + 3)} 建议先执行7天，再根据反馈微调。`,
    conclusion: `${pickBySeed(template.conclusion, seed + 4)} ${keywordTail(input.question)}`,
  };
}

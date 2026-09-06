const form = document.getElementById('consultForm');
const loading = document.getElementById('loading');
const report = document.getElementById('report');
const formError = document.getElementById('formError');
const copyBtn = document.getElementById('copyBtn');
const analyzeBtn = document.getElementById('analyzeBtn');

const refs = {
  core: document.getElementById('coreJudgement'),
  state: document.getElementById('currentState'),
  risk: document.getElementById('riskAlert'),
  action: document.getElementById('actionPlan'),
  final: document.getElementById('oneLineConclusion'),
};

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function validDate(year, month, day) {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= days[month - 1];
}

function getFormData() {
  return {
    gender: document.getElementById('gender').value.trim(),
    year: document.getElementById('year').value.trim(),
    month: document.getElementById('month').value.trim(),
    day: document.getElementById('day').value.trim(),
    hour: document.getElementById('hour').value.trim(),
    topic: document.getElementById('topic').value.trim(),
    question: document.getElementById('question').value.trim(),
  };
}

function validate(data) {
  if (!data.gender || !data.year || !data.month || !data.day || !data.topic || !data.question) {
    return '请完整填写所有必填项后再开始分析。';
  }

  const year = Number(data.year);
  const month = Number(data.month);
  const day = Number(data.day);

  if (!Number.isInteger(year) || year < 1900 || year > 2026) {
    return '出生年份请输入1900到2026之间的整数。';
  }

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return '出生月份请输入1到12之间的数字。';
  }

  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return '出生日请输入1到31之间的数字。';
  }

  if (!validDate(year, month, day)) {
    return '你填写的出生日期无效，请检查月份和日期是否匹配。';
  }

  if (data.question.length < 8) {
    return '问题描述建议至少输入8个字，这样分析会更准确。';
  }

  return '';
}

function composeReportText(result) {
  return [
    '【AI玄学咨询助手｜分析报告】',
    `核心判断：${result.coreJudgement}`,
    `当前状态：${result.currentState}`,
    `风险提醒：${result.riskWarning}`,
    `行动建议：${result.actionAdvice}`,
    `一句话结论：${result.conclusion}`,
  ].join('\n');
}

async function analyzeByApi(data) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || '分析服务暂时不可用，请稍后重试。');
  }

  return response.json();
}

async function handleAnalyze() {
  formError.textContent = '';
  const data = getFormData();
  const err = validate(data);

  if (err) {
    report.classList.add('hidden');
    formError.textContent = err;
    return;
  }

  loading.classList.remove('hidden');
  report.classList.add('hidden');

  try {
    const result = await analyzeByApi(data);

    refs.core.textContent = result.coreJudgement;
    refs.state.textContent = result.currentState;
    refs.risk.textContent = result.riskWarning;
    refs.action.textContent = result.actionAdvice;
    refs.final.textContent = result.conclusion;

    copyBtn.dataset.reportText = composeReportText(result);
    report.classList.remove('hidden');
    report.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    formError.textContent = error instanceof Error ? error.message : '分析失败，请稍后重试。';
  } finally {
    loading.classList.add('hidden');
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  handleAnalyze();
});

analyzeBtn.addEventListener('click', () => {
  handleAnalyze();
});

copyBtn.addEventListener('click', async () => {
  const text = copyBtn.dataset.reportText || '';
  if (!text) {
    formError.textContent = '请先生成分析报告，再执行复制。';
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制本次结果';
    }, 1200);
  } catch {
    formError.textContent = '复制失败，请手动长按选择报告内容进行复制。';
  }
});

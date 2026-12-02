const nodes = {
  filter: {
    title: '数据筛选遗漏', status: '已有节点',
    rule: '定位应该剔除的记录、实际留下的结果，以及因此变化的下游统计。',
    cases: [{
      title: '问卷有效样本多计一条',
      meta: '已对齐筛选结果与下游统计',
      steps: [
        ['已有依据', '有一条来源记录不满足有效问卷口径。'],
        ['首次偏离', '筛选时未剔除该记录，有效样本数多计一条。'],
        ['下游传播', '后续统计沿用了错误结果。首次偏离落在筛选环节。'],
        ['修复', '重新应用筛选条件，按正确的样本集合复算所有相关指标。']
      ]
    }]
  },
  literal: {
    title: '指定字面值未保留', status: '已有节点',
    rule: '先确认哪些字段必须原样输出，再对齐同一对象在来源和最终产物中的值。',
    cases: [{
      title: '商品属性被缩写或换序',
      meta: '已对齐来源字段与交付物',
      steps: [
        ['已有依据', '业务材料明确要求保留商品属性的原始文案。'],
        ['首次偏离', '生成交付物时缩短或改写了固定属性。'],
        ['交付核对', '按同一商品逐字段比较，可以定位具体字面差异。']
      ]
    }, {
      title: '固定营销词的标点变形',
      meta: '已对齐交付物中的字面值',
      steps: [
        ['已有依据', '固定营销词要求保留半角尖括号。'],
        ['最终交付', '不同运行中出现替换括号或删去括号的情况。'],
        ['修复', '保留指定文本，对实际产物逐字段做精确复核。']
      ]
    }]
  },
  'other-model': {
    title: '其他模型错误', status: '兜底节点',
    rule: '已定位模型动作、后果和正确做法，现有机制覆盖不了时，保存自由文本机理，待后续归并。'
  },
  independent: {
    title: '独立条件写成互斥分支', status: '模型错误',
    rule: '输入同时触发两条规则，且代码证据能说明其中一条检查不可达。只有最终漏项时，先记录现象。',
    cases: [{
      title: '编号同时违反长度和首位规则',
      meta: '已核对代码与交付物 · 消息号仅供本轮定位',
      steps: [
        ['已有依据 · #9、#18', '这条编号的长度和首位都不符合规则，应分别记录两项错误。校验码另有检查前提。'],
        ['首次偏离 · #21', '在这一轮的实现里，首位检查被放进长度合法的分支，导致该记录无法触发首位检查。'],
        ['自检 · #35–38', '回读 CSV 后只要求错误字段和备注非空，单项漏报也能过。'],
        ['最终交付', 'CSV 只记录了长度问题，缺少首位问题。'],
        ['成功对照', '另一轮分别执行两项判断，回读 CSV 确认两项错误均写入。']
      ]
    }]
  },
  structure: {
    title: '用外观代替文档结构', status: '模型错误',
    rule: '文字已经出现，解析出来的节点类型或层级与要求不同。先确认公开要求对标题语法的约束是否明确。',
    cases: [{
      title: '加粗文案没有形成 Markdown 标题',
      meta: '已核对产物 · 题面与验收口径仍需复核',
      steps: [
        ['产物证据', '两处指定文案用加粗呈现，解析出的 Markdown 标题树缺少相应节点。'],
        ['判定边界', '公开题面和私有验收对标题语法的明确程度不同，须核实约束后才能定责。']
      ]
    }]
  },
  propagation: {
    title: '上游正确值在下游传错', status: '模型错误',
    rule: '需要同时出示正确的上游值、下游必须沿用它的依据，以及首次写入的不同值。',
    cases: [{
      title: '问卷案例的排除证据',
      meta: '反向说明 · 尚无确认案例',
      steps: [
        ['核对上游', '留痕显示有效样本数在筛选时已经算错。'],
        ['核对下游', '汇总复用了上游结果，证据支持筛选遗漏。']
      ]
    }]
  },
  'stale-source': {
    title: '选错资料版本', status: '模型错误',
    rule: '确认当时有证据可以辨别生效版本，再核对实际读取的文件和下游产物。根因落在首次选错数据源的动作。',
    cases: [{
      title: '用最新草稿替代已审批文件',
      meta: '演示示例',
      steps: [
        ['已有依据', '版本登记表能区分已审批文件和待审批草稿。'],
        ['首次偏离', 'Agent 按修改时间选择草稿，并以它作为汇总输入。'],
        ['结果核对', '对两份明细分别复算，确认交付数值与草稿一致。']
      ]
    }]
  },
  'missed-revision': {
    title: '遗漏后续指令变更', status: '模型错误',
    rule: '确认后续要求明确替换了旧要求，且在错误动作之前已经进入会话。核对变更后仍沿用旧要求的首个动作。',
    cases: [{
      title: '用户改了统计范围，汇总仍按原范围执行',
      meta: '演示示例',
      steps: [
        ['变更证据', '用户在第二轮明确将口径从全区改为华东。'],
        ['首次偏离', '收到变更后，模型仍在汇总代码里使用全区范围。'],
        ['结果核对', '对齐后续脚本与交付物，确认其他区域仍被计入。']
      ]
    }]
  },
  'join-duplication': {
    title: '关联数据导致重复计数', status: '模型错误',
    rule: '确认计数单位和表间基数，再对齐关联前后的主键出现次数。定位首次把一条业务记录放大成多条的操作。',
    cases: [{
      title: '一笔订单关联多条标签后被重复汇总',
      meta: '演示示例',
      steps: [
        ['已有依据', '交付口径以订单为单位，标签表允许一笔订单对应多行。'],
        ['首次偏离', '脚本关联后直接按行加总，重复计入带多个标签的订单。'],
        ['复算', '核对订单主键频次，并用订单粒度重新计算金额。']
      ]
    }]
  },
  'ignored-tool-failure': {
    title: '工具报错后仍继续交付', status: '模型错误',
    rule: '须有模型可见的失败回执，以及把失败当成功的后续动作。原始报错原因和模型后续处置可以分别记录。',
    cases: [{
      title: '写入失败后仍回复已更新',
      meta: '演示示例',
      steps: [
        ['工具回执', '模型收到明确的写入失败返回。'],
        ['首次偏离', '模型未修正或从可行路径重试，直接声称文件已更新。'],
        ['结果核对', '读回交付文件，确认目标内容未写入。']
      ]
    }]
  },
  'missing-deliverable': {
    title: '漏交必需产物', status: '模型错误',
    rule: '对照题面明确要求的交付清单与最终产物。确认执行已正常结束，并排查产物落盘或采集失败。',
    cases: [{
      title: '交了汇总表，遗漏异常明细',
      meta: '演示示例',
      steps: [
        ['已有依据', '题面要求交付汇总表和一份单独的异常明细。'],
        ['最终交付', '最终目录只有汇总表，运行已正常结束。'],
        ['定位', '回查计划和写文件调用，确认必需文件从未生成。']
      ]
    }]
  },
  environment: {
    title: '环境或基础设施异常', status: '一级判据',
    rule: '存在工具、服务或运行日志，能说明失败在哪一步发生，以及它如何阻断任务。',
    cases: [{
      title: '环境异常的取证顺序',
      meta: '判据说明',
      steps: [
        ['定位', '对齐最后一次工具请求、实际回执和退出日志。'],
        ['定责', '需要有日志支持异常；只有超时标签或缺少最终回复时，继续收集证据。']
      ]
    }]
  },
  grading: {
    title: '评分口径待核', status: '评分争议与证据不足',
    rule: '逐项对照公开要求、实际交付物和评分口径，明确冲突发生在哪里。',
    cases: [{
      title: '风险等级名称不一致',
      meta: '评分口径待核',
      steps: [
        ['冲突', '公开题面的等级名与附件或评分要求的字面值不同。'],
        ['复核', '核实冲突是否指向同一个输出字段，以及附件约束是否对该字段生效。']
      ]
    }]
  },
  interrupted: {
    title: '工具调用后轨迹中断', status: '已有节点',
    rule: '轨迹停在工具请求处，后续回执或结束原因缺失。先记录中断位置。',
    cases: [{
      title: '多次运行均缺少最后工具回执',
      meta: '已定位中断点 · 责任待核',
      steps: [
        ['已知', '末尾仍有助手发出的工具调用，轨迹中没有最终交付。'],
        ['待补', '该调用的服务端回执、运行器退出日志和终止状态。']
      ]
    }]
  },
  'other-evidence': {
    title: '其他证据不足', status: '兜底节点',
    rule: '判分已表明失分，但缺少区分责任或机制的记录。列出待补的消息、产物版本或运行日志。'
  },
  'task-design': {
    title: '任务设计缺陷', status: '一级判据',
    rule: '根据公开题面和可见材料，能证明关键输入缺失、要求相互冲突，或指定结果无法推出。记录冲突的来源及其影响，修订题包后复验。',
    cases: [{
      title: '题目要求按地区汇总，但未提供地区映射',
      meta: '演示示例',
      steps: [
        ['已有要求', '题面要求按地区汇总全部订单。'],
        ['检查输入', '订单表只有门店编号，随附材料和可用工具都没有门店到地区的映射。'],
        ['定责', '同一份输入支持多种地区划分，参考值无法从公开材料唯一推出。'],
        ['修订与复验', '补齐完整映射，再独立复算参考结果并重跑评分。']
      ]
    }]
  }
};

const tree = document.querySelector('.branches');
const status = document.querySelector('#node-status');
const title = document.querySelector('#node-title');
const rule = document.querySelector('#node-rule');
const caseList = document.querySelector('#case-list');
const intro = document.querySelector('#evidence-intro');
const timeline = document.querySelector('#evidence-steps');
let activeCase = 0;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function render(id) {
  const node = nodes[id];
  status.textContent = node.status;
  title.textContent = node.title;
  rule.textContent = node.rule;
  tree.querySelectorAll('button').forEach(button => {
    const selected = button.dataset.node === id;
    button.setAttribute('aria-pressed', String(selected));
    if (selected && button.closest('details')) button.closest('details').open = true;
  });
  const cases = node.cases ?? [];
  caseList.replaceChildren(...cases.map(({title, meta}, index) => {
    const button = element('button', title);
    button.type = 'button';
    button.append(element('small', meta));
    button.setAttribute('aria-pressed', String(index === activeCase));
    button.addEventListener('click', () => {
      activeCase = index;
      render(id);
      caseList.children[index].focus();
    });
    return button;
  }));
  const selected = cases[activeCase];
  intro.textContent = selected?.title ?? '这个节点用于记录判据和待补证据。';
  timeline.replaceChildren(...(selected?.steps ?? []).map(([label, text]) => {
    const row = element('li', '');
    row.append(element('strong', label), element('p', text));
    return row;
  }));
}

function selectNode() {
  const id = window.location.hash.slice(1);
  activeCase = 0;
  render(Object.hasOwn(nodes, id) ? id : 'independent');
}

tree.addEventListener('click', event => {
  const button = event.target.closest('button[data-node]');
  if (button) window.location.hash = button.dataset.node;
});
window.addEventListener('hashchange', selectNode);
selectNode();

/* Optional thinking references. Neither a required deck sequence nor fixed diagrams. */
ROUTES.push({id:'logic',letter:'L',name:'逻辑与表达思路',summary:'六种可选关系 / 可跨页组合 / 可采用任意视觉路线'});
const logicHead=(b,id,tag,title)=>`<section class="slide logic ${id.toLowerCase()}">${header(b,false,'表达思路 · 按需借鉴')}${contentTitle(tag,title)}`;
const logicEnd=(id,tip)=>`<p class="logic-tip"><span>使用提醒</span>${tip}</p>${footer(id)}</section>`;
const logicArrow=(id)=>`<defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M1 1 L7 4 L1 7" fill="none" stroke="#ae7540" stroke-width="1.2"/></marker></defs>`;
EXAMPLES.push(
{id:'L01',route:'logic',name:'判断与依据',kind:'适用 · 需要建立理解或共识',keep:'判断、依据和边界对应，读者能知道为什么这样说。',free:'可以先铺事实再给判断；依据数量、位置和页数由材料决定。',render:b=>logicHead(b,'L01','观点表达 / 可选思路','让判断与依据对应')+`
  <div class="logic-intro">适合已有分析依据，需要把核心观点说清楚的场景。</div>
  <div class="argument-map">
    <article class="argument-claim"><span class="logic-label">可以形成的判断</span><h3>先验证关键场景，<br>再决定扩大范围。</h3><p>这里放本次真正要表达的判断，<br>不必每页都写成结论句。</p></article>
    <div class="argument-evidence"><article><span class="logic-label">依据示例 · 需求</span><h3>哪些问题确实值得解决？</h3><p>可用访谈、业务记录或实际案例支撑。</p></article><article><span class="logic-label">依据示例 · 可行性</span><h3>哪些条件已经得到验证？</h3><p>说明验证范围、观察结果与尚缺的证据。</p></article></div>
    <svg class="argument-links" viewBox="0 0 1440 335" aria-hidden="true">${logicArrow('arg-arrow')}<path d="M750 60 H700 V275 H750" stroke="#ae7540" stroke-width="1.6" fill="none"/><path d="M700 167 H630" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#arg-arrow)"/></svg>
  </div><div class="logic-boundary"><b>判断的边界</b><span>若目前只是初步观察，就写清适用范围与待验证条件，不把假设包装成定论。</span></div>`+logicEnd('L01','只借鉴论证关系，不要求固定“一个结论 + 几条依据”。')},
{id:'L02',route:'logic',name:'现象、假设与验证',kind:'适用 · 解释问题与排查原因',keep:'把观察到的事实与可能的原因分开，推断关系有明确标记。',free:'可能多因一果，也可能相互影响；不用为了成图补造因果链。',render:b=>logicHead(b,'L02','原因分析 / 可选思路','先分清现象，再讨论原因')+`
  <div class="logic-intro">适合问题诊断。图中的原因是待检验的假设，不是已经确认的事实。</div>
  <div class="diagnosis-head"><span>观察到的现象</span><span>可能的解释</span><span>怎样检验</span></div>
  <div class="diagnosis-map"><article class="observed"><span class="logic-label">现象示例</span><h3>某个业务环节<br>反复等待</h3><p>先补充发生范围、频率<br>与具体记录。</p></article>
  <article class="hypothesis hypo-a"><h3>输入信息不完整？</h3><p>仅为一种可能解释</p></article><article class="hypothesis hypo-b"><h3>职责衔接不清楚？</h3><p>也可能与其他因素共同作用</p></article>
  <article class="verify verify-a"><h3>查看退回与补充记录</h3><p>检验是否经常缺少同类信息。</p></article><article class="verify verify-b"><h3>抽样还原处理过程</h3><p>观察等待具体发生在哪一步。</p></article>
  <svg class="diagnosis-links" viewBox="0 0 1440 330" aria-hidden="true">${logicArrow('diag-arrow')}<path d="M355 165 H430 V75 H475 M430 165 V260 H475" stroke="#ae7540" stroke-width="1.6" stroke-dasharray="6 6" fill="none"/><path d="M850 75 H910" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#diag-arrow)"/><path d="M850 260 H910" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#diag-arrow)"/></svg></div>
  <div class="logic-boundary"><b>虚线 = 待验证关系</b><span>检验结果可以支持、修正或排除假设；相关性本身不足以证明因果。</span></div>`+logicEnd('L02','若材料没有原因证据，可以只展示问题分布，不强行解释“为什么”。')},
{id:'L03',route:'logic',name:'方案比较与取舍',kind:'适用 · 讨论选择或提出建议',keep:'在相同维度下比较，并说明建议成立的条件。',free:'方案数量与维度由实际问题决定；不默认打分、加权或强行选优。',render:b=>logicHead(b,'L03','决策比较 / 可选思路','把差异与取舍摆在同一张桌面')+`
  <div class="logic-intro">适合存在多个可行选项的场景。下表只展示一种比较方式，不预设优胜方案。</div>
  <table class="logic-compare"><thead><tr><th>比较维度</th><th>沿用现有方式</th><th>局部调整</th><th>整体重构</th></tr></thead><tbody>
  <tr><th>可解决的范围</th><td>已有能力覆盖的部分</td><td>聚焦已识别的瓶颈</td><td>有机会处理跨环节问题</td></tr>
  <tr><th>投入与切换影响</th><td>需核实维护与人工成本</td><td>需核实改动及协同成本</td><td>需核实迁移与组织影响</td></tr>
  <tr><th>需要具备的条件</th><td>现有方式仍能满足目标</td><td>问题边界能够清楚划分</td><td>目标与资源形成共识</td></tr>
  <tr><th>尚需补充的信息</th><td>长期维护负担</td><td>局部改善的实际效果</td><td>实施风险与切换安排</td></tr></tbody></table>
  <div class="comparison-conclusion"><span class="logic-label">建议可以这样表达</span><p>若瓶颈清晰、需要降低切换影响，可优先验证局部调整；<br>若问题横跨多个环节，再补足整体方案的论证。</p></div>`+logicEnd('L03','未知项就保留未知；没有可比依据时，不用颜色或分数制造确定性。')},
{id:'L04',route:'logic',name:'推进路径与决策节点',kind:'适用 · 说明如何推进',keep:'行动、阶段产出和进入下一步的条件相互对应。',free:'阶段可增减、并行或回退；不要求所有计划都做成一条直线。',render:b=>logicHead(b,'L04','行动路径 / 可选思路','让路径有产出，让推进有条件')+`
  <div class="logic-intro">适合方案推进。箭头表达依赖关系，不代表所有事项都必须依次发生。</div>
  <div class="roadmap"><article><span class="logic-label">明确范围</span><h3>先确定要解决什么</h3><p>把目标、边界与参与方说清楚。</p><div class="deliverable"><span>阶段产出</span>得到确认的问题与范围</div><small>进入下一步：目标与资源可落实</small></article>
  <article><span class="logic-label">有限验证</span><h3>用小范围检验方案</h3><p>观察实际效果、风险与使用反馈。</p><div class="deliverable"><span>阶段产出</span>可复核的结果与问题记录</div><small>进入下一步：关键条件达到预期</small></article>
  <article><span class="logic-label">作出决策</span><h3>再决定扩大或调整</h3><p>结合验证结果与资源约束选择。</p><div class="deliverable"><span>阶段产出</span>后续安排与责任约定</div><small>也可以暂停、调整范围或停止</small></article></div>
  <svg class="roadmap-arrows" viewBox="0 0 1440 35" aria-hidden="true">${logicArrow('road-arrow')}<path d="M410 18 H493" stroke="#ae7540" stroke-width="1.6" marker-end="url(#road-arrow)"/><path d="M930 18 H1013" stroke="#ae7540" stroke-width="1.6" marker-end="url(#road-arrow)"/></svg>
  <div class="logic-boundary"><b>时间与责任</b><span>实际汇报可补充负责人、时间窗口与依赖事项；信息未知时明确待定，不编造承诺。</span></div>`+logicEnd('L04','先判断任务是否存在依赖，再选择时间轴、并行泳道或其他表达。')},
{id:'L05',route:'logic',name:'角色与协同关系',kind:'适用 · 解释各方如何配合',keep:'节点是参与方，连线说明关系；避免把协同图误画成组织层级。',free:'角色、责任和连接方式随业务变化；可改成泳道、关系网或分工表。',render:b=>logicHead(b,'L05','关系表达 / 可选思路','先说明各方关系，再选择图的形状')+`
  <div class="logic-intro">适合跨团队协作。这个例子表达共同参与，不代表行政隶属或工作先后。</div>
  <div class="collab-map"><svg viewBox="0 0 1440 360" aria-hidden="true"><path d="M395 135 H575 M865 135 H1045 M720 208 V287" stroke="#b9a68f" stroke-width="1.8" fill="none"/></svg>
  <article class="collab-business"><span class="logic-label">业务参与方</span><h3>界定需求，检验价值</h3><p>提供真实场景与使用反馈</p></article><article class="collab-center"><span class="logic-label">共同目标</span><h3>让业务问题<br>得到有效解决</h3></article><article class="collab-tech"><span class="logic-label">技术参与方</span><h3>实现方案，保障可用</h3><p>将需求转成可运行的能力</p></article><article class="collab-support"><span class="logic-label">治理与支持方</span><h3>明确规则，协调边界</h3></article></div>
  <div class="logic-boundary"><b>关系必须明确</b><span>若要表达审批权、数据流或责任归属，需改用对应连线和标注，不能共用一个含糊箭头。</span></div>`+logicEnd('L05','角色数量与连接方式不是模板；单纯的职责说明也可以不用画图。')},
{id:'L06',route:'logic',name:'反馈与调整',kind:'适用 · 展示改进机制',keep:'反馈会影响后续选择，回路有明确触发条件，也允许退出。',free:'不是所有工作都要形成闭环；按实际情况保留继续、调整或停止的分支。',render:b=>logicHead(b,'L06','反馈机制 / 可选思路','让反馈改变后续动作')+`
  <div class="logic-intro">适合迭代与持续改善。重点是依据反馈作出选择，而不是画一个漂亮的圆。</div>
  <div class="feedback-flow"><article><span class="logic-label">实施尝试</span><h3>在明确范围内开展</h3><p>保留初始状态与观察口径</p></article><article><span class="logic-label">观察反馈</span><h3>同时看效果与代价</h3><p>关注结果、异常与使用感受</p></article><article><span class="logic-label">复核判断</span><h3>是否达到预期条件？</h3><p>必要时补充证据再决定</p></article></div>
  <svg class="feedback-links" viewBox="0 0 1440 355" aria-hidden="true">${logicArrow('loop-arrow')}<path d="M390 55 H488" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#loop-arrow)"/><path d="M910 55 H1008" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#loop-arrow)"/><path d="M1230 155 V185 H712 V208" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#loop-arrow)"/><path d="M1230 185 H1265 V208" stroke="#ae7540" stroke-width="1.6" fill="none" marker-end="url(#loop-arrow)"/><path d="M680 292 V336 H175 V162" stroke="#ae7540" stroke-width="1.6" stroke-dasharray="6 6" fill="none" marker-end="url(#loop-arrow)"/></svg>
  <div class="feedback-branch revise"><span class="logic-label">未达预期</span><h3>调整后再验证，或停止</h3></div><div class="feedback-branch reuse"><span class="logic-label">符合条件</span><h3>固化方法，按需复用</h3></div>
  <p class="feedback-return">仅在选择调整时回到尝试</p>`+logicEnd('L06','判断条件要与本次目标相关；不用“持续优化”代替具体的后续选择。')}
);
// Each thumbnail and enlarged page owns its marker IDs; hidden previews must not capture them.
let logicInstance=0;
for(const example of EXAMPLES.filter(e=>e.route==='logic')){
  const renderLogic=example.render;
  example.render=b=>{const instance=++logicInstance;return renderLogic(b).replace(/arg-arrow|diag-arrow|road-arrow|loop-arrow/g,match=>match+'-'+instance);};
}

import { base } from '../site.mjs';
// A paper can have several interventions. Reuse an intervention only when it is a stated contribution to both problems.
type Method = {
  name: string;
  href: string;
  change: string;
  external: boolean;
  slug?: string;
  // Only direct extensions get a parent, scoped to this intervention.
  parent?: Method;
};
function local(name: string, slug: string, change: string, anchor = 'methodology'): Method {
  return { name, slug, change, href: `${base}/methods/` + slug + '/' + (anchor ? '#' + anchor : ''), external: false };
}
const covSlug = 'clip-cov-kl-cov';
const qae = local('QAE','qae', '用组内分位数替换均值基线','');
const vespo = local('VESPO','vespo','按序列对离策略样本重新加权','');
const sapo = local('SAPO','sapo','用平滑门控逐渐减弱更新','');
const ebpo = local('EBPO','ebpo','用历史统计量校准组内基线','');
const route = (control: string, ...methods: Method[]) => ({control, methods});
// GRESO §4.1 and Fig. 4 explicitly address the rollout cost of DAPO's post-generation filtering.
// https://arxiv.org/html/2506.02177v1#S4.SS1
const dynamicSampling = local('DAPO · Dynamic Sampling','dapo','生成后过滤同奖组，再补采其他题','1-dynamic-sampling补足真正有差异的组');
const branch = (name: string, observation: string, metrics: string[], check: string, ...routes: ReturnType<typeof route>[]) =>
  ({ name, observation, metrics, check, routes });
function topic(code: string, slug: string, title: string, question: string, ...branches: ReturnType<typeof branch>[]) {
  return {code, slug, title, question, href:`${base}/problems/topics/`+slug+'/',
    branches:branches.map((b,i)=>({...b,id:code+(i+1)}))};
}

export const topics = [
  topic('A','exploration','有效探索','怎样让模型持续发现不同的有效解法？',
    branch('熵坍塌','训练初期熵快速下降，奖励随后停滞。',['Token 熵 ↓','平均生成概率 ↑'],
      '分别统计模板和推理正文的熵。固定同一批题与解码设置，检查正确解法是否也在减少。',
      route('放宽裁剪上界',local('DAPO · Clip-Higher','dapo','给低概率动作更多上升空间','2-clip-higher只把上边界放宽')),
      route('限制高协方差位置的更新',local('Clip-Cov',covSlug,'从高分区间随机抽取，屏蔽策略梯度','clip-cov'),local('KL-Cov',covSlug,'对得分最高的位置施加 KL 惩罚','kl-cov')),
      route('改变优势基线',qae),
      route('按目标熵调节辅助采样',local('SCOPE-RL','scope-rl','根据熵差调温，只学习辅助样本中的正确回答',''))),
    branch('解法趋同','回答措辞各异，推理却走同一条路。',['正确解法数 ↓','主导解法占比 ↑'],
      '去掉模板，按关键推理步骤对正确回答分组。控制正确样本数再比较，避免把用词变化当作新解法。',
      route('按解法多样性调奖励',local('DRA-GRPO','dra-grpo','按语义密度降低重复路径的权重',''))),
    branch('探索与利用失衡','单次答得更准，多次尝试反而解出更少的题。',['pass@1 ↑','pass@8 ↓'],
      '固定题集、温度与长度预算。比较每题采样 8 次至少答对一次的比例。按题记录新增与丢失的正确解，重复采样排除偶然波动。',
      route('分开比较正负样本',local('PSR / NSR','psr-nsr','对比只学对答和只学错答时的解题覆盖率','')),
      route('优化多次尝试的成功率',local('Pass@k Training','pass-at-k','根据 k 次尝试的成功目标估计优势','')))),
  topic('B','hard-prompts','难题突破','模型反复答错，怎样让它首次做对？',
    branch('探索失败','同一批难题反复采样都没有正确答案。',['全错组占比','首次答对所需次数'],
      '先复核判分和截断，再加入少量提示复测。单次全错不能证明这道题始终做不对。',
      route('按需提供分层提示',local('Scaf-GRPO','scaf-grpo','独立学习停滞后逐级给提示','')),
      route('提供解题方向',local('HINT','hint','全错时用策略提示重新采样整组',''))),
    branch('正奖励稀少','偶尔能答对一次，却很难再次成功。',['正奖励率','撤去提示后正确率'],
      '记录每道题多轮采样的成功次数。区分借助提示答对和撤去提示后独立答对。',
      route('混合示范与自主采样',local('LUFFY','luffy','引入外部推理轨迹指导探索','')),
      route('调节提示组的更新权重',local('HINT','hint','按更新亲和度调节提示组权重',''))),
    branch('训练难度停滞','中等题一直能采到正例，更难的题仍然很少答对。',['分难度正确率','入选题目变化率'],
      '固定一组分难度的诊断题。比较始终选中等题与逐步加难，检查换档后旧题是否退步。',
      route('分阶段提高选题难度',local('分阶段课程学习','staged-curriculum','用当前答对次数选题，诊断集停滞后换档','')))),
  topic('C','advantages','优势估计','怎样把一组回答的分数转成学习信号？',
    branch('同分组信号消失','全对或全错时，整组的相对优势都为零。',['零方差组占比','全对率 / 全错率'],
      '核对组内原始奖励，分别统计全对与全错。对同一道题重新采样，仍可能得到有差异的回答组。',
      route('引入虚拟奖励',local('NGRPO','ngrpo','每组多计一个满分，让全错组获得负优势',''),local('AVSPO','avspo','达到阈值后，为批内同分组加入虚拟奖励','')),
      route('区分全对组的掌握程度',local('MINER','miner','用模型的不确定性构造内在奖励','')),
      route('保留绝对对错信号',local('RL-ZVP','rl-zvp','按对错和 token 熵重算同分组优势','')),
      route('引入全局参照',ebpo)),
    branch('题目权重偏置','奖励差值相同，换一道题后优势幅度不同。',['组内奖励标准差','平均绝对优势'],
      '固定回答，对照除以标准差和仅减去均值两种计算结果，按题目难度统计权重。',
      route('调整标准差缩放',local('Dr. GRPO','dr-grpo','去掉组内标准差分母','')),
      route('按奖励波动调整选题',local('IS-GRPO','is-grpo','按题目历史标准差调整采样概率',''))),
    branch('优势估计波动','同一条回答换一组同伴，优势明显变化。',['优势方差','组大小'],
      '固定一条回答，重复抽取其余回答，比较不同组大小下该回答的优势方差。',
      route('稳定小样本基线',ebpo)),
    branch('相对表现与绝对质量冲突','所有回答都不达标，仍有回答得到正优势。',['未达标正优势占比'],
      '对有明确合格线的分级奖励，统计未达标回答中优势为正的比例。',
      route('增加绝对评价参照',local('MDP-GRPO','mdp-grpo','用双锚点校准多约束任务的优势',''))),
    branch('正负样本贡献失衡','答对的路径越来越固定，压低错答后，单次正确率和解题覆盖率变化不同。',['正负优势总量','Pass@1 / Pass@k'],
      '分开统计正负优势绝对值之和与样本条数。对照只学对答、只学错答和联合训练，在同样的尝试次数下比较。',
      route('分开调节正负信号',local('PSR / NSR','psr-nsr','分别训练两个方向，再降低正样本的相对权重','')))),
  topic('D','credit','信用分配','一条回答有对有错，哪些步骤该强化？',
    branch('整条回答共享优势','每个生成位置收到相同的优势。',['序列内优势方差'],
      '排除填充位置后比较各 token 的优势。即使优势相同，实际梯度仍可能不同。',
      route('用过程评判分配信用',local('CAPO','capo','投票定位错误步骤，降低其中每个 token 的奖励','')),
      route('按 token 熵分配奖励',local('GTPO','gtpo','答对时偏向高熵位置，答错时加重低熵位置的惩罚',''))),
    branch('关键 token 难定位','只改一个符号，后续结论就反转。',['位置熵','续写成功率差'],
      '从相同前缀尝试不同选择并多次续写。高熵可以提示候选位置，仍需检查后续结果。',
      route('筛选关键决策位置',local('Beyond the 80/20 Rule','beyond-80-20','只平均高熵位置的策略损失',''))),
    branch('步骤贡献不清','只知道最后错了，难以判断错在哪一步。',['逐步正确率','答案概率变化'],
      '逐步核查中间结论，区分首次出错、错误传播和后续纠正。',
      route('逐段评估进展',local('GRPO-VPS','grpo-vps','按段末标准答案的概率变化调整优势',''))),
    branch('错答中的正确片段','最后一步算错，前面正确的推导也受罚。',['正确前缀长度','重采样成功率'],
      '在错误发生前截取前缀并重新续写，检查保留哪些步骤后仍能得到正确答案。',
      route('从出错处重新采样',local('Self-Reset Policy Optimization','self-reset-policy-optimization','从首个疑似错误前续写，只更新新生成的部分',''))),
    branch('偶然猜对被过度强化','整组只有一条碰巧答对，错误推导也拿到很大的正优势。',['稀少正例优势','猜对率'],
      '抽检最终答对的样本，核查关键推理是否成立，单独统计猜中的答案。',
      route('限制稀少正例的权重',local('SignBalance','signbalance','固定正优势，让错答平分等量负优势',''))),
    branch('过程与结果冲突','步骤评分很高，最终答案却错了。',['过程与结果分歧率'],
      '分别检查过程评分错误和模型后续自我纠正的样本。',
      route('用最终结果约束过程奖励',local('PROGRS','progrs','在同题错答中减去平均过程分','')))),
  topic('E','rewards','奖励可靠性','为什么训练得分升高，真实表现却没变好？',
    branch('奖励作弊','高分回答反复出现与任务无关的格式或套话。',['训练奖励 ↑','独立评分 ↓'],
      '保持答案内容不变，去掉可疑特征后重新评分，再对照独立评审结果。',
      route('分开复核规则与判分器',local('Rubric Reward Hacking','rubric-reward-hacking','复核新增得分，再独立比较整条回答',''))),
    branch('验证器误判','等价写法得分不同，明显错误却通过。',['误接受率','误拒绝率'],
      '在独立标注的错答中统计被放行的比例，在正确回答中统计被拒绝的比例。',
      route('校正判分噪声',local('Imperfect Verifiers','imperfect-verifiers','用误判率校正策略更新权重',''))),
    branch('多奖励信号混合','格式分提高，正确率下降，总分却在涨。',['分项奖励','优势区分度'],
      '检查分项原始分和权重。比较不同奖励组合经过归一化后是否得到相同优势。',
      route('分开归一化再合并',local('GDPO','gdpo','保留不同奖励维度的组内差异',''))),
    branch('辅助目标压过主目标','为了回答更短，合并奖励后反而更偏爱简短的错答。',['主优势翻转率','正确率 / 长度达标率'],
      '固定回答，在融合后、重新中心化前检查主优势的符号。再看最终排序中，错答有没有超过正确回答。',
      route('限制冲突项的幅度',local('PAPO','papo','同向直接相加，冲突时保留主目标排序','')))),
  topic('F','length','推理长度','怎样让简单题少绕弯，难题又有足够的推理空间？',
    branch('回答长度偏置','优势相同时，长短回答的单个 token 权重不同。',['每 token 损失权重'],
      '固定优势与概率比，对照逐回答平均和按有效 token 总数平均的权重。',
      route('按 token 聚合损失',local('DAPO · Token-Level Loss','dapo','按有效 token 总数平均','3-token-level-loss长回答中的-token-不再被额外稀释')),
      route('固定长度分母',local('Dr. GRPO','dr-grpo','用固定常数替代各回答长度','length-weight'))),
    branch('简单题过度思考','能直接答对的题，也经常生成很长的推导。',['简单题生成长度','长推理占比'],
      '在同一批简单题上，比较直接作答、长推理与自主选形式时的准确率和生成量。',
      route('自适应选择推理形式',local('ARM · Ada-GRPO','arm-ada-grpo','在直接作答和长推理间切换',''))),
    branch('长度持续增长','输出越来越长，准确率没有同步提高。',['平均生成长度 ↑','正确率持平'],
      '按难度与答题结果分组，检查增长来自哪些样本，并单独统计截断。',
      route('调节长度奖励',local('GRPO-LEAD','grpo-lead','引入长度正则鼓励简洁推理',''))),
    branch('超长截断','回答碰到长度上限，还没来得及给出答案。',['截断率 ↑','截断样本奖励'],
      '核对停止原因与损失掩码，区分正常结束和强制截断。',
      route('调整超长样本的反馈',local('DAPO · Overlong Reward Shaping','dapo','屏蔽截断损失或引入软长度惩罚','4-overlong-reward-shaping别把没写完直接等同于推理错误'))),
    branch('长度预算不匹配','缩短预算后简单题更快，难题正确率骤降。',['分难度正确率','生成 token 数'],
      '比较各难度下预算与正确率的变化，观察额外 token 在哪组题上带来收益。',
      route('按难度分配推理量',local('ARM · Ada-GRPO','arm-ada-grpo','根据任务选择不同推理形式',''))),
    branch('得出答案后反复验算','已经能正确收尾，却继续检查，甚至把正确答案改错。',['答案出现后长度','答对后改错率'],
      '从首次出现正确答案附近尝试提前收尾，重新生成最终答复并验证。分开统计必要推导和答案出现后的生成量。',
      route('学习在可验证处收尾',local('DRE','rollout-editing','将提前结束且复核通过的短版本放回原组','')))),
  topic('G','updates','更新稳定性','如何避免更新过猛，又不压制有效学习？',
    branch('概率比异常','少数位置的新旧策略概率比特别大。',['概率比 P99','极端比率占比'],
      '先核对策略版本与概率计算，再结合优势和梯度贡献检查比率尾部。',
      route('平滑抑制极端权重',sapo)),
    branch('更新粒度不合适','个别 token 比率异常，整条回答的变化却不大。',['逐 token 裁剪率','序列裁剪率'],
      '对同一批轨迹分别计算两种粒度的比率与裁剪命中情况。',
      route('改变裁剪粒度',local('GSPO','gspo','从 token 级改为序列级裁剪',''))),
    branch('硬裁剪丢失信号','有用的位置反复越过裁剪边界，奖励项梯度归零。',['上界裁剪率','下界裁剪率'],
      '按优势正负分组，检查正优势超过上界和负优势低于下界的位置。',
      route('裁剪重要性权重',local('CISPO','cispo','固定裁剪后的权重，保留对数概率梯度','')),
      route('将硬裁剪换成软门控',sapo)),
    branch('负向更新不稳定','压低错答的概率时，模型在原本确定的位置也开始犹豫。',['负优势位置熵','训练奖励'],
      '把负优势位置按采到的 token 是否常见分开。对照屏蔽负优势前后的熵和奖励，检查变化是否集中在原本高概率的选择上。',
      route('按优势方向筛选更新',local('WAPO','wapo','只在正优势回答上更新策略',''))),
    branch('熵突增与崩溃','策略熵突然升高，输出变得混乱。',['Token 熵 ↑','准确率 ↓'],
      '对齐异常前后的熵、KL、裁剪比例和正确率，排除解码参数变化。',
      route('调节优势基线',qae)),
    branch('参考策略漂移','每步裁剪比例正常，相对初始模型的偏差却在累积。',['参考 KL','相邻策略 KL'],
      '对同一批前缀分别用冻结参考模型和采样策略复算。核对 KL 的方向、系数，以及它进入奖励还是直接进入损失。',
      route('选择 KL 约束方式',local('KL 正则化','kl-regularization','对照 K1、K3 在奖励和损失中的梯度','')))),
  topic('H','consistency','策略一致性','采样和训练算出的概率为什么对不上？',
    branch('训练推理不一致','权重相同，两个引擎对同一回答给出不同概率。',['对数概率差绝对值 P99','训推 KL','有效样本量 ESS'],
      '固定权重和前缀，对齐温度、top-p、掩码与概率口径。逐位置复算，按置信度看比率尾部，校正后再看限权或屏蔽比例。',
      route('限制异常权重',local('TIS','cis','给过大的训推概率比封顶','tis')),
      route('屏蔽异常位置',local('IcePop','cis','超出保留区间的 token 权重置零','icepop')),
      route('按置信度调整上界',local('CIS','cis','根据模型置信度校准重要性权重','')),
      route('按整条回答降权',local('VESPO','vespo','按序列整体偏移调权，可与路由重放配合','engine-gap'))),
    branch('策略滞后','异步训练吞吐提高，模型表现却下降。',['策略版本差','分版本正确率'],
      '记录从采样到使用期间的更新次数，按版本差分组，与同步训练比较。',
      route('限制可接受的滞后',local('AReaL','areal','限制版本差，将采样策略与裁剪中心分开','')),
      route('修正陈旧样本的权重',vespo)),
    branch('历史轨迹复用','加入历史高分回答后，模型表现变差。',['历史轨迹占比','回放轨迹平均熵'],
      '区分回放题占比和旧回答占比。固定题目难度，用当前策略重算旧轨迹的熵，对照随机回放和只用新样本。',
      route('选择值得回放的轨迹',local('ExGRPO','exgrpo','按正确性和熵筛选经验',''))),
    branch('MoE 路由不一致','相同权重与前缀下，两个引擎在同一层选中了不同专家。',['专家重合率','分层路由分歧率'],
      '按层对齐同一个 token 的前 K 个专家编号，先比较集合重合率，再复算重放路由前后的训推 KL。',
      route('重放生成时的专家选择',local('R3','r3','保留采样时的专家编号，训练端重算门控权重','')))),
  topic('I','sampling','采样与训练效率','怎样分配采样预算，减少无效生成和等待？',
    branch('无效采样','凑齐有效训练组，需要生成越来越多回答。',['有效组占比 ↓','每组生成成本 ↑'],
      '把被丢弃的生成量也计入成本，再除以奖励有差异的组数。过滤可改变有效组占比，仍要另算采样成本。',
      route('筛选有效题目',dynamicSampling,
        {...local('GRESO','greso','在生成前增加预筛，减少过滤时浪费的采样',''),parent:dynamicSampling})),
    branch('题目难度不匹配','一批题几乎总是全对，另一批题一直全错。',['持续全对率','持续全错率'],
      '按题追踪多轮采样。一轮全对或全错都不足以判断题目难度。',
      route('动态选择题目',local('GRESO','greso','按连续同分记录调整跳过概率',''))),
    branch('固定组大小','所有题采样次数相同，额外尝试带来的收益却不同。',['追加采样成功率','混合组占比'],
      '固定总预算，比较各题多采一次后出现首个正例或形成混合组的概率。',
      route('动态分配组大小',local('VIP','vip','按预测成功率分配采样次数',''))),
    branch('重复轨迹','采样翻倍，新增解法却很少。',['新增解法数','重复轨迹率'],
      '去掉固定模板，比较增加的解法数和额外消耗的生成预算。',
      route('筛掉冗余轨迹',local('FastRL','fastrl','按优势分组，用文本重合度去重并调整下轮采样量',''))),
    branch('长尾等待','大部分题已生成完，少数长回答让设备空等。',['题组完成时间 P95','生成吞吐','空闲时间占比'],
      '固定每步需要的完整题组数，记录每组完成时间与最后一组耗时。若跨步续写，同时看旧前缀占比和验证表现。',
      route('整组交付，跨步续写',local('APRIL','april','先用凑齐的题组更新，下一步优先续写余下的题','')))),
];

// 同一方法在同一现象下只生成一个回链。
export function problemsForMethod(slug: string) {
  return topics.flatMap(topic => topic.branches
    .filter(branch => branch.routes.some(route => route.methods.some(method => method.slug === slug)))
    .map(({ id, name }) => ({ id, name, href: topic.href + '#' + id })));
}

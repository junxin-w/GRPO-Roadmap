import { topics } from './problem-topics';
import { explorationRows, type Entry } from './exploration-extensions';

// Anchor each comparison to a branch AND an intervention. One paper can occur
// in multiple branches, e.g. Dr. GRPO on reward scaling vs loss aggregation.
const byBranch: Record<string, Record<string, Entry[]>> = {
  A1: {
    'DAPO · Clip-Higher': explorationRows['DAPO · Clip-Higher'],
    'KL-Cov': explorationRows['KL-Cov'],
  },
  A2: { 'DRA-GRPO': explorationRows['DRA-GRPO'] },
  A3: {
    'PSR / NSR': explorationRows['PSR / NSR'],
    'Pass@k Training': explorationRows['Pass@k Training'],
  },
  B2: {
    LUFFY: [
      // RePO, eqs. 5–7. MOER, expert prefix guidance and selective rollback.
      {
        method: 'RePO', paper: '2602.10819',
        question: '专家的表达和当前模型差得很远，怎样把示范放进训练组？',
        change: '先让模型读完专家解法，用自己的方式重写一遍。再让它独立答题。只有当组内低于奖励门槛的回答占比达到阈值时，才用重写版替换得分最低的一条。',
      },
      {
        method: 'MOER', paper: '2610.30873',
        question: '混入整条专家答案时，模型没有机会自己接着解。只给开头又可能续写失败。',
        change: '给出一段专家推理，让模型续写，训练越往后给的前缀越短。续写通过验证就保留这条拼接解法，失败则换回完整示范。两种情况都按有外部指导的样本更新。',
      },
    ],
  },
  C5: { 'PSR / NSR': explorationRows['PSR / NSR'] },
  D2: {
    'Beyond the 80/20 Rule': [
      // SPINE §3.2–3.3, GMTS "Comparison with ETS".
      {
        method: 'SPINE', paper: '2511.17938',
        question: '每条回答中需要做选择的位置有多有少，都保留熵最高的 20% 合适吗？',
        change: '在测试时训练中，按每条回答自己的熵分布找分界点，让高低两组尽量分开。只更新高熵一侧的位置，并在这些位置的熵超出目标范围时加惩罚。',
      },
      {
        method: 'GMTS', paper: '2608.30632',
        question: '两个位置的熵一样，所在回答的优势却不同。哪个位置对更新的影响更大？',
        change: '给每个位置打分。用熵乘以该位置梯度系数的绝对值，系数计入优势、概率比、裁剪和 KL 项。再按分数从整个批次选出靠前的一部分 token 更新。',
      },
    ],
  },
  E3: {
    GDPO: [
      // SA-MRPO §3, DARA eqs. 6–7, MRTPO §4.2–4.3.
      {
        method: 'SA-MRPO', paper: '2608.16072',
        question: '格式分已接近满分，偶尔一次格式错误仍能让这一项在组内占很大权重。',
        change: '保留各项奖励的组内标准化。合并前，按各项的分数上下限计算本批平均分离满分还有多远。越接近满分，这一项的权重就降得越多。',
      },
      {
        method: 'DARA', paper: '2610.00574',
        question: '某项奖励只在少数题里有差异。各项分开标准化后，它在整批中的信号仍然很弱。',
        change: '逐项统计组内分数有差异的题占多大比例。占比越低，给已有信号的放大倍数越高，并设置上限。可以同时放大正负优势，也可以只放大正优势。',
      },
      {
        method: 'MRTPO', paper: '2610.21439',
        question: '漏了一个格式标签，为什么连回答里的计算步骤也要分到同样的格式惩罚？',
        change: '逐项分配优势。对同一条回答，分别提供和去掉该项判分信息，重算每个位置的下一个 token 分布。两次分布差异越大，该位置分到的这项奖惩就越多。',
      },
    ],
  },
  F1: {
    'DAPO · Token-Level Loss': [
      // λ-GRPO §2.2–2.3. The length weights sum to the group size.
      {
        method: 'λ-GRPO', paper: '2510.06870',
        question: 'DAPO 给每个 token 相同的基础权重。能否让训练自己决定更偏向长回答还是短回答？',
        change: '先看每条回答比同组平均长度长或短多少，再用可学习的参数 λ 调整它的每个 token 的权重。λ 为正时偏向长回答，为负时偏向短回答，为零时回到等权。',
      },
    ],
    'Dr. GRPO': [
      // VL Norm §3. The per-response sum is weighted before group aggregation.
      {
        method: 'VL Norm', paper: '2509.07558',
        question: '固定分母后，长回答累加的项更多。组内长短相差很大时，怎样减小更新波动？',
        change: '先把每条回答的 token 损失相加，再按 1 / 长度ᵅ 分配组内权重，最后乘统一的缩放系数。α 为 0 时回到固定分母。α 为 1 时，长度翻倍，每个 token 的权重减半。',
      },
    ],
  },
  G1: {
    SAPO: [
      // Smooth Gate Functions, eqs. 6–8. Compare the derivatives at fixed temperature.
      {
        method: 'Smooth Gates', paper: '2602.19345',
        question: '概率比远离 1 时，SAPO 的门控会削弱梯度。削弱得多快合适？',
        change: '保留概率比等于 1 时的梯度，把 sigmoid 换成不同的平滑函数。在相同温度下，远离 1 时，反正切和 Softsign 的导数衰减较慢，误差函数的导数衰减更快。',
      },
    ],
  },
  G2: {
    GSPO: [
      // DHPO eqs. 10–11, entropy-guided variant.
      {
        method: 'DHPO', paper: '2601.05607',
        question: '同一条回答共用一个概率比，怎样保留关键位置自己的变化？',
        change: '同时计算单个 token 和整条回答的概率比，两者各用一套裁剪边界。在按熵混合的版本里，模型越犹豫，越看重当前位置的比率，越确定，越看重整条回答的比率。',
      },
    ],
  },
  G3: {
    CISPO: [
      // DISPO §4, eqs. 8–9.
      {
        method: 'DISPO', paper: '2602.00983',
        question: '放宽上界会同时改变答对和答错时的更新，怎样只调其中一边？',
        change: '保留 CISPO 裁剪权重后仍对对数概率求梯度的做法。正优势和负优势各设一对上下界，四个边界分别调。例如，只提高正优势的上界，错答的裁剪范围保持不变。',
      },
    ],
    SAPO: [
      // SSPO eqs. 11 and 14.
      {
        method: 'SSPO', paper: '2602.19327',
        question: '长回答里各位置的概率比相差很大，逐个位置做软门控后，怎样兼顾整条回答的变化？',
        change: '先把每个 token 的概率比送入平滑门控函数，再对同一回答的所有门控值取几何平均，乘上这条回答的优势。这样每个位置的更新同时受局部门控和整条回答的权重影响。',
      },
    ],
  },
  H1: {
    TIS: [
      // AIS eqs. 9–10 and 17–18.
      {
        method: 'AIS', paper: '2605.13907',
        question: '量化采样时，有的批次训推差异很小，有的批次校正后反而波动很大。每批都要完全采用截断权重吗？',
        change: '先按 TIS 给概率比封顶，再在 1 和封顶后的权重之间取值。训推差异大且权重可靠时加强校正。有效样本量太低或加权后优势波动过大时，就把权重拉回 1 附近。',
      },
    ],
  },
  H2: {
    AReaL: [
      // A-3PO eq. 3, staleness-aware log interpolation.
      {
        method: 'A-3PO', paper: '2512.06547',
        question: '把采样策略和裁剪中心分开后，怎样省去为计算裁剪中心多跑的一次模型前向？',
        change: '用已有的采样策略和当前策略的对数概率做加权平均，估计用作裁剪中心的策略。样本落后的版本越多，估计值就越靠近当前策略。',
      },
    ],
  },
  H4: {
    R3: [
      // PR2 Appendix C.2, eqs. 22–23. Pr³ specifically extends rollout routing replay.
      {
        method: 'Pr³', paper: '2606.00395',
        question: '生成时选好的专家可以重放，但模型更新几步后，路由器偏好的专家已经变了。',
        change: '生成时先预测路由分数接下来会怎样变化，用修正后的分数选专家并记录编号。训练时重放这些编号，用当前路由器重算权重，同时用训练时观察到的路由分布教预测器。',
      },
    ],
  },
  I1: {
    'DAPO · Dynamic Sampling': [
      // GRESO §4, LSPO algorithm 1 and eq. 11, VIGOR §3.
      {
        method: 'GRESO', paper: '2506.02177',
        question: '生成完才丢掉全对或全错的组，能否提前省下这部分采样？',
        change: '在生成前加一次筛选。某题连续采到同分组的次数越多，下次越可能跳过。实际采到有分差的组后清零计数，生成后仍按真实奖励过滤。',
      },
      {
        method: 'LSPO', paper: '2510.01459',
        question: '过滤同分组之后，剩下的题都有学习信号，还能怎样选题？',
        change: '按每题的平均回答长度排序。保留回答较短和较长的两段，跳过中间一段，并排除极端长的那部分。用筛出的题组凑齐训练批次。',
      },
      {
        method: 'VIGOR', paper: '2607.22002',
        question: '先给每道题采满一整组再筛选，很多生成预算用在了同分题上。',
        change: '先给每题少量尝试，按组内奖励方差排序。每轮只给方差靠前的题追加采样，再把新旧回答合起来重新排序。用完预算后，按题汇总回答计算优势。',
      },
    ],
  },
};

type Topic = (typeof topics)[number];

export function extensionGroups(topic: Topic) {
  return topic.branches.flatMap(({id, name, routes}) => {
    const entries = byBranch[id];
    if (!entries) return [];
    const solutions = routes.flatMap(r => r.methods).flatMap(original => {
      const rows = entries[original.name];
      return rows?.length ? [{original, rows}] : [];
    });
    if (!solutions.length || solutions.length !== Object.keys(entries).length)
      throw new Error('扩展方法与原方案不匹配 ' + id);
    return [{id, name, solutions}];
  });
}

// Group comparisons by the intervention shown in the tree. An entry need not be
// a fork of the original implementation. The paper must address the same change.
export type Entry = {
  method: string;
  paper: string;
  question: string;
  change: string;
};

export const explorationRows = {
  'DAPO · Clip-Higher': [
    // DCPO §2, eq. 4
    {
      method: 'DCPO', paper: '2509.02333',
      question: '统一抬高上界后，原本概率很低的 token 能增加的概率仍然很少。',
      change: '按旧策略给这个 token 的概率分别计算裁剪上下界。原概率越低，允许的概率比范围越宽，正优势时就能继续提高它的概率。',
    },
    // HAPO §4.5, eqs. 12–13
    {
      method: 'HAPO', paper: '2509.16591',
      question: '模型还在犹豫的位置，和已经很确定的位置，都要放宽上界吗？',
      change: '按位置的熵分开调。高熵位置只抬高上界，允许正优势 token 的概率升得更多。低熵位置只调低下界，允许负优势 token 的概率降得更多。',
    },
  ],
  'KL-Cov': [
    // SENT, token-level KL coefficient, eq. 14
    {
      method: 'SENT', paper: '2512.04359',
      question: '按协方差挑选位置时，怎样把约束集中在模型已经很确定的地方？',
      change: '先筛出低熵位置，再看协方差。低熵且协方差高的位置用较强的 KL 惩罚，其余低熵位置用较弱的惩罚，高熵位置不加这项惩罚。',
    },
  ],
  'DRA-GRPO': [
    // MMR-GRPO §3.2, eq. 3 and algorithm 1
    {
      method: 'MMR-GRPO', paper: '2601.09085',
      question: '用奖励除以组内相似度总和，几条相似的高质量解法可能一起被降分。',
      change: '先选原始奖励最高的一条。对每条剩余回答，找出与它最像的已选解法，按相似度从加权奖励中扣分。每轮选出得分最高的一条，最后用各自入选时的分数计算优势。',
    },
  ],
  'PSR / NSR': [
    // Adaptive Negative Reinforcement §2.1, schedule 1, and §2.2, eqs. 15–16
    {
      method: 'A-NSR', paper: '2605.07137',
      question: '训练从头到尾，都要用同样的力度惩罚错答吗？',
      change: '让正负样本的权重随训练进度变化。其中一种做法是前期重罚错答，随后让错答权重按指数衰减，同时线性提高正确回答的权重。',
    },
    {
      method: 'CW-NSR', paper: '2605.07137',
      question: '模型很有把握却答错，和拿不准时尝试失败，都罚一样多吗？',
      change: '把一条错答中各 token 的条件概率取几何平均，作为整条回答的置信度。置信度越高，惩罚越重。低置信度的错答也保留一个最低权重。',
    },
    // A3PO, eq. 2. The implementation shapes advantages in DAPO.
    {
      method: 'A3PO', paper: '2512.21625',
      question: '同一条回答里，哪些 token 更值得强化或抑制？',
      change: '在 DAPO 中，训练初期放大正确回答里低概率 token 的正优势，也放大错误回答里高概率 token 的负优势。两种放大倍数都随训练逐步降回 1。',
    },
    // ResRL, eqs. 13–17
    {
      method: 'ResRL', paper: '2605.00380',
      question: '错答里也有和正确解法相同的步骤，怎么避免一起重罚？',
      change: '从同题正确回答的 token 隐藏状态中提取主要方向。把错答中每个 token 的隐藏状态投影到这些方向上，剩下的部分越小，说明它越接近正确回答的表示，惩罚也越轻。',
    },
  ],
  'Pass@k Training': [
    // MaxPO §F.5 compares the binary analytical estimators, eq. 97.
    {
      method: 'MaxPO', paper: '2606.06080',
      question: '如果回答能拿部分分数，怎样衡量它对 k 次尝试中最好成绩的贡献？',
      change: '从同题回答中任选 k 条成组，每组取最高分。把所有分组分成包含某条回答和不包含它的两类。用前者的平均最高分减去后者的平均最高分作为这条回答的优势，不再除以组分数的标准差。',
    },
  ],
};

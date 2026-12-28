/** 算法目录与详情页章节。专题与方法的关联由 problem-topics.ts 维护。 */
export type Status = 'planned' | 'in-progress' | 'completed';

/* ------------------------------------------------------------------ *
 * Algorithm
 * ------------------------------------------------------------------ */

/** 与 GRPO 的关系类型。刻意区分，避免把不同范式都说成"GRPO 的改进"。 */
export type RelationKind =
  | 'core'          // 本站核心算法
  | 'predecessor'   // GRPO 的前身 / 直接参考（PPO 的裁剪代理目标）
  | 'variant'       // 同属 group-relative 策略梯度，直接改进或再审视
  | 'adjacent'      // 同领域但目标不同（如 DPO 的偏好优化范式）
  | 'contemporary'; // 同期相关工作，可对照阅读

export interface Reference {
  title: string;
  authors?: string;
  year?: number;
  arxiv?: string;
  url?: string;
  venue?: string;
  note?: string;
  /** 是否已核实该标识指向正确文献 */
  verified: boolean;
}

export const TRAINING_STAGES = {
  prompt: '采样题目',
  rollout: '生成回答', group: '构建分组', reward: '计算奖励', advantage: '估计优势', loss: '策略损失',
  review: '训练后复核',
} as const;
export type TrainingStage = keyof typeof TRAINING_STAGES;

export interface Algorithm {
  changes?: TrainingStage[];
  slug: string;
  name: string;
  fullName?: string;
  /** 一行定位 */
  tagline: string;
  summary: string;
  year: number;
  /** 与 GRPO 的关系 */
  relation: RelationKind;
  relationNote: string;
  paper: Reference;
  extraPapers?: Reference[];
  /** 官方代码仓库（有则给，没有不编） */
  codeRepo?: string;
  keywords: string[];
  /** 是否作为大型研究专题展开（GRPO 是唯一 true） */
  featured: boolean;
  status: Status;
}

export const RELATION_META: Record<RelationKind, { label: string; cls: string }> = {
  core: { label: 'Core Algorithm', cls: 'bg-brand-700 text-white ring-brand-700' },
  predecessor: { label: '参考基准', cls: 'bg-slate-100 text-slate-600 ring-slate-300/80' },
  variant: { label: '同族改进', cls: 'bg-solution-50 text-solution-800 ring-solution-300/80' },
  adjacent: { label: '不同范式', cls: 'bg-amber-50 text-amber-900 ring-amber-300/80' },
  contemporary: { label: '同期相关', cls: 'bg-slate-100 text-slate-600 ring-slate-300/80' },
};

export const ALGORITHMS: Algorithm[] = [
  {
    slug: 'grpo',
    name: 'GRPO',
    fullName: 'Group Relative Policy Optimization',
    tagline: '用组内相对优势替代单独训练的价值网络',
    summary:
      '同一道题，多次尝试：用一组回答的奖励差异构造优势，省去单独训练的价值模型。理解 GRPO 的目标函数、关键问题与复现要点。',
    year: 2024,
    relation: 'core',
    relationNote: '本站核心算法，其他算法围绕它建立知识背景或作为改进方案。',
    paper: {
      title:
        'DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models',
      authors: 'Zhihong Shao, Peiyi Wang, Qihao Zhu, et al.',
      year: 2024,
      arxiv: '2402.03300',
      url: 'https://arxiv.org/abs/2402.03300',
      note: 'GRPO 在该工作第 4 节提出，给出目标函数与组内优势定义。',
      verified: true,
    },
    extraPapers: [
      {
        title:
          'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
        authors: 'DeepSeek-AI',
        year: 2025,
        arxiv: '2501.12948',
        url: 'https://arxiv.org/abs/2501.12948',
        note: '把 GRPO 用于大规模可验证奖励训练，是该方法被广泛采用的关键工作。',
        verified: true,
      },
    ],
    codeRepo: 'https://github.com/deepseek-ai/DeepSeek-Math',
    keywords: ['Group Relative Advantage', 'Critic-free', 'RLVR', 'Clipping'],
    featured: true,
    status: 'planned',
  },
  {
    slug: 'ppo',
    name: 'PPO',
    fullName: 'Proximal Policy Optimization',
    tagline: '用裁剪的重要性比率限制单次更新步长',
    summary:
      'actor-critic 框架下的策略梯度方法：用被裁剪的重要性比率约束新旧策略偏离，配合 GAE 估计优势。GRPO 沿用了它的裁剪代理目标与 KL 约束思路，主要差异在优势来源（价值网络 vs 组内相对）。',
    year: 2017,
    relation: 'predecessor',
    relationNote:
      'GRPO 直接沿用了 PPO 的裁剪代理目标与"限制单次更新幅度"的思路，差别在优势估计来源。理解 PPO 是理解 GRPO 为什么能去掉 critic 的前提。',
    paper: {
      title: 'Proximal Policy Optimization Algorithms',
      authors:
        'John Schulman, Filip Wolski, Prafulla Dhariwal, Alec Radford, Oleg Klimov',
      year: 2017,
      arxiv: '1707.06347',
      url: 'https://arxiv.org/abs/1707.06347',
      verified: true,
    },
    extraPapers: [
      {
        title:
          'High-Dimensional Continuous Control Using Generalized Advantage Estimation',
        authors:
          'John Schulman, Philipp Moritz, Sergey Levine, Michael Jordan, Pieter Abbeel',
        year: 2015,
        arxiv: '1506.02438',
        url: 'https://arxiv.org/abs/1506.02438',
        note: 'GAE 出处，是 PPO 中优势估计的常用实现。',
        verified: true,
      },
    ],
    keywords: ['Clipped Surrogate', 'GAE', 'Actor-Critic', 'KL Penalty'],
    featured: false,
    status: 'planned',
  },
  {
    slug: 'dapo',
    changes: ["group","reward","loss"],
    name: "DAPO",
    tagline: "长推理训练中，DAPO 补采有对有错的题组，放宽裁剪上界，按 token 平均损失，并给接近长度上限的回答逐步扣分。",
    summary: "长推理训练中，DAPO 补采有对有错的题组，放宽裁剪上界，按 token 平均损失，并给接近长度上限的回答逐步扣分。",
    year: 2025,
    relation: 'variant',
    relationNote: "先复现各项机制及消融；论文规模的结果复现需另行匹配训练资源。",
    paper: {
      title: "DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
      year: 2025,
      arxiv: "2503.14476",
      url: "https://arxiv.org/abs/2503.14476",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },
  {
    slug: 'gspo',
    changes: ["loss"],
    name: "GSPO",
    tagline: "单个 token 的概率容易波动时，GSPO 用整条回答的概率比几何平均值决定是否裁剪。",
    summary: "单个 token 的概率容易波动时，GSPO 用整条回答的概率比几何平均值决定是否裁剪。",
    year: 2025,
    relation: 'variant',
    relationNote: "密集模型实验可检验机制；MoE 稳定性结论需要对应架构实验。",
    paper: {
      title: "Group Sequence Policy Optimization",
      year: 2025,
      arxiv: "2507.18071",
      url: "https://arxiv.org/abs/2507.18071",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "completed"
  },
  {
    slug: 'dr-grpo',
    name: "Dr. GRPO",
    tagline: "去掉逐题标准差缩放，统一回答长度分母。",
    summary: "当错答越来越长、不同题目的优势又被不同比例放大时，Dr. GRPO 保留组内减均值，去掉标准差缩放，并用固定常数替代每条回答的长度。",
    changes: ['advantage', 'loss'],
    year: 2025,
    relation: 'variant',
    relationNote: "分别调整不同题目和不同长度回答中 token 的权重。",
    paper: {
      title: "Understanding R1-Zero-Like Training: A Critical Perspective",
      year: 2025,
      arxiv: "2503.20783",
      url: "https://arxiv.org/abs/2503.20783",
      verified: true
    },
    keywords: ['长度偏置', '难度偏置', '标准差', '固定分母', '错误回答', 'ViRL39K'],
    featured: false,
    status: "completed"
  },
  {
    slug: 'dpo',
    name: 'DPO',
    fullName: 'Direct Preference Optimization',
    tagline: '把偏好对齐直接写成分类损失，不需要 RL 循环',
    summary:
      '用成对偏好数据（chosen / rejected）直接优化策略，把带 KL 约束的奖励最大化目标解析地转成一个二分类损失，从而跳过奖励模型与在线采样。',
    year: 2023,
    relation: 'adjacent',
    relationNote:
      '与 GRPO 属于不同优化范式：DPO 是离线偏好优化，用成对数据做监督式目标；GRPO 是在线策略梯度，需要自己采样并用可验证奖励打分。二者不应描述成改进关系。',
    paper: {
      title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
      authors:
        'Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, Chelsea Finn',
      year: 2023,
      arxiv: '2305.18290',
      url: 'https://arxiv.org/abs/2305.18290',
      verified: true,
    },
    keywords: ['Preference Optimization', 'Offline', 'Implicit Reward', 'Pairwise Data'],
    featured: false,
    status: 'planned',
  },

  {
    slug: 'cispo',
    changes: ["loss"],
    name: "CISPO",
    tagline: "低概率的反思步骤容易越过裁剪上界。CISPO 限制更新权重的大小，让这些位置继续提供梯度。",
    summary: "低概率的反思步骤容易越过裁剪上界。CISPO 限制更新权重的大小，让这些位置继续提供梯度。",
    year: 2025,
    relation: 'variant',
    relationNote: "这里只复现 CISPO，不要求复现整个 MiniMax-M1 模型与训练系统。",
    paper: {
      title: "MiniMax-M1: Scaling Test-Time Compute Efficiently with Lightning Attention",
      year: 2025,
      arxiv: "2506.13585",
      url: "https://arxiv.org/abs/2506.13585",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },

  {
    slug: 'sapo',
    changes: ["loss"],
    name: "SAPO",
    tagline: "以温度控制的平滑门控替代硬裁剪，在抑制离策略更新的同时保留学习信号。",
    summary: "以温度控制的平滑门控替代硬裁剪，在抑制离策略更新的同时保留学习信号。",
    year: 2025,
    relation: 'variant',
    relationNote: "建议在 GRPO、GSPO 和 CISPO 对照建立后再加入。",
    paper: {
      title: "Soft Adaptive Policy Optimization",
      year: 2025,
      arxiv: "2511.20347",
      url: "https://arxiv.org/abs/2511.20347",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },

  {
    slug: 'avspo',
    changes: ["advantage"],
    name: "AVSPO",
    tagline: "诊断同分组导致的优势坍塌，以虚拟奖励参与归一化统计，恢复真实回答的学习信号。",
    summary: "诊断同分组导致的优势坍塌，以虚拟奖励参与归一化统计，恢复真实回答的学习信号。",
    year: 2026,
    relation: 'variant',
    relationNote: "重点检查全对、全错组以及不同难度题目的行为。",
    paper: {
      title: "Advantage Collapse in Group Relative Policy Optimization: Diagnosis and Mitigation",
      year: 2026,
      arxiv: "2605.21125",
      url: "https://arxiv.org/abs/2605.21125",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },

  {
    slug: "clip-cov-kl-cov",
    name: "Clip-Cov & KL-Cov",
    tagline: "限制少量推动分布集中的 token 更新。",
    summary: "同一个前缀下，模型越来越倾向于选同一个 token。两种方法都从对数概率和优势找出值得干预的位置，再选择屏蔽梯度或增加局部 KL 惩罚。",
    year: 2025,
    relation: "variant",
    changes: ["loss"],
    relationNote: "限制少量推动分布集中的 token 更新。",
    paper: {"title": "The Entropy Mechanism of Reinforcement Learning for Reasoning Language Models", "authors": "Ganqu Cui et al.", "year": 2025, "arxiv": "2505.22617", "url": "https://arxiv.org/abs/2505.22617", "verified": true},
    keywords: ["熵坍塌", "协方差", "熵崩溃", "entropy", "collapse", "Clip-Cov", "KL-Cov"],
    featured: false,
    status: "planned",
  },

  {
    slug: "ngrpo",
    name: "NGRPO",
    tagline: "用一个虚拟满分让全错组也能提供负优势。",
    summary: "每组多计一个满分来估计优势，让全错组也能提供学习信号。再用非对称裁剪限制负优势对策略更新的影响。",
    year: 2025,
    relation: "variant",
    changes: ["group", "advantage", "loss"],
    relationNote: "保留全错组，在估计优势时加入虚拟满分，并调整裁剪上下界。",
    paper: {"title": "NGRPO: Negative-enhanced Group Relative Policy Optimization", "authors": "Gongrui Nan et al.", "year": 2025, "arxiv": "2509.18851", "url": "https://arxiv.org/abs/2509.18851", "verified": true},
    keywords: ["全错组", "同分组", "虚拟奖励", "虚拟满分", "负优势", "非对称裁剪"],
    featured: false,
    status: "planned",
  },

  {
    slug: "rl-zvp",
    name: "RL-ZVP",
    tagline: "用对错决定优势方向，用每个位置的熵分配更新权重。",
    summary: "同一道题的回答全对或全错时，RL-ZVP 根据模型在每个位置的不确定性分配优势。越是犹豫的位置，答对时强化得越多，答错时惩罚得越轻。",
    year: 2025,
    relation: "variant",
    changes: ["advantage"],
    relationNote: "只为同分组重算 token 级优势，混合组沿用 GRPO。",
    paper: {"title": "No Prompt Left Behind: Exploiting Zero-Variance Prompts in LLM Reinforcement Learning via Entropy-Guided Advantage Shaping", "authors": "Thanh-Long V. Le et al.", "year": 2025, "arxiv": "2509.21880", "url": "https://arxiv.org/abs/2509.21880", "verified": true},
    keywords: ["同分组", "全对组", "全错组", "零方差", "token 熵", "熵差", "优势估计"],
    featured: false,
    status: "planned",
  },

  {
    slug: "ebpo",
    name: "EBPO",
    tagline: "用训练中累积的奖励统计校准每道题的基线。",
    summary: "每题只采样几条时，组内平均奖励容易受偶然结果影响。EBPO 将它与历史平均奖励加权，再跨题标准化优势，让全错组也有机会提供学习信号。",
    year: 2026,
    relation: "variant",
    changes: ["advantage"],
    relationNote: "用经验贝叶斯收缩估计基线，并在整批回答上标准化优势。",
    paper: {"title": "EBPO: Empirical Bayes Shrinkage for Stabilizing Group-Relative Policy Optimization", "authors": "Kevin Han et al.", "year": 2026, "arxiv": "2602.05165", "url": "https://arxiv.org/abs/2602.05165", "verified": true},
    keywords: ["经验贝叶斯", "收缩估计", "全局基线", "小样本", "同分组", "优势估计波动", "全错组", "Welford"],
    featured: false,
    status: "planned",
  },

  {
    slug: "mdp-grpo",
    name: "MDP-GRPO",
    tagline: "把满足了多少要求也计入优势。",
    summary: "当组内最好的回答也只满足了少数要求时，MDP-GRPO 用约束满足率校准组内优势，降低对这类回答的鼓励。",
    year: 2026,
    relation: "variant",
    changes: ["rollout", "advantage", "loss"],
    relationNote: "同组使用多个采样温度，分别调整相对优势和绝对优势后加权，可按最终优势的正负设置 KL 系数。",
    paper: {"title": "MDP-GRPO: Stabilized Group Relative Policy Optimization for Multi-Constraint Instruction Following", "authors": "Mohammad Mahdi Salmani-Zarchi et al.", "year": 2026, "arxiv": "2606.06058", "url": "https://arxiv.org/abs/2606.06058", "verified": true},
    keywords: ["多约束", "指令遵循", "双锚点", "绝对参照", "多温度采样", "损失厌恶", "非对称 KL", "同分组"],
    featured: false,
    status: "planned",
  },

  {
    slug: "qae",
    name: "QAE",
    tagline: "用组内分位数决定哪些回答参与更新。",
    summary: "组内偶尔出现一次成功或失败，均值基线就会改变整组回答的优势。QAE 换用分位数基线，让难题上的罕见成功和简单题上的残余错误分别主导更新。",
    year: 2025,
    relation: "variant",
    changes: ["advantage"],
    relationNote: "用组内分位数决定哪些回答参与更新。",
    paper: {"title": "Quantile Advantage Estimation: Stabilizing RLVR for LLM Reasoning", "authors": "Junkang Wu et al.", "year": 2025, "arxiv": "2509.22611", "url": "https://arxiv.org/abs/2509.22611", "verified": true},
    keywords: ["分位数基线", "熵爆炸", "熵坍塌"],
    featured: false,
    status: "planned",
  },

  {
    slug: "dra-grpo",
    name: "DRA-GRPO",
    tagline: "按组内语义相似度调整每条回答的奖励。",
    summary: "同一种解法重复出现时，每条正确回答都可能得到高分。DRA-GRPO 根据回答与组内其他轨迹的相似度，降低重复解法的奖励权重。",
    year: 2025,
    relation: "variant",
    changes: ["reward"],
    relationNote: "按组内语义相似度调整每条回答的奖励。",
    paper: {"title": "DRA-GRPO: Your GRPO Needs to Know Diverse Reasoning Paths for Mathematical Reasoning", "authors": "Xiwen Chen et al.", "year": 2025, "arxiv": "2505.09655", "url": "https://arxiv.org/abs/2505.09655", "verified": true},
    keywords: ["解法趋同", "语义密度", "冗余", "多样性"],
    featured: false,
    status: "planned",
  },

  {
    slug: "pass-at-k",
    name: "Pass@k Training",
    tagline: "用多次尝试至少答对一次的目标估计优势。",
    summary: "把同一题的 k 条回答视为一次联合尝试。只要其中有一条正确，小组就成功，再把小组的得分转回每条回答的优势。",
    year: 2025,
    relation: "variant",
    changes: ["reward", "advantage"],
    relationNote: "用多次尝试至少答对一次的目标估计优势。",
    paper: {"title": "Pass@k Training for Adaptively Balancing Exploration and Exploitation of Large Reasoning Models", "authors": "Zhipeng Chen et al.", "year": 2025, "arxiv": "2508.10751", "url": "https://arxiv.org/abs/2508.10751", "verified": true},
    keywords: ["passk", "pass@1", "多次采样", "探索与利用"],
    featured: false,
    status: "planned",
  },

  {
    slug: "scaf-grpo",
    name: "Scaf-GRPO",
    tagline: "给持续全错的题逐级加提示，答对后替换一条失败轨迹。",
    summary: "先留出独立学习的时间。遇到持续全错的题，再逐步增加提示，直到模型自己生成一条正确回答，恢复组内奖励差异。",
    year: 2025,
    relation: "variant",
    changes: ["rollout", "group"],
    relationNote: "给持续全错的题逐级加提示，答对后替换一条失败轨迹。",
    paper: {"title": "Scaf-GRPO: Scaffolded Group Relative Policy Optimization for Enhancing LLM Reasoning", "authors": "Xichen Zhang et al.", "year": 2025, "arxiv": "2510.19807", "url": "https://arxiv.org/abs/2510.19807", "verified": true},
    keywords: ["分层提示", "困难题", "全错组"],
    featured: false,
    status: "planned",
  },

  {
    slug: "hint",
    name: "HINT",
    tagline: "给全错组提供解题方向，按更新亲和度调整整组权重。",
    summary: "原题采样全错时，加入不泄露答案的策略提示，重新生成整组回答。更新时回到原题，根据新旧策略的概率比决定这一组对梯度的贡献。",
    year: 2025,
    relation: "variant",
    changes: ["rollout", "loss"],
    relationNote: "给全错组提供解题方向，按更新亲和度调整整组权重。",
    paper: {"title": "Don't Tell the Answer, Truly Guide the Reasoning During RL Rollouts", "authors": "Xinyi Wang et al.", "year": 2025, "arxiv": "2510.09388", "url": "https://arxiv.org/abs/2510.09388", "verified": true},
    keywords: ["元提示", "亲和度", "AAPO", "EUR", "UC"],
    featured: false,
    status: "planned",
  },

  {
    slug: "luffy",
    name: "LUFFY",
    tagline: "把教师轨迹与自主回答放进同一组，调整示范 token 的梯度权重。",
    summary: "当模型很难自己采到正确路径时，引入一条已验证的教师示范。再调整示范中各个 token 的更新权重，让学生也能学到原本很少生成的推理步骤。",
    year: 2025,
    relation: "variant",
    changes: ["group", "loss"],
    relationNote: "把教师轨迹与自主回答放进同一组，调整示范 token 的梯度权重。",
    paper: {"title": "Learning to Reason under Off-Policy Guidance", "authors": "Jianhao Yan et al.", "year": 2025, "arxiv": "2504.14945", "url": "https://arxiv.org/abs/2504.14945", "verified": true},
    keywords: ["离策略", "教师示范", "策略塑形", "off-policy"],
    featured: false,
    status: "planned",
  },

  {
    slug: 'miner',
    changes: ["reward","advantage"],
    "name": "MINER",
    "tagline": "从全对组中挖掘正确但不够熟练的回答，恢复学习信号。",
    "summary": "针对全对同分组，用旧策略的不确定性构造内在奖励，结合 token 焦点加权与 batch 级优势校准，恢复学习信号。",
    "year": 2026,
    relation: 'variant',
    "relationNote": "论文主方法针对全对组（PH）；全错组不属于这条内在正奖励分支。",
    "paper": {
      "title": "Miner: Mining Intrinsic Mastery for Data-Efficient RL in Large Reasoning Models",
      "authors": "Shuyang Jiang, Yuhao Wang, Ya Zhang, Yanfeng Wang, Yu Wang",
      "year": 2026,
      "arxiv": "2601.04731",
      "url": "https://arxiv.org/abs/2601.04731",
      "venue": "ACL 2026",
      "verified": true
    },
    "codeRepo": "https://github.com/pixas/Miner",
    "keywords": [
      "Positive Homogeneous",
      "Intrinsic Reward",
      "Focal Credit Assignment"
    ],
    "featured": false,
    "status": "planned"
  },
  {
    slug: 'is-grpo',
    name: "IS-GRPO",
    tagline: "用历史奖励标准差决定下一批抽哪些题。",
    summary: "逐题除以标准差会改变各题的更新权重。IS-GRPO 保留这一步，在生成回答前提高奖励波动较大的题被抽中的概率。",
    changes: ['prompt'],
    year: 2026,
    relation: 'variant',
    relationNote: "用历史统计量选题，抽中后仍按当前组计算 GRPO 优势。",
    paper: {
      title: "Why GRPO Needs Normalization: A Local-Curvature Perspective on Adaptive Gradients",
      year: 2026,
      arxiv: "2601.23135",
      url: "https://arxiv.org/abs/2601.23135",
      verified: true
    },
    keywords: ['重要性采样', '题目采样', '选题', '局部曲率', '逐题归一化', '标准差'],
    featured: false,
    status: "planned"
  },

  {
    slug: 'vespo',
    changes: ["advantage","loss"],
    name: "VESPO",
    tagline: "一批回答用得越久，采样策略和当前策略可能相差越远。VESPO 按整条回答的概率变化，降低极端样本的更新权重。",
    summary: "一批回答用得越久，采样策略和当前策略可能相差越远。VESPO 按整条回答的概率变化，降低极端样本的更新权重。",
    year: 2026,
    relation: 'variant',
    relationNote: "需要能够构造并测量离策略程度，不能只比较一次近似 on-policy 运行。",
    paper: {
      title: "VESPO: Variational Sequence-Level Soft Policy Optimization for Stable Off-Policy LLM Training",
      year: 2026,
      arxiv: "2602.10693",
      url: "https://arxiv.org/abs/2602.10693",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },

  {
    slug: 'capo',
    name: "CAPO",
    tagline: "用多次过程评判定位错误步骤。",
    summary: "答案正确也可能中途算错。CAPO 保留最终答案的得分，让评判模型找出错误步骤，只给这些步骤里的 token 额外扣分。",
    year: 2025,
    relation: 'variant',
    changes: ['reward','advantage'],
    relationNote: "用步骤判错结果构造 token 奖励，在同题所有有效 token 上标准化。",
    paper: {
      title: "CAPO: Towards Enhancing LLM Reasoning through Generative Credit Assignment",
      authors: "Guofu Xie et al.",
      year: 2025,
      arxiv: "2508.02298",
      url: "https://arxiv.org/abs/2508.02298",
      verified: true
    },
    keywords: ['信用分配','过程奖励','GenPRM','投票','错误步骤','token 奖励'],
    featured: false,
    status: "planned"
  },
  {
    slug: 'gtpo',
    name: 'GTPO',
    fullName: 'Group Token Policy Optimization',
    tagline: '用采样时的策略熵分配 token 奖励。',
    summary: '只知道最终对错时，GTPO 用采样时的不确定性分配奖励。答对时给高熵位置更多奖励，答错时给低熵位置更重的惩罚。',
    year: 2025,
    relation: 'variant',
    changes: ['reward','advantage','loss'],
    relationNote: '按结果分开计算熵权重和优势，按有效 token 总数平均裁剪收益。',
    paper: {
      title: 'GTPO and GRPO-S: Token and Sequence-Level Reward Shaping with Policy Entropy',
      authors: 'Hongze Tan et al.',
      year: 2025,
      arxiv: '2508.04349',
      url: 'https://arxiv.org/abs/2508.04349v6',
      verified: true
    },
    keywords: ['信用分配','策略熵','逆熵','熵加权','token 奖励','GRPO-S'],
    featured: false,
    status: "planned"
  },

  {
    slug: 'beyond-80-20',
    name: 'Beyond the 80/20 Rule',
    tagline: '按批次筛选高熵位置。',
    summary: '推理时，模型在少数位置面临多种选择。保留整条回答，只让高熵位置直接贡献策略梯度。',
    year: 2025,
    relation: 'variant',
    changes: ['loss'],
    relationNote: '按批次选出高熵位置，只平均入选位置的策略损失。',
    paper: {
      title: 'Beyond the 80/20 Rule: High-Entropy Minority Tokens Drive Effective Reinforcement Learning for LLM Reasoning',
      authors: 'Shenzhi Wang et al.',
      year: 2025,
      arxiv: '2506.01939',
      url: 'https://arxiv.org/abs/2506.01939v2',
      verified: true
    },
    keywords: ['信用分配','高熵 token','分叉点','DAPO','策略梯度'],
    featured: false,
    status: 'planned'
  },
  {
    slug: 'grpo-vps',
    name: 'GRPO-VPS',
    tagline: '用标准答案的概率变化衡量每段进展。',
    summary: '同一条推理可能先接近正确答案，又逐渐偏离。GRPO-VPS 在每段结束时检查标准答案的概率，用前后差值调整这一段的优势。',
    year: 2026,
    relation: 'variant',
    changes: ['reward','advantage'],
    relationNote: '按高熵位置分段，将标准答案的概率变化加入各段优势。',
    paper: {
      title: 'GRPO-VPS: Enhancing Group Relative Policy Optimization with Verifiable Process Supervision for Effective Reasoning',
      authors: 'Jingyi Wang et al.',
      year: 2026,
      arxiv: '2604.20659',
      url: 'https://arxiv.org/abs/2604.20659v1',
      verified: true
    },
    keywords: ['信用分配','过程监督','分段','置信度','高熵位置'],
    featured: false,
    status: 'planned'
  },
  {
    slug: 'self-reset-policy-optimization',
    name: 'Self-Reset Policy Optimization',
    fullName: 'SRPO',
    tagline: '保留出错前的推导，重新采样后半段。',
    summary: '一道题的前几步算对了，后面却走偏了。SRPO 让模型定位第一处错误，从出错前重新尝试，只用新写的部分比较这几次尝试。',
    year: 2026,
    relation: 'variant',
    changes: ['rollout','group','loss'],
    relationNote: '从完整回答和共享前缀的续写分别构建训练组，屏蔽续写组的公共前缀。',
    paper: {
      title: 'Credit Assignment with Resets in Language Model Reasoning',
      authors: 'Ankur Samanta et al.',
      year: 2026,
      arxiv: '2605.25507',
      url: 'https://arxiv.org/abs/2605.25507v2',
      verified: true
    },
    keywords: ['信用分配','SRPO','RRPO','前缀','重采样','错误定位'],
    featured: false,
    status: 'planned'
  },
  {
    slug: 'signbalance',
    name: 'SignBalance',
    tagline: '限制偶然答对时的优势放大。',
    summary: '同组只有一条回答答对时，即使靠猜，它也会拿到很大的正优势。SignBalance 固定每条答对回答的优势，再让错答分摊等量的负优势。',
    year: 2026,
    relation: 'variant',
    changes: ['advantage'],
    relationNote: '固定正优势，按同题对错数量之比调整负优势。',
    paper: {
      title: 'Spurious Advantage Hidden in GRPO',
      authors: 'Jiamian Wang et al.',
      year: 2026,
      arxiv: '2609.04063',
      url: 'https://arxiv.org/abs/2609.04063v1',
      verified: true
    },
    keywords: ['信用分配','猜对','虚假优势','优势估计','正负平衡'],
    featured: false,
    status: 'planned'
  },
  {
    slug: 'progrs',
    name: 'PROGRS',
    tagline: '只减去错答共有的过程加分。',
    summary: '过程评分很高的回答也可能答错。PROGRS 在同一道题的错答之间比较过程质量，保留它们的差异，去掉共同的加分。',
    year: 2026,
    relation: 'variant',
    changes: ['reward','advantage','loss'],
    relationNote: '折减局部波动较大的过程分，只对错答做中心化，使用序列级非对称裁剪。',
    paper: {
      title: 'Process Rewards for Outcome-Guided Reasoning Steps in LLM Reinforcement Learning',
      authors: 'Mohammad Rezaei Ravari et al.',
      year: 2026,
      arxiv: '2604.02341',
      url: 'https://arxiv.org/abs/2604.02341v2',
      verified: true
    },
    keywords: ['信用分配','过程奖励','PRM','中心化','窗口','非对称裁剪'],
    featured: false,
    status: 'planned'
  },
  {
    slug: 'rubric-reward-hacking',
    name: 'Rubric Reward Hacking',
    tagline: '评分表得分在涨，整条回答却可能变差。',
    summary: '训练后复核各个检查点，判断新增得分来自回答质量提高、判分器误判，还是评分表遗漏。训练奖励的计算方式保持不变。',
    year: 2026,
    relation: 'contemporary',
    changes: ["review"],
    relationNote: '医学与科学问答中的逐条判分和整体质量评审。',
    paper: {
      title: "Reward Hacking in Rubric-Based Reinforcement Learning",
      authors: 'Anas Mahmoud et al.',
      year: 2026,
      arxiv: '2605.12474',
      url: 'https://arxiv.org/abs/2605.12474v1',
      verified: true
    },
    keywords: ["评分表","奖励投机","独立评审"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'imperfect-verifiers',
    name: 'Imperfect Verifiers',
    tagline: '用误判率校正策略更新系数。',
    summary: '验证器会错放和漏判。用误判率校正策略更新的权重，避免后续组内标准化抵消校正。',
    year: 2025,
    relation: 'variant',
    changes: ["advantage"],
    relationNote: '文本数学推理任务中对比规则判分、模型复核与噪声校正。',
    paper: {
      title: "Reinforcement Learning with Verifiable yet Noisy Rewards under Imperfect Verifiers",
      authors: 'Xin-Qiang Cai et al.',
      year: 2025,
      arxiv: '2510.00915',
      url: 'https://arxiv.org/abs/2510.00915v5',
      verified: true
    },
    keywords: ["验证器","奖励噪声","PGBC","PGFC"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'arm-ada-grpo',
    name: 'ARM · Ada-GRPO',
    tagline: '让模型自己选择直接回答、短推理、代码或长推理，训练早期给少见的形式更多练习机会。',
    summary: '让模型自己选择直接回答、短推理、代码或长推理，训练早期给少见的形式更多练习机会。',
    year: 2025,
    relation: 'variant',
    changes: ["rollout","reward","loss"],
    relationNote: '常识与数学文本问答中的自适应推理。',
    paper: {
      title: "ARM: Adaptive Reasoning Model",
      authors: 'Siye Wu et al.',
      year: 2025,
      arxiv: '2505.20258',
      url: 'https://arxiv.org/abs/2505.20258v2',
      verified: true
    },
    keywords: ["推理形式","自适应长度","格式探索"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'grpo-lead',
    name: 'GRPO-LEAD',
    tagline: '在同一道题的正确回答中鼓励简洁，再用这组的答对比例调节正负优势。',
    summary: '在同一道题的正确回答中鼓励简洁，再用这组的答对比例调节正负优势。',
    year: 2025,
    relation: 'variant',
    changes: ["reward","advantage"],
    relationNote: '数学文本推理中的正确率与生成长度对照。',
    paper: {
      title: "GRPO-LEAD: A Difficulty-Aware Reinforcement Learning Approach for Concise Mathematical Reasoning in Language Models",
      authors: 'Jixiao Zhang et al.',
      year: 2025,
      arxiv: '2504.09696',
      url: 'https://arxiv.org/abs/2504.09696v2',
      verified: true
    },
    keywords: ["简洁推理","长度奖励","难度加权"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'wapo',
    name: 'WAPO',
    tagline: '负向更新可能让原本确定的步骤变得不稳定。',
    summary: '负向更新可能让原本确定的步骤变得不稳定。保留整组比较，只让正优势回答贡献策略梯度。',
    year: 2026,
    relation: 'variant',
    changes: ["loss"],
    relationNote: '文本推理中的正负优势梯度与策略熵实验。',
    paper: {
      title: "A Gradient Perspective on RLVR Stability and Winner Advantage Policy Optimization",
      authors: 'Prasanth YSS et al.',
      year: 2026,
      arxiv: '2606.16154',
      url: 'https://arxiv.org/abs/2606.16154v1',
      verified: true
    },
    keywords: ["正优势","熵","策略梯度"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'cis',
    name: 'CIS',
    tagline: '同一权重在两个引擎下也可能给出不同概率。',
    summary: '同一权重在两个引擎下也可能给出不同概率。根据训练端的置信度，逐个限制校正权重。',
    year: 2026,
    relation: 'variant',
    changes: ["loss"],
    relationNote: '数学文本任务中的训练与推理引擎偏差校正。',
    paper: {
      title: "Rethinking Training–Inference Mismatch in LLM Reinforcement Learning: Where It Arises and How to Correct It",
      authors: 'Tianrun Yu et al.',
      year: 2026,
      arxiv: '2609.32444',
      url: 'https://arxiv.org/abs/2609.32444v1',
      verified: true
    },
    keywords: ["训练推理差异","重要性权重","置信度"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'areal',
    name: 'AReaL',
    tagline: '长回答拖慢同步更新时，让生成和训练并行，限制版本滞后，并把采样策略与裁剪中心分开。',
    summary: '长回答拖慢同步更新时，让生成和训练并行，限制版本滞后，并把采样策略与裁剪中心分开。',
    year: 2025,
    relation: 'contemporary',
    changes: ["rollout","loss"],
    relationNote: '异步训练语言模型完成数学推理。',
    paper: {
      title: "AReaL: A Large-Scale Asynchronous Reinforcement Learning System for Language Reasoning",
      authors: 'Wei Fu et al.',
      year: 2025,
      arxiv: '2505.24298',
      url: 'https://arxiv.org/abs/2505.24298v5',
      verified: true
    },
    keywords: ["异步训练","策略滞后","解耦 PPO"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'exgrpo',
    name: 'ExGRPO',
    tagline: '同一道题这轮全错时，过去的正确回答仍能提供参照。',
    summary: '同一道题这轮全错时，过去的正确回答仍能提供参照。按难度选题、按熵选旧回答，与新回答一起比较。',
    year: 2025,
    relation: 'variant',
    changes: ["prompt","group","loss"],
    relationNote: '数学语言推理中的历史轨迹回放。',
    codeRepo: 'https://github.com/Simplified-Reasoning/LUFFY/tree/main/ExGRPO',
    paper: {
      title: "ExGRPO: Learning to Reason from Experience",
      authors: 'Runzhe Zhan et al.',
      year: 2025,
      arxiv: '2510.02245',
      url: 'https://arxiv.org/abs/2510.02245v2',
      verified: true
    },
    keywords: ["经验回放","离策略","策略熵"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'greso',
    name: 'GRESO',
    tagline: '用历史同分记录减少无效采样。',
    summary: '大量回答生成后才被丢弃。根据历次同分记录提前跳过部分题，再按有效组缺口决定补采多少。',
    year: 2025,
    relation: 'variant',
    changes: ["prompt","rollout","group"],
    relationNote: '文本数学推理中对比动态采样与生成前筛选。',
    paper: {
      title: "Act Only When It Pays: Efficient Reinforcement Learning for LLM Reasoning via Selective Rollouts",
      authors: 'Haizhong Zheng et al.',
      year: 2025,
      arxiv: '2506.02177',
      url: 'https://arxiv.org/abs/2506.02177v1',
      verified: true
    },
    keywords: ["动态采样","同分组","补采"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'vip',
    name: 'VIP',
    tagline: '总生成条数固定时，先预测各题成功率，再把额外的回答分给最能降低梯度估计方差的题。',
    summary: '总生成条数固定时，先预测各题成功率，再把额外的回答分给最能降低梯度估计方差的题。',
    year: 2026,
    relation: 'variant',
    changes: ["rollout","group"],
    relationNote: '文本数学推理任务中的采样预算分配。',
    paper: {
      title: "Adaptive Rollout Allocation for Online Reinforcement Learning with Verifiable Rewards",
      authors: 'Hieu Trung Nguyen et al.',
      year: 2026,
      arxiv: '2602.01601',
      url: 'https://arxiv.org/abs/2602.01601v3',
      verified: true
    },
    keywords: ["组大小","成功率预测","方差"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'fastrl',
    name: 'FastRL',
    tagline: '多条回答优势相同、推理内容也相近时，先去重再更新，并用整轮保留量调整下一轮生成条数。',
    summary: '多条回答优势相同、推理内容也相近时，先去重再更新，并用整轮保留量调整下一轮生成条数。',
    year: 2026,
    relation: 'variant',
    changes: ["rollout","group"],
    relationNote: 'Geometry3K 视觉几何推理和 MATH 纯文本数学推理均有训练对照。',
    paper: {
      title: "Learn from the Gap: Differential-Aware Advantage Pruning with Adaptive Rollout Sampling for GRPO",
      authors: 'Jiahua Yang et al.',
      year: 2026,
      arxiv: '2609.36932',
      url: 'https://arxiv.org/abs/2609.36932v3',
      verified: true
    },
    keywords: ["轨迹去重","文本重合度","动态采样"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'scope-rl',
    name: 'SCOPE-RL',
    tagline: '当采样越来越集中时，按目标熵调节辅助采样的温度，只把其中正确的路径加入更新。',
    summary: '当采样越来越集中时，按目标熵调节辅助采样的温度，只把其中正确的路径加入更新。',
    year: 2025,
    relation: 'variant',
    changes: ["rollout","loss"],
    relationNote: '数学推理和知识问答的熵控制对照。',
    paper: {
      title: "SCOPE-RL: Stable and Quantitative Control of Policy Entropy in RL Post-Training",
      authors: 'Chen Wang et al.',
      year: 2025,
      arxiv: '2510.08141',
      url: 'https://arxiv.org/abs/2510.08141',
      verified: true
    },
    keywords: ["熵调节","温度","辅助采样","目标熵"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'staged-curriculum',
    name: '分阶段课程学习',
    tagline: '当中等难度的题已经练不动时，按当前答对次数筛选题组，用固定诊断题决定何时提高难度。',
    summary: '当中等难度的题已经练不动时，按当前答对次数筛选题组，用固定诊断题决定何时提高难度。',
    year: 2026,
    relation: 'variant',
    changes: ["group"],
    relationNote: 'GSM8K 文本数学题上的分阶段选题实验。',
    paper: {
      title: "A Step Harder, Not a Step Too Far: The Benefits and Limits of Curriculum Difficulty Progression in GRPO",
      authors: 'Ronghan Li et al.',
      year: 2026,
      arxiv: '2610.13669',
      url: 'https://arxiv.org/abs/2610.13669',
      verified: true
    },
    keywords: ["课程学习","staged curriculum","动态选题","难度"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'psr-nsr',
    name: 'PSR / NSR',
    tagline: '单独强化对答、单独抑制错答，再改变两者的相对权重，观察单次正确率和多次解题覆盖率。',
    summary: '单独强化对答、单独抑制错答，再改变两者的相对权重，观察单次正确率和多次解题覆盖率。',
    year: 2025,
    relation: 'contemporary',
    changes: ["advantage","loss"],
    relationNote: '在 MATH、AIME 2025、AMC 2023 上评估文本推理。',
    paper: {
      title: "The Surprising Effectiveness of Negative Reinforcement in LLM Reasoning",
      authors: 'Xinyu Zhu et al.',
      year: 2025,
      arxiv: '2506.01347',
      url: 'https://arxiv.org/abs/2506.01347',
      verified: true
    },
    keywords: ["W-REINFORCE","正负样本","负强化","Pass@k"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'papo',
    name: 'PAPO',
    tagline: '正确性与长度要求冲突时，限制辅助优势能抵消的幅度，保留主目标的排序。',
    summary: '正确性与长度要求冲突时，限制辅助优势能抵消的幅度，保留主目标的排序。',
    year: 2026,
    relation: 'variant',
    changes: ["advantage"],
    relationNote: '数学文本推理中的正确性和长度达标率对照。',
    paper: {
      title: "Priority-Preserving Advantage Aggregation for Multi-Reward Policy Optimization",
      authors: 'Xiangchi Yuan et al.',
      year: 2026,
      arxiv: '2610.34862',
      url: 'https://arxiv.org/abs/2610.34862',
      verified: true
    },
    keywords: ["多奖励","主目标","优先级","优势翻转"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'rollout-editing',
    name: 'DRE',
    tagline: '答案已经出现后仍在反复验算时，尝试提前收尾，把验证通过的短版本和原回答放在一起学习。',
    summary: '答案已经出现后仍在反复验算时，尝试提前收尾，把验证通过的短版本和原回答放在一起学习。',
    year: 2026,
    relation: 'variant',
    changes: ["rollout","group","reward","loss"],
    relationNote: '数学、科学问答和代码生成中的推理长度实验。',
    paper: {
      title: "Dynamic Rollout Editing for Reducing Overthinking in RL-Trained Reasoning Models",
      authors: 'Zihao Wei et al.',
      year: 2026,
      arxiv: '2606.17890',
      url: 'https://arxiv.org/abs/2606.17890',
      verified: true
    },
    keywords: ["Dynamic Rollout Editing","过度反思","提前停止","GClip"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'kl-regularization',
    name: 'KL 正则化',
    tagline: '同一项 KL 惩罚，作为奖励和作为损失时，梯度走的路径不同。对照两种估计量和两种放置位置。',
    summary: '同一项 KL 惩罚，作为奖励和作为损失时，梯度走的路径不同。对照两种估计量和两种放置位置。',
    year: 2025,
    relation: 'contemporary',
    changes: ["reward","loss"],
    relationNote: '数学推理、Countdown 与域外理科任务对照。',
    paper: {
      title: "A Comedy of Estimators: On KL Regularization in RL Training of LLMs",
      authors: 'Vedant Shah et al.',
      year: 2025,
      arxiv: '2512.21852',
      url: 'https://arxiv.org/abs/2512.21852',
      verified: true
    },
    keywords: ["参考策略","KL 漂移","K1","K3","策略正则化"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'r3',
    name: 'R3',
    tagline: '同一位置在训练和推理时选中了不同专家。保存生成时的专家编号，训练时沿用名单并重算门控权重。',
    summary: '同一位置在训练和推理时选中了不同专家。保存生成时的专家编号，训练时沿用名单并重算门控权重。',
    year: 2025,
    relation: 'contemporary',
    changes: ["rollout","loss"],
    relationNote: '混合专家语言模型的数学推理训练。',
    paper: {
      title: "Stabilizing MoE Reinforcement Learning by Aligning Training and Inference Routers",
      authors: 'Wenhan Ma et al.',
      year: 2025,
      arxiv: '2510.11370',
      url: 'https://arxiv.org/abs/2510.11370',
      verified: true
    },
    keywords: ["MoE","路由重放","Rollout Routing Replay","训推不一致"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'april',
    name: 'APRIL',
    tagline: '少数长回答拖住整批更新时，先交付已经凑齐的题组，未完成的题保留进度，下一步优先续写。',
    summary: '少数长回答拖住整批更新时，先交付已经凑齐的题组，未完成的题保留进度，下一步优先续写。',
    year: 2025,
    relation: 'contemporary',
    changes: ["rollout","group"],
    relationNote: 'Qwen3 在三个数学训练集上的生成吞吐与解题准确率。',
    paper: {
      title: "APRIL: Active Partial Rollouts in Reinforcement Learning to tame long-tail generation",
      authors: 'Yuzhen Zhou et al.',
      year: 2025,
      arxiv: '2509.18521',
      url: 'https://arxiv.org/abs/2509.18521',
      verified: true
    },
    keywords: ["长尾等待","部分采样","Partial Rollout","吞吐"],
    featured: false,
    status: 'planned'
  },

  {
    slug: 'gdpo',
    changes: ["advantage"],
    name: "GDPO",
    tagline: "各奖励分别做组内归一化，聚合后再做 batch 级归一化，缓解多奖励差异被总分掩盖。",
    summary: "各奖励分别做组内归一化，聚合后再做 batch 级归一化，缓解多奖励差异被总分掩盖。",
    year: 2026,
    relation: 'variant',
    relationNote: "单一奖励实验无法检验它的核心动机。",
    paper: {
      title: "GDPO: Group reward-Decoupled Normalization Policy Optimization for Multi-reward RL Optimization",
      year: 2026,
      arxiv: "2601.05242",
      url: "https://arxiv.org/abs/2601.05242",
      verified: true
    },
    keywords: [],
    featured: false,
    status: "planned"
  },
];

/** 背景算法页（PPO / DPO 等）：简洁介绍，不做大型专题 */
export const BACKGROUND_SECTIONS = [
  {
    id: 'background',
    num: '01',
    title: 'Background',
    titleZh: '算法背景',
    hint: '这个算法在什么背景下提出，要解决什么问题。',
  },
  {
    id: 'idea',
    num: '02',
    title: 'Core Idea',
    titleZh: '核心思想',
    hint: '一句话能说清的关键设计选择。',
  },
  {
    id: 'mechanism',
    num: '03',
    title: 'Mechanism & Math',
    titleZh: '主要机制与公式',
    hint: '目标函数与关键符号。只保留理解所需的最小集合。',
  },
  {
    id: 'relation',
    num: '04',
    title: 'Relation to GRPO',
    titleZh: '与 GRPO 的关系',
    hint: '准确说明是继承、同族改进，还是完全不同的范式。',
  },
  {
    id: 'references',
    num: '05',
    title: 'Paper & Code',
    titleZh: '原始论文与代码',
    hint: '可核实的一手来源。',
  },
] as const;

/**
 * 页面类型决定用哪套章节结构。
 * core      → GRPO，4 节研究专题
 * method    → 同族改进方法，5 节研究详情
 * background→ 背景算法，5 节简洁介绍
 */
export type PageKind = 'study' | 'core' | 'method' | 'background';

export function pageKindOf(relation: RelationKind, changes?: TrainingStage[]): PageKind {
  if (changes?.length) return 'study';
  if (relation === 'core') return 'core';
  if (relation === 'variant') return 'method';
  return 'background';
}

export const STUDY_SECTIONS = [
  {id:'problem', num:'01', title:'Problem', titleZh:'问题与现象', hint:''},
  {id:'methodology', num:'02', title:'Solution', titleZh:'解决思路', hint:''},
  {id:'analysis', num:'03', title:'Exploration & Analysis', titleZh:'方案尝试与分析', hint:''},
] as const;

export function sectionsFor(kind: PageKind) {
  if (kind === 'study') return STUDY_SECTIONS;
  if (kind === 'core') return CORE_SECTIONS;
  if (kind === 'method') return METHOD_SECTIONS;
  return BACKGROUND_SECTIONS;
}

/** 核心算法（GRPO）详情页：核心原理与问题分析。 */
export const CORE_SECTIONS = [
  {
    id: 'mechanism',
    num: '01',
    title: 'Core Mechanism & Loss Function',
    titleZh: '核心机制与损失函数',
    hint: '用直观语言理解奖励如何变成学习信号，以及裁剪与 KL 的作用。',
  },
  {
    id: 'issues',
    num: '02',
    title: 'GRPO Problems & Causes',
    titleZh: 'GRPO 问题分析',
    hint: '选择一个问题，理解它的现象、产生原因、适用边界与观察信号。',
  },
] as const;

export const METHOD_SECTIONS = [
  {
    id: 'motivation',
    num: '01',
    title: 'Motivation & Problem',
    titleZh: '动机与问题',
    hint: '为什么提出这个方法？原始算法存在什么问题？之前的方法有什么不足？',
  },
  {
    id: 'ideas',
    num: '02',
    title: 'Key Ideas',
    titleZh: '核心思想',
    hint: '核心创新点、主要改进方向、与原始 GRPO 的区别。',
  },
  {
    id: 'methodology',
    num: '03',
    title: 'Methodology',
    titleZh: '方法细节',
    hint: '算法机制、数学公式、Loss Function、训练流程与关键参数。',
  },
] as const;

export function improvementMethods(): Algorithm[] {
  return ALGORITHMS.filter((a) => a.relation === 'variant');
}

/**
 * 作为「背景参考」展示的算法。
 *
 * predecessor（PPO）是被继承的基准，adjacent（DPO）是另一套范式。
 * 它们都不是 GRPO 的改进，所以不进入 Problems & Solutions。
 */
export function relatedAlgorithms(): Algorithm[] {
  return ALGORITHMS.filter(
    (a) => a.relation === 'predecessor' || a.relation === 'adjacent',
  );
}

export function coreAlgorithm(): Algorithm {
  const a = ALGORITHMS.find((x) => x.featured && x.relation === 'core');
  if (!a) throw new Error('core algorithm not configured');
  return a;
}

/** 外部参考项目（仅选题与技术参考） */
export const EXTERNAL = {
  verl: 'https://github.com/verl-project/verl',
  verlDocs: 'https://verl.readthedocs.io/',
  datawhale: 'https://github.com/datawhalechina/agentic-rl-lab',
} as const;

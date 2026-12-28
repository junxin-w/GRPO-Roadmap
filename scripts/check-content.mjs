import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ALGORITHMS, pageKindOf, sectionsFor } from '../src/data/research.ts';
import { topics } from '../src/data/problem-topics.ts';
import catalog from '../src/data/grpo-issues.json' with { type: 'json' };

const ROOT = process.cwd();
const issues = [];

function checkFile(relativePath, expectedIds, label) {
  const abs = join(ROOT, relativePath);
  if (!existsSync(abs)) return false;

  const source = readFileSync(abs, 'utf8');

  const found = [];
  const re = /<Section\b[^>]*\bid=["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(source)) !== null) found.push(m[1]);

  if (found.length === 0) {
    issues.push({ file: relativePath, message: `${label}：文件存在但没有任何 <Section>` });
    return true;
  }

  for (const id of found) {
    if (!expectedIds.includes(id)) {
      issues.push({
        file: relativePath,
        message: `${label}：章节 id "${id}" 不在规范中（允许：${expectedIds.join(', ')}）`,
      });
    }
  }

  const missing = expectedIds.filter((id) => !found.includes(id));
  if (missing.length > 0) {
    issues.push({
      file: relativePath,
      message: `${label}：缺少章节 ${missing.map((x) => `"${x}"`).join(', ')}`,
    });
  }

  const actualOrder = found.filter((id) => expectedIds.includes(id));
  const expectedOrder = expectedIds.filter((id) => found.includes(id));
  if (actualOrder.join('|') !== expectedOrder.join('|')) {
    issues.push({
      file: relativePath,
      message: `${label}：章节顺序不符\n    实际：${actualOrder.join(' → ')}\n    规范：${expectedOrder.join(' → ')}`,
    });
  }

  if (/\b(dummy|fake|mock|placeholder)\s*(data|chart|curve|result)/i.test(source)) {
    issues.push({ file: relativePath, message: `${label}：检出伪造数据标记` });
  }

  return true;
}

const slugs = new Set(ALGORITHMS.map(a => a.slug));
if (!slugs.size || slugs.size !== ALGORITHMS.length) throw new Error('算法列表为空或 slug 重复');
let methodDone = 0;
for (const a of ALGORITHMS) {
  const ids = sectionsFor(pageKindOf(a.relation, a.changes)).map(s => s.id);
  if (checkFile('src/content/methods/' + a.slug + '.mdx', ids, a.slug)) methodDone++;
}

if (!topics.length || new Set(topics.map(t => t.code)).size !== topics.length ||
    new Set(topics.map(t => t.slug)).size !== topics.length) {
  throw new Error('研究专题为空或编号、路径重复');
}
const caseIds = new Set();
for (const issue of catalog.issues) {
  const matches = topics.filter(t => issue.branches.length &&
    issue.branches.every(id => t.branches.some(b => b.id === id)));
  if (!issue.id || caseIds.has(issue.id) || matches.length !== 1) {
    throw new Error('GRPO 案例编号重复或分支未指向同一专题 ' + issue.id);
  }
  caseIds.add(issue.id);
}
for (const topic of topics) {
  if (!topic.branches.length) throw new Error('缺少现象 ' + topic.code);
  for (const branch of topic.branches) {
    if (!branch.routes.length) throw new Error('缺少解决思路 ' + branch.id);
    for (const route of branch.routes) {
      if (!route.methods.length) throw new Error('缺少方法 ' + route.control);
      for (const method of route.methods) {
        if (!method.external && !slugs.has(method.slug)) throw new Error('未登记的方法 ' + method.name);
        if (method.parent && !route.methods.includes(method.parent)) {
          throw new Error('直接改进关系缺少同一分支的起点 ' + method.name);
        }
      }
    }
  }
}
if (issues.length === 0) {
  console.log('[content-guard] OK', methodDone, '篇算法正文，', topics.length, '个研究专题');
} else {
  for (const i of issues) console.error(`\n[content-guard] ERROR ${i.file}\n  ${i.message}`);
  console.error(`\n[content-guard] ${issues.length} 个错误`);
  process.exit(1);
}

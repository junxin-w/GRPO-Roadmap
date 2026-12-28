import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';
import { base } from '../src/site.mjs';
import { topics } from '../src/data/problem-topics.ts';
import { ALGORITHMS } from '../src/data/research.ts';
import catalog from '../src/data/grpo-issues.json' with { type: 'json' };

const files = new Set(readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')));
const pages = new Map();
const errors = new Set();
const origin = 'https://junxin-w.github.io';
const links = [];

function collect(node, ids, file) {
  if (node.attrs) {
    const attr = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    // Branch and extension filters handle their own hash navigation.
    for (const id of [attr.id, attr['data-branch'], attr['data-group']]) {
      if (id) ids.add(id);
    }
    for (const url of [attr.href, attr.src]) if (url) links.push([file, url]);
    if (attr['http-equiv'] === 'refresh') links.push([file, attr.content.split('url=')[1]]);
    if (attr.class?.split(' ').includes('katex-error')) errors.add(file + ' invalid math');
  }
  for (const child of node.childNodes || []) collect(child, ids, file);
}

for (const file of files) {
  if (file.endsWith('.html')) {
    const ids = new Set();
    pages.set(file, ids);
    collect(parse(readFileSync('dist/' + file, 'utf8')), ids, file);
  } else if (file.endsWith('.css')) {
    const css = readFileSync('dist/' + file, 'utf8');
    for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) links.push([file, match[1]]);
  }
}

const grpo = 'methods/grpo/index.html';
const grpoLinks = new Set(links.filter(([file]) => file === grpo).map(([, url]) => url));
for (const issue of catalog.issues) {
  if (!pages.get(grpo)?.has('grpo-issue-' + issue.id)) errors.add('Missing GRPO case ' + issue.id);
}
for (const method of ALGORITHMS) links.push(['index.html', base + '/methods/' + method.slug + '/']);
for (const topic of topics) {
  for (const url of [topic.href, ...topic.branches.map(b => topic.href + '#' + b.id)]) {
    if (!grpoLinks.has(url)) errors.add('Missing GRPO topic link ' + url);
  }
}
for (const [file, link] of links) {
  const url = new URL(link, origin + base + '/' + file);
  if (url.origin !== origin) continue;
  const path = decodeURIComponent(url.pathname);
  const dest = path.slice(base.length + 1) + (path.endsWith('/') ? 'index.html' : '');
  if (!path.startsWith(base + '/') || !files.has(dest)) errors.add(file + ' missing ' + link);
  else if (url.hash && pages.has(dest) && !pages.get(dest).has(decodeURIComponent(url.hash.slice(1)))) {
    errors.add(file + ' missing anchor ' + link);
  }
}
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Verified', pages.size, 'pages and', topics.flatMap(t => t.branches).length, 'topic branches');
}

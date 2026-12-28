import { base } from './src/site.mjs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// https://astro.build/config
export default defineConfig({
  // 静态站点：构建产物为纯 HTML/CSS/JS，可直接托管到任意静态服务器
  site: 'https://junxin-w.github.io',
  base,
  output: 'static',
  integrations: [mdx()],
  markdown: {
    // Astro 7 默认使用 satteri 原生处理器；KaTeX 需要 remark/rehype 管线，
    // 因此显式指定 unified，并挂上 remark-math + rehype-katex。
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

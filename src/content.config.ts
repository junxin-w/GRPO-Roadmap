import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const methods = defineCollection({
  loader: glob({ base: './src/content/methods', pattern: '**/*.mdx' }),
});

export const collections = { methods };

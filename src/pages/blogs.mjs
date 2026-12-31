import { articles } from '../content/articles.mjs';
import { site } from '../site.mjs';
import { pageHead, corner } from '../components/ui.mjs';

const cats = [...new Set(articles.map((a) => a.category))];
const minutes = (a) => Math.max(1, Math.round(a.body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));

const index = {
  path: '/blogs',
  title: 'Insights for truckers and shippers',
  description: 'Practical guides from Gaire Freight Line on dispatch technology, load profitability, ELD compliance, broker relationships, fuel efficiency and truck maintenance.',
  scripts: ['filter'],
  body: `
${pageHead({ title: 'Insights', lead: 'Practical reading for people who drive, dispatch and ship.' })}
<section class="wrap posts">
  <div class="chips filter" role="group" aria-label="Filter by topic" data-filter>${['All', ...cats].map((c, i) => `<button type="button" class="chip-btn" aria-pressed="${!i}" data-cat="${c}">${c}</button>`).join('')}</div>
  <p class="sr" role="status" data-filter-status></p>
  <ul class="post-list post-list-full">${articles.map((a) => `<li data-cat="${a.category}"><a href="/blogs/${a.slug}"><span class="post-cat">${a.category}</span><span class="post-main"><span class="post-title">${a.title}</span><span class="post-sum">${a.summary}</span></span>${corner}</a></li>`).join('')}</ul>
</section>`,
};

const posts = articles.map((a, i) => {
  const next = articles[(i + 1) % articles.length];
  return {
    path: `/blogs/${a.slug}`,
    title: a.title,
    description: a.summary,
    article: true,
    schema: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.summary, author: { '@type': 'Organization', name: site.name }, publisher: { '@type': 'Organization', name: site.name } },
    body: `
<article class="article wrap">
  <header><p class="article-meta"><a href="/blogs">Insights</a> <span>${a.category}, ${minutes(a)} min read</span></p><h1>${a.title}</h1><p class="lead">${a.summary}</p></header>
  <div class="prose">${a.body}</div>
</article>
<nav class="next-post" aria-label="Next article"><div class="wrap"><p>Read next</p><a href="/blogs/${next.slug}">${next.title}${corner}</a></div></nav>`,
  };
});
export default [index, ...posts];

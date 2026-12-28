import {localePath, stripLocale} from './i18n.js';
import {categoryEnglish} from './locale-dictionary.js';
import {englishListingGuidance} from './listing-category-guidance.js';

const escapeHtml = value => String(value).replace(/[&<>"]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[char]));

const topicLinks = [
  ['/prompts/', '全部提示词', 'All prompts'],
  ['/categories/portrait/', '人像与头像提示词', 'Portrait & headshot prompts'],
  ['/categories/product/', '产品摄影提示词', 'Product photography prompts'],
  ['/categories/poster/', '海报与封面提示词', 'Poster & cover prompts'],
  ['/categories/opennana/', 'OpenNana 免费提示词', 'Free OpenNana prompts'],
  ['/categories/', '查看全部分类', 'All categories'],
];

const englishCategoryHeadings = {
  portrait: 'AI Portrait & Headshot Prompts',
  product: 'AI Product Photography Prompts',
  poster: 'AI Poster & Cover Prompts',
  infographic: 'AI Infographic Prompts',
  editing: 'AI Photo Editing & Restoration Prompts',
};

function listingCopy(path, english, catalog, category) {
  const total = catalog.total.toLocaleString('en-US');
  if (path === '/') return english ? {
    heading: 'Free AI Image Prompt Library',
    description: `Explore ${total} source-attributed AI prompts with example images. Find prompts for portraits, product photography, posters and more, then adapt them to your own work.`,
  } : {
    heading: '免费 AI 生图提示词图库',
    description: `浏览 ${total} 条附效果示例、完整提示词和出处的案例。按人像、产品摄影、海报等场景找灵感，再把提示词改成适合自己的版本。`,
  };
  if (path === '/prompts/') return english ? {
    heading: 'All AI Image Prompt Examples',
    description: `Browse ${total} examples in the prompt directory. Each case keeps the full source prompt, creator credits and source links. Open an example to check reference image requirements.`,
  } : {
    heading: 'AI 生图提示词案例库',
    description: `查看 ${total} 条生图案例的完整提示词、示例、作者和出处。打开案例即可查看原文和参考图要求。`,
  };
  if (path === '/categories/') return english ? {
    heading: 'AI Image Prompts by Category',
    description: 'Choose a subject or style. Browse prompts for portraits, product photography, illustration, posters, interiors and other creative projects.',
  } : {
    heading: '按场景浏览 AI 生图提示词',
    description: '按人像、产品摄影、插画、海报、室内设计等场景找提示词。各分类保留来源示例、完整提示词和出处。',
  };
  if (!category) return null;
  const count = category.count.toLocaleString('en-US');
  if (category.id === 'opennana') return english ? {
    heading: 'Free OpenNana AI Prompts',
    description: `Browse ${count} free image and video prompts from OpenNana. Open a case for the complete source prompt, language variants, author credits and its public source.`,
  } : {
    heading: 'OpenNana 免费 AI 提示词图库',
    description: `浏览 ${count} 条有公开原始出处的 OpenNana 图像和视频提示词。打开案例即可查看完整原文、语言版本和作者署名。`,
  };
  if (english) return {
    heading: englishCategoryHeadings[category.id] ?? `AI Image Prompts for ${category.en}`,
    description: `${categoryEnglish[category.id]?.description ?? 'Explore complete prompts and traceable source images.'} Browse ${count} examples with creator credits.`,
  };
  return {
    heading: `${category.label} AI 生图提示词`,
    description: `${category.description} 浏览 ${count} 个案例，查看完整提示词、效果图、作者和出处。`,
  };
}

export function enhanceListingLanding(html, pathname, locale, catalog) {
  const path = stripLocale(pathname);
  const english = locale === 'en';
  const category = catalog.categories.find(({id}) => path === `/categories/${id}/`);
  const copy = listingCopy(path, english, catalog, category);
  if (!copy) return html;

  const title = escapeHtml(`${copy.heading} · Image Prompt`);
  const description = escapeHtml(copy.description);
  let page = html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g, (_, start) => start + title)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g, (_, start) => start + description)
    .replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/, (_, start, end) => start + escapeHtml(copy.heading) + end)
    .replace(/(<p class="(?:hero-desc|lead)">)[\s\S]*?(<\/p>)/, (_, start, end) => start + description + end)
    .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (block, source) => {
      const schema = JSON.parse(source);
      if (schema['@type'] !== 'CollectionPage') return block;
      schema.name = copy.heading;
      schema.description = copy.description;
      return `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
    });

  const guidance = english && category ? englishListingGuidance[category.id] : null;
  if (guidance) {
    const [structure, tip] = guidance;
    page = page.replace(/(<div class="note-box"><strong>[^<]+<\/strong>)<p>[^<]*<\/p><p>[^<]*<\/p>/,
      (_, label) => `${label}<p>${escapeHtml(structure)}</p><p>${escapeHtml(tip)}</p>`);
  }

  if (path === '/' || path === '/prompts/' || path === '/categories/opennana/') {
    const links = topicLinks.filter(([target]) => target !== path).map(([target, zh, en]) => {
      return `<a href="${localePath(target, locale)}">${escapeHtml(english ? en : zh)}</a>`;
    }).join('');
    const label = english ? 'Browse prompt collections' : '浏览提示词分类';
    const nav = `<nav class="permanent-nav listing-topics" aria-label="${label}">${links}</nav>`;
    page = path === '/'
      ? page.replace('<div class="hero-stats">', nav + '<div class="hero-stats">')
      : page.replace('<div class="cards static-cards">', nav + '<div class="cards static-cards">');
  }
  return page;
}

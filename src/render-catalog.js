import {ORIGIN} from './api.js';
import {localizeHtml,localePath} from './i18n.js';
import {meta,searchCatalog,getCase} from './catalog-api.js';
import {enhanceListingLanding} from './listing-landings.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJson=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const abs=p=>new URL(p,ORIGIN).href;
const ref=c=>c.requiresReference===null?'参考图要求未核实':c.requiresReference?'需要参考图':'文字起步';
import {caseMarkdown} from './catalog-markdown.js';
export {caseMarkdown};
export function renderCase(c,assets){
 const description=`${c.titleZh} · ${c.model} · 原作者 ${c.author}。免费完整提示词、公开原帖引用与来源示例。`.slice(0,180);
 const schema={'@context':'https://schema.org','@type':'CreativeWork',name:c.titleZh,url:c.url,description,author:{'@type':'Person',name:c.author,...(c.authorUrl?{url:c.authorUrl}:{})},isBasedOn:c.sourceUrl,license:c.licenseUrl,isAccessibleForFree:true,image:abs(c.preview),creditText:c.author,inLanguage:c.promptVariants?.map(p=>p.type).filter(Boolean)||['zh','en']};
 const variants=(c.promptVariants||[]).filter(p=>p.text!==c.prompt);
 const content=`<nav class="breadcrumbs"><a href="/">首页</a> / <a href="/categories/opennana/">OpenNana 图库</a></nav><h1 data-source-content>${esc(c.titleZh)}</h1><p class="lead">${esc(c.notesZh)}</p><div class="tag-row"><span>${esc(c.model)}</span><span>${ref(c)}</span><span>${c.mediaType==='video'?'视频提示词':'图像提示词'}</span></div><div class="detail-layout"><figure class="detail-picture"><img src="${esc(c.preview)}" alt="${esc(c.titleZh)} · 来源示例" fetchpriority="high"><figcaption>${esc(c.imageProvenance)}</figcaption>${(c.imageUrls||[]).length>1?`<details><summary>更多来源图片（${c.imageUrls.length} 张）</summary>${c.imageUrls.slice(1).map(u=>`<a href="${esc(u)}"><img src="${esc(u)}" loading="lazy" alt="${esc(c.titleZh)} · 其他来源示例"></a>`).join('')}</details>`:''}${(c.videoUrls||[]).map(u=>`<video controls preload="none" poster="${esc(c.preview)}" src="${esc(u)}" style="width:100%">浏览器不支持视频。<a href="${esc(u)}">查看原视频</a></video>`).join('')}<div class="detail-actions"><a class="outline-btn" href="${esc(c.sourceUrl)}" rel="noopener noreferrer">公开出处 ↗</a><a class="outline-btn" href="${esc(c.imageUrl)}">来源图片 ↗</a></div></figure><div class="detail-content"><h2>完整 Prompt</h2><div class="detail-actions"><button class="solid-btn" data-copy-prompt>复制 Prompt</button><a class="outline-btn" href="index.md">Markdown</a><a class="outline-btn" href="/api/v1/prompts/${esc(c.id)}">JSON</a></div><pre class="full-prompt" id="full-prompt">${esc(c.prompt)}</pre>${variants.map(p=>`<details><summary>${esc(p.label||p.type)}</summary><pre class="full-prompt">${esc(p.text)}</pre></details>`).join('')}<h2>来源与署名</h2><dl class="attribution"><dt>原作者</dt><dd>${c.authorUrl?`<a href="${esc(c.authorUrl)}">${esc(c.author)}</a>`:esc(c.author)}</dd><dt>公开出处</dt><dd><a href="${esc(c.sourceUrl)}">原始来源 ↗</a></dd><dt>收录图库</dt><dd><a href="${esc(c.collectionCaseUrl)}">OpenNana 条目 ↗</a></dd><dt>来源模型标注</dt><dd>${esc(c.model)}</dd><dt>条目日期</dt><dd>${esc(c.publishedAt)} · ${esc(c.publishedAtBasis)}</dd><dt>参考图要求</dt><dd>${ref(c)}；请核对原帖和所用工具。</dd><dt>转载与权利</dt><dd><a href="${esc(c.licenseUrl)}">${esc(c.license)}</a></dd></dl>${c.sourcePromptNotes?`<details><summary>来源补充说明</summary><p>${esc(c.sourcePromptNotes)}</p></details>`:''}<p>本站未逐条重新生图。原帖可访问性会变化，引用不代表独立验证作者身份或生成效果。</p>${c.additionalSources?.length?`<h2>其他来源引用</h2>${c.additionalSources.map(s=>`<p><a href="${esc(s.url)}">${esc(s.author)} · OpenNana</a></p>`).join('')}`:''}</div></div><p><a class="outline-btn" href="/categories/opennana/">继续浏览 OpenNana 图库 ↗</a></p>`;
 return shell({title:c.titleZh+' · 完整 Prompt · Image Prompt',description,path:'/prompts/'+c.id+'/',content,schema:[schema,{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:'首页',url:ORIGIN+'/'},{name:'OpenNana 图库',url:ORIGIN+'/categories/opennana/'},{name:c.titleZh,url:c.url}].map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,item:x.url}))}],assets,script:assets.detailJS});
}
function renderDirectory(result,path,category,assets){
 const page=Math.floor(result.offset/36)+1,pages=Math.ceil(result.total/36),base=category?'/categories/'+category+'/':'/prompts/';
 const address=n=>n===1?base:base+'page/'+n+'/',title=category?(meta.categories.find(c=>c.id===category)?.label||'图库'):'全部案例';
 const rows=result.data,items=rows.map((c,i)=>({'@type':'ListItem',position:result.offset+i+1,name:c.titleZh,url:c.url}));
 const content=`<nav class="breadcrumbs"><a href="/">首页</a> / <a href="${base}">${esc(title)}</a></nav><h1>${esc(title)} · 第 ${page} 页</h1><p class="lead">${result.total.toLocaleString('en-US')} 个有出处的案例；第 ${page} / ${Math.max(1,pages)} 页。查看完整提示词、作者与原始来源。</p><a class="outline-btn" href="/?category=${category||''}#catalog">搜索、筛选与收藏 ↗</a><div class="cards static-cards">${rows.map(c=>`<article class="card"><a class="card-image" href="/prompts/${esc(c.id)}/"><img src="${esc(c.preview)}" loading="lazy" decoding="async" alt="${esc(c.titleZh)} · 来源示例"><span class="card-cover-badge">${esc(c.modelShort)}</span></a><div class="card-body"><h3><a data-source-content href="/prompts/${esc(c.id)}/">${esc(c.titleZh)}</a></h3><p class="card-note">${esc(c.notesZh)}</p><div class="card-meta"><span>${esc(c.author)}</span><span>${ref(c)}</span></div></div></article>`).join('')}</div><nav class="pagination" aria-label="案例分页">${page>1?`<a rel="prev" href="${address(page-1)}">上一页</a>`:''}<strong aria-current="page">${page} / ${Math.max(1,pages)}</strong>${page<pages?`<a rel="next" href="${address(page+1)}">下一页</a>`:''}</nav>`;
 return shell({title:`${title} · 第 ${page} 页 · Image Prompt`,description:`${title}，共 ${result.total} 条有作者与原始来源的免费完整提示词。第 ${page} 页。`,path,content,assets,schema:{'@context':'https://schema.org','@type':'CollectionPage',name:title,url:abs(path),mainEntity:{'@type':'ItemList',numberOfItems:result.total,itemListElement:items}}});
}
export function renderDirectoryPage(result,path,category,assets,locale){
 const localized=localizeHtml(renderDirectory(result,path,category,assets),locale,path,assets);
 return enhanceListingLanding(localized,path,locale,meta);
}
export function shell({title,description,path,content,schema,assets,script}){
 return localizeHtml(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${abs(path)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${abs(path)}"><meta property="og:image" content="${abs('/og.png')}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="${assets.css}"><script type="application/ld+json">${safeJson(schema)}</script>${script?`<script type="module" src="${script}"></script>`:''}</head><body><a class="skip-link" href="#main-content">跳到主要内容</a><div class="wrap"><header class="topbar"><a class="brand" href="/">✦ PROMPT ATLAS</a><nav class="topnav"><a class="nav-btn" href="/prompts/">灵感图库</a><a class="nav-btn" href="/guide/">复现指南</a><a class="nav-btn" href="/sources/">来源与方法</a></nav></header><main class="static-shell" id="main-content">${content}</main><footer class="site-footer"><p>${meta.total.toLocaleString('en-US')} 个来源案例 · <a href="/sources/">来源与权利说明</a> · <a href="/agents/">Agent API</a> · <a href="https://github.com/Digidai/image-prompt">GitHub</a></p></footer></div></body></html>`,'zh',path,assets);
}
let assets;
export async function dynamicResponse(request,env,locale='zh'){
 const u=new URL(request.url),p=u.pathname;
 if(['/data/catalog.json','/llms-full.txt'].includes(p)){
  const text=p.endsWith('.txt'),key=`catalog/${meta.releaseId}/${text?'llms-full.txt':'catalog.json'}`;
  const compressed=await env.CONTENT.get(key+'.gz');
  const object=compressed||await env.CONTENT.get(key);if(!object)throw Error('Complete export unavailable');
  // Decompress without buffering the full catalog in the Worker's memory.
  // The public representation stays ordinary JSON/text; the edge negotiates
  // HTTP compression. Plain objects remain readable for older snapshots.
  let body=null;
  if(request.method==='HEAD')await object.body?.cancel();
  else body=compressed?object.body.pipeThrough(new DecompressionStream('gzip')):object.body;
  return new Response(body,{headers:{'content-type':text?'text/plain; charset=utf-8':'application/json; charset=utf-8','cache-control':'public, max-age=3600','access-control-allow-origin':'*','x-content-release':meta.releaseId,...(object.httpEtag?{etag:object.httpEtag}:{})}});
 }
 if(/^\/prompts\/opennana-\d+$/.test(p)||/^\/categories\/opennana(?:\/page\/[1-9]\d*)?$/.test(p)||/^\/prompts\/page\/[1-9]\d*$/.test(p)){u.pathname+='/';return Response.redirect(locale==='en'?localePath(u.href,'en'):u.href,308);}
 const detail=/^\/prompts\/(opennana-\d+)\/(index\.md)?$/.exec(p);
 const listing=/^\/prompts\/(?:page\/([1-9]\d*)\/)?$/.exec(p);
 const category=/^\/categories\/(opennana)\/(?:page\/([1-9]\d*)\/)?$/.exec(p);
 if(!detail&&!listing&&!category)return null;
 if(!assets){const r=await env.ASSETS.fetch(new Request(abs('/asset-manifest.json')));if(!r.ok)throw Error('Page assets unavailable');assets=await r.json();}
 if(detail){const c=await getCase(env,detail[1]);if(!c)return new Response('Prompt not found',{status:404});const md=!!detail[2]||request.headers.get('accept')?.includes('text/markdown');return new Response(md?caseMarkdown(c,meta.snapshotDate):localizeHtml(renderCase(c,assets),locale,p,{...assets}),{headers:{'content-type':md?'text/markdown; charset=utf-8':'text/html; charset=utf-8','cache-control':'public, max-age=300',...(md?{'x-robots-tag':'noindex, follow'}:{})}});}
 const page=Number(listing?listing[1]||1:category[2]||1);if(!Number.isSafeInteger(page)||page>3000)return new Response('Page not found',{status:404});
 const params=new URLSearchParams({limit:'36',offset:String((page-1)*36)});if(category)params.set('category',category[1]);
 const result=await searchCatalog(env,params);if(!result.data.length&&page>1)return new Response('Page not found',{status:404});
 return new Response(renderDirectoryPage(result,p,category?.[1],assets,locale),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=300'}});
}

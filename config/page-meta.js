import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { pages, siteUrl } from '../src/content/pages.js'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function render(html, route) {
  const { title, description, image = '/preview.jpg' } = pages[route]
  const url = siteUrl + (route === '/' ? '/' : route)
  const tags = [
    ['name', 'description', description],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Tanvir Nibir'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', siteUrl + image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', 'Tanvir Nibir, Android and full-stack developer'],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([key, name, content]) => `<meta ${key}="${name}" content="${escape(content)}" />`)
  tags.push(`<link rel="canonical" href="${url}" />`)
  return html.replace('%TITLE%', escape(title)).replace('</head>', `  ${tags.join('\n    ')}\n  </head>`)
}

/**
 * Link previews are read without running JavaScript, so every route gets its own HTML file
 * with the right tags. Also writes the sitemap.
 */
export default function pageMeta() {
  let outDir
  return {
    name: 'page-meta',
    configResolved: (config) => {
      outDir = config.build.outDir
    },
    transformIndexHtml: { order: 'post', handler: (html, ctx) => (ctx.server ? render(html, '/') : html) },
    closeBundle() {
      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8')
      for (const route of Object.keys(pages)) {
        const folder = path.join(outDir, route)
        mkdirSync(folder, { recursive: true })
        writeFileSync(path.join(folder, 'index.html'), render(template, route))
      }
      const urls = Object.keys(pages).map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`)
      writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      )
    },
  }
}

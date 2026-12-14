import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({mode})=>{
  const { SITE_URL } = loadEnv(mode,'.','SITE_')
  const site = SITE_URL ? new URL(SITE_URL.replace(/\/?$/, '/')) : null
  const image = 'assets/campaign/hero-01.webp'
  return {base:'./',plugins:[react(),{
    name:'campaign-metadata',
    transformIndexHtml(html) {
      const canonical = site ? '<link rel="canonical" href="'+site.href+'"><meta property="og:url" content="'+site.href+'">' : ''
      return html.replace('<!-- canonical -->',canonical)
        .replaceAll('__HERO_URL__',site ? new URL(image,site).href : './'+image)
    }
  }]}
})

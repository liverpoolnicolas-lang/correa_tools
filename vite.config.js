import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import Sitemap from 'vite-plugin-sitemap'
import fs from 'fs'

// 1. Leemos el archivo JSON
const productosData = JSON.parse(fs.readFileSync('./public/productos.json', 'utf-8'))

// 2. Extraemos los slugs dinámicamente
const rutasProductos = productosData.map(p => `/producto/${p.slug}`)

// 3. Ajusta public/404.html (truco de GitHub Pages) según la base con la que se compila:
//    base "/"    -> 0 segmentos (sitio en la raíz del dominio)
//    base "/tk/" -> 1 segmento  (sitio dentro de una carpeta)
function ajustar404() {
  let base = '/'
  return {
    name: 'ajustar-404',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    closeBundle() {
      const archivo = 'dist/404.html'
      if (!fs.existsSync(archivo)) return
      const segmentos = base.split('/').filter(Boolean).length
      const html = fs
        .readFileSync(archivo, 'utf-8')
        .replace(/var segmentCount = \d+;/, `var segmentCount = ${segmentos};`)
      fs.writeFileSync(archivo, html)
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    Sitemap({
      hostname: 'https://correatools.com.co/',
      // '/' lo agrega el plugin solo (desde index.html); '/404' se excluye
      exclude: ['/404'],
      dynamicRoutes: [
        '/contactenos',
        '/clientes',
        '/productos',
        ...rutasProductos // Inyecta todos los slugs del JSON automáticamente
      ],
      outDir: 'dist',
    }),
    ajustar404(),
  ],

  // ÚNICO lugar donde se define la ruta base del sitio.
  // Por defecto: '/' = el sitio vive en la RAÍZ del dominio (producción).
  // Para publicarlo dentro de una carpeta (ej. GitHub Pages en /tk/) NO se edita este archivo:
  // se usa el script "npm run build:tk" (o "dev:tk" / "preview:tk"), que pasa --base=/tk/
  base: '/',
})

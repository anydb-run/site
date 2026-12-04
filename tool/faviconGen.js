#!/usr/bin/env -S bun
import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import write from '@3-/write'
import {
  IconTransformationType,
  generateFaviconFiles,
  generateFaviconHtml,
  initFaviconIconSettings
} from '@realfavicongenerator/generate-favicon'
import {
  getNodeImageAdapter,
  loadAndConvertToSvg
} from '@realfavicongenerator/image-adapter-node'
import { MINIFY_DIR, PUBLIC_DIR, SITE_ROOT } from './lib/dir.js'

const APP_NAME = 'AnyDB',
  BG_COLOR = '#ffffff',
  THEME_COLOR = '#2563EB',
  DEFAULT_LOGO = join(MINIFY_DIR, 'logo.svg'),
  faviconOpt = () => {
    const icon = initFaviconIconSettings(),
      { desktop, touch, webAppManifest } = icon
    desktop.regularIconTransformation.type = IconTransformationType.None
    desktop.darkIconType = 'none'
    touch.appTitle = APP_NAME
    touch.transformation.type = IconTransformationType.Background
    touch.transformation.backgroundColor = BG_COLOR
    touch.transformation.imageScale = 0.85
    webAppManifest.name = APP_NAME
    webAppManifest.shortName = APP_NAME
    webAppManifest.backgroundColor = BG_COLOR
    webAppManifest.themeColor = THEME_COLOR
    webAppManifest.transformation.type = IconTransformationType.None
    return { icon, path: '/', skipMetadataInjection: true }
  },
  fileWrite = async (out_path, content) => {
    if (typeof content === 'string') {
      const txt = content.endsWith('\n') ? content : content + '\n'
      write(out_path, txt)
      return Buffer.byteLength(txt)
    }
    const buf =
      content instanceof Blob
        ? Buffer.from(await content.arrayBuffer())
        : content
    await writeFile(out_path, buf)
    return buf.length
  },
  faviconGen = async (logo_path = DEFAULT_LOGO, out_dir = PUBLIC_DIR) => {
    const adapter = await getNodeImageAdapter(),
      master_icon = { icon: await loadAndConvertToSvg(logo_path) },
      opt = faviconOpt(),
      file_map = await generateFaviconFiles(master_icon, opt, adapter)
    await mkdir(out_dir, { recursive: true })
    const entry_li = Object.entries(file_map),
      res_li = await Promise.all(
        entry_li.map(async ([name, content]) => {
          const out_path = join(out_dir, name),
            bytes = await fileWrite(out_path, content)
          return [out_path, bytes]
        })
      ),
      { markups: markup_li } = generateFaviconHtml(opt)
    return [res_li, markup_li]
  }

export default faviconGen

if (import.meta.main) {
  const logo_arg = process.argv[2],
    logo_path = logo_arg ? resolve(SITE_ROOT, logo_arg) : DEFAULT_LOGO,
    [res_li] = await faviconGen(logo_path)
  res_li.forEach(([out_path, bytes]) => {
    console.log(
      'favicon ' + relative(SITE_ROOT, out_path) + ' (' + bytes + ' B)'
    )
  })
}

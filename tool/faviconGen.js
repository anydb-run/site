#!/usr/bin/env -S bun
import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import write from '@3-/write'
import {
  IconTransformationType,
  generateDesktopFaviconFiles,
  generateFaviconHtml,
  generateTouchIconFiles,
  generateWebAppManifestIconFiles,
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
  DEFAULT_LOGO_SM = join(MINIFY_DIR, 'logo_sm.svg'),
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
  faviconGen = async (
    logo_path = DEFAULT_LOGO,
    logo_sm_path = DEFAULT_LOGO_SM,
    out_dir = PUBLIC_DIR
  ) => {
    const adapter = await getNodeImageAdapter(),
      [lg_icon, sm_icon] = await Promise.all([
        loadAndConvertToSvg(logo_path),
        loadAndConvertToSvg(logo_sm_path)
      ]),
      lg_master = { icon: lg_icon },
      sm_master = { icon: sm_icon },
      opt = faviconOpt(),
      [desktop_map, touch_map, manifest_map] = await Promise.all([
        generateDesktopFaviconFiles(
          sm_master,
          opt.icon.desktop,
          adapter,
          opt.skipMetadataInjection
        ),
        generateTouchIconFiles(
          lg_master,
          opt.icon.touch,
          adapter,
          opt.skipMetadataInjection
        ),
        generateWebAppManifestIconFiles(
          lg_master,
          opt.icon.webAppManifest,
          opt.path,
          adapter,
          undefined,
          undefined,
          opt.skipMetadataInjection,
          opt.version
        )
      ]),
      file_map = { ...desktop_map, ...touch_map, ...manifest_map }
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
  const [logo_arg, sm_arg] = process.argv.slice(2),
    logo_path = logo_arg ? resolve(SITE_ROOT, logo_arg) : DEFAULT_LOGO,
    logo_sm_path = sm_arg ? resolve(SITE_ROOT, sm_arg) : DEFAULT_LOGO_SM,
    [res_li] = await faviconGen(logo_path, logo_sm_path)
  res_li.forEach(([out_path, bytes]) => {
    console.log(
      'favicon ' + relative(SITE_ROOT, out_path) + ' (' + bytes + ' B)'
    )
  })
}

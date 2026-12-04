#!/usr/bin/env -S bun
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import write from '@3-/write'
import upload from '@i18n.site/s3up/upload.js'
import faviconGen from './faviconGen.js'
import { cmdOut } from './lib/cmd.js'
import { MINIFY_DIR, PROFILE_DIR, SITE_ROOT, SRC_DIR } from './lib/dir.js'
import repoIconSet from './repoIconSet.js'
import svgMinify from './svgMinify.js'

const LOGO_WHITE_PATH = join(SRC_DIR, 'logo_white.svg'),
  BADGE_SRC_PATH = join(SRC_DIR, 'badge_site.svg'),
  BADGE_MIN_PATH = join(MINIFY_DIR, 'badge_site.svg'),
  GITHUB_DOT_PATH = '/repos/anydb-run/.github/contents/profile/README.md',
  DEFAULT_MSG =
    'style(icon): 同步网站图标、组织头像与徽标 / sync site icons, org avatars and badge',
  BADGE_LINK_RE = /\[!\[anydb\.run\]\([^)]+\)\]\(https:\/\/anydb\.run\)/gi,
  LOGO_BLOCK_RE = /(<!-- logo:start -->\n)([\s\S]*?)(\n\s*<!-- logo:end -->)/,
  runChecked = (cmd_li, label) => {
    const [code, out, err] = cmdOut(cmd_li, SITE_ROOT)
    if (code !== 0) {
      throw new Error(label + ' failed: ' + (err || out).trim())
    }
    return out.trim()
  },
  extractSvgBody = (svg_text) => {
    const match = svg_text.match(/<svg\b[^>]*>([\s\S]*?)<\/svg>/i)
    if (!match) throw new Error('invalid <svg> wrapper in ' + LOGO_WHITE_PATH)
    const body = match[1].replace(/^\n+|\s+$/g, ''),
      indent = body.match(/^[ \t]*/)?.[0] ?? ''
    return indent
      ? body.replace(new RegExp('^' + indent, 'gm'), '')
      : body
  }

export const badgeIconSync = async () => {
    const [logo_white, badge_src] = await Promise.all([
        readFile(LOGO_WHITE_PATH, 'utf8'),
        readFile(BADGE_SRC_PATH, 'utf8'),
      ]),
      match = badge_src.match(LOGO_BLOCK_RE)
    if (!match) {
      throw new Error(
        'missing <!-- logo:start --> / <!-- logo:end --> markers in ' +
          BADGE_SRC_PATH
      )
    }
    const inner_lines = extractSvgBody(logo_white)
        .split('\n')
        .map((line) => (line ? '    ' + line : ''))
        .join('\n'),
      group_block =
        '  <g transform="translate(14 9) scale(0.15625)">\n' +
        inner_lines +
        '\n  </g>',
      next_src = badge_src.replace(LOGO_BLOCK_RE, '$1' + group_block + '$3'),
      changed = next_src !== badge_src
    if (changed) write(BADGE_SRC_PATH, next_src)
    return changed
  },
  badgeUpload = async () => {
    const buf = await readFile(BADGE_MIN_PATH),
      url = (await upload(buf, 'svg')).trim()
    if (!url.startsWith('https://')) {
      throw new Error('unexpected s3up output for ' + BADGE_MIN_PATH + ': ' + url)
    }
    const head = await fetch(url, { method: 'HEAD' }),
      ctype = head.headers.get('content-type') ?? ''
    if (!head.ok || !ctype.includes('image/svg+xml')) {
      throw new Error(
        'badge HEAD check failed (' + head.status + ', content-type=' + ctype + ')'
      )
    }
    return url
  },
  profileReadmeSync = async (badge_url) => {
    const next_badge = `[![AnyDB.run](${badge_url})](https://anydb.run)`,
      files = ['README.md', 'README_en.md'],
      local_changed = []

    for (const name of files) {
      const path = join(PROFILE_DIR, name),
        prev = await readFile(path, 'utf8')
      if (!BADGE_LINK_RE.test(prev)) {
        throw new Error('website badge link not found in ' + path)
      }
      BADGE_LINK_RE.lastIndex = 0
      const next = prev.replace(BADGE_LINK_RE, next_badge)
      if (next !== prev) {
        write(path, next)
        local_changed.push(name)
      }
    }

    const en_content = await readFile(join(PROFILE_DIR, 'README_en.md'), 'utf8'),
      meta_raw = runChecked(['gh', 'api', GITHUB_DOT_PATH], 'gh read profile README'),
      meta = JSON.parse(meta_raw),
      remote_content = Buffer.from(meta.content ?? '', 'base64').toString('utf8')

    let github_commit = ''
    if (remote_content !== en_content) {
      const b64 = Buffer.from(en_content, 'utf8').toString('base64')
      github_commit = runChecked(
        [
          'gh',
          'api',
          '-X',
          'PUT',
          GITHUB_DOT_PATH,
          '-f',
          'message=docs: sync AnyDB.run website badge',
          '-f',
          'content=' + b64,
          '-f',
          'sha=' + meta.sha,
          '--jq',
          '.commit.sha',
        ],
        'gh update profile README'
      )
    }

    return { local_changed, github_commit }
  },
  siteGitSync = (message = DEFAULT_MSG, { commit = true, push = true } = {}) => {
    if (!commit) return { committed: false, pushed: false }
    runChecked(
      ['git', 'add', 'res/src', 'res/minify', 'public', 'profile'],
      'git add'
    )
    const [diff_code] = cmdOut(['git', 'diff', '--cached', '--quiet'], SITE_ROOT)
    if (diff_code === 0) return { committed: false, pushed: false }
    runChecked(['git', 'commit', '-m', message], 'git commit')
    const head = runChecked(['git', 'rev-parse', '--short', 'HEAD'], 'git rev-parse')
    if (push) runChecked(['git', 'push', 'origin', 'main'], 'git push')
    return { committed: true, pushed: push, head }
  }

const iconSync = async (opt = {}) => {
  const {
      commit = true,
      push = true,
      skip_avatar = false,
      message = DEFAULT_MSG,
    } = opt,
    badge_updated = await badgeIconSync(),
    minified_li = await svgMinify(),
    [favicon_li] = await faviconGen(),
    [badge_url, avatar_res] = await Promise.all([
      badgeUpload(),
      skip_avatar ? Promise.resolve(null) : repoIconSet(),
    ]),
    readme_res = await profileReadmeSync(badge_url),
    git_res = siteGitSync(message, { commit, push })

  return {
    badge_updated,
    minified_count: minified_li.length,
    favicon_count: favicon_li.length,
    badge_url,
    avatar_res,
    readme_res,
    git_res,
  }
}

export default iconSync

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args.includes('--help') || args.includes('-h')) {
    console.log(
      'Usage: bun ./tool/iconSync.js [--no-commit] [--no-push] [--skip-avatar] [-m <msg>]'
    )
    process.exit(0)
  }

  let commit = true,
    push = true,
    skip_avatar = false,
    message = DEFAULT_MSG

  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--no-commit') commit = false
    else if (a === '--no-push') push = false
    else if (a === '--skip-avatar') skip_avatar = true
    else if ((a === '-m' || a === '--message') && args[i + 1]) {
      message = args[++i]
    } else {
      throw new Error('unknown argument: ' + a)
    }
  }

  const res = await iconSync({ commit, push, skip_avatar, message })
  console.log('badge_icon_updated:', res.badge_updated)
  console.log('minified:', res.minified_count, 'favicons:', res.favicon_count)
  console.log('badge_url:', res.badge_url)
  if (res.avatar_res) {
    console.log('atomgit:', res.avatar_res.atomgit.avatar)
    console.log('github:', res.avatar_res.github.avatar_url)
  }
  console.log(
    'readme:',
    JSON.stringify(res.readme_res),
    'git:',
    JSON.stringify(res.git_res)
  )
}

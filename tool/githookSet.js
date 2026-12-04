#!/usr/bin/env -S bun
import { GITHOOK_REL } from './lib/dir.js'
import { gitOut, gitRun } from './lib/git.js'

const githookSet = () => {
  const [check_code] = gitOut(['rev-parse', '--git-dir'])
  if (check_code !== 0) return 0
  return gitRun(['config', 'core.hooksPath', GITHOOK_REL])
}

export default githookSet

if (import.meta.main) {
  const code = githookSet()
  if (code !== 0) process.exit(code)
}

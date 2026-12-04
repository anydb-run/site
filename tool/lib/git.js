import { SITE_ROOT } from './dir.js'

const DECODER = new TextDecoder()

export const gitOut = (arg_li) => {
    const { exitCode, stdout } = Bun.spawnSync(['git', ...arg_li], {
      cwd: SITE_ROOT,
      stdin: 'ignore',
      stdout: 'pipe',
      stderr: 'ignore',
    })
    return [exitCode, DECODER.decode(stdout)]
  },
  gitRun = (arg_li) => {
    const { exitCode } = Bun.spawnSync(['git', ...arg_li], {
      cwd: SITE_ROOT,
      stdin: 'ignore',
      stdout: 'inherit',
      stderr: 'inherit',
    })
    return exitCode
  }

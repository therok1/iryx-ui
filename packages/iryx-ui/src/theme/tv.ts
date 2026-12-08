import { createTV } from 'tailwind-variants'

/**
 * `rounded-control` comes from our own `--radius-control`, and tailwind-merge
 * only recognises its built-in radius scale: left unregistered it treats the
 * class as its own group, so `rounded-2xl` from a variant or a consumer's
 * `class` prop lands beside it instead of replacing it and the pill wins.
 */
const corners = ['', '-s', '-e', '-t', '-r', '-b', '-l', '-ss', '-se', '-ee', '-es', '-tl', '-tr', '-br', '-bl']

export const tv = createTV({
  twMergeConfig: {
    extend: {
      classGroups: Object.fromEntries(
        corners.map(corner => [`rounded${corner}`, [{ [`rounded${corner}`]: ['control'] }]]),
      ),
    },
  },
})

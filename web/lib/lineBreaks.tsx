import { Fragment, type ReactNode } from 'react'

/**
 * Splits on newline characters, trims each line, and drops blank lines.
 * Each remaining line is a text node, separated by a break. The source
 * string is not rewritten and is never inserted as HTML.
 */
export function withLineBreaks(text: string): ReactNode {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')

  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 ? <br /> : null}
      {line}
    </Fragment>
  ))
}

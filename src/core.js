/**
 * Core table rendering for ts-markdown-table.
 *
 * The library deliberately does not try to parse Markdown, only to emit it.
 * Cells are escaped so that a pipe inside a cell cannot break the table, and
 * newlines are turned into `<br>` because a literal newline would end the row.
 */

/**
 * Convert a value into a single-line string suitable for a Markdown cell.
 *
 * A raw `|` would be read as a column separator, so it is escaped as `\|`.
 * A newline would terminate the row, so it becomes a `<br>` tag. Carriage
 * returns are dropped entirely because they carry no meaning in Markdown.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function formatCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const text = String(value);
  return text
    .replace(/\r/g, '')
    .replace(/\n/g, '<br>')
    .replace(/\|/g, '\\|');
}

/**
 * Build the separator row that tells a Markdown renderer this is a table.
 *
 * The separator must have exactly as many cells as the header. Alignment is
 * encoded with colons: `:---` left, `:--:` centre, `---:` right, `---` none.
 *
 * @param {string[]} alignments
 * @returns {string}
 */
export function separatorRow(alignments) {
  const cells = alignments.map((alignment) => {
    switch (alignment) {
      case 'left':
        return ':---';
      case 'center':
        return ':--:';
      case 'right':
        return '---:';
      case 'none':
        return '---';
      default:
        throw new TypeError(`unknown alignment: ${String(alignment)}`);
    }
  });
  return `| ${cells.join(' | ')} |`;
}

/**
 * Render rows of data as a Markdown table.
 *
 * @param {object} options
 * @param {string[]} options.headers Column headings. Must be non-empty.
 * @param {Array<Array<unknown>>} options.rows Data rows. Each row may be
 *   shorter or longer than the header; short rows are padded with empty
 *   cells and long rows are truncated, so the output is always rectangular.
 * @param {Array<'left'|'center'|'right'|'none'>} [options.align] Per-column
 *   alignment. Defaults to `'none'` for every column. Length must match the
 *   header length when provided.
 * @returns {string} The complete Markdown table, ending with a newline.
 */
export function renderTable({ headers, rows, align }) {
  if (!Array.isArray(headers) || headers.length === 0) {
    throw new TypeError('headers must be a non-empty array');
  }

  const alignments = align === undefined
    ? headers.map(() => 'none')
    : align;

  if (!Array.isArray(alignments) || alignments.length !== headers.length) {
    throw new TypeError('align must be an array with the same length as headers');
  }

  const width = headers.length;

  const headerLine = `| ${headers.map(formatCell).join(' | ')} |`;
  const separatorLine = separatorRow(alignments);

  const bodyLines = (rows ?? []).map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('each row must be an array');
    }
    const cells = new Array(width);
    for (let i = 0; i < width; i += 1) {
      cells[i] = formatCell(row[i]);
    }
    return `| ${cells.join(' | ')} |`;
  });

  return [headerLine, separatorLine, ...bodyLines].join('\n') + '\n';
}

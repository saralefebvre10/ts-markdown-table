# ts-markdown-table

Render rows of data as a valid Markdown table.

```js
import { renderTable } from 'ts-markdown-table';

const markdown = renderTable({
  headers: ['name', 'score'],
  rows: [
    ['alice', 10],
    ['bob', 7],
  ],
  align: ['left', 'right'],
});

console.log(markdown);
// | name | score |
// | :--- | ---: |
// | alice | 10 |
// | bob | 7 |
```

The package exports three names: `renderTable`, `formatCell`, and `separatorRow`.
`renderTable` takes `headers` (a non-empty array of strings), `rows` (an array of
arrays of values), and an optional `align` array containing `'left'`, `'center'`,
`'right'`, or `'none'` for each column. It returns the whole table as a string
that ends with a newline. `formatCell` converts a single value to a safe cell,
and `separatorRow` builds the `| --- |` line for a given alignment list.

## Why this exists

Generating Markdown tables by hand is easy until a cell contains a pipe or a
newline, at which point the table silently breaks. This library centralises the
escaping rules and the rectangularity guarantee: rows shorter than the header
are padded with empty cells and rows longer than the header are truncated, so
the rendered table always has the same number of columns in every row.

The trade-off is that the library does not parse Markdown or attempt to preserve
raw HTML inside cells. Every value is treated as plain text and escaped
accordingly. If you need to inject raw Markdown markup, escape it yourself or
render it outside the table.

## The awkward edge

A cell containing a newline becomes `<br>` rather than a real line break. A
real line break would terminate the table row, so the cell has to stay on one
line. Carriage returns are dropped for the same reason. If your data contains
pipes, they are escaped as `\|`; if you are post-processing the output with a
tool that does not understand that escape, you will see the backslash.

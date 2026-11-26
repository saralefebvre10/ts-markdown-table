import test from 'node:test';
import assert from 'node:assert/strict';

import { formatCell, separatorRow, renderTable } from '../src/index.js';

test('formatCell escapes pipes so they cannot split a column', () => {
  assert.equal(formatCell('a|b'), 'a\\|b');
});

test('formatCell converts newlines to <br> and drops carriage returns', () => {
  assert.equal(formatCell('a\nb'), 'a<br>b');
  assert.equal(formatCell('a\r\nb'), 'a<br>b');
  assert.equal(formatCell('a\rb'), 'ab');
});

test('formatCell renders null and undefined as empty strings', () => {
  assert.equal(formatCell(null), '');
  assert.equal(formatCell(undefined), '');
});

test('separatorRow encodes every supported alignment', () => {
  assert.equal(
    separatorRow(['left', 'center', 'right', 'none']),
    '| :--- | :--: | ---: | --- |',
  );
});

test('separatorRow rejects unknown alignments', () => {
  assert.throws(() => separatorRow(['middle']), TypeError);
});

test('renderTable produces a table with a header and separator', () => {
  const out = renderTable({
    headers: ['name', 'score'],
    rows: [
      ['alice', 10],
      ['bob', 7],
    ],
  });
  assert.equal(
    out,
    '| name | score |\n| --- | --- |\n| alice | 10 |\n| bob | 7 |\n',
  );
});

test('renderTable pads short rows and truncates long rows', () => {
  const out = renderTable({
    headers: ['a', 'b', 'c'],
    rows: [
      ['only-one'],
      ['x', 'y', 'z', 'extra'],
    ],
  });
  assert.equal(
    out,
    '| a | b | c |\n| --- | --- | --- |\n| only-one |  |  |\n| x | y | z |\n',
  );
});

test('renderTable honours per-column alignment', () => {
  const out = renderTable({
    headers: ['left', 'center', 'right'],
    rows: [['a', 'b', 'c']],
    align: ['left', 'center', 'right'],
  });
  assert.equal(
    out,
    '| left | center | right |\n| :--- | :--: | ---: |\n| a | b | c |\n',
  );
});

test('renderTable escapes pipes inside data cells', () => {
  const out = renderTable({
    headers: ['expr'],
    rows: [['a|b']],
  });
  assert.equal(out, '| expr |\n| --- |\n| a\\|b |\n');
});

test('renderTable accepts an empty row list', () => {
  const out = renderTable({ headers: ['only'] });
  assert.equal(out, '| only |\n| --- |\n');
});

test('renderTable rejects empty headers', () => {
  assert.throws(() => renderTable({ headers: [], rows: [] }), TypeError);
});

test('renderTable rejects an align array of the wrong length', () => {
  assert.throws(
    () => renderTable({ headers: ['a', 'b'], rows: [], align: ['left'] }),
    TypeError,
  );
});

test('renderTable rejects a non-array row', () => {
  assert.throws(
    () => renderTable({ headers: ['a'], rows: ['not-a-row'] }),
    TypeError,
  );
});

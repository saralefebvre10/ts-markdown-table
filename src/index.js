/**
 * Public entry point for ts-markdown-table.
 *
 * Everything a caller needs is re-exported here so that consumers never have
 * to reach into `./core.js` directly.
 */
export { formatCell, separatorRow, renderTable } from './core.js';

import { readFileSync } from 'node:fs';

const [reportPath] = process.argv.slice(2);
if (!reportPath) throw new Error('Usage: node summary.mjs <report.json>');

const { before, after, added, removed, modified } = JSON.parse(readFileSync(reportPath, 'utf8'));
const hints = ['readOnlyHint', 'destructiveHint', 'idempotentHint', 'openWorldHint'];
const code = value => `<code>${String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
const entries = [
    ...added.map(({ name }) => `- Added ${code(name)}`),
    ...removed.map(({ name }) => `- Removed ${code(name)}`),
    ...modified.map(change => {
        const hintChanges = hints.flatMap(hint => {
            const before = change.before.annotations?.[hint];
            const after = change.after.annotations?.[hint];
            return before === after ? [] : [`${code(hint)} ${code(before ?? 'unspecified')} → ${code(after ?? 'unspecified')}`];
        });
        const fields = change.fields.map(code).join(', ');
        return `- Modified ${code(change.name)} (${[fields, ...hintChanges].join(', ')})`;
    }),
];

console.log('## MCP tool contracts\n');
console.log(`Compared ${code(before.revision)} and ${code(after.revision)} (${before.total} → ${after.total} tools).\n`);
if (!entries.length) {
    console.log('No advertised tool contracts changed.');
} else {
    console.log(`${added.length} added, ${removed.length} removed, ${modified.length} modified.\n`);
    console.log(entries.slice(0, 50).join('\n'));
    if (entries.length > 50) console.log('\nSee the artifact for the remaining changes.');
}
console.log('\nDownload the **mcp-tool-contracts** artifact for both snapshots and the exact JSON diff.');

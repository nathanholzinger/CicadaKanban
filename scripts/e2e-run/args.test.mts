import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveName } from './areas.mts';
import { parseArgs } from './args.mts';

describe('parseArgs', () => {
  it('hands every argument after smoke to Playwright, except a grep, which is refused below', () => {
    assert.deepEqual(parseArgs(['smoke', '--headed', 'tests/ui/a.spec.ts']), {
      mode: 'smoke',
      passthrough: ['--headed', 'tests/ui/a.spec.ts'],
    });
  });

  it('reads the names before the first option, and passes the rest on', () => {
    const parsed = parseArgs(['area', 'TREE', 'drag-7', '--list', '--project', 'chromium']);
    assert.deepEqual(parsed, {
      mode: 'area',
      selectors: [resolveName('TREE'), resolveName('DRAG-7')],
      only: false,
      passthrough: ['--list', '--project', 'chromium'],
    });
  });

  it('takes --only from anywhere among the options, and does not pass it on', () => {
    assert.deepEqual(parseArgs(['area', 'ATT', '--headed', '--only', '--list']), {
      mode: 'area',
      selectors: [resolveName('ATT')],
      only: true,
      passthrough: ['--headed', '--list'],
    });
  });

  it('passes --only on in smoke mode, where it means nothing', () => {
    assert.deepEqual(parseArgs(['smoke', '--only']), { mode: 'smoke', passthrough: ['--only'] });
  });

  it('refuses an unknown mode, no name, and a name that is neither an area nor a suite', () => {
    assert.match(errorOf([]), /smoke" or "area/);
    assert.match(errorOf(['full']), /smoke" or "area/);
    assert.match(errorOf(['area']), /^name an area/);
    assert.match(errorOf(['area', '--only']), /^name an area/);
    assert.match(errorOf(['area', 'TREE', 'NOPE-1']), /"NOPE-1" is not an area/);
  });

  it('refuses a grep in either mode, alone or with a value, and says where to go', () => {
    for (const flag of ['-g', '--grep', '-G', '--grep-invert', '--grep=modal', '--grep-invert=@slow', '-gmodal']) {
      for (const args of [
        ['smoke', flag, 'modal'],
        ['area', 'TREE', flag, 'modal'],
        ['area', 'TREE', '--only', flag],
      ]) {
        const message = errorOf(args);
        assert.ok(message.startsWith(`${flag} is not passed through`), message);
        assert.match(message, /suite name.*npx playwright test/);
      }
    }
  });

  it('passes on the options that only look like a grep', () => {
    const others = ['--global-timeout', '5000', '--retries=0', '--grepx'];
    assert.deepEqual(parseArgs(['smoke', ...others]), { mode: 'smoke', passthrough: others });
  });
});

function errorOf(args: string[]): string {
  const parsed = parseArgs(args);
  assert.ok('error' in parsed, `expected an error for ${args.join(' ')}`);
  return parsed.error;
}

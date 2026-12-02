import { afterEach, expect, it, vi } from 'vitest';
import { printVersion } from './version';

afterEach(() => vi.restoreAllMocks());

it.each(['release-candidate', 'v13.56.0'])('reports tag %s without a version age warning', (tag) => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  printVersion('metamask', tag, '13.56.0');
  expect(log).toHaveBeenCalledWith(`Using metamask ${tag}`);
  expect(warn).not.toHaveBeenCalled();
});

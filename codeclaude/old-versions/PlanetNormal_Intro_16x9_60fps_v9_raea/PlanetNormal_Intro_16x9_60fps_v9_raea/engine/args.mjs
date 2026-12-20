// Command line options, on their own so that small tools need no drawing library.
export function parseArgs(argv, flags = {}) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (flags[k] === 'bool') out[k] = true;
      else out[k] = argv[++i];
    } else out._.push(a);
  }
  return out;
}

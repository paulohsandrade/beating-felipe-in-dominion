'use strict';
// Same search as evolve.js, spread over worker threads, with live progress and checkpoints (BACKLOG 31).
// Usage: node sim/runner.js <A|B|C | name --kingdom X,Y,..> [--workers N] [--gens 60] [--pop 60] [--games 200] [--seed S]
// Writes sim/out/best-<name>.json at every record (the previous run's file is kept as best-<name>.prev.json).
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort } = require('worker_threads');
const { KINGDOMS, winRate, randomGenome, breed } = require('./evolve');
const { IMPLEMENTED } = require('./engine');
const { makeRng } = require('./rng');

// fixed seed ranges, never used by the generations (1000000 + gen * 10007)
const RECORD_SEED = 70000000, PICK_SEED = 50000000, FINAL_SEED = 90000000;

function makePool(n) {
  const workers = Array.from({ length: n }, () => {
    const w = new Worker(__filename);
    w.on('error', e => { console.error('\nworker failed: ' + e.stack); process.exit(1); });
    return w;
  });
  return {
    // results come back in job order, so the run does not depend on the number of workers
    map(jobs) {
      return new Promise(resolve => {
        const out = new Array(jobs.length);
        let next = 0, done = 0;
        const feed = w => {
          if (next >= jobs.length) return;
          const i = next++;
          w.once('message', r => { out[i] = r; if (++done === jobs.length) resolve(out); else feed(w); });
          w.postMessage(jobs[i]);
        };
        workers.forEach(feed);
      });
    },
    close: () => workers.forEach(w => w.terminate()),
  };
}

const pct = r => (r * 100).toFixed(1) + '%';
const clock = s => s >= 3600 ? `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m` : `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}s`;

async function main() {
  const argv = process.argv.slice(2), name = argv[0];
  const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
  const kingdom = opt('--kingdom') ? opt('--kingdom').split(',').map(c => c.trim()) : KINGDOMS[name];
  const nWorkers = +opt('--workers', Math.max(1, os.availableParallelism() - 2));
  const gens = +opt('--gens', 60), popN = +opt('--pop', 60), games = +opt('--games', 200);
  if (!name || !/^[\w-]+$/.test(name) || !kingdom || !(nWorkers >= 1 && gens >= 1 && popN >= 8 && games >= 2)) {
    console.log('usage: node sim/runner.js <A|B|C | name --kingdom X,Y,..> [--workers N] [--gens 60] [--pop 60] [--games 200] [--seed S]');
    process.exit(1);
  }
  const unknown = kingdom.filter(c => !IMPLEMENTED.includes(c));
  if (unknown.length) { console.log('unknown card(s): ' + unknown.join(', ')); process.exit(1); }

  const dir = path.join(__dirname, 'out'), file = path.join(dir, `best-${name}.json`);
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(file)) fs.renameSync(file, path.join(dir, `best-${name}.prev.json`));
  const save = data => { fs.writeFileSync(file + '.tmp', JSON.stringify(data)); fs.renameSync(file + '.tmp', file); };

  const cards = kingdom.concat(['Silver', 'Gold']);
  const rng = makeRng(+opt('--seed', name.charCodeAt(0) * 977));
  const workers = makePool(nWorkers);
  const job = (genome, n, seed) => ({ genome, kingdom, games: n, seed });
  console.log(`${name}: ${kingdom.join(', ')} | ${nWorkers} workers, ${gens} gens x ${popN} lists x ${games} games`);

  let pop = Array.from({ length: popN }, () => randomGenome(rng, cards));
  let record = -1, checked = '';
  const t0 = Date.now();
  for (let gen = 0; gen < gens; gen++) {
    const seed = 1000000 + gen * 10007;
    const res = await workers.map(pop.map(x => job(x, games, seed)));
    const scored = pop.map((x, i) => ({ x, f: res[i].rate })).sort((a, b) => b.f - a.f);
    // each generation has its own seeds, so records are measured on one fixed set to be comparable
    const champ = scored[0].x, key = JSON.stringify(champ);
    if (key !== checked) {
      checked = key;
      const [r] = await workers.map([job(champ, 2000, RECORD_SEED)]);
      if (r.rate > record) {
        record = r.rate;
        save({ name, kingdom, genome: champ, vs: { advisor: +(record * 100).toFixed(1) }, games: 2000, gen: gen + 1, final: false });
      }
    }
    const next = breed(rng, scored, popN, cards);
    pop = gen === gens - 1 ? scored.map(e => e.x) : next;
    const eta = (Date.now() - t0) / 1000 / (gen + 1) * (gens - gen - 1);
    const line = `Gen ${gen + 1}/${gens} | Best: ${pct(record)} | ETA ${clock(eta)}`;
    process.stdout.write(process.stdout.isTTY ? '\r' + line.padEnd(60) : line + '\n');
  }
  if (process.stdout.isTTY) process.stdout.write('\n');

  const top = pop.slice(0, 8);
  const picks = await workers.map(top.map(x => job(x, 2000, PICK_SEED)));
  const best = top[picks.reduce((b, r, i) => (r.rate > picks[b].rate ? i : b), 0)];
  const [fin] = await workers.map([job(best, 10000, FINAL_SEED)]);
  save({ name, kingdom, genome: best, vs: { advisor: +(fin.rate * 100).toFixed(1) }, games: 10000, gen: gens, final: true });
  workers.close();
  console.log(`FINAL vs advisor: ${pct(fin.rate)} (10000 fresh games) in ${clock((Date.now() - t0) / 1000)}`);
  console.log('genome ' + JSON.stringify(best));
  console.log('saved ' + path.relative(process.cwd(), file));
}

if (!isMainThread) parentPort.on('message', j => parentPort.postMessage(winRate(j.genome, 'advisor', j.kingdom, j.games, j.seed)));
else main();

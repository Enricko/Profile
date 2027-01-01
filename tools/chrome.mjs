// A headless Chrome for the tools: open a page, ask it things, print it.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function chrome() {
  const dir = mkdtempSync(path.join(tmpdir(), 'chrome-'));
  const run = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${dir}/profile`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const host = await new Promise((ok, no) => {
    let said = '';
    run.stderr.on('data', (d) => { said += d; const at = /ws:\/\/([^/]+)/.exec(said); if (at) ok(at[1]); });
    run.on('error', no);
    run.on('exit', () => no(new Error(`Chrome stopped: ${said}`)));
  });
  const { webSocketDebuggerUrl } = (await (await fetch(`http://${host}/json`)).json()).find((t) => t.type === 'page');
  const line = new WebSocket(webSocketDebuggerUrl), waits = new Map();
  await new Promise((ok) => { line.onopen = ok; });
  let id = 0, loaded = () => {};
  line.onmessage = ({ data }) => { const d = JSON.parse(data); if (d.id) waits.get(d.id)(d); else if (d.method === 'Page.loadEventFired') loaded(); };
  const send = (method, params = {}) => new Promise((ok, no) => { waits.set(++id, (d) => (d.error ? no(new Error(`${method}: ${d.error.message}`)) : ok(d.result))); line.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  return {
    send,
    /** Show this HTML in a window of w x h. */
    async open(html, w, h) {
      writeFileSync(path.join(dir, 'page.html'), html);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      const done = new Promise((ok) => { loaded = ok; });
      await send('Page.navigate', { url: `file://${dir}/page.html` });
      await done;
    },
    /** What an expression in the page comes to; promises are waited for. */
    async ask(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    },
    async close() {
      const gone = new Promise((ok) => { run.on('exit', ok); });
      run.kill();
      await gone;
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    },
  };
}

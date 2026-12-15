// Extra Automations screens for the guide videos that the user guide's own script doesn't take.
// Run through capture.mjs (target names start with "x-"); it copies this file next to the patched lib.mjs.
import path from 'node:path';
import { boxOf, clickText, go, mark, openPage as openDemoPage, outDir, panelBox, runTargets, shot, sleep } from './lib.mjs';

const OUT = outDir('automations');
const out = name => path.join(OUT, `${name}.png`);
const openPage = (browser, opts = {}) => openDemoPage(browser, { dsf: 2, ...opts });

const targets = {
  /**
   * The seven-step setup wizard on the Appointment reminders template (a Utility template, so it shows Meta approval).
   * The guide uses Review request; the videos use this one so no rating-based wording is on screen.
   */
  async 'x-wizard'(browser) {
    const page = await openPage(browser, { height: 1000 });
    await go(page, '/customer-engagement/automations/gallery/appointment_reminders', 'Step 1 of');
    let first = true;
    const step = async (name, marks) => {
      await mark(page, marks);
      const back = await boxOf(page, { text: 'Back', tag: 'button' });
      const head = await boxOf(page, { text: 'of 7:', tag: 'h2,h3' });
      const bottom = (back?.bottom ?? 980) + 34;
      const top = first ? 88 : Math.max(88, (head?.y ?? 130) - 48);
      first = false;
      await shot(page, out(name), { clip: { x: 372, y: top, width: 900, height: bottom - top } });
      await mark(page, []);
    };
    await step('xw-1-locations', [
      { n: 1, text: 'Includes locations you add later.', tag: 'label' },
      { n: 2, text: 'Only the locations you tick.', tag: 'label' },
      { n: 3, text: 'Manage numbers', tag: 'a,button' },
      { n: 4, text: 'Continue', tag: 'button' },
    ]);
    await clickText(page, 'Continue', { tag: 'button' }); await sleep(900);
    await step('xw-2-details', [
      { n: 1, sel: 'input[placeholder="https://"], input[type="url"]' },
      { n: 2, text: 'Continue', tag: 'button' },
    ]);
    await clickText(page, 'Continue', { tag: 'button' }); await sleep(900);
    await step('xw-3-handoff', [
      { n: 1, sel: 'ul.divide-y > li' },
      { n: 2, text: 'Edit location', tag: 'a,button' },
      { n: 3, text: 'Next, we create the automation as a draft', tag: 'div,p' },
      { n: 4, text: 'Create and review', tag: 'button' },
    ]);
    await clickText(page, 'Create and review', { tag: 'button' }); await sleep(1500);
    await page.evaluate(() => document.querySelectorAll('[aria-label="Close"], [aria-label="Dismiss"]').forEach(b => { if (b.closest('[role="status"], [role="alert"], .toast, [class*="toast"]')) b.click(); }));
    await sleep(600);
    await step('xw-4-messages', [
      { n: 1, text: 'Edit in the builder', tag: 'a,button' },
      { n: 2, text: 'Continue', tag: 'button' },
    ]);
    await clickText(page, 'Continue', { tag: 'button' }); await sleep(900);
    await step('xw-5-approval', [
      { n: 1, text: 'rx_', tag: 'span,code,p,div' },
      { n: 2, text: 'Utility — an update', tag: 'p,div,span' },
      { n: 3, text: 'Waiting for Meta', tag: 'span' },
      { n: 4, text: 'Check status', tag: 'button' },
    ]);
    await clickText(page, 'Continue', { tag: 'button' }); await sleep(900);
    await step('xw-6-test', [
      { n: 1, sel: 'svg[viewBox][width="160"], canvas, img[alt*="QR"], svg[role="img"]' },
      { n: 2, text: 'Copy test link', tag: 'button' },
      { n: 3, sel: 'input[type="tel"], input[placeholder*="+"]' },
      { n: 4, text: 'Send test', tag: 'button' },
      { n: 5, text: 'Continue to publish', tag: 'button' },
    ]);
    await clickText(page, 'Continue to publish', { tag: 'button' }); await sleep(1200);
    await step('xw-7-publish', [
      { n: 1, text: 'Everything looks good.', tag: 'p,div,span' },
      { n: 2, text: 'Fix', tag: 'a,button' },
      { n: 3, text: 'Estimated Meta cost', tag: 'div', up: 1 },
      { n: 4, text: 'Publish automatically when approved', tag: 'button' },
      { n: 5, text: 'Publish now anyway', tag: 'button' },
    ]);
    await page.close();
  },

  /** The Templates tab, filtered to the "Fill appointments" goal. */
  async 'x-templates'(browser) {
    const page = await openPage(browser, { height: 900 });
    await go(page, '/customer-engagement/automations/gallery', 'Start from a template');
    await sleep(800);
    // Filtered to one goal, so the page shows the appointment templates.
    await clickText(page, 'Fill appointments', { tag: 'button,a' });
    await sleep(800);
    await mark(page, [
      { n: 1, text: 'Fill appointments', tag: 'button,a' },
      { n: 2, text: 'Appointment reminders', tag: 'h3,h4,p,span,div,button,a' },
    ]);
    await shot(page, out('xt-templates'), { clip: { x: 262, y: 76, width: 1100, height: 824 } });
    await page.close();
  },
  /**
   * The builder and its panels on the demo's "Win-back 45 days" automation (an A/B offer split, then wait for a visit).
   * The guide shows the "Review request" sample, whose rating-based routing the videos don't show.
   */
  async 'x-builder'(browser) {
    const ID = 3;
    const builder = async () => {
      const page = await openPage(browser, { width: 1440, height: 900 });
      await go(page, `/customer-engagement/automations/${ID}`, 'Publish changes');
      await sleep(600);
      return page;
    };
    const selectNode = async (page, re) => {
      await page.evaluate(re => { const n = [...document.querySelectorAll('.react-flow__node')].find(n => new RegExp(re, 'i').test(n.innerText)); n?.click(); }, re);
      await sleep(700);
    };
    {
      const page = await builder();
      await selectNode(page, '^15% off');
      for (let i = 0; i < 2; i++) { await page.click('[aria-label="Zoom In"], .react-flow__controls-zoomin').catch(() => {}); await sleep(250); }
      await mark(page, [
        { n: 1, text: 'Search steps', tag: 'input', up: 2 },
        { n: 2, sel: '.react-flow__node.selected' },
        { n: 3, text: 'Step name', tag: 'label,p,span,div', up: 1 },
        { n: 4, text: 'Settings', tag: 'button' },
        { n: 5, text: 'Test', tag: 'button' },
        { n: 6, text: 'Publish changes', tag: 'button' },
        { n: 7, sel: 'input[placeholder^="Ask AI"], textarea[placeholder^="Ask AI"]' },
        { n: 8, text: 'Ready to publish', tag: 'span,p,div,button' },
      ]);
      await shot(page, out('xb-builder'), { clip: { x: 256, y: 64, width: 1184, height: 836 } });
      await page.close();
    }
    const panels = [
      ['xb-settings', 'Settings'], ['xb-locations', 'Locations', { width: 1000 }], ['xb-versions', 'Versions', { width: 900 }],
      ['xb-test', 'Test'], ['xb-enrol', 'Enrol'], ['xb-publish', 'Publish changes'],
    ];
    for (const [name, button, opts = {}] of panels) {
      const page = await builder();
      await clickText(page, button, { tag: 'button' });
      await sleep(900);
      if (name === 'xb-enrol') { await page.click('[role="dialog"] input[type="checkbox"]').catch(() => {}); await sleep(300); }
      await mark(page, []);
      const b = await panelBox(page);
      if (!b) { console.log('  ! no panel for', name); await page.close(); continue; }
      const x = Math.max(0, b.x - 44), y = Math.max(0, b.y - 44);
      await shot(page, out(name), { clip: { x, y, width: Math.min(1440 - x, opts.width ?? b.width + 88), height: Math.min(900 - y, b.height + 88) } });
      await page.close();
    }
    {
      const page = await builder();
      await clickText(page, 'Preview', { tag: 'button' });
      await sleep(900);
      await clickText(page, 'Run preview', { tag: 'button' });
      await sleep(1500);
      await mark(page, []);
      await shot(page, out('xb-preview'), { clip: { x: 960, y: 110, width: 480, height: 790 } });
      await page.close();
    }
  },

  /** Results and Health of the "Win-back 45 days" automation. */
  async 'x-results'(browser) {
    const ID = 3, X = 262, W = 1100;
    const H = async (page, text) => (await boxOf(page, { text, tag: 'h2,h3,h4' }))?.y;
    {
      const page = await openPage(browser, { height: 900 });
      await go(page, `/customer-engagement/automations/${ID}/results`, 'Step by step');
      await sleep(800);
      const yStep = await H(page, 'Step by step'), yCost = await H(page, 'Cost'), yRuns = await H(page, 'Runs');
      console.log('  sections', { yStep, yCost, yRuns });
      await mark(page, []);
      await shot(page, out('xr-overview'), { clip: { x: X, y: 76, width: W, height: yStep - 76 - 24 } });
      await shot(page, out('xr-steps'), { clip: { x: X, y: yStep - 34, width: W, height: yCost - yStep - 6 } });
      await shot(page, out('xr-cost'), { clip: { x: X, y: yCost - 34, width: W, height: yRuns - yCost - 6 } });
      await shot(page, out('xr-runs'), { clip: { x: X, y: yRuns - 34, width: W, height: 700 } });
      await clickText(page, 'View steps', { tag: 'button,a' });
      await sleep(1200);
      const dlg = await panelBox(page);
      if (dlg) await shot(page, out('xr-run'), { clip: { x: dlg.x - 2, y: dlg.y, width: dlg.width + 2, height: 520 } });
      await page.close();
    }
    {
      const page = await openPage(browser, { height: 900 });
      await go(page, `/customer-engagement/automations/${ID}/results`, 'Step by step');
      await clickText(page, 'Health', { tag: 'a,button,[role=tab]' });
      await sleep(900);
      await mark(page, []);
      await shot(page, out('xr-health'), { clip: { x: X, y: 76, width: W, height: 824 } });
      await page.close();
    }
  },
};

await runTargets(targets);

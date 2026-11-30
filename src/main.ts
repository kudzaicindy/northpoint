import type { PageId } from './types';
import { must } from './lib/dom';
import { mountShell } from './components/shell';
import { createSmooth } from './components/smooth';
import { prepareSplits } from './components/text';
import { initMenu } from './components/menu';
import { initCursor } from './components/cursor';
import { initPageTransitions } from './components/transition';
import { runLoader } from './components/loader';
import { createMotion, createReveals, initCounters, initHeroPointer, initMagnetic } from './components/motion';
import { initQuotes } from './components/quotes';
import { initTopbarTone } from './components/topbar';
import { initPlanHover } from './components/plans';
import { initPicks, initWork } from './pages/work';
import { initProject } from './pages/project';
import { initContact } from './pages/contact';

function boot(): void {
  const page = (document.body.dataset.page ?? 'home') as PageId;

  // 1. Shared chrome first so every later step can find its elements.
  mountShell(page, document.body.dataset.cta !== 'false');

  // 2. Page-specific rendering (before text splitting and observers).
  initWork();
  initPicks();
  initProject();
  initContact();

  // 3. Behaviour.
  prepareSplits();
  const smooth = createSmooth();
  smooth.stop(); // locked until the loader finishes
  initMenu(smooth);
  initCursor();
  initTopbarTone();
  initMagnetic();
  initHeroPointer();
  initCounters();
  initQuotes();
  initPlanHover();
  initPageTransitions();

  createMotion(smooth);

  const reveals = createReveals();
  document.addEventListener('arc:ready', () => {
    smooth.start();
    reveals.observe();
  }, { once: true });

  must('#toTop').addEventListener('click', () => smooth.scrollTo(0));

  void runLoader();
}

boot();

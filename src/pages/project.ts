import { findProject } from '../data/projects';
import { clamp, hasFinePointer, html, must, prefersReducedMotion, qs, whenReady } from '../lib/dom';
import { splitChars } from '../components/text';
import type { Project } from '../types';

function designCaption(project: Project): string {
  return project.status === 'Under Construction' ? 'In progress' : 'Built';
}

/** Pointer / idle orbit for the craft-strip 3D stage. */
function initJourneyStage(root: HTMLElement): void {
  const stage = qs<HTMLElement>('[data-journey-3d]', root);
  const scene = qs<HTMLElement>('.journey__scene', stage ?? root);
  if (!stage || !scene || prefersReducedMotion) return;

  let tx = -22;
  let ty = 12;
  let x = tx;
  let y = ty;
  let hovering = false;
  let raf = 0;
  let t0 = performance.now();

  const paint = (now: number): void => {
    if (!hovering) {
      const w = (now - t0) / 1000;
      tx = -22 + Math.sin(w * 0.55) * 16;
      ty = 12 + Math.cos(w * 0.4) * 4;
    }
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    scene.style.transform = `rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
    raf = requestAnimationFrame(paint);
  };
  raf = requestAnimationFrame(paint);

  if (!hasFinePointer) return;
  stage.addEventListener('pointerenter', () => {
    hovering = true;
  });
  stage.addEventListener('pointerleave', () => {
    hovering = false;
    t0 = performance.now();
  });
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    tx = clamp(nx, -1, 1) * 28;
    ty = 10 + clamp(ny, -1, 1) * 10;
  });

  stage.addEventListener(
    'arc:dispose',
    () => cancelAnimationFrame(raf),
    { once: true },
  );
}

/** Renders a project detail page from `?p=<slug>`. */
export function initProject(): void {
  const host = qs('#project');
  if (!host) return;

  const { project, next } = findProject(new URLSearchParams(location.search).get('p'));
  document.title = `${project.name} | North Point Consultants`;

  const { plan, model, outcome } = project.journey;

  host.innerHTML = html`
    <section class="proj-hero">
      <img src="assets/img/${project.image}" alt="${project.name}" data-parallax="0.12">
      <h1 data-split-lines><span class="split" id="projTitle">${project.name}</span></h1>
    </section>
    <section class="meta">
      <div><h6>Location</h6><p>${project.location}</p></div>
      <div><h6>Status</h6><p>${project.status}</p></div>
      <div><h6>Service</h6><p>${project.service}</p></div>
      <div class="desc-wrap"><h6>The brief</h6><p class="desc">${project.description}</p></div>
    </section>

    <section class="section craft journey-craft" id="journey">
      <div class="section-title">
        <p class="small"><span class="split" data-split>From idea</span></p>
        <h2><span class="split" data-split>to design</span></h2>
        <p data-reveal>Plan, visualisation and the finished design for ${project.name}.</p>
      </div>
      <div class="craft__grid">
        <article class="craft__item">
          <div class="craft__img journey__plan"><img src="assets/img/${plan}" alt="${project.name} floor plan" loading="lazy"></div>
          <span class="craft__n">01</span>
          <h3>Plan</h3>
          <p>The drawing that settles rooms, structure and circulation on paper.</p>
        </article>
        <article class="craft__item">
          <div class="craft__img journey__stage" data-journey-3d>
            <div class="journey__scene">
              <div class="journey__floor" aria-hidden="true"></div>
              <div class="journey__build">
                <img src="assets/img/${model}" alt="${project.name} 3D visualisation" loading="lazy">
              </div>
              <div class="journey__build journey__build--side" aria-hidden="true">
                <img src="assets/img/${outcome}" alt="">
              </div>
            </div>
            <span class="journey__orbit-hint">Move to orbit</span>
          </div>
          <span class="craft__n">02</span>
          <h3>3D</h3>
          <p>A spatial model of the building — orbit the form in place.</p>
        </article>
        <article class="craft__item">
          <div class="craft__img"><img src="assets/img/${outcome}" alt="${project.name} design" loading="lazy"></div>
          <span class="craft__n">03</span>
          <h3>Design</h3>
          <p>${designCaption(project)} — the form and material language of the project.</p>
        </article>
      </div>
    </section>

    <a class="next" href="project.html?p=${next.slug}" data-cursor="view">
      <small>Next project</small>
      <h2>${next.name}</h2>
    </a>`;

  splitChars(must('#projTitle', host));
  const title = must('.proj-hero h1', host);
  whenReady(() => title.classList.add('in-view'));
  initJourneyStage(host);
}

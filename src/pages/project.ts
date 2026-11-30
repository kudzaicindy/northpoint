import { findProject } from '../data/projects';
import { html, must, qs, whenReady } from '../lib/dom';
import { splitChars } from '../components/text';

/** Renders a project detail page from `?p=<slug>`. */
export function initProject(): void {
  const host = qs('#project');
  if (!host) return;

  const { project, next } = findProject(new URLSearchParams(location.search).get('p'));
  document.title = `${project.name} | Northpoint Consultants`;

  host.innerHTML = html`
    <section class="proj-hero">
      <img src="assets/img/${project.image}" alt="${project.name}" data-parallax="0.12">
      <h1 data-split-lines><span class="split" id="projTitle">${project.name}</span></h1>
    </section>
    <section class="meta">
      <div><h6>Client</h6><p>${project.name}</p></div>
      <div><h6>Service</h6><p>${project.service.replace(/ \| /g, '<br>')}</p></div>
      <div><h6>Period</h6><p>${project.period}</p></div>
      <div class="desc-wrap"><h6>The brief</h6><p class="desc">${project.description}</p></div>
    </section>
    <section class="gallery">
      <figure><img src="assets/img/${project.gallery[0]}" alt="${project.name}, view 1" loading="lazy"></figure>
      <figure><img src="assets/img/${project.gallery[1]}" alt="${project.name}, view 2" loading="lazy"></figure>
      <figure class="wide"><img src="assets/img/${project.gallery[2]}" alt="${project.name}, view 3" loading="lazy"></figure>
    </section>
    <a class="next" href="project.html?p=${next.slug}" data-cursor="view">
      <small>Next project</small>
      <h2>${next.name}</h2>
    </a>`;

  splitChars(must('#projTitle', host));
  const title = must('.proj-hero h1', host);
  whenReady(() => title.classList.add('in-view'));
}

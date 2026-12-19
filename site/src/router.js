function renderPage() {
  if(location.hash.split('/')[1]==='news')history.replaceState(null,'','#/index');
  disposeReveal();
  disposeSub();
  disposePublications();
  disposePeople();
  disposeSignature();
  disposeResearchOrbits();
  disposeResearchAreasUniverse();
  disposeContactMagnetic();
  disposeEmergentConvergence();
  disposeResearchUniverse();
  disposeResearchGraphics();
  disposeResearchAreaGraphics();
  disposeParticleNavigation();
  const [, requested = 'index', anchor] = location.hash.split('/');
  const key = Object.hasOwn(pages, requested) ? requested : 'index';
  const page = requested.startsWith('person-')&&!Object.hasOwn(pages,requested)?{title:'Profile unavailable · CCAI Lab',active:'people',main:'<section class="wrap section"><h1>Profile unavailable</h1><a href="#/people">Back to People</a></section>'}:!Object.hasOwn(pages,requested)&&requested.startsWith('project-')?{title:'Project unavailable · CCAI Lab',active:'projects',main:'<section class="wrap section"><h1>Project unavailable</h1><p>This project is not available to visitors.</p><a href="#/projects">View projects</a></section>'}:pages[key];
  document.title = page.title;
  document.getElementById('main').innerHTML = page.main;
  document.querySelectorAll('header.top nav a, footer nav a').forEach(link => {
    if (link.getAttribute('href') === '#/' + page.active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.research-nav-toggle').dataset.active=String(['research','projects'].includes(page.active));
  // Replace controls so page initialization never accumulates listeners.
  const oldMenu = document.querySelector('.menu');
  oldMenu.replaceWith(oldMenu.cloneNode(true));
  document.querySelector('.menu').setAttribute('aria-expanded', 'false');
  document.getElementById('main-nav').classList.remove('open');
  initializePage();
  mountSignature();
  mountResearchOrbits();
  mountResearchAreasUniverse();
  mountContactMagnetic();
  mountEmergentConvergence();
  mountSub();
  mountPublicationSearch();
  mountResearchUniverse();
  mountProjectCatalog();
  mountPeople();
  mountResearchGraphics();
  mountResearchAreaGraphics();
  mountParticleNavigation();
  requestAnimationFrame(() => {
    if (anchor) document.getElementById(decodeURIComponent(anchor))?.scrollIntoView();
    else window.scrollTo(0, 0);
  });
}
window.addEventListener('hashchange', renderPage);
renderPage();


function closeMenu() {
  document.querySelector('.menu').setAttribute('aria-expanded', 'false');
  document.getElementById('main-nav').classList.remove('open');
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.querySelector('.menu').getAttribute('aria-expanded') === 'true') {
    closeMenu(); document.querySelector('.menu').focus();
  }
});
matchMedia('(max-width: 850px)').addEventListener('change', closeMenu);
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  const main = document.getElementById('main');
  main.setAttribute('tabindex', '-1');
  main.focus(); main.scrollIntoView();
});

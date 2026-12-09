let disposeReveal = () => {};
function initializePage() {
disposeReveal();
mountResearchMenu();
const menu = document.querySelector('.menu');
const navigation = document.getElementById('main-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));

document.querySelectorAll('[data-research-target]').forEach(link=>link.addEventListener('click',event=>{
 const target=document.getElementById(link.dataset.researchTarget);if(!target)return;
 event.preventDefault();history.replaceState(null,'',link.getAttribute('href'));
 target.focus({preventScroll:true});target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}));


const filterPanel = document.querySelector('.filterable');
if (filterPanel && !filterPanel.hasAttribute('data-universe-list')) {
  const filters = [...filterPanel.querySelectorAll('[data-filter]')];
  const records = [...filterPanel.querySelectorAll('[data-areas]')];
  const years = [...filterPanel.querySelectorAll('[data-year]')];
  const status = filterPanel.querySelector('.filter-status');
  function applyFilter(area) {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === area)));
    records.forEach(record => {
      record.hidden = area !== 'all' && !record.dataset.areas.split(' ').includes(area);
    });
    years.forEach(year => {
      year.hidden = !year.querySelector('[data-areas]:not([hidden])');
    });
    const visible = records.filter(record => !record.hidden).length;
    status.textContent = records.length ? `${visible} ${visible === 1 ? 'result' : 'results'}` : '';
  }
  filters.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
  applyFilter('all');
}

if (typeof IntersectionObserver !== 'undefined' && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  disposeReveal = () => observer.disconnect();
  document.querySelectorAll('.area-card,.project-card,.home-bottom').forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element);
  });
}

}


import { certifications, profile, projects, skillGroups } from './data.js';
import { setupDeveloperAvatars, setupInteractiveName } from './interactions.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const safeStorage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};

// Theme and mobile navigation
const themeButton = $('#theme');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0e1220' : '#f4f7fb';
  themeButton.textContent = theme === 'dark' ? '☀' : '☾';
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  safeStorage.set('mani-theme', theme);
}
setTheme(safeStorage.get('mani-theme') === 'light' ? 'light' : 'dark');
themeButton.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
const menu = $('.menu-toggle');
const navLinks = $('#nav-links');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label','Open menu');
  menu.firstElementChild.textContent = '☰';
  navLinks.classList.remove('open');
}
menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  if (isOpen) { closeMenu(); return; }
  menu.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-label', 'Close menu');
  menu.firstElementChild.textContent = '×';
  navLinks.classList.add('open');
});
$$('#nav-links a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => { if (!event.target.closest('.nav-shell')) closeMenu(); });

// Animated roles and desktop cursor enhancement; retain the normal cursor.
const roles = ['Java Full-stack Developer','Backend Developer','AI & ML Enthusiast'];
let roleIndex = 0;
if (!prefersReducedMotion.matches) {
  window.setInterval(() => {
    if (document.hidden || prefersReducedMotion.matches) return;
    roleIndex = (roleIndex + 1) % roles.length;
    $('#rotating-role').textContent = roles[roleIndex];
  }, 2800);
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion.matches) {
  const cursor = $('.cursor-halo');
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    cursor.style.left = event.clientX + 'px';
    cursor.style.top = event.clientY + 'px';
    cursor.classList.add('show');
    cursor.classList.toggle('active', Boolean(event.target.closest('button,a')));
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('show','active'));
}

// Create category filters for skills and projects.
function renderFilters(container, names, selected, onSelect) {
  const buttons = names.map(name => {
    const button = el('button','filter',name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(name === selected));
    button.addEventListener('click', () => {
      container.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      onSelect(name);
    });
    return button;
  });
  container.replaceChildren(...buttons);
}

// Accessible, responsive CSS 3D keyboard. All skills are visible by default.
const skills = skillGroups.flatMap(group => group.skills.map(([name, icon, description]) => ({ name, icon, description, group: group.name, color: group.color })));
const skillGrid = $('#skill-grid');
let skillCategory = 'All';
let selectedSkill = skills[0];
let soundEnabled = false;
let audioContext;
const soundButton = $('#sound');
const audioAvailable = Boolean(window.AudioContext || window.webkitAudioContext);
if (!audioAvailable) soundButton.hidden = true;
soundButton.addEventListener('click', async () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      await audioContext.resume();
    } catch { soundEnabled = false; }
  }
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  soundButton.textContent = soundEnabled ? '♪ Sound on' : '♪ Sound off';
});
function playKeySound() {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(520, now);
  oscillator.frequency.exponentialRampToValueAtTime(180, now + .07);
  volume.gain.setValueAtTime(.045, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .08);
  oscillator.connect(volume).connect(audioContext.destination);
  oscillator.start(now); oscillator.stop(now + .09);
}
function showSkill(skill) {
  $('#detail-icon').textContent = skill.icon;
  $('#detail-category').textContent = skill.group;
  $('#detail-name').textContent = skill.name;
  $('#detail-description').textContent = skill.description;
}
function selectSkill(skill) {
  selectedSkill = skill;
  showSkill(skill);
  $$('#skill-grid button').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.skill === skill.name)));
}
function renderSkills() {
  const filtered = skills.filter(skill => skillCategory === 'All' || skill.group === skillCategory);
  if (!filtered.includes(selectedSkill)) selectedSkill = filtered[0];
  skillGrid.replaceChildren(...filtered.map(skill => {
    const button = el('button','skill-key');
    button.type = 'button';
    button.dataset.skill = skill.name;
    button.style.setProperty('--skill-color', skill.color);
    button.setAttribute('aria-pressed', String(skill === selectedSkill));
    button.setAttribute('aria-label', skill.name + ' — ' + skill.group);
    const dot = el('span','key-dot'); dot.setAttribute('aria-hidden','true');
    const icon = el('span','key-icon',skill.icon); icon.setAttribute('aria-hidden','true');
    button.append(dot, icon, el('span','key-name',skill.name));
    button.addEventListener('pointerenter', event => { if(event.pointerType === 'mouse') showSkill(skill); });
    button.addEventListener('focus', () => showSkill(skill));
    button.addEventListener('blur', () => showSkill(selectedSkill));
    button.addEventListener('click', () => {
      selectSkill(skill);
      playKeySound();
      button.classList.add('is-pressed');
      setTimeout(() => button.classList.remove('is-pressed'),140);
    });
    return button;
  }));
  $('#skill-count').textContent = filtered.length + (filtered.length === 1 ? ' skill' : ' skills');
  showSkill(selectedSkill);
}
skillGrid.addEventListener('pointerleave', () => showSkill(selectedSkill));
renderFilters($('#skill-filters'), ['All',...skillGroups.map(group => group.name)], skillCategory, value => { skillCategory = value; renderSkills(); });
renderSkills();

// Project cards and filters
const projectGrid = $('#project-grid');
function renderProjects(category) {
  projectGrid.replaceChildren(...projects.filter(project => category === 'All' || project.category === category).map(project => {
    const card = el('article','project-card');
    card.style.setProperty('--project-color',project.color);
    const art = el('div','project-art');
    art.setAttribute('aria-hidden','true');
    art.append(el('span','project-symbol',project.mark));
    const points = el('ul','check-list');
    points.append(...project.points.map(point => el('li','',point)));
    const tags = el('div','tags'); tags.append(...project.tech.map(tech => el('span','',tech)));
    card.append(art,el('p','project-meta',project.category + ' / ' + project.context),el('h3','',project.name),el('p','description',project.description),points,tags);
    return card;
  }));
}
renderFilters($('#project-filters'),['All','Full-stack','Enterprise','Machine learning'],'All',renderProjects);
renderProjects('All');
$('#cert-grid').replaceChildren(...certifications.map(cert => {
  const item = el('div','cert-card');
  const mark = el('span','cert-mark','✓'); mark.setAttribute('aria-hidden','true');
  item.append(mark, el('span','',cert));
  return item;
}));

// Live content and contact actions
$('#education-period').textContent = profile.period;
$('#education-title').textContent = profile.education;
$('#college').textContent = profile.college;
$('#cgpa').textContent = profile.cgpa;
$('#contact-email').href = 'mailto:' + profile.email;
$('#contact-email').replaceChildren(document.createTextNode(profile.email + ' '),el('span','','↗'));
$('#call').href = 'tel:' + profile.phone;
$('#year').textContent = new Date().getFullYear();
if (profile.resume) {
    const resume = $('#resume');
    resume.href = profile.resume;
    resume.download = 'Mani_Vardhan_Reddy_Resume.pdf';
    resume.removeAttribute('target');
    resume.hidden = false;
}
for (const [name, url] of [['GitHub',profile.github],['LinkedIn',profile.linkedin]]) {
  if (!url) continue;
  const link = el('a','text-link',name + ' ↗'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
  $('#social-links').append(link);
}
$('#copy-email').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    $('#copy-status').textContent = 'Email copied!';
  } catch {
    // Clipboard access may be unavailable on an insecure or restricted origin.
    $('#copy-status').textContent = 'Could not copy automatically. Select the email address above.';
  }
});

// Scroll visibility and active section tracking
if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  $$('.reveal').forEach(node => {
    if (node.getBoundingClientRect().top > window.innerHeight) node.classList.add('ready');
    revealObserver.observe(node);
  });
}
const navAnchors = $$('#nav-links a');
const sections = navAnchors.map(link => document.querySelector(link.getAttribute('href')));
function updateActiveSection() {
  let active = sections[0];
  for (const section of sections) { if (section.getBoundingClientRect().top <= 165) active = section; }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = sections[sections.length - 1];
  for (const link of navAnchors) {
    if (link.getAttribute('href') === '#' + active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
let pendingScroll = false;
window.addEventListener('scroll', () => {
  if (pendingScroll) return;
  pendingScroll = true;
  requestAnimationFrame(() => { updateActiveSection(); pendingScroll = false; });
}, {passive:true});
window.addEventListener('resize', updateActiveSection);
updateActiveSection();

// Original 3D character interactions and temporary hero lettering effects.
setupInteractiveName($('#name-play'), prefersReducedMotion);
setupInteractiveName($('#tagline-play'), prefersReducedMotion);
setupDeveloperAvatars($('#nav-avatar'), $('#footer-avatar'), $('#developer-avatar-template'), prefersReducedMotion);

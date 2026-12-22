import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { profile, skillGroups, projects, certifications } from '../public/data.js';
const html = await readFile(new URL('../public/index.html', import.meta.url),'utf8');
const css = await readFile(new URL('../public/styles.css', import.meta.url),'utf8');
const app = await readFile(new URL('../public/app.js', import.meta.url),'utf8');
test('All 27 website skills are present and unique', () => {
  const skills = skillGroups.flatMap(group => group.skills);
  assert.equal(skills.length,27);
  assert.equal(new Set(skills.map(([name])=>name)).size,27);
  assert.ok(skills.every(skill=>skill.length===3 && skill.every(Boolean)));
});
test('Four projects with complete descriptions, points and tech stacks', () => {
  assert.equal(projects.length,4);
  assert.ok(projects.every(p=>p.name&&p.category&&p.description&&p.points.length===3&&p.tech.length));
  assert.equal(projects.filter(p=>p.category==='Enterprise').length,2);
});
test('Nine certifications and valid profile contact', () => {
  assert.equal(certifications.length,9);
  assert.match(profile.email,/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  assert.match(profile.phone,/^\+\d{10,15}$/);
});
test('IDs are unique and all section navigation targets exist', () => {
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(m[1]),'Missing anchor '+m[1]);
});
test('All static JS query selectors reference existing elements', () => {
  for(const [,id] of app.matchAll(/\$\('#([\w-]+)'\)/g)) assert.ok(html.includes('id="'+id+'"'), 'Missing #'+id);
});
test('Styles contain mobile and reduced motion behavior',()=>{
  assert.ok(css.includes('@media(max-width:760px)'));
  assert.ok(css.includes('@media(max-width:435px)'));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
  assert.ok(css.includes('repeat(3,minmax(0,1fr))'));
});
test('Local CSS, module and profile data files exist', async () => {
 for(const name of ['index.html','app.js','data.js','styles.css']) assert.ok((await stat(new URL('../public/'+name,import.meta.url))).size>0);
});

const { duckAmount, gazeOffset, bindNameInteractions } = await import('../public/interactions.js');

test('Hero lettering uses a temporary effect, animated gradient and stable glyph slots',()=>{
  assert.match(css,/name-gradient-flow/);
  assert.match(css,/name-letter\[data-active="true"\]/);
  assert.match(css,/name-letter::before/);
  assert.match(html,/id="tagline-play"/);
});
test('Mascot ducks near the stable frame, reaches full duck inside, and returns at a distance', () => {
  const frame={left:20, right:72, top:15, bottom:62};
  assert.equal(duckAmount(40,40,frame),1);
  assert.equal(duckAmount(182,40,frame),0);
  assert.equal(duckAmount(127,40,frame),.5);
  assert.ok(duckAmount(80,40,frame)>duckAmount(150,40,frame));
  assert.ok(duckAmount(0,0,frame)>0);
});
test('Eyes look toward the pointer and stay inside their elliptical limits', () => {
  assert.deepEqual(gazeOffset(20,30,20,30,7,4),{x:0,y:0});
  assert.deepEqual(gazeOffset(200,30,20,30,7,4),{x:7,y:0});
  assert.deepEqual(gazeOffset(-200,30,20,30,7,4),{x:-7,y:0});
  assert.deepEqual(gazeOffset(20,-200,20,30,7,4),{x:0,y:-4});
  const diagonal=gazeOffset(1000,1000,20,30,7,4);
  assert.ok(diagonal.x>0&&diagonal.y>0);
  assert.ok((diagonal.x/7)**2+(diagonal.y/4)**2<=1+1e-10);
  const near=gazeOffset(30,30,20,30,7,4);
  assert.ok(near.x>0&&near.x<7);
});
test('There is a reusable original avatar template at both placements, with two movable pupils',()=>{
  assert.match(html,/<span class="avatar-stage avatar-stage--nav" id="nav-avatar"/);
  assert.match(html,/<span class="avatar-stage avatar-stage--footer" id="footer-avatar"/);
  assert.match(html,/<template id="developer-avatar-template">/);
  assert.equal([...html.matchAll(/class="avatar-pupil"/g)].length,2);
  assert.ok(html.includes('id="name-play" type="button"'));
  assert.ok(app.includes("setupInteractiveName("));
  assert.ok(app.includes("setupDeveloperAvatars("));
});

test('Hover activates only while the pointer is over a letter; touch and keyboard still work', () => {
  const makeTarget = () => {
    const listeners = {};
    return {
      addEventListener(type, callback) { listeners[type] = callback; },
      emit(type, event) { listeners[type]?.(event); }
    };
  };
  const letters = [makeTarget(),makeTarget()];
  for (const letter of letters) letter.closest = selector => selector === '.name-letter' ? letter : null;
  const button = makeTarget();
  button.querySelectorAll = () => letters;
  const events=[];
  bindNameInteractions(button,(letter,temporary)=>events.push(['on',letters.indexOf(letter),temporary]),letter=>events.push(['off',letters.indexOf(letter)]));
  letters[0].emit('pointerenter',{pointerType:'mouse'});
  letters[0].emit('pointerleave',{pointerType:'mouse'});
  letters[1].emit('pointerenter',{pointerType:'mouse'});
  assert.deepEqual(events,[['on',0,false],['off',0],['on',1,false]]);
  button.emit('pointerdown',{pointerType:'mouse'});
  button.emit('click',{target:letters[1],pointerType:'mouse',detail:1});
  assert.equal(events.length,3); // No extra click effect.
  letters[1].emit('pointerleave',{pointerType:'mouse'});
  letters[0].emit('pointerenter',{pointerType:'touch'});
  assert.deepEqual(events.at(-1),['off',1]);
  button.emit('pointerdown',{pointerType:'touch'});
  button.emit('click',{target:letters[0],detail:1});
  assert.deepEqual(events.at(-1),['on',0,true]);
  button.emit('click',{target:button,detail:0});
  assert.deepEqual(events.slice(-2),[['on',0,true],['on',1,true]]);
});

test('The resume link opens the real bundled PDF; the rendered original 3D mascot is present',async()=>{
  assert.equal(profile.resume,'./resume.pdf');
  assert.match(html,/<a[^>]*id="resume"[^>]*href="\.\/resume\.pdf"[^>]*target="_blank"/);
  const pdf=await readFile(new URL('../public/resume.pdf',import.meta.url));
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
  const png=await readFile(new URL('../public/assets/developer-mascot.png',import.meta.url));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),720);
  assert.equal(png.readUInt32BE(20),840);
  assert.equal(png[25],6); // RGBA, transparent rendering
  assert.match(html,/src="\.\/assets\/developer-mascot\.png"/);
  assert.match(css,/translateY\(calc\(var\(--duck\) \* 105%\)\)/);
});

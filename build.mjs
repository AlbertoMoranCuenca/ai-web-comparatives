import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, accessSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const projects = readdirSync('projects', {withFileTypes:true}).filter(entry => entry.isDirectory()).map(({name}) => {
  const dir = 'projects/' + name;
  const data = JSON.parse(read(dir + '/project.json'));
  for (const [id] of data.versions) accessSync(dir + '/' + id + '/index.html');
  return {...data, name, dir, prompt:read(dir + '/prompt.txt')};
});
const styleHash = createHash('sha256').update(read('assets/index.css')).digest('hex').slice(0, 10);
const template = read('index.template.html');
for (const project of projects) {
  const {name, dir, title, description, seed, versions, prompt} = project;
  const links = versions.map(([id,label,time], i) =>
    `<li><a href="${dir}/${id}/index.html" target="_blank" rel="noopener" data-name="${escape(label)}"><span class="num">${String(i+1).padStart(2,'0')}</span><strong>${escape(label)}</strong><span class="time">${escape(time || '1–5 min')}</span><span class="arrow" aria-hidden="true">↗</span></a></li>`).join('\n');
  const menu = projects.length > 1 ? '<nav aria-label="Proyectos">' + projects.map(item => `<a href="${item.name === 'bancada' ? 'index' : item.name}.html" ${item.name === name ? 'aria-current="page"' : ''}>${escape(item.title)}</a>`).join('') + '</nav>' : '';
  const values = {styleHash,title:escape(title),description:escape(description),seed:escape(seed),prompt:escape(prompt),count:versions.length,links,menu,dir};
  const page = template.replace(/{{(\w+)}}/g, (_, key) => values[key]);
  writeFileSync(name === 'bancada' ? 'index.html' : name + '.html', page);
}

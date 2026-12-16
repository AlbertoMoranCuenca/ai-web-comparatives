const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
$('#open').onclick = () => {
  $('[role=status]').textContent = '';
  dialog.showModal();
  $('pre').scrollTop = 0;
};
$('#close').onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};
$('#copy').onclick = async () => {
  const prompt = $('pre');
  const status = $('[role=status]');
  try {
    await navigator.clipboard.writeText(prompt.textContent);
    status.textContent = 'Prompt copiado';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(prompt);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Texto seleccionado. Usa Ctrl+C o ⌘C.';
    if (document.execCommand?.('copy')) status.textContent = 'Prompt copiado';
  }
};

const links = [...document.querySelectorAll('ol a')];
const frame = $('iframe');
const viewport = $('.viewport');
let position = 0;
let mobile = false;
function resize() {
  const width = mobile ? 390 : 1440;
  const scale = Math.min(1, viewport.clientWidth / width);
  if (!scale) return;
  frame.style.width = width + 'px';
  frame.style.height = Math.ceil(viewport.clientHeight / scale) + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  frame.style.left = (viewport.clientWidth - width * scale) / 2 + 'px';
}
function show(index) {
  links[position].removeAttribute('aria-current');
  position = (index + links.length) % links.length;
  const link = links[position];
  link.setAttribute('aria-current','true');
  $('#active').textContent = link.dataset.name;
  $('#visit').href = frame.src = link.href;
  frame.title = 'Vista previa de ' + link.dataset.name;
  resize();
}
links.forEach((link,i) => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || window.matchMedia('(max-width: 900px)').matches) return;
    event.preventDefault();
    show(i);
  };
});
$('#prev').onclick = () => show(position - 1);
$('#next').onclick = () => show(position + 1);
for (const mode of ['desktop','mobile']) {
  $('#' + mode).onclick = () => {
    mobile = mode === 'mobile';
    $('#desktop').setAttribute('aria-pressed',String(!mobile));
    $('#mobile').setAttribute('aria-pressed',String(mobile));
    resize();
  };
}
new ResizeObserver(resize).observe(viewport);
show(0);

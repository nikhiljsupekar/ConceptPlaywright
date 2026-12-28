// Practice "Leave Portal" server. Plain Node, no dependencies. Data lives in memory.
const http = require('http');
const { randomUUID } = require('crypto');

const port = Number(process.env.PORT || 3100);
const users = {
  admin: { role: 'admin', password: process.env.ADMIN_PASSWORD || 'admin123' },
  manager: { role: 'manager', password: process.env.MANAGER_PASSWORD || 'manager123' },
  employee: { role: 'employee', password: process.env.EMPLOYEE_PASSWORD || 'employee123' },
};
const sessions = new Map();
let leaves = [];

const PAGE = `<!doctype html>
<html lang="en"><head><title>Leave Portal</title></head><body><main>
<h1 id="title">Leave Portal</h1>
<ul id="list"></ul>
</main><script>
async function load() {
  const me = await fetch('/api/me');
  if (!me.ok) { title.textContent = 'Please log in'; return; }
  const { role } = await me.json();
  title.textContent = role + ' dashboard';
  const items = await (await fetch('/api/leaves')).json();
  list.replaceChildren(...items.map(item => {
    const li = document.createElement('li');
    li.textContent = item.reason + ' - ' + item.status + ' ';
    if (role === 'manager' && item.status === 'Pending') {
      const button = document.createElement('button');
      button.textContent = 'Approve';
      button.onclick = async () => { await fetch('/api/leaves/' + item.id + '/approve', { method: 'POST' }); await load(); };
      li.append(button);
    }
    return li;
  }));
}
load();
</script></body></html>`;

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

async function readJson(req) {
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text || '{}');
}

async function handle(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  const route = `${req.method} ${pathname}`;

  if (route === 'GET /') return res.writeHead(200, { 'content-type': 'text/html' }).end(PAGE);
  if (route === 'GET /health') return send(res, 200, { ok: true });

  if (route === 'POST /api/login') {
    const { username, password } = await readJson(req);
    const user = users[username];
    if (!user || user.password !== password) return send(res, 401, { message: 'Invalid login' });
    const id = randomUUID();
    sessions.set(id, { username, role: user.role });
    return send(res, 200, { role: user.role }, { 'set-cookie': `session=${id}; HttpOnly; Path=/` });
  }

  const me = sessions.get(/session=([^;]+)/.exec(req.headers.cookie || '')?.[1]);
  if (!me) return send(res, 401, { message: 'Not logged in' });

  if (route === 'GET /api/me') return send(res, 200, me);
  if (route === 'GET /api/leaves') {
    return send(res, 200, me.role === 'employee' ? leaves.filter(l => l.owner === me.username) : leaves);
  }
  if (route === 'POST /api/leaves') {
    if (me.role !== 'employee') return send(res, 403, { message: 'Only employees apply' });
    const { reason } = await readJson(req);
    if (!reason) return send(res, 400, { message: 'Reason is required' });
    const leave = { id: randomUUID(), owner: me.username, reason, status: 'Pending' };
    leaves.push(leave);
    return send(res, 201, leave);
  }

  const [, id, action] = /^\/api\/leaves\/([^/]+)(\/approve)?$/.exec(pathname) || [];
  const leave = leaves.find(l => l.id === id);
  if (!leave) return send(res, 404, { message: 'Not found' });

  if (req.method === 'POST' && action) {
    if (me.role !== 'manager') return send(res, 403, { message: 'Only managers approve' });
    leave.status = 'Approved';
    return send(res, 200, leave);
  }
  if (req.method === 'DELETE' && !action) {
    if (me.role !== 'admin' && leave.owner !== me.username) return send(res, 403, { message: 'Not allowed' });
    leaves = leaves.filter(l => l !== leave);
    return send(res, 204);
  }
  return send(res, 404, { message: 'Not found' });
}

http
  .createServer((req, res) => handle(req, res).catch(() => send(res, 400, { message: 'Bad request' })))
  .listen(port, () => console.log(`Leave Portal on http://localhost:${port}`));

/**
 * A tiny practice "Leave Portal" with three roles. There is no real server:
 * Playwright's context.route() answers every request for https://leave.test.
 *
 *   admin / admin123        sees all users and all requests
 *   manager / manager123    approves requests
 *   employee / employee123  applies for leave
 *
 * The leave requests are kept in ONE array, shared by every context that is
 * connected with the same app, just like a database. The login is kept in each
 * context's own sessionStorage, so the three users never see each other's session.
 */

import { BrowserContext } from '@playwright/test';

export const APP_URL = 'https://leave.test';

type Leave = { id: number; reason: string; status: 'Pending' | 'Approved' };

const USERS: Record<string, { password: string; role: string; delay: number }> = {
  admin: { password: 'admin123', role: 'Admin', delay: 900 },
  manager: { password: 'manager123', role: 'Manager', delay: 600 },
  employee: { password: 'employee123', role: 'Employee', delay: 300 },
};

const PAGE = `<!doctype html>
<title>Leave Portal</title>
<form id="login">
  <input placeholder="Username" id="user">
  <input placeholder="Password" id="pass" type="password">
  <button>Login</button>
  <p role="alert" id="error" hidden></p>
</form>
<main id="home" hidden>
  <h1 id="title"></h1>
  <section id="apply" hidden>
    <input placeholder="Reason" id="reason"><button id="send">Apply leave</button>
  </section>
  <section id="users" hidden><h2>Users</h2><p>admin, manager, employee</p></section>
  <button id="refresh">Refresh</button>
  <ul id="list"></ul>
</main>
<script>
  const $ = id => document.getElementById(id);
  const call = (url, body) =>
    fetch(url, body ? { method: 'POST', body: JSON.stringify(body) } : {});

  async function show() {
    const role = sessionStorage.getItem('role');
    if (!role) return;
    $('login').hidden = true;
    $('home').hidden = false;
    $('title').textContent = role + ' Dashboard';
    $('apply').hidden = role !== 'Employee';
    $('users').hidden = role !== 'Admin';
    await load(role);
  }

  async function load(role) {
    const items = await (await call('/api/leaves')).json();
    $('list').replaceChildren(...items.map(item => {
      const li = document.createElement('li');
      li.textContent = item.reason + ' - ' + item.status + ' ';
      if (role === 'Manager' && item.status === 'Pending') {
        const button = document.createElement('button');
        button.textContent = 'Approve';
        button.onclick = async () => { await call('/api/approve', { id: item.id }); await load(role); };
        li.append(button);
      }
      return li;
    }));
  }

  $('login').onsubmit = async event => {
    event.preventDefault();
    const response = await call('/api/login', { user: $('user').value, password: $('pass').value });
    const data = await response.json();
    if (!response.ok) { $('error').textContent = data.message; $('error').hidden = false; return; }
    sessionStorage.setItem('role', data.role);
    await show();
  };
  $('send').onclick = async () => {
    await call('/api/leaves', { reason: $('reason').value });
    await load(sessionStorage.getItem('role'));
  };
  $('refresh').onclick = () => load(sessionStorage.getItem('role'));
  show();
</script>`;

/** Creates a fresh app. Call connect() for every context that should use it. */
export function createLeaveApp() {
  const leaves: Leave[] = [];

  return async function connect(context: BrowserContext) {
    await context.route(`${APP_URL}/**`, async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const body = request.method() === 'POST' ? request.postDataJSON() : undefined;

      if (path === '/api/login') {
        const user = USERS[body.user];
        if (!user || user.password !== body.password) {
          return route.fulfill({ status: 401, json: { message: 'Invalid login' } });
        }
        // each role answers at a different speed, to make the Promise examples visible
        await new Promise(resolve => setTimeout(resolve, user.delay));
        return route.fulfill({ json: { role: user.role } });
      }
      if (path === '/api/leaves') {
        if (body) leaves.push({ id: leaves.length + 1, reason: body.reason, status: 'Pending' });
        return route.fulfill({ json: leaves });
      }
      if (path === '/api/approve') {
        const leave = leaves.find(item => item.id === body.id);
        if (leave) leave.status = 'Approved';
        return route.fulfill({ json: leaves });
      }
      return route.fulfill({ contentType: 'text/html', body: PAGE });
    });
  };
}

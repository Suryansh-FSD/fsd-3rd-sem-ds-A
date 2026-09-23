import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { server, activityEmitter } from '../server.js';

describe('Student Activity Monitor System', () => {
    let port;

    before(() => {
        return new Promise((resolve) => {
            server.listen(0, () => {
                port = server.address().port;
                resolve();
            });
        });
    });

    after(() => {
        return new Promise((resolve) => {
            server.close(resolve);
        });
    });

    const request = (method, path, body = null) => {
        return new Promise((resolve, reject) => {
            const req = http.request({
                hostname: '127.0.0.1',
                port,
                path,
                method,
                headers: { 'Content-Type': 'application/json' }
            }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        resolve({ status: res.statusCode, body: JSON.parse(data) });
                    } catch {
                        resolve({ status: res.statusCode, body: data });
                    }
                });
            });
            req.on('error', reject);
            if (body) req.write(JSON.stringify(body));
            req.end();
        });
    };

    it('1. should emit login event and return "login successful"', async () => {
        let eventCaptured = false;
        activityEmitter.once('login', (name) => {
            eventCaptured = true;
            assert.strictEqual(name, 'Suryansh');
        });

        const res = await request('POST', '/api/login', { name: 'Suryansh' });
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.message, 'login successful');
        assert.strictEqual(eventCaptured, true);
    });

    it('2. should emit assignment check and return "submitted or not submit now."', async () => {
        let eventCaptured = false;
        activityEmitter.once('assignment', (action) => {
            eventCaptured = true;
            assert.strictEqual(action, 'check');
        });

        const res = await request('GET', '/api/assignment');
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.message, 'assignment: not submitted or not submit now.');
        assert.strictEqual(eventCaptured, true);
    });

    it('3. should emit assignment submit and return submitted status', async () => {
        let eventCaptured = false;
        activityEmitter.once('assignment', (action) => {
            eventCaptured = true;
            assert.strictEqual(action, 'submit');
        });

        const res = await request('POST', '/api/assignment');
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.message, 'assignment: submitted successfully');
        assert.strictEqual(eventCaptured, true);
    });

    it('4. should emit logout event and return logout status', async () => {
        let eventCaptured = false;
        activityEmitter.once('logout', () => {
            eventCaptured = true;
        });

        const res = await request('POST', '/api/logout');
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.message, 'Logout successful');
        assert.strictEqual(eventCaptured, true);
    });

    it('5. should emit exit event and return "exiting application"', async () => {
        let eventCaptured = false;
        activityEmitter.once('exit', () => {
            eventCaptured = true;
        });

        const res = await request('POST', '/api/exit');
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.message, 'exiting application');
        assert.strictEqual(eventCaptured, true);
    });

    it('6. should serve HTML, CSS and JS files', async () => {
        const htmlRes = await request('GET', '/');
        assert.strictEqual(htmlRes.status, 200);
        assert.match(htmlRes.body, /Activity Monitoring System/);

        const cssRes = await request('GET', '/style.css');
        assert.strictEqual(cssRes.status, 200);

        const jsRes = await request('GET', '/script.js');
        assert.strictEqual(jsRes.status, 200);
    });
});

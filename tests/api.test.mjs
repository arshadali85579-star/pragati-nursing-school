import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/index.mjs';
import { parseFeedXml, inferNoticeCategory, isRelevantNursingNotice } from '../server/feedService.mjs';

function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pns-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  const { app, db } = createApp({ dbPath });
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () => {
          server.close();
          db.close();
          fs.rmSync(tmpDir, { recursive: true, force: true });
        },
      });
    });
  });
}

test('GET /api/health and GET /api/content return verified institutional defaults', async () => {
  const srv = await startTestServer();
  try {
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.instituteCode, '0733');

    const contentRes = await fetch(`${srv.baseUrl}/api/content`);
    assert.equal(contentRes.status, 200);
    const content = await contentRes.json();
    assert.equal(content.institution.instituteCode, '0733');
    assert.ok(Array.isArray(content.anmSyllabus));
    assert.ok(Array.isArray(content.gnmSyllabus));
    assert.deepEqual(content.faculty, []);
  } finally {
    srv.close();
  }
});

test('POST /api/enquiries validates inputs and persists valid enquiry', async () => {
  const srv = await startTestServer();
  try {
    // Invalid mobile should return 400
    const badRes = await fetch(`${srv.baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Asha',
        mobile: '12345',
        course: 'ANM',
        qualification: '12th Pass',
        cityVillage: 'Patoda',
      }),
    });
    assert.equal(badRes.status, 400);

    // Valid enquiry should return 201 with referenceCode
    const goodRes = await fetch(`${srv.baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Priya Kulkarni',
        mobile: '9876543210',
        email: 'priya@example.com',
        course: 'GNM',
        qualification: '12th Pass',
        cityVillage: 'Patoda, Dist. Beed',
        message: 'Enquiring about GNM documents',
      }),
    });
    assert.equal(goodRes.status, 201);
    const created = await goodRes.json();
    assert.equal(created.success, true);
    assert.match(created.referenceCode, /^PNS-\d{4}-\d{4}$/);

    // Protected admin endpoint rejects missing passcode and returns enquiry with valid passcode
    const unauthRes = await fetch(`${srv.baseUrl}/api/enquiries`);
    assert.equal(unauthRes.status, 401);

    const authRes = await fetch(`${srv.baseUrl}/api/enquiries`, {
      headers: { 'x-admin-passcode': 'pragati0733' },
    });
    assert.equal(authRes.status, 200);
    const listData = await authRes.json();
    assert.equal(listData.enquiries.length, 1);
    assert.equal(listData.enquiries[0].student_name, 'Priya Kulkarni');
  } finally {
    srv.close();
  }
});

test('Notice Board API supports filtering and admin notice creation', async () => {
  const srv = await startTestServer();
  try {
    const res = await fetch(`${srv.baseUrl}/api/notices`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.notices.length >= 3);

    const createRes = await fetch(`${srv.baseUrl}/api/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': 'pragati0733',
      },
      body: JSON.stringify({
        title: 'GNM First Year Practical Orientation Notice',
        summary: 'Orientation schedule notice for GNM nursing batch.',
        category: 'GNM',
        sourceName: 'Pragati Nursing School',
      }),
    });
    assert.equal(createRes.status, 201);

    const gnmRes = await fetch(`${srv.baseUrl}/api/notices?category=GNM`);
    const gnmData = await gnmRes.json();
    assert.ok(gnmData.notices.some((n) => n.title.includes('GNM First Year')));
  } finally {
    srv.close();
  }
});

test('RSS feed parser filters nursing-relevant items and categorizes accurately', () => {
  const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0">
      <channel>
        <title>State Nursing Council Updates</title>
        <item>
          <title>ANM and GNM Admission Counselling Schedule Released</title>
          <description>Important nursing admission circular for Maharashtra institutes.</description>
          <link>https://example.org/anm-gnm-circular</link>
          <guid>guid-1</guid>
          <pubDate>Mon, 01 Dec 2026 10:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Unrelated Cricket Tournament Score</title>
          <description>Local sports update including match highlights.</description>
          <link>https://example.org/sports</link>
          <guid>guid-2</guid>
        </item>
      </channel>
    </rss>`;

  const parsed = parseFeedXml(sampleRss);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].category, 'ANM');
  assert.equal(parsed[0].published_at, '2026-12-01');
  assert.equal(isRelevantNursingNotice('GNM Examination Timetable', 'Nursing exam update'), true);
  assert.equal(isRelevantNursingNotice('Weather forecast', 'Sunny day'), false);
  assert.equal(inferNoticeCategory('GNM Practical Exam Hall Ticket'), 'GNM');
});

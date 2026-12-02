import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapSubmission } from '../src/app/admin/submission-mapping.ts';

test('missing API fields use localized interface fallbacks', () => {
  const vi = mapSubmission({ submission_id: '1' }, 'vi');
  const en = mapSubmission({ submission_id: '1' }, 'en');
  assert.deepEqual([vi.title, vi.studio, vi.subject, vi.age, vi.summary, vi.objective], ['Game chưa có tên', 'Studio chưa xác minh', 'Hồ sơ game', 'Chưa xác định', 'Chưa có phần tóm tắt.', 'Chưa có mục tiêu học tập.']);
  assert.deepEqual([en.title, en.studio, en.subject, en.age, en.summary, en.objective], ['Untitled game', 'Unverified studio', 'Game submission', 'Not specified', 'No summary provided.', 'Learning objective not provided.']);
  assert.equal(vi.status, 'Unknown');
  assert.equal(mapSubmission({ status: 'future_state' }, 'en').status, 'Unknown');
  assert.equal(mapSubmission({ status: 'submitted' }, 'en').status, 'In Review');
  assert.deepEqual(vi.scores, [null, null, null, null, null]);
  assert.deepEqual(en.scores, [null, null, null, null, null]);
});

test('API content and workflow status are preserved across locales', () => {
  const row = { submission_id: '2', title: 'Tên gốc', studio_name: 'Studio source', subject_tags: ['Khoa học'], audience: { age_band: '9–12' }, status: 'approved', summary: 'Bản gốc', learning_goals: ['Mục tiêu gốc'] };
  for (const locale of ['vi', 'en']) {
    const mapped = mapSubmission(row, locale);
    assert.deepEqual([mapped.title, mapped.studio, mapped.subject, mapped.age, mapped.summary, mapped.objective, mapped.status], ['Tên gốc', 'Studio source', 'Khoa học', '9–12', 'Bản gốc', 'Mục tiêu gốc', 'Approved']);
  }
});

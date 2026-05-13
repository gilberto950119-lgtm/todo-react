// 백엔드(http://localhost:3000/api/tasks)와 통신하는 fetch 래퍼들.
//
// 백엔드 응답 형식:
//   성공: { ok: true,  data: ... }
//   실패: { ok: false, error: "..." }
//
// 이 파일에서 .data 를 꺼내 반환하고, 실패면 Error 를 throw 합니다.
// 컴포넌트/훅에서는 결과 JSON 형식을 신경 쓸 필요가 없어집니다.

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://todo-backend-9pxa.onrender.com';
const TASKS_BASE = `${API_BASE_URL}/api/tasks`;
const COMPLETIONS_BASE = `${API_BASE_URL}/api/completions`;

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(`서버 응답을 읽을 수 없습니다 (${res.status})`);
  }

  if (!json.ok) {
    throw new Error(json.error || `요청 실패 (${res.status})`);
  }
  return json.data;
}

// GET /api/tasks            (date 생략 → 전체)
// GET /api/tasks?date=YYYY-MM-DD   (해당 날짜만)
export function listTasks(date) {
  const url = date ? `${TASKS_BASE}?date=${encodeURIComponent(date)}` : TASKS_BASE;
  return request(url);
}

// POST /api/tasks
export function createTask(payload) {
  return request(TASKS_BASE, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// PATCH /api/tasks/:id
export function updateTask(id, patch) {
  return request(`${TASKS_BASE}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

// DELETE /api/tasks/:id
export function deleteTask(id) {
  return request(`${TASKS_BASE}/${id}`, {
    method: 'DELETE',
  });
}

// GET /api/completions?from=YYYY-MM-DD&to=YYYY-MM-DD
export function listCompletions({ from, to } = {}) {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const query = params.toString();
  return request(query ? `${COMPLETIONS_BASE}?${query}` : COMPLETIONS_BASE);
}

// PUT /api/completions/:taskId/:date
export function setCompletion(taskId, date) {
  return request(`${COMPLETIONS_BASE}/${taskId}/${date}`, {
    method: 'PUT',
  });
}

// DELETE /api/completions/:taskId/:date
export function unsetCompletion(taskId, date) {
  return request(`${COMPLETIONS_BASE}/${taskId}/${date}`, {
    method: 'DELETE',
  });
}

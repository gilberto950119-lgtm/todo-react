import { useEffect, useState } from 'react';

const initialForm = (selectedDate) => ({
  title: '',
  date: selectedDate || '',
  time: '',
  priority: 'medium',
  categoryId: 'etc',
  repeat: 'none',
  notes: '',
  subtasks: [],
});

function createEmptySubtask() {
  return {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title: '',
    completed: false,
  };
}

// 할 일 생성 폼.
// API가 기대하는 task 필드를 폼 상태로 관리한 뒤 onAdd에 payload 객체로 넘깁니다.
export default function TaskForm({ onAdd, selectedDate }) {
  const [form, setForm] = useState(() => initialForm(selectedDate));

  useEffect(() => {
    setForm((prev) => ({ ...prev, date: selectedDate || prev.date }));
  }, [selectedDate]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function addSubtask() {
    setForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, createEmptySubtask()],
    }));
  }

  function updateSubtaskTitle(id, title) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((subtask) =>
        subtask.id === id ? { ...subtask, title } : subtask
      ),
    }));
  }

  function removeSubtask(id) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((subtask) => subtask.id !== id),
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAdd({
      title: form.title,
      date: form.date,
      time: form.time,
      priority: form.priority,
      categoryId: form.categoryId,
      repeat: form.repeat,
      notes: form.notes,
      subtasks: form.subtasks,
    });
    setForm(initialForm(selectedDate));
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={form.title}
        onChange={(e) => updateField('title', e.target.value)}
        placeholder="할 일을 입력하세요"
        maxLength={120}
      />

      <div className="form-row">
        <label>
          날짜
          <input
            type="date"
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
            required
          />
        </label>
        <label>
          시간
          <input
            type="time"
            value={form.time}
            onChange={(e) => updateField('time', e.target.value)}
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          우선순위
          <select
            value={form.priority}
            onChange={(e) => updateField('priority', e.target.value)}
          >
            <option value="low">낮음</option>
            <option value="medium">중간</option>
            <option value="high">높음</option>
          </select>
        </label>
        <label>
          카테고리
          <select
            value={form.categoryId}
            onChange={(e) => updateField('categoryId', e.target.value)}
          >
            <option value="etc">기타</option>
            <option value="work">업무</option>
            <option value="personal">개인</option>
            <option value="study">공부</option>
            <option value="health">건강</option>
            <option value="meeting">약속</option>
            <option value="shopping">쇼핑</option>
          </select>
        </label>
      </div>

      <label>
        반복
        <select
          value={form.repeat}
          onChange={(e) => updateField('repeat', e.target.value)}
        >
          <option value="none">반복 없음</option>
          <option value="daily">매일</option>
          <option value="weekly">매주</option>
          <option value="monthly">매월</option>
        </select>
      </label>

      <textarea
        value={form.notes}
        onChange={(e) => updateField('notes', e.target.value)}
        placeholder="메모"
        rows={3}
        maxLength={500}
      />

      <div className="subtask-editor">
        <div className="subtask-editor-header">
          <span>하위 작업</span>
          <button type="button" className="secondary-button" onClick={addSubtask}>
            하위 작업 추가
          </button>
        </div>

        {form.subtasks.map((subtask) => (
          <div className="subtask-input-row" key={subtask.id}>
            <input
              type="text"
              value={subtask.title}
              onChange={(e) => updateSubtaskTitle(subtask.id, e.target.value)}
              placeholder="하위 작업"
              maxLength={120}
            />
            <button type="button" onClick={() => removeSubtask(subtask.id)}>
              삭제
            </button>
          </div>
        ))}
      </div>

      <button type="submit" disabled={!form.title.trim()}>
        추가
      </button>
    </form>
  );
}

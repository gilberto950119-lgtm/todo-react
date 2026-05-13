import { useEffect, useState, useCallback } from 'react';
import * as api from '../api/tasksApi';

function parseDateStr(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function taskAppearsOn(task, date) {
  if (task.date === date) return true;
  if (task.repeat === 'none') return false;
  if (date < task.date) return false;

  const baseDate = parseDateStr(task.date);
  const targetDate = parseDateStr(date);

  if (task.repeat === 'daily') return true;
  if (task.repeat === 'weekly') return baseDate.getDay() === targetDate.getDay();
  if (task.repeat === 'monthly') return baseDate.getDate() === targetDate.getDate();
  return false;
}

function completionKey(taskId, date) {
  return `${taskId}_${date}`;
}

function completionsToMap(completions) {
  const map = {};
  completions.forEach((completion) => {
    map[completionKey(completion.taskId, completion.date)] = true;
  });
  return map;
}

function applyCompletionState(tasks, completionsMap, selectedDate) {
  return tasks
    .filter((task) => taskAppearsOn(task, selectedDate))
    .map((task) => ({
      ...task,
      completed: !!completionsMap[completionKey(task.id, selectedDate)],
    }))
    .sort((a, b) => {
      const timeA = a.time || '99:99';
      const timeB = b.time || '99:99';
      if (timeA !== timeB) return timeA.localeCompare(timeB);
      return (a.order || 0) - (b.order || 0);
    });
}

function normalizeTaskInput(input) {
  return typeof input === 'string' ? { title: input } : { ...input };
}

// 새 할 일의 기본값. TaskForm이 넘긴 값 위에 서버 스키마가 기대하는 기본 필드를 채웁니다.
// 문자열 입력과 객체 입력을 모두 같은 모양으로 정리한 뒤 title/notes trim도 여기서 처리합니다.
function buildDefaultPayload(input, selectedDate) {
  const data = normalizeTaskInput(input);
  const subtasks = Array.isArray(data.subtasks)
    ? data.subtasks
        .map((subtask) => ({
          id: String(subtask.id),
          title: subtask.title.trim(),
          completed: !!subtask.completed,
        }))
        .filter((subtask) => subtask.title)
    : [];

  return {
    title: data.title.trim(),
    date: data.date || selectedDate,
    time: data.time || '',
    priority: data.priority || 'medium',
    categoryId: data.categoryId || 'etc',
    repeat: data.repeat || 'none',
    completed: false,
    subtasks,
    notes: (data.notes || '').trim(),
    order: Date.now(),
  };
}

// 선택된 날짜(selectedDate)의 할 일과 액션(추가/토글/삭제)을 한 덩어리로 제공.
// selectedDate가 바뀌면 자동으로 그 날짜의 목록을 다시 불러옵니다.
export function useTasks(selectedDate) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // selectedDate가 바뀔 때마다 전체 tasks와 해당 날짜의 completions를 함께 받아옵니다.
  // 반복 일정은 시작일 이후 다른 날짜에도 보일 수 있으므로 tasks는 전체 목록을 사용합니다.
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.listTasks(),
      api.listCompletions({ from: selectedDate, to: selectedDate }),
    ])
      .then(([taskList, completionList]) => {
        if (cancelled) return;
        const completionsMap = completionsToMap(completionList);
        setTasks(applyCompletionState(taskList, completionsMap, selectedDate));
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    // StrictMode에서 effect가 두 번 실행되거나, 사용자가 빠르게 날짜를 바꿔
    // 늦은 응답이 더 최신의 상태를 덮어쓰는 일을 막기 위한 cancel 플래그.
    return () => { cancelled = true; };
  }, [selectedDate]);

  // 추가: 문자열(title)과 payload 객체를 모두 받아 기존 호출 방식과 확장 폼을 함께 지원합니다.
  const addTask = useCallback(async (input) => {
    const data = normalizeTaskInput(input);
    if (!data.title?.trim() || !selectedDate) return;

    try {
      const payload = buildDefaultPayload(data, selectedDate);
      const created = await api.createTask(payload);
      // 만든 사이 사용자가 다른 날짜로 이동했으면 굳이 현재 목록에 끼우지 않습니다.
      // 다음 번 그 날짜를 다시 열 때 fetch로 자연스럽게 보이게 둡니다.
      setTasks((prev) =>
        taskAppearsOn(created, selectedDate)
          ? [...prev, { ...created, completed: false }]
          : prev
      );
    } catch (err) {
      setError(err.message);
    }
  }, [selectedDate]);

  // 완료 토글: task.completed가 아니라 선택된 날짜의 completions 기록을 켜고 끕니다.
  const toggleTask = useCallback(async (id) => {
    let target;
    setTasks((prev) => {
      target = prev.find((t) => t.id === id);
      return prev;
    });
    if (!target) return;

    try {
      if (target.completed) {
        await api.unsetCompletion(id, selectedDate);
      } else {
        await api.setCompletion(id, selectedDate);
      }
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed: !target.completed } : task
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }, [selectedDate]);

  // 하위 작업 토글: task 내부 subtasks 배열을 갱신한 뒤 PATCH로 저장합니다.
  const toggleSubtask = useCallback(async (taskId, subtaskId) => {
    let target;
    setTasks((prev) => {
      target = prev.find((task) => task.id === taskId);
      return prev;
    });
    if (!target) return;

    const subtasks = (target.subtasks || []).map((subtask) =>
      subtask.id === subtaskId
        ? { ...subtask, completed: !subtask.completed }
        : subtask
    );

    try {
      const updated = await api.updateTask(taskId, { subtasks });
      setTasks((prev) => prev.map((task) => (task.id === taskId ? updated : task)));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // 삭제: 서버에서 지우고 로컬 배열에서도 제거.
  const removeTask = useCallback(async (id) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  return { tasks, loading, error, addTask, toggleTask, toggleSubtask, removeTask };
}

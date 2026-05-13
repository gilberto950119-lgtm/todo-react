import { useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import DateSelector from './components/DateSelector.jsx';
import { useTasks } from './hooks/useTasks.js';
import { todayStr } from './utils/date.js';

// 최상위 컴포넌트.
//  - "지금 어떤 날짜를 보고 있는가"(selectedDate)는 여기서 들고 있고,
//  - 그 값을 useTasks와 DateSelector, TaskForm 셋에게 똑같이 흘려줍니다.
//  - useTasks는 selectedDate가 바뀌면 그 날짜의 목록을 자동으로 다시 불러옵니다.
export default function App() {
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    toggleSubtask,
    removeTask,
  } = useTasks(selectedDate);

  return (
    <div className="app">
      <h1>나의 할 일 (React)</h1>

      <DateSelector value={selectedDate} onChange={setSelectedDate} />
      <TaskForm onAdd={addTask} selectedDate={selectedDate} />

      {loading && <div className="status loading">불러오는 중...</div>}
      {error && <div className="status error">오류: {error}</div>}

      {!loading && (
        <TaskList
          tasks={tasks}
          onToggle={toggleTask}
          onToggleSubtask={toggleSubtask}
          onRemove={removeTask}
        />
      )}
    </div>
  );
}

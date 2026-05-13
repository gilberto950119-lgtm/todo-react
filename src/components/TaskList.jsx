import TaskItem from './TaskItem.jsx';

// 목록 표시 전용 컴포넌트.
// tasks 배열을 받아서 TaskItem 여러 개로 풀어줍니다.
export default function TaskList({ tasks, onToggle, onToggleSubtask, onRemove }) {
  if (tasks.length === 0) {
    return <div className="empty-state">할 일이 없어요. 위에서 추가해 보세요.</div>;
  }
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onToggleSubtask={onToggleSubtask}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

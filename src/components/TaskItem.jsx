// 할 일 한 줄을 그리는 표시용 컴포넌트.
// 자기 자신은 상태를 가지지 않고, 부모가 넘긴 task 와 콜백만 사용합니다(=프리젠테이션 컴포넌트).
const repeatLabels = {
  daily: '매일',
  weekly: '매주',
  monthly: '매월',
};

export default function TaskItem({ task, onToggle, onToggleSubtask, onRemove }) {
  const subtasks = task.subtasks || [];

  return (
    <li className={`task-item${task.completed ? ' completed' : ''}`}>
      <div className="task-main-row">
        <input
          type="checkbox"
          checked={!!task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="title">{task.title}</span>
        {task.repeat && task.repeat !== 'none' && (
          <span className="repeat-badge">{repeatLabels[task.repeat]}</span>
        )}
        <button type="button" onClick={() => onRemove(task.id)}>
          삭제
        </button>
      </div>

      {subtasks.length > 0 && (
        <ul className="subtask-list">
          {subtasks.map((subtask) => (
            <li className="subtask-item" key={subtask.id}>
              <label>
                <input
                  type="checkbox"
                  checked={!!subtask.completed}
                  onChange={() => onToggleSubtask(task.id, subtask.id)}
                />
                <span>{subtask.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

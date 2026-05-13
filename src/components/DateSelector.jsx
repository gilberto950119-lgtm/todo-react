import { todayStr } from '../utils/date.js';

// 날짜 선택 컴포넌트.
//  - 자신은 상태를 가지지 않습니다(=controlled component).
//  - 부모가 value/onChange를 내려주면 그대로 보여주고 알려주기만 함.
// 이렇게 두면 같은 날짜 상태를 App과 useTasks가 동시에 안전하게 공유합니다.
export default function DateSelector({ value, onChange }) {
  const today = todayStr();

  return (
    <div className="date-selector">
      <label>
        날짜
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <button
        type="button"
        onClick={() => onChange(today)}
        disabled={value === today}
      >
        오늘
      </button>
    </div>
  );
}

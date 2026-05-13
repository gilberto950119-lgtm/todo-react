// 날짜 관련 공용 헬퍼.
// 컴포넌트와 훅 양쪽이 "오늘"의 YYYY-MM-DD 표현을 공유하려고 한 군데 모아둡니다.

// "오늘" 날짜를 YYYY-MM-DD 문자열로 반환.
// new Date().toISOString()은 UTC라서 한국 시각 기준으로 어긋날 수 있어서,
// 로컬 시각의 년/월/일을 직접 조립합니다.
export function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

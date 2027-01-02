export default function DifficultyBadge({ difficulty = 'Easy' }) {
  const key = String(difficulty).toLowerCase();
  const cls = key === 'hard' ? 'pill-hard' : key === 'medium' ? 'pill-medium' : 'pill-easy';
  return <span className={`pill ${cls}`}>{difficulty}</span>;
}

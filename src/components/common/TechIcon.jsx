import { useTheme } from '../../context/ThemeContext.jsx';

export default function TechIcon({ tech, name, size = 42 }) {
  const { isDark } = useTheme();
  const label = tech?.shortName || (name || 'CD').slice(0, 2).toUpperCase();
  const color = isDark ? (tech?.color || '#b8f45b') : (tech?.lightColor || '#4d7c0f');
  const bg = `${color}1f`;

  return (
    <div
      className="tech-icon"
      style={{
        width: size,
        height: size,
        color,
        background: bg,
        borderColor: `${color}40`,
        fontSize: Math.max(10, Math.round(size * 0.3)),
      }}
      aria-hidden="true"
    >
      {label}
    </div>
  );
}

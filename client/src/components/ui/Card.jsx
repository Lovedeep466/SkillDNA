export default function Card({ children, className = "", padding = "p-6" }) {
  return (
    <div className={`rounded-2xl border border-line bg-surface/80 shadow-xl shadow-black/20 backdrop-blur ${padding} ${className}`}>
      {children}
    </div>
  );
}

export default function AmbientBackground() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        overflow: 'hidden',
        background: 'var(--ambient-bg)',
        transition: 'background 0.5s ease',
      }}
    >
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <style>{`
        .blob {
          position: absolute;
          border-radius: 50%;
          mix-blend-mode: screen;
          filter: blur(80px);
          opacity: 0.35;
          will-change: transform;
        }
        .blob-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, #7c3aed, transparent 70%);
          top: -100px; left: -100px;
          animation: drift1 18s ease-in-out infinite alternate;
        }
        .blob-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, #2563eb, transparent 70%);
          top: 40%; right: -80px;
          animation: drift2 22s ease-in-out infinite alternate;
        }
        .blob-3 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, #db2777, transparent 70%);
          bottom: -80px; left: 30%;
          animation: drift3 26s ease-in-out infinite alternate;
        }
        @keyframes drift1 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(80px, 60px) scale(1.15); }
        }
        @keyframes drift2 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(-60px, 80px) scale(0.9); }
        }
        @keyframes drift3 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(40px, -60px) scale(1.1); }
        }
        .animate-enter {
          animation: enterFade 0.4s var(--spring-easing) both;
        }
        @keyframes enterFade {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}

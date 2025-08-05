import { useState } from "react";

const LamsLogo: React.FC = () => {
  const [rotation, setRotation] = useState(0);

  const handleClick = () => {
    setRotation((prevRotation) => prevRotation + 90);
  };

  return (
    <>
      <style>{`
        @keyframes slow-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse-glow {
          0% { 
            filter: drop-shadow(0 0 2px rgba(255,255,255,0.5));
            transform: scale(1);
          }
          50% { 
            filter: drop-shadow(0 0 8px rgba(255,255,255,0.7));
            transform: scale(1.1);
          }
          100% { 
            filter: drop-shadow(0 0 2px rgba(255,255,255,0.5));
            transform: scale(1);
          }
        }
      `}</style>
      <div
        className="steering-logo cursor-pointer"
        onClick={handleClick}
        style={{
          width: "40px",
          height: "40px",
          animation: "slow-rotate 10s linear infinite",
          transform: `rotate(${rotation}deg)`,
          transition: "transform 0.3s ease",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          width="40"
          height="40"
          style={{
            animation: "pulse-glow 2s ease-in-out infinite",
          }}
        >
          <circle
            cx="50"
            cy="50"
            r="20"
            fill="#ede9fe"
            stroke="#4f46e5"
            strokeWidth="3"
          />
          {/* <circle cx="50" cy="50" r="12" fill="white" stroke="none" /> */}
          <circle
            cx="50"
            cy="50"
            r="12"
            fill="#1e40af" // Dark blue center
            filter="url(#glow)"
          />
          <line
            x1="50"
            y1="10"
            x2="50"
            y2="30"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="50"
            y1="70"
            x2="50"
            y2="90"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="10"
            y1="50"
            x2="30"
            y2="50"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="70"
            y1="50"
            x2="90"
            y2="50"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="20"
            x2="35"
            y2="35"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="65"
            y1="65"
            x2="80"
            y2="80"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="80"
            y1="20"
            x2="65"
            y2="35"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="80"
            x2="35"
            y2="65"
            stroke="#1e3a8a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </>
  );
};

export default LamsLogo;

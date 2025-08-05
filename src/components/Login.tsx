import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import api from "../utils/api";
import ContactModal from "./ContactModal";

// Star SVG component
const Star = ({ size, color, opacity }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    style={{ opacity }}
  >
    <path d="M12 0L14.645 7.355L22 10L14.645 12.645L12 20L9.355 12.645L2 10L9.355 7.355L12 0Z" />
  </svg>
);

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
        className="cursor-pointer"
        onClick={handleClick}
        style={{
          width: "60px", // Increased base size
          height: "60px", // Increased base size
          animation: "slow-rotate 10s linear infinite",
          transform: `rotate(${rotation}deg)`,
          transition: "transform 0.3s ease",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          width="60" // Increased base size
          height="60" // Increased base size
          style={{
            animation: "pulse-glow 2s ease-in-out infinite",
          }}
        >
          <circle
            cx="50"
            cy="50"
            r="20"
            fill="none"
            stroke="white"
            strokeWidth="3"
          />
          <circle cx="50" cy="50" r="12" fill="white" stroke="none" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1={50 + Math.cos((angle * Math.PI) / 180) * 40}
              y1={50 + Math.sin((angle * Math.PI) / 180) * 40}
              x2={50 + Math.cos((angle * Math.PI) / 180) * 20}
              y2={50 + Math.sin((angle * Math.PI) / 180) * 20}
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </div>
    </>
  );
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showContactModal, setShowContactModal] = useState(false);

  // Particles state
  const [particles, setParticles] = useState([]);
  const [orbs, setOrbs] = useState([]);
  const [stars, setStars] = useState([]);

  useEffect(() => {
    // Create various types of particles
    const createParticles = () =>
      Array.from({ length: 40 }, () => ({
        id: Math.random(),
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 0.3 + 0.1,
        angle: Math.random() * 360,
        opacity: Math.random() * 0.4 + 0.1,
        color: Math.random() > 0.5 ? "#60a5fa" : "#a78bfa",
      }));

    const createOrbs = () =>
      Array.from({ length: 15 }, () => ({
        id: Math.random(),
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 100 + 150,
        speed: Math.random() * 0.1 + 0.05,
        angle: Math.random() * 360,
        opacity: Math.random() * 0.15 + 0.05,
        color:
          Math.random() > 0.5 ? "rgba(37,99,235,0.2)" : "rgba(124,58,237,0.2)",
      }));

    // Create stars
    const createStars = () =>
      Array.from({ length: 30 }, () => ({
        id: Math.random(),
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 8 + 4,
        speed: Math.random() * 0.2 + 0.1,
        angle: Math.random() * 360,
        opacity: Math.random() * 0.5 + 0.2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2,
      }));

    setParticles(createParticles());
    setOrbs(createOrbs());
    setStars(createStars());

    const animateElements = () => {
      setParticles((prev) =>
        prev.map((particle) => ({
          ...particle,
          x:
            (particle.x + Math.cos(particle.angle) * particle.speed + 100) %
            100,
          y:
            (particle.y + Math.sin(particle.angle) * particle.speed + 100) %
            100,
        }))
      );

      setOrbs((prev) =>
        prev.map((orb) => ({
          ...orb,
          x: (orb.x + Math.cos(orb.angle) * orb.speed + 100) % 100,
          y: (orb.y + Math.sin(orb.angle) * orb.speed + 100) % 100,
        }))
      );

      setStars((prev) =>
        prev.map((star) => ({
          ...star,
          x: (star.x + Math.cos(star.angle) * star.speed + 100) % 100,
          y: (star.y + Math.sin(star.angle) * star.speed + 100) % 100,
          rotation: (star.rotation + star.rotationSpeed) % 360,
          opacity:
            0.2 +
            Math.abs(
              Math.sin(Date.now() * star.twinkleSpeed + star.twinklePhase)
            ) *
              0.3,
        }))
      );
    };

    const animationInterval = setInterval(animateElements, 50);
    return () => clearInterval(animationInterval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", { email, password });
      await login(response.data);
      navigate("/");
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <style>{`
        @keyframes gradient-animation {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .animated-gradient {
          background: linear-gradient(45deg, #1e40af, #5b21b6, #1e40af, #5b21b6);
          background-size: 400% 400%;
          animation: gradient-animation 15s ease infinite;
        }

        @keyframes twinkle {
          0% { opacity: 0.2; }
          50% { opacity: 0.8; }
          100% { opacity: 0.2; }
        }
      `}</style>
      <div className="animated-gradient absolute inset-0" />

      {/* Large glowing orbs */}
      {orbs.map((orb) => (
        <div
          key={orb.id}
          className="absolute rounded-full blur-3xl transition-all duration-300"
          style={{
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: `${orb.size}px`,
            height: `${orb.size}px`,
            opacity: orb.opacity,
            background: orb.color,
          }}
        />
      ))}

      {/* Stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute transition-all duration-300"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            transform: `rotate(${star.rotation}deg)`,
          }}
        >
          <Star size={star.size} color="white" opacity={star.opacity} />
        </div>
      ))}

      {/* Small particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full transition-all duration-300"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            background: particle.color,
          }}
        />
      ))}

      <div className="max-w-md w-full space-y-6 relative z-10">
        {/* Logo and Title */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <LamsLogo />
          </div>
          <h2 className="text-2xl font-bold text-white">LAMS</h2>
          <p className="mt-2 text-sm text-blue-100">
            Manage People Better, Faster, Smarter with LAMS.
          </p>
        </div>

        {/* Login Form */}
        <div className="backdrop-blur-xl bg-white/10 rounded-2xl p-6 shadow-lg border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300"
                placeholder="Email address"
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300"
                placeholder="Password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 text-red-300 bg-red-500/20 p-3 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-all duration-300 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Links */}
          {/* <div className="flex justify-between mt-4 text-sm text-blue-200">
            <a href="#" className="hover:text-white transition-colors">
              Forgot password?
            </a>
            <button
              onClick={() => setShowContactModal(true)}
              className="hover:text-white transition-colors"
            >
              Need help?
            </button>
          </div> */}
          {/* <ContactModal
            isOpen={showContactModal}
            onClose={() => setShowContactModal(false)}
          /> */}
        </div>
      </div>
    </div>
  );
};

export default Login;

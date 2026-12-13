import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "antd";
import { ArrowLeftOutlined, HomeOutlined } from "@ant-design/icons";
import logoImage from "@/assets/logo2.png";

type Props = {
  code: string;
  title: string;
  description: string;
  badge?: ReactNode;
  homeUrl?: string;
  homeLabel?: string;
};

const FilmReel = ({ badge }: { badge?: ReactNode }) => (
  <span className="relative inline-flex items-center justify-center w-[0.78em] h-[0.78em] mx-[0.04em] translate-y-[0.02em]">
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full text-brand motion-safe:animate-[spin_12s_linear_infinite]"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="46" fill="currentColor" />
      <circle cx="50" cy="50" r="9" fill="white" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={50 + 26 * Math.sin((deg * Math.PI) / 180)}
          cy={50 - 26 * Math.cos((deg * Math.PI) / 180)}
          r="11"
          fill="white"
        />
      ))}
    </svg>
    {badge && (
      <span className="absolute -bottom-[0.04em] -right-[0.06em] flex items-center justify-center w-[0.32em] h-[0.32em] rounded-full bg-white text-red-500 shadow-md">
        <span className="text-[0.16em] leading-none flex">{badge}</span>
      </span>
    )}
  </span>
);

const ErrorLayout: React.FC<Props> = ({
  code,
  title,
  description,
  badge,
  homeUrl = "/",
  homeLabel = "Về trang chủ",
}) => {
  const navigate = useNavigate();
  const canGoBack = (window.history.state?.idx ?? 0) > 0;
  const [first, , last] = code.split("");

  return (
    <div className="relative min-h-screen overflow-hidden bg-linear-to-b from-white to-[#e8f1f9] flex flex-col">
      <div className="pointer-events-none absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-brand/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 w-[520px] h-[520px] rounded-full bg-[#3db1f3]/15 blur-3xl" />

      <header className="relative max-w-7xl w-full mx-auto px-4 h-20 flex items-center">
        <img
          src={logoImage}
          alt="Logo"
          onClick={() => navigate("/")}
          className="h-28 w-auto object-contain cursor-pointer"
        />
      </header>

      <main className="relative flex-1 flex items-center justify-center px-4 pb-20">
        <div className="text-center max-w-xl">
          <div
            className="flex items-center justify-center font-black leading-none tracking-tight text-[112px] sm:text-[160px] text-brand select-none"
            aria-label={code}
          >
            <span>{first}</span>
            <FilmReel badge={badge} />
            <span>{last}</span>
          </div>

          <h1 className="mt-6 text-2xl sm:text-3xl font-bold text-gray-800">
            {title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-500">
            {description}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              type="primary"
              size="large"
              shape="round"
              icon={<HomeOutlined />}
              onClick={() => navigate(homeUrl, { replace: true })}
              className="!px-7 !h-12 !font-semibold !shadow-[0_4px_15px_rgba(3,89,157,0.3)]"
            >
              {homeLabel}
            </Button>
            {canGoBack && (
              <Button
                size="large"
                shape="round"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate(-1)}
                className="!px-7 !h-12 !font-semibold"
              >
                Quay lại
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ErrorLayout;

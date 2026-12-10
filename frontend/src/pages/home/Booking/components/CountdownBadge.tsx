import { ClockCircleOutlined } from "@ant-design/icons";
import { formatCountdown } from "../hooks/useCountdown";

type Props = {
  timeLeft: number;
  variant?: "compact" | "card";
};

const CountdownBadge: React.FC<Props> = ({ timeLeft, variant = "compact" }) => {
  if (variant === "card") {
    return (
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClockCircleOutlined className="text-xl" />
          <span className="font-bold text-lg">Thời gian còn lại:</span>
        </div>
        <span className="text-2xl font-black font-mono">{formatCountdown(timeLeft)}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
      <ClockCircleOutlined className="text-lg" />
      <span className="text-sm font-medium">Thời gian còn lại:</span>
      <span className="text-xl font-bold font-mono">{formatCountdown(timeLeft)}</span>
    </div>
  );
};

export default CountdownBadge;

import { Button, Card, Divider } from "antd";
import {
  CalendarOutlined,
  EnvironmentOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import type { Showtime } from "@/services/showtimeService";
import type { Movie } from "@/types/Movie";
import type { Theater } from "@/types/Theater";
import type { Seat } from "@/types/Seat";
import AgeRatingBadge from "@/components/AgeRatingBadge";
import { AGE_RATING_INFO } from "@/utils/ageRating";

type Props = {
  movie: Movie | null;
  theater: Theater | null;
  showtime: Showtime | null;
  selectedSeats: Seat[];
  totalPrice: number;
  isPaymentStep: boolean;
  onAction: () => void;
};

const SummaryRow: React.FC<{ icon: React.ReactNode; label: string; children: React.ReactNode }> = ({
  icon,
  label,
  children,
}) => (
  <div className="flex justify-between items-center">
    <span className="text-gray-500 font-medium">
      <span className="mr-2">{icon}</span>
      {label}
    </span>
    {children}
  </div>
);

const BookingSummary: React.FC<Props> = ({
  movie,
  theater,
  showtime,
  selectedSeats,
  totalPrice,
  isPaymentStep,
  onAction,
}) => (
  <div className="sticky top-24 z-10">
    <Card
      className="shadow-xl border-0 rounded-xl overflow-hidden"
      styles={{ body: { padding: 0 } }}
    >
      <div className="p-6 border-b border-gray-100 flex gap-4 bg-white">
        <img
          src={movie?.poster}
          alt="poster"
          className="w-36 h-52 object-cover rounded-lg shadow-lg"
        />
        <div className="flex-1">
          <h3 className="text-xl font-black text-gray-800 line-clamp-2 mb-1">{movie?.title}</h3>
          {movie?.ageRating && (
            <>
              <AgeRatingBadge rating={movie.ageRating} />
              <p className="mt-2 text-xs text-gray-500">
                {AGE_RATING_INFO[movie.ageRating as keyof typeof AGE_RATING_INFO].description}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="p-6 bg-white space-y-4 text-sm">
        <SummaryRow icon={<EnvironmentOutlined />} label="Rạp">
          <span className="text-gray-900 font-bold text-right">{theater?.name}</span>
        </SummaryRow>
        <SummaryRow icon={<VideoCameraOutlined />} label="Phòng chiếu">
          <span className="text-gray-900 font-bold text-right">{showtime?.roomName}</span>
        </SummaryRow>
        <SummaryRow icon={<CalendarOutlined />} label="Suất chiếu">
          <div className="text-right">
            <span className="block text-gray-900 font-bold text-lg leading-none mb-1">
              {showtime?.showTime}
            </span>
            <span className="text-gray-500 text-xs">{showtime?.showDate}</span>
          </div>
        </SummaryRow>
        <Divider className="my-2 border-dashed" />
        <div className="flex justify-between items-start">
          <span className="text-gray-500 font-medium pt-1">Ghế chọn</span>
          <div className="flex flex-wrap justify-end gap-2 w-[70%]">
            {selectedSeats.length > 0 ? (
              selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs border border-blue-100"
                >
                  {s.seatNumber}
                </span>
              ))
            ) : (
              <span className="text-gray-400 text-xs pt-1">Chưa chọn ghế</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <span className="text-gray-600 font-medium">Tổng cộng</span>
          <span className="text-2xl font-black text-blue-500 tracking-tight">
            {totalPrice.toLocaleString("vi-VN")} vnđ
          </span>
        </div>
        <Button
          type="primary"
          size="large"
          block
          className={`h-14 text-lg font-bold rounded-xl shadow-lg transition-all duration-300 ${
            isPaymentStep
              ? "bg-red-600 hover:bg-red-500 shadow-red-200"
              : "bg-blue-600 hover:bg-blue-500 shadow-blue-200"
          }`}
          disabled={selectedSeats.length === 0}
          onClick={onAction}
        >
          {isPaymentStep ? "THANH TOÁN" : "TIẾP TỤC"}
        </Button>
      </div>
    </Card>
  </div>
);

export default BookingSummary;

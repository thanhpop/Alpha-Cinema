import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout, Button, Row, Col, message, Steps } from "antd";
import {
  ArrowLeftOutlined,
  CreditCardOutlined,
  UserOutlined,
} from "@ant-design/icons";

import { reservationService } from "@/services/reservationService";
import { paymentService } from "@/services/paymentService";
import { userService } from "@/services/userService";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useShowtimeDetail } from "./hooks/useShowtimeDetail";
import { useSeatSession } from "./hooks/useSeatSession";
import { useCountdown } from "./hooks/useCountdown";
import SeatMap from "./components/SeatMap";
import PaymentStep, { type ContactInfo } from "./components/PaymentStep";
import BookingSummary from "./components/BookingSummary";

const { Content } = Layout;

const PAYMENT_MESSAGE_KEY = "payment";

const BookingPage: React.FC = () => {
  const { showtimeId: showtimeIdParam } = useParams<{ showtimeId: string }>();
  const showtimeId = Number(showtimeIdParam);
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [selectedPayment, setSelectedPayment] = useState("");
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: "",
    email: "",
    phone: null,
  });

  const { showtime, movie, theater, seats, setSeats } = useShowtimeDetail(showtimeId);
  const { holdSeatIds, selectedSeats, expireAt, serverOffset, toggleSeat, clearSelection } =
    useSeatSession(showtimeId, seats, setSeats);

  const handleExpire = () => {
    message.warning("Hết thời gian giữ ghế!");
    clearSelection();
    setTimeout(() => navigate("/"), 900);
  };

  const timeLeft = useCountdown(expireAt, serverOffset, handleExpire);

  useEffect(() => {
    userService
      .getMe()
      .then((me) => setContactInfo({ name: me.username, email: me.email, phone: me.phone }))
      .catch((err) => message.error(getErrorMessage(err, "Không thể tải thông tin liên hệ")));
  }, []);

  const totalPrice = selectedSeats.length * (showtime?.price ?? 0);

  const handleAction = async () => {
    if (currentStep === 1) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!selectedPayment) {
      message.error("Vui lòng chọn phương thức thanh toán!");
      return;
    }

    try {
      message.loading({ content: "Đang đặt ghế...", key: PAYMENT_MESSAGE_KEY });

      const reservation = await reservationService.createReservation({
        showtimeId,
        seatIds: selectedSeats.map((s) => s.id),
      });

      const paymentUrl = await paymentService.createVnPayPayment({
        reservationId: reservation.id,
        amount: reservation.totalPrice,
      });

      message.success({ content: "Chuyển hướng đến VNPay...", key: PAYMENT_MESSAGE_KEY });
      window.location.href = paymentUrl;
    } catch (err) {
      message.error({
        content: getErrorMessage(err, "Thanh toán thất bại"),
        key: PAYMENT_MESSAGE_KEY,
      });
    }
  };

  return (
    <Content className="py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => (currentStep === 1 ? navigate(-1) : setCurrentStep(1))}
            className="border-none bg-transparent shadow-none hover:bg-gray-200 text-gray-500 pl-0 font-semibold text-lg"
          >
            {currentStep === 1 ? "Quay lại" : "Trở lại chọn ghế"}
          </Button>

          <div className="hidden md:block w-1/3">
            <Steps
              current={currentStep - 1}
              items={[
                { title: "Chọn ghế", icon: <UserOutlined /> },
                { title: "Thanh toán", icon: <CreditCardOutlined /> },
              ]}
            />
          </div>
          <div className="w-20" />
        </div>

        <Row gutter={32}>
          <Col xs={24} lg={16}>
            {currentStep === 1 ? (
              <SeatMap
                seats={seats}
                selectedSeats={selectedSeats}
                holdSeatIds={holdSeatIds}
                timeLeft={timeLeft}
                onSeatClick={toggleSeat}
              />
            ) : (
              <PaymentStep
                contactInfo={contactInfo}
                selectedPayment={selectedPayment}
                onSelectPayment={setSelectedPayment}
                timeLeft={timeLeft}
              />
            )}
          </Col>

          <Col xs={24} lg={8}>
            <BookingSummary
              movie={movie}
              theater={theater}
              showtime={showtime}
              selectedSeats={selectedSeats}
              totalPrice={totalPrice}
              isPaymentStep={currentStep === 2}
              onAction={handleAction}
            />
          </Col>
        </Row>
      </div>
    </Content>
  );
};

export default BookingPage;

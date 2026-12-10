import { useMemo, useEffect, useState, useRef, type JSX } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Result, Button, message, Typography } from "antd";
import { paymentService } from "@/services/paymentService";
import { reservationService } from "@/services/reservationService";
import { getErrorMessage } from "@/utils/getErrorMessage";

const { Text } = Typography;

export default function PaymentResult(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const didConfirmRef = useRef(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);

  const qp = useMemo(() => {
    const p = new URLSearchParams(location.search);
    const get = (k: string) => p.get(k) ?? undefined;

    const txnRef = get("vnp_TxnRef") ?? get("vnp_TrxRef") ?? "-";
    const responseCode = (get("vnp_ResponseCode") ?? "-").toString();
    const amountRaw = get("vnp_Amount") ?? "0";
    const amountNum = (() => {
      const n = Number(amountRaw);
      return Number.isFinite(n) ? n : 0;
    })();
    const orderInfo = get("vnp_OrderInfo")
      ? decodeURIComponent(get("vnp_OrderInfo") as string)
      : "-";

    const bankCode = get("vnp_BankCode") ?? "-";
    const payDate = get("vnp_PayDate") ?? "-";
    const txnNo = get("vnp_TransactionNo") ?? "-";
    const txnStatus = get("vnp_TransactionStatus") ?? "-";
    const secureHash = get("vnp_SecureHash") ?? "-";

    return {
      txnRef,
      responseCode,
      amountNum,
      orderInfo,
      bankCode,
      payDate,
      txnNo,
      txnStatus,
      secureHash,
      rawSearch: location.search,
    };
  }, [location.search]);

  const success = qp.responseCode === "00";

  useEffect(() => {
    if (didConfirmRef.current) return;
    didConfirmRef.current = true;

    const handleResult = async () => {
      try {
        if (success) {
          await paymentService.confirmReservation(qp.txnRef);
        } else {
          await reservationService.cancelReservation(qp.txnRef);
        }
      } catch (err) {
        message.error(
          getErrorMessage(err, "Có lỗi xảy ra khi xử lý giao dịch"),
        );
      }
    };

    handleResult();
  }, [success, qp.txnRef]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      navigate("/");
      return;
    }
    const t = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => clearInterval(t);
  }, [secondsLeft, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#f5f7fb]">
      <div className="bg-white p-10 rounded-xl shadow-[0_6px_20px_rgba(0,0,0,0.08)] max-w-[560px] w-full">
        <Result
          status={success ? "success" : "error"}
          title={
            <span className="text-[24px] font-semibold">
              {success ? "Thanh toán thành công" : "Thanh toán thất bại"}
            </span>
          }
          subTitle={
            <span className="text-[17px]">
              {success
                ? `Giao dịch ${qp.txnRef} đã được xử lý thành công.`
                : `Giao dịch ${qp.txnRef} không thành công (mã: ${qp.responseCode}).`}
            </span>
          }
          extra={[
            <Button
              key="home"
              type="primary"
              size="large"
              className="!text-[15px] !h-[46px] !px-7 !py-0"
              onClick={() => navigate("/")}
            >
              Về trang chủ
            </Button>,
          ]}
        />

        <div className="mt-4 text-center">
          <Text type="secondary" className="!text-[15px]">
            Trang sẽ tự động chuyển về trang chủ sau{" "}
            <Text strong className="!text-[16px]">
              {secondsLeft}
            </Text>{" "}
            giây.
          </Text>
        </div>
      </div>
    </div>
  );
}

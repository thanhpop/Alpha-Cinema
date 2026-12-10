import { Radio, Typography } from "antd";
import CountdownBadge from "./CountdownBadge";

const { Text, Title } = Typography;

const PAYMENT_METHODS = [
  {
    id: "vnpay",
    name: "VNPay",
    icon: "https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-VNPAY-QR-1.png",
    description: "Quét mã QR qua ứng dụng ngân hàng hoặc ví VNPay",
  },
];

export type ContactInfo = {
  name: string;
  email: string;
  phone: string | null;
};

type Props = {
  contactInfo: ContactInfo;
  selectedPayment: string;
  onSelectPayment: (id: string) => void;
  timeLeft: number;
};

const InfoField: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({
  label,
  children,
  className = "",
}) => (
  <div className={className}>
    <Text className="block text-gray-400 text-xs uppercase font-bold mb-1 tracking-wider">
      {label}
    </Text>
    {children}
  </div>
);

const PaymentStep: React.FC<Props> = ({
  contactInfo,
  selectedPayment,
  onSelectPayment,
  timeLeft,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
      <Title level={4} className="border-l-4 border-blue-600 pl-3 !mb-6">
        Thông tin khách hàng
      </Title>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <InfoField label="Họ và tên" className="md:col-span-2 border-b pb-4 border-gray-100">
          <div className="text-xl font-bold text-gray-800">{contactInfo.name}</div>
        </InfoField>
        <InfoField label="Số điện thoại">
          <div className="text-lg font-semibold text-gray-800 tracking-wide">
            {contactInfo.phone || "Chưa cập nhật"}
          </div>
        </InfoField>
        <InfoField label="Email">
          <div className="text-lg font-semibold text-gray-800">{contactInfo.email}</div>
        </InfoField>
      </div>
    </div>

    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
      <Title level={4} className="mb-6 border-l-4 border-blue-600 pl-3">
        Phương thức thanh toán
      </Title>
      <div className="grid grid-cols-1 gap-4">
        {PAYMENT_METHODS.map((method) => (
          <div
            key={method.id}
            onClick={() => onSelectPayment(method.id)}
            className={`cursor-pointer border rounded-lg p-4 flex items-center gap-4 transition-all duration-200 ${
              selectedPayment === method.id
                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 shadow-md"
                : "border-gray-200 hover:border-gray-400 hover:bg-gray-50"
            }`}
          >
            <div className="w-16 h-10 flex-shrink-0 flex items-center justify-center">
              <img src={method.icon} alt={method.name} className="w-full h-full object-contain" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-gray-800 text-lg">{method.name}</div>
              <div className="text-gray-500 text-sm">{method.description}</div>
            </div>
            <Radio checked={selectedPayment === method.id} />
          </div>
        ))}
      </div>
    </div>

    <CountdownBadge timeLeft={timeLeft} variant="card" />
  </div>
);

export default PaymentStep;

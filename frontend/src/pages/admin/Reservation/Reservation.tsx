import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Typography,
  message,
  Spin,
  DatePicker,
  Space,
  InputNumber,
  Select,
} from "antd";
import TableActions from "@/components/TableActions";
import type { ColumnsType } from "antd/es/table";
import { reservationService } from "@/services/reservationService";
import type {
  ReservationFilters,
  ReservationResponse,
} from "@/services/reservationService";
import { usePagedList } from "@/hooks/usePagedList";
import ReservationDetailModal from "@/pages/admin/Reservation/components/ReservationDetailModal";

import type { Dayjs } from "dayjs";

const { Title } = Typography;
const { RangePicker } = DatePicker;

const initialFilters: ReservationFilters = {
  fromDate: undefined,
  toDate: undefined,
  minPrice: null,
  maxPrice: null,
  status: null,
  paid: null,
};

export default function ReservationPage() {
  const { items, loading, setFilters, pagination } = usePagedList(
    reservationService.getPaged,
    {
      initialFilters,
      onError: (err) => {
        console.error(err);
        message.error("Không thể tải danh sách reservation");
      },
    },
  );
  const [priceRange, setPriceRange] = useState<[number | null, number | null]>([
    null,
    null,
  ]);
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<ReservationResponse | null>(null);

  // Đợi người dùng gõ xong giá rồi mới gọi API
  useEffect(() => {
    const timer = setTimeout(
      () => setFilters({ minPrice: priceRange[0], maxPrice: priceRange[1] }),
      400,
    );
    return () => clearTimeout(timer);
  }, [priceRange, setFilters]);

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setFilters({
      fromDate: dates?.[0]?.format("YYYY-MM-DD"),
      toDate: dates?.[1]?.format("YYYY-MM-DD"),
    });
  };

  const handleViewDetail = (record: ReservationResponse) => {
    setSelectedReservation(record);
    setOpenDetail(true);
  };

  const columns: ColumnsType<ReservationResponse> = [
    {
      title: "ID đơn đặt",
      dataIndex: "id",
      key: "id",
      width: 220,
    },
    {
      title: "Suất chiếu",
      key: "showtime",
      width: 260,
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.movieName ?? "-"}</div>
          <div className="text-xs text-gray-500">
            {[record.showDateTimeText, record.theaterName, record.roomName]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      ),
    },
    {
      title: "Thời gian đặt",
      dataIndex: "reservationTime",
      key: "reservationTime",
      width: 180,
      // Backend đã trả về dd/MM/yyyy HH:mm, chỉ hiển thị.
    },
    {
      title: "Trạng thái",
      dataIndex: "statusValue",
      key: "statusValue",
      width: 140,
      render: (status: string) => {
        let color = "default";
        if (status === "CONFIRMED") color = "green";
        else if (status === "PENDING") color = "orange";
        else if (status === "CANCELED") color = "red";

        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalPrice",
      key: "totalPrice",
      width: 120,
      render: (price: number) => price.toLocaleString("vi-VN") + " đ",
    },
    {
      title: "Thanh toán",
      dataIndex: "paid",
      key: "paid",
      width: 120,
      render: (paid: boolean) =>
        paid ? (
          <Tag color="green">Đã thanh toán</Tag>
        ) : (
          <Tag color="red">Chưa thanh toán</Tag>
        ),
    },
    {
      title: "Hành động",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => (
        <TableActions
          onView={() => handleViewDetail(record)}
        />
      ),
    },
  ];

  return (
    <div>
      <Title level={3} className="!mb-6">
        Quản lý đơn đặt vé
      </Title>
      <Space className="!mb-4">
        <RangePicker
          format="DD/MM/YYYY"
          onChange={handleDateRangeChange}
          allowClear
        />
        <InputNumber
          placeholder="Giá từ"
          min={0}
          className="!w-[140px]"
          onChange={(value) =>
            setPriceRange(([, max]) => [value ?? null, max])
          }
        />

        <InputNumber
          placeholder="Giá đến"
          min={0}
          className="!w-[140px]"
          onChange={(value) =>
            setPriceRange(([min]) => [min, value ?? null])
          }
        />
        <Select
          placeholder="Trạng thái"
          allowClear
          className="!w-[160px]"
          onChange={(value) => setFilters({ status: value ?? null })}
          options={[
            { label: "CONFIRMED", value: "CONFIRMED" },
            { label: "PENDING", value: "PENDING" },
            { label: "CANCELED", value: "CANCELED" },
          ]}
        />
        <Select
          placeholder="Thanh toán"
          allowClear
          className="!w-[180px]"
          onChange={(value) => setFilters({ paid: value ?? null })}
          options={[
            { label: "Đã thanh toán", value: true },
            { label: "Chưa thanh toán", value: false },
          ]}
        />
      </Space>

      <Spin spinning={loading}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          bordered
          pagination={pagination}
        />
      </Spin>
      <ReservationDetailModal
        open={openDetail}
        reservation={selectedReservation}
        onClose={() => setOpenDetail(false)}
      />
    </div>
  );
}

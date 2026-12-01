import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Modal, Form, Input, Button, Table, Typography, message } from "antd";
import type { FormInstance } from "antd";
import type { ColumnsType } from "antd/es/table";
import TableActions from "@/components/TableActions";
import roomService from "@/services/roomService";
import type { Room } from "@/types/Room";
import type { Theater } from "@/types/Theater";
import { getErrorMessage } from "@/utils/getErrorMessage";
import RoomSeatsModal from "@/pages/admin/Room/components/RoomSeatsModal";

interface TheaterViewModalProps {
  open: boolean;
  viewForm: FormInstance<Theater>;
  onClose: () => void;
}

const TheaterViewModal: React.FC<TheaterViewModalProps> = ({
  open,
  viewForm,
  onClose,
}) => {
  const theaterId: number | undefined = open
    ? viewForm.getFieldValue("id")
    : undefined;

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewingRoom, setViewingRoom] = useState<Room | null>(null);

  useEffect(() => {
    setRooms([]);
    if (!theaterId) return;

    let cancelled = false;
    setLoading(true);

    roomService
      .getRooms(theaterId)
      .then((list) => {
        if (!cancelled) setRooms(list);
      })
      .catch((err) => {
        if (!cancelled)
          message.error(getErrorMessage(err, "Không thể tải phòng chiếu của rạp"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [theaterId]);

  const columns: ColumnsType<Room> = [
    { title: "Tên phòng", dataIndex: "name", key: "name" },
    {
      title: "Sơ đồ",
      key: "layout",
      align: "center",
      render: (_, r) => `${r.rowCount} hàng × ${r.seatsPerRow} ghế`,
    },
    {
      title: "Tổng ghế",
      dataIndex: "totalSeats",
      key: "totalSeats",
      align: "center",
      width: 100,
    },
    {
      title: "Suất chiếu",
      dataIndex: "showtimeCount",
      key: "showtimeCount",
      align: "center",
      width: 110,
    },
    {
      title: "Ghế",
      key: "action",
      align: "center",
      width: 70,
      render: (_, r) => <TableActions onView={() => setViewingRoom(r)} />,
    },
  ];

  return (
    <>
      <Modal
        title="Chi tiết Rạp"
        open={open}
        onCancel={onClose}
        width={760}
        footer={[
          <Button key="close" onClick={onClose}>
            Đóng
          </Button>,
        ]}
      >
        <Form form={viewForm} layout="vertical">
          <Form.Item label="ID">
            <Input readOnly value={String(viewForm.getFieldValue("id") ?? "")} />
          </Form.Item>
          <Form.Item label="Tên rạp">
            <Input readOnly value={viewForm.getFieldValue("name") ?? ""} />
          </Form.Item>
          <Form.Item label="Địa điểm">
            <Input readOnly value={viewForm.getFieldValue("location") ?? ""} />
          </Form.Item>
          <Form.Item label="Sức chứa (tổng ghế các phòng)">
            <Input
              readOnly
              value={String(viewForm.getFieldValue("capacity") ?? "")}
            />
          </Form.Item>
        </Form>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Typography.Text strong>
            Phòng chiếu ({rooms.length})
          </Typography.Text>
          {theaterId && (
            <Link to={`/admin/rooms?theaterId=${theaterId}`} onClick={onClose}>
              Quản lý phòng chiếu
            </Link>
          )}
        </div>

        <Table
          columns={columns}
          dataSource={rooms}
          rowKey="id"
          size="small"
          loading={loading}
          pagination={false}
          locale={{ emptyText: "Rạp chưa có phòng chiếu nào" }}
        />
      </Modal>

      <RoomSeatsModal room={viewingRoom} onClose={() => setViewingRoom(null)} />
    </>
  );
};

export default TheaterViewModal;

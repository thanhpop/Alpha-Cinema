import { Modal, Button, Typography } from "antd";
import type { Room } from "@/types/Room";
import SeatMap from "@/pages/admin/Room/components/SeatMap";

const { Text } = Typography;

interface RoomSeatsModalProps {
  room: Room | null;
  onClose: () => void;
}

const RoomSeatsModal: React.FC<RoomSeatsModalProps> = ({ room, onClose }) => (
  <Modal
    title={room ? `Sơ đồ ghế · ${room.name} · ${room.theaterName}` : ""}
    open={!!room}
    onCancel={onClose}
    width="min(1200px, 95vw)"
    footer={[
      <Button key="close" onClick={onClose}>
        Đóng
      </Button>,
    ]}
    destroyOnHidden
  >
    {room && (
      <>
        <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
          {room.rowCount} hàng × {room.seatsPerRow} ghế ={" "}
          <Text strong>{room.totalSeats} ghế</Text>
        </Text>
        <SeatMap rowCount={room.rowCount} seatsPerRow={room.seatsPerRow} />
      </>
    )}
  </Modal>
);

export default RoomSeatsModal;

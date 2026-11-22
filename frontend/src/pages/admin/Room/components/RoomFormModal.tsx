import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Row,
  Col,
  Typography,
} from "antd";
import type { FormInstance } from "antd";
import { MAX_ROOM_ROWS, MAX_SEATS_PER_ROW } from "@/types/Room";
import type { Theater } from "@/types/Theater";

export interface RoomFormValues {
  theaterId: number;
  name: string;
  rowCount: number;
  seatsPerRow: number;
}

interface RoomFormModalProps {
  open: boolean;
  isEditing: boolean;
  saving: boolean;
  form: FormInstance<RoomFormValues>;
  theaters: Theater[];
  onOk: () => void;
  onCancel: () => void;
}

const RoomFormModal: React.FC<RoomFormModalProps> = ({
  open,
  isEditing,
  saving,
  form,
  theaters,
  onOk,
  onCancel,
}) => {
  const rowCount = Form.useWatch("rowCount", form) ?? 0;
  const seatsPerRow = Form.useWatch("seatsPerRow", form) ?? 0;

  return (
    <Modal
      title={isEditing ? "Sửa phòng chiếu" : "Tạo phòng chiếu"}
      open={open}
      onCancel={onCancel}
      onOk={onOk}
      okText={isEditing ? "Lưu" : "Tạo"}
      confirmLoading={saving}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ rowCount: 5, seatsPerRow: 10 }}
      >
        <Form.Item
          name="theaterId"
          label="Rạp"
          rules={[{ required: true, message: "Vui lòng chọn rạp" }]}
        >
          <Select<number>
            placeholder="Chọn rạp"
            disabled={isEditing}
            showSearch
            optionFilterProp="label"
            options={theaters.map((t) => ({
              value: t.id,
              label: t.location ? `${t.name} — ${t.location}` : t.name,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="name"
          label="Tên phòng"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "Vui lòng nhập tên phòng",
            },
            { max: 100, message: "Tên phòng tối đa 100 ký tự" },
          ]}
        >
          <Input placeholder="Ví dụ: Phòng 1" />
        </Form.Item>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="rowCount"
              label="Số hàng ghế"
              rules={[{ required: true, message: "Vui lòng nhập số hàng ghế" }]}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={1}
                max={MAX_ROOM_ROWS}
                precision={0}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="seatsPerRow"
              label="Số ghế mỗi hàng"
              rules={[
                { required: true, message: "Vui lòng nhập số ghế mỗi hàng" },
              ]}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={1}
                max={MAX_SEATS_PER_ROW}
                precision={0}
              />
            </Form.Item>
          </Col>
        </Row>

        <Typography.Text strong>
          Tổng số ghế: {rowCount * seatsPerRow}
        </Typography.Text>

        {isEditing && (
          <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
            Thay đổi số ghế chỉ áp dụng cho các suất chiếu tạo sau này.
          </Typography.Paragraph>
        )}
      </Form>
    </Modal>
  );
};

export default RoomFormModal;

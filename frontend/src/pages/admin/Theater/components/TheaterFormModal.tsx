import { Modal, Form, Input } from "antd";
import type { FormInstance } from "antd";
import type { Theater } from "@/types/Theater";

interface TheaterFormModalProps {
  open: boolean;
  isEditing: boolean;
  form: FormInstance<Theater>;
  saving: boolean;
  onOk: () => void;
  onCancel: () => void;
}

const TheaterFormModal: React.FC<TheaterFormModalProps> = ({
  open,
  isEditing,
  form,
  saving,
  onOk,
  onCancel,
}) => (
  <Modal
    title={isEditing ? "Sửa Rạp" : "Tạo Rạp mới"}
    open={open}
    onCancel={onCancel}
    width={700}
    okText={isEditing ? "Lưu" : "Tạo"}
    onOk={onOk}
    confirmLoading={saving}
    destroyOnHidden
  >
    <Form form={form} layout="vertical">
      <Form.Item
        name="name"
        label="Tên rạp"
        rules={[{ required: true, message: "Vui lòng nhập tên rạp" }]}
      >
        <Input placeholder="" />
      </Form.Item>

      <Form.Item
        name="location"
        label="Địa điểm"
        rules={[{ required: true, message: "Vui lòng nhập địa điểm" }]}
      >
        <Input placeholder="" />
      </Form.Item>
    </Form>
  </Modal>
);

export default TheaterFormModal;

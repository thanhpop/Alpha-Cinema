import { Modal, Form, Input, Select, Switch } from "antd";
import type { FormInstance } from "antd";
import QuillEditor from "@/components/QuillEditor";
import ImagePreview from "@/components/ImagePreview";

const { TextArea } = Input;

interface ArticleFormModalProps {
  open: boolean;
  isEditing: boolean;
  form: FormInstance;
  content: string;
  onContentChange: (value: string) => void;
  saving: boolean;
  onOk: () => void;
  onCancel: () => void;
}

const ArticleFormModal: React.FC<ArticleFormModalProps> = ({
  open,
  isEditing,
  form,
  content,
  onContentChange,
  saving,
  onOk,
  onCancel,
}) => {
  const imageUrl = Form.useWatch("imageUrl", form);

  return (
    <Modal
      open={open}
      title={isEditing ? "Sửa bài viết" : "Thêm bài viết"}
      width={900}
      onCancel={onCancel}
      onOk={onOk}
      okText="Lưu"
      confirmLoading={saving}
    >
      <Form layout="vertical" form={form}>
        <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="summary" label="Tóm tắt" rules={[{ required: true }]}>
          <TextArea rows={3} showCount maxLength={300} />
        </Form.Item>

        <Form.Item
          name="imageUrl"
          label="Ảnh đại diện"
          rules={[{ required: true }]}
        >
          <Input placeholder="https://..." />
        </Form.Item>

        <Form.Item label="Xem trước">
          <ImagePreview url={imageUrl} />
        </Form.Item>

        <Form.Item name="category" label="Danh mục" rules={[{ required: true }]}>
          <Select
            options={[
              { label: "Điện ảnh", value: "Movie" },
              { label: "Khuyến mãi", value: "Promotion" },
            ]}
          />
        </Form.Item>

        <Form.Item name="isActive" label="Trạng thái" valuePropName="checked">
          <Switch />
        </Form.Item>

        <Form.Item label="Nội dung bài viết">
          <QuillEditor value={content} onChange={onContentChange} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ArticleFormModal;

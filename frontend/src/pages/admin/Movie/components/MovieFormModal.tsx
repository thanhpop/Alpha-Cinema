import {
  Modal,
  Form,
  Row,
  Col,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
} from "antd";
import type { FormInstance } from "antd";
import { AGE_RATINGS, AGE_RATING_INFO } from "@/utils/ageRating";

const { Option } = Select;

interface MovieFormModalProps {
  open: boolean;
  isEditing: boolean;
  form: FormInstance;
  saving: boolean;
  onOk: () => void;
  onCancel: () => void;
  onOpenApiSearch: () => void;
}

const MovieFormModal: React.FC<MovieFormModalProps> = ({
  open,
  isEditing,
  form,
  saving,
  onOk,
  onCancel,
  onOpenApiSearch,
}) => (
  <Modal
    title={isEditing ? "Sửa Phim" : "Thêm Phim mới"}
    open={open}
    onCancel={onCancel}
    width={900}
    okText={isEditing ? "Lưu" : "Thêm"}
    onOk={onOk}
    confirmLoading={saving}
  >
    <Form form={form} layout="vertical">
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item shouldUpdate noStyle>
            {() => {
              const src = form.getFieldValue("poster");
              return (
                <div className="w-full aspect-[2/3] bg-[#f5f5f5] rounded-lg overflow-hidden">
                  <img src={src} className="w-full h-full object-cover block" />
                </div>
              );
            }}
          </Form.Item>
          <div className="mt-14" />
          <Form.Item label="Poster (URL)" name="poster">
            <Input placeholder="URL ảnh poster " />
          </Form.Item>
        </Col>
        <Col span={16}>
          <Form.Item>
            <Button type="primary" block onClick={onOpenApiSearch}>
              Tìm phim từ API
            </Button>
          </Form.Item>

          <Form.Item
            label="Tên phim"
            name="title"
            rules={[{ required: true, message: "Vui lòng nhập tên phim" }]}
          >
            <Input placeholder="Nhập tên phim" />
          </Form.Item>
          <Form.Item
            label="Mô tả"
            name="overview"
            rules={[{ required: true, message: "Vui lòng nhập mô tả" }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                label="Thời lượng (phút)"
                name="duration"
                rules={[
                  { required: true, message: "Vui lòng nhập thời lượng" },
                ]}
              >
                <InputNumber className="!w-full" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Ngôn ngữ"
                name="language"
                rules={[{ required: true, message: "Vui lòng nhập ngôn ngữ" }]}
              >
                <Select placeholder="Chọn ngôn ngữ">
                  <Option value="Tiếng Anh">Tiếng Anh</Option>
                  <Option value="Tiếng Việt">Tiếng Việt</Option>
                  <Option value="Tiếng Nhật">Tiếng Nhật</Option>
                  <Option value="Tiếng Hàn">Tiếng Hàn</Option>
                  <Option value="Tiếng Trung">Tiếng Trung</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Thể loại"
            name="genres"
            rules={[{ required: true, message: "Vui lòng nhập thể loại" }]}
          >
            <Select
              mode="tags"
              className="!w-full"
              placeholder="Thêm hoặc chọn thể loại"
            />
          </Form.Item>

          <Form.Item
            label="Nhãn độ tuổi"
            name="ageRating"
            rules={[{ required: true, message: "Vui lòng chọn nhãn độ tuổi" }]}
          >
            <Select placeholder="Chọn nhãn độ tuổi">
              {AGE_RATINGS.map((r) => (
                <Option key={r} value={r}>
                  {r} – {AGE_RATING_INFO[r].description}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Ngày khởi chiếu"
                name="releaseDate"
                rules={[
                  {
                    required: true,
                    message: "Vui lòng chọn ngày khởi chiếu",
                  },
                ]}
              >
                <DatePicker
                  className="!w-full"
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Ngày kết thúc" name="endDate">
                <DatePicker
                  className="!w-full"
                  format="DD/MM/YYYY"
                  placeholder="Không bắt buộc"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="IMDB ID" name="imdbId">
                <Input placeholder="Ví dụ: tt15398776" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="TMDB Film ID" name="filmId">
                <Input placeholder="Ví dụ: 872585" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            label="Trailer (YouTube URL)"
            name="trailer"
            rules={[
              {
                type: "url",
                message: "Trailer phải là URL hợp lệ",
              },
            ]}
          >
            <Input placeholder="https://www.youtube.com/watch?v=..." />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  </Modal>
);

export default MovieFormModal;

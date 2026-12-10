import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";

interface AddButtonProps {
  children: React.ReactNode;
  onClick: () => void;
}

// Nút "Thêm" dùng chung cho các trang admin để cùng kích thước
const AddButton: React.FC<AddButtonProps> = ({ children, onClick }) => (
  <Button
    type="primary"
    icon={<PlusOutlined />}
    onClick={onClick}
    className="!min-w-[160px]"
  >
    {children}
  </Button>
);

export default AddButton;

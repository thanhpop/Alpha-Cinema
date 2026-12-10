import { Button, Popconfirm, Space } from "antd";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";

interface TableActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void | Promise<void>;
  deleteTitle?: string;
  deleteDisabled?: boolean;
  editDisabled?: boolean;
}

const TableActions: React.FC<TableActionsProps> = ({
  onView,
  onEdit,
  onDelete,
  deleteTitle = "Xác nhận xóa?",
  deleteDisabled,
  editDisabled,
}) => (
  <Space size="small">
    {onView && (
      <Button
        type="text"
        icon={<EyeOutlined className="!text-[18px]" />}
        className="!text-[#03599d]"
        onClick={onView}
      />
    )}
    {onEdit && (
      <Button
        type="text"
        icon={<EditOutlined className="!text-[18px]" />}
        style={editDisabled ? undefined : { color: "#52c41a" }}
        disabled={editDisabled}
        onClick={onEdit}
      />
    )}
    {onDelete && (
      <Popconfirm
        title={deleteTitle}
        onConfirm={onDelete}
        okText="Xóa"
        cancelText="Hủy"
        disabled={deleteDisabled}
      >
        <Button
          type="text"
          danger
          disabled={deleteDisabled}
          icon={<DeleteOutlined className="!text-[18px]" />}
        />
      </Popconfirm>
    )}
  </Space>
);

export default TableActions;

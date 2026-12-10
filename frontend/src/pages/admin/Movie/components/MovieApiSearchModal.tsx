import { Modal, Space, Input, List, Avatar } from "antd";
import type { ApiMovie } from "@/types/Movie";

interface MovieApiSearchModalProps {
  open: boolean;
  results: ApiMovie[];
  onSearch: (value: string) => void;
  onSelect: (item: ApiMovie) => void;
  onClose: () => void;
}

const MovieApiSearchModal: React.FC<MovieApiSearchModalProps> = ({
  open,
  results,
  onSearch,
  onSelect,
  onClose,
}) => (
  <Modal title="Tìm phim từ API" open={open} footer={null} onCancel={onClose}>
    <Space direction="vertical" className="!w-full">
      <Input.Search
        placeholder="Nhập tên phim API"
        allowClear
        enterButton="Tìm"
        onSearch={onSearch}
        className="!w-full"
      />
      <List
        bordered
        dataSource={results}
        renderItem={(item) => (
          <List.Item
            onClick={() => onSelect(item)}
            className="!cursor-pointer"
          >
            <List.Item.Meta
              avatar={<Avatar shape="square" size={100} src={item.Poster} />}
              title={<span className="font-medium">{item.Title}</span>}
              description={
                <span className="text-[12px] text-[#888]">{item.Year}</span>
              }
            />
          </List.Item>
        )}
        className="!max-h-[400px] !overflow-y-auto"
      />
    </Space>
  </Modal>
);

export default MovieApiSearchModal;

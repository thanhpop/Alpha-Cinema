import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Table,
  Input,
  Select,
  Space,
  Form,
  Row,
  Col,
  Typography,
  message,
  Spin,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import AddButton from "@/components/AddButton";
import TableActions from "@/components/TableActions";
import roomService, { type RoomFilters } from "@/services/roomService";
import theaterService from "@/services/theaterService";
import { usePagedList } from "@/hooks/usePagedList";
import type { Room } from "@/types/Room";
import type { Theater } from "@/types/Theater";
import { getErrorMessage } from "@/utils/getErrorMessage";
import RoomFormModal, {
  type RoomFormValues,
} from "@/pages/admin/Room/components/RoomFormModal";
import RoomSeatsModal from "@/pages/admin/Room/components/RoomSeatsModal";

const { Title } = Typography;

const AdminRoomPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const theaterId = Number(searchParams.get("theaterId")) || undefined;

  const {
    items: rooms,
    loading,
    setFilters,
    reload,
    pagination,
  } = usePagedList<Room, RoomFilters>(roomService.getPaged, {
    initialFilters: { search: "", theaterId },
    onError: (err) =>
      message.error(getErrorMessage(err, "Không thể tải danh sách phòng chiếu")),
  });

  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [viewingRoom, setViewingRoom] = useState<Room | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<RoomFormValues>();

  useEffect(() => {
    setFilters({ theaterId });
  }, [theaterId, setFilters]);

  useEffect(() => {
    theaterService
      .getTheaters()
      .then(setTheaters)
      .catch((err) =>
        message.error(getErrorMessage(err, "Không thể tải danh sách rạp")),
      );
  }, []);

  const changeTheaterFilter = (id?: number) => {
    setSearchParams(id ? { theaterId: String(id) } : {}, { replace: true });
  };

  const openAddModal = () => {
    form.resetFields();
    if (theaterId) form.setFieldsValue({ theaterId });
    setEditing(null);
    setIsFormVisible(true);
  };

  const openEditModal = (record: Room) => {
    form.setFieldsValue({
      theaterId: record.theaterId,
      name: record.name,
      rowCount: record.rowCount,
      seatsPerRow: record.seatsPerRow,
    });
    setEditing(record);
    setIsFormVisible(true);
  };

  const closeModal = () => {
    form.resetFields();
    setEditing(null);
    setIsFormVisible(false);
  };

  const handleSave = async () => {
    let values: RoomFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    const payload = {
      theaterId: Number(values.theaterId),
      name: values.name.trim(),
      rowCount: Number(values.rowCount),
      seatsPerRow: Number(values.seatsPerRow),
    };

    setSaving(true);
    try {
      if (editing) {
        await roomService.updateRoom(editing.id, payload);
        message.success("Cập nhật phòng chiếu thành công");
      } else {
        await roomService.createRoom(payload);
        message.success("Tạo phòng chiếu thành công");
      }
      closeModal();
      reload();
    } catch (err) {
      message.error(getErrorMessage(err, "Lỗi khi lưu phòng chiếu"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record: Room) => {
    try {
      await roomService.deleteRoom(record.id);
      message.success("Xóa phòng chiếu thành công");
      reload();
    } catch (err) {
      message.error(getErrorMessage(err, "Xóa phòng chiếu thất bại"));
    }
  };

  const columns: ColumnsType<Room> = [
    { title: "Tên phòng", dataIndex: "name", key: "name" },
    { title: "Rạp", dataIndex: "theaterName", key: "theaterName" },
    {
      title: "Số hàng",
      dataIndex: "rowCount",
      key: "rowCount",
      align: "center",
      width: 110,
    },
    {
      title: "Ghế mỗi hàng",
      dataIndex: "seatsPerRow",
      key: "seatsPerRow",
      align: "center",
      width: 140,
    },
    {
      title: "Tổng ghế",
      dataIndex: "totalSeats",
      key: "totalSeats",
      align: "center",
      width: 110,
    },
    {
      title: "Suất chiếu",
      dataIndex: "showtimeCount",
      key: "showtimeCount",
      align: "center",
      width: 120,
    },
    {
      title: "Hành động",
      key: "action",
      width: 150,
      align: "center",
      render: (_, record) => (
        <TableActions
          onView={() => setViewingRoom(record)}
          onEdit={() => openEditModal(record)}
          onDelete={() => handleDelete(record)}
          deleteTitle={`Xóa phòng "${record.name}"?`}
        />
      ),
    },
  ];

  return (
    <>
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Title level={3}>Quản lý phòng chiếu</Title>

        <Row style={{ width: "100%" }} align="middle" gutter={12}>
          <Col>
            <Input.Search
              placeholder="Tìm kiếm theo tên phòng, tên rạp"
              allowClear
              onSearch={(v) => setFilters({ search: v })}
              enterButton
              style={{ width: 360, fontSize: 16 }}
            />
          </Col>
          <Col>
            <Select<number>
              placeholder="Tất cả rạp"
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: 240 }}
              value={theaterId}
              onChange={changeTheaterFilter}
              options={theaters.map((t) => ({ value: t.id, label: t.name }))}
            />
          </Col>
          <Col flex="auto" />
          <Col>
            <AddButton onClick={openAddModal}>Tạo phòng</AddButton>
          </Col>
        </Row>

        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={rooms}
            rowKey="id"
            pagination={pagination}
          />
        </Spin>
      </Space>

      <RoomFormModal
        open={isFormVisible}
        isEditing={!!editing}
        saving={saving}
        form={form}
        theaters={theaters}
        onOk={handleSave}
        onCancel={closeModal}
      />

      <RoomSeatsModal
        room={viewingRoom}
        onClose={() => setViewingRoom(null)}
      />
    </>
  );
};

export default AdminRoomPage;

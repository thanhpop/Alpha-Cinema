import React, { useState } from "react";
import {
  Table,
  Input,
  Space,
  Form,
  Row,
  Col,
  Typography,
  message,
  Spin,
} from "antd";
import { Link } from "react-router-dom";
import AddButton from "@/components/AddButton";
import TableActions from "@/components/TableActions";
import type { ColumnsType } from "antd/es/table";
import type { Theater, TheaterPayload } from "@/types/Theater";
import theaterService from "@/services/theaterService";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { usePagedList } from "@/hooks/usePagedList";
import TheaterFormModal from "@/pages/admin/Theater/components/TheaterFormModal";
import TheaterViewModal from "@/pages/admin/Theater/components/TheaterViewModal";

const { Title } = Typography;

const AdminTheaterPage: React.FC = () => {
  const {
    items: theaters,
    loading,
    setFilters,
    reload,
    pagination,
  } = usePagedList(theaterService.getPaged, {
    initialFilters: { search: "" },
    onError: (err) =>
      message.error(getErrorMessage(err, "Không thể tải danh sách rạp")),
  });

  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [editing, setEditing] = useState<Theater | null>(null);
  const [saving, setSaving] = useState(false);

  const [form] = Form.useForm<Theater>();
  const [viewForm] = Form.useForm<Theater>();

  const openAddModal = () => {
    form.resetFields();
    setEditing(null);
    setIsEditModalVisible(true);
  };

  const openEditModal = (record: Theater) => {
    form.setFieldsValue({
      id: record.id,
      name: record.name,
      location: record.location,
    });
    setEditing(record);
    setIsEditModalVisible(true);
  };

  const closeEditModal = () => {
    form.resetFields();
    setEditing(null);
    setIsEditModalVisible(false);
  };

  const openViewModal = (record: Theater) => {
    viewForm.setFieldsValue(record);
    setIsViewModalVisible(true);
  };

  const closeViewModal = () => {
    viewForm.resetFields();
    setIsViewModalVisible(false);
  };

  const handleSave = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values || saving) return;

    setSaving(true);
    try {
      const payload: TheaterPayload = {
        name: values.name,
        location: values.location,
      };

      if (editing && editing.id) {
        await theaterService.updateTheater(Number(editing.id), payload);
        message.success("Cập nhật rạp thành công");
      } else {
        await theaterService.createTheater(payload);
        message.success("Tạo rạp thành công");
      }
      closeEditModal();
      reload();
    } catch (err) {
      message.error(getErrorMessage(err, "Lỗi khi lưu rạp"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    try {
      await theaterService.deleteTheater(id);
      reload();
      message.success("Xóa rạp thành công");
    } catch (err) {
      message.error(getErrorMessage(err, "Xóa rạp thất bại"));
    }
  };

  const columns: ColumnsType<Theater> = [
    { title: "Tên rạp", dataIndex: "name", key: "name" },
    { title: "Địa điểm", dataIndex: "location", key: "location" },
    {
      title: "Phòng chiếu",
      key: "rooms",
      width: 150,
      render: (_, record) => (
        <Link to={`/admin/rooms?theaterId=${record.id}`}>
          {record.roomCount} phòng
        </Link>
      ),
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
      key: "capacity",
      width: 140,
      render: (v: number) => `${v} ghế`,
    },
    {
      title: "Hành động",
      key: "action",
      width: 150,
      align: "center",
      render: (_, record) => (
        <TableActions
          onView={() => openViewModal(record)}
          onEdit={() => openEditModal(record)}
          onDelete={() => handleDelete(record.id)}
          deleteTitle={`Xóa rạp "${record.name}"?`}
        />
      ),
    },
  ];

  return (
    <>
      <Space direction="vertical" className="!w-full" size="middle">
        <Title level={3}>Quản lý Rạp</Title>

        <Row className="!w-full" align="middle" gutter={12}>
          <Col>
            <Input.Search
              placeholder="Tìm kiếm theo tên, địa điểm"
              allowClear
              onSearch={(v) => setFilters({ search: v })}
              enterButton
              className="!w-[360px] !text-[16px]"
            />
          </Col>
          <Col flex="auto" />
          <Col>
            <AddButton onClick={openAddModal}>Tạo rạp</AddButton>
          </Col>
        </Row>

        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={theaters}
            rowKey="id"
            pagination={pagination}
          />
        </Spin>
      </Space>

      <TheaterFormModal
        open={isEditModalVisible}
        isEditing={!!editing}
        form={form}
        saving={saving}
        onOk={handleSave}
        onCancel={closeEditModal}
      />

      <TheaterViewModal
        open={isViewModalVisible}
        viewForm={viewForm}
        onClose={closeViewModal}
      />
    </>
  );
};

export default AdminTheaterPage;

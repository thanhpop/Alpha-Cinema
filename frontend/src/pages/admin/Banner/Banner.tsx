import { useState } from "react";
import { Table, Form, message } from "antd";

import AddButton from "@/components/AddButton";
import TableActions from "@/components/TableActions";
import type { ColumnsType } from "antd/es/table";
import type { Banner } from "@/types/Banner";
import { bannerService } from "@/services/bannerService";
import { usePagedList } from "@/hooks/usePagedList";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { Typography, Row, Col, Tag, Input } from "antd";
import BannerFormModal from "@/pages/admin/Banner/components/BannerFormModal";

export default function BannerPage() {
  const { Title } = Typography;
  const {
    items: banners,
    loading,
    reload: fetchBanners,
    pagination,
    setFilters,
  } = usePagedList(bannerService.getPaged, {
    initialFilters: { search: "" },
    onError: (err) => message.error(getErrorMessage(err, "Không tải được banner")),
  });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [bannerCount, setBannerCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const openModal = async (banner: Banner | null) => {
    setEditing(banner);
    if (banner) form.setFieldsValue(banner);
    else form.resetFields();

    try {
      const { totalItems } = await bannerService.getPaged({ page: 1, pageSize: 1 });
      setBannerCount(totalItems);
    } catch (err) {
      message.error(getErrorMessage(err, "Không tải được số lượng banner"));
    }
    setOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values || saving) return;

    setSaving(true);
    try {
      if (editing) {
        await bannerService.update(editing.id, values);
        message.success("Cập nhật banner thành công");
      } else {
        await bannerService.create(values);
        message.success("Thêm banner thành công");
      }

      setOpen(false);
      setEditing(null);
      form.resetFields();
      fetchBanners();
    } catch (err) {
      message.error(getErrorMessage(err, "Lưu banner thất bại"));
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<Banner> = [
    {
      title: "Thứ tự",
      dataIndex: "displayOrder",
      width: 90,
    },
    {
      title: "Tiêu đề",
      dataIndex: "title",
    },
    {
      title: "Hình ảnh",
      dataIndex: "imageUrl",
      render: (url) => (
        <img
          src={url}
          alt="banner"
          referrerPolicy="no-referrer"
          className="w-70 h-35 object-cover border border-[#e5e7eb]"
        />
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      align: "center",
      render: (isActive: boolean) =>
        isActive ? <Tag color="green">Hiện</Tag> : <Tag color="red">Ẩn</Tag>,
    },
    {
      title: "Hành động",
      width: 120,
      align: "center",
      render: (_, record) => (
        <TableActions
          onEdit={() => openModal(record)}
          onDelete={async () => {
            await bannerService.delete(record.id);
            message.success("Đã xóa banner");
            fetchBanners();
          }}
          deleteTitle="Xóa banner này?"
        />
      ),
    },
  ];

  return (
    <>
      <Title level={3}>Quản lý banner</Title>

      <Row justify="space-between" align="middle" gutter={12} className="!mb-4">
        <Col>
          <Input.Search
            placeholder="Tìm theo tiêu đề"
            allowClear
            enterButton
            onSearch={(v) => setFilters({ search: v })}
            className="!w-[360px] !text-[16px]"
          />
        </Col>

        <Col>
          <AddButton onClick={() => openModal(null)}>
            Thêm banner
          </AddButton>
        </Col>
      </Row>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={banners}
        loading={loading}
        pagination={pagination}
      />

      <BannerFormModal
        open={open}
        isEditing={!!editing}
        form={form}
        totalBanners={bannerCount}
        saving={saving}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

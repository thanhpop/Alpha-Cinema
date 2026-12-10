import { useState } from "react";
import {
  Table,
  Tag,
  message,
  Typography,
  Image,
  Form,
  Input,
} from "antd";
import AddButton from "@/components/AddButton";
import TableActions from "@/components/TableActions";
import type { ColumnsType } from "antd/es/table";
import { articleService } from "@/services/ArticleService";
import type { Article } from "@/types/Article";
import { usePagedList } from "@/hooks/usePagedList";
import { getErrorMessage } from "@/utils/getErrorMessage";
import ArticleFormModal from "@/pages/admin/Article/components/ArticleFormModal";

const { Title } = Typography;

export default function ArticleManagementPage() {
  const {
    items: data,
    loading,
    reload: fetchArticles,
    pagination,
    setFilters,
  } = usePagedList(articleService.getPaged, {
    initialFilters: { search: "" },
    onError: (err) =>
      message.error(getErrorMessage(err, "Không tải được danh sách bài viết")),
  });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  const [form] = Form.useForm();

  const openCreate = () => {
    setEditing(null);
    setContent("");
    form.resetFields();
    form.setFieldValue("isActive", true);
    setOpen(true);
  };

  const openEdit = (article: Article) => {
    setEditing(article);
    setContent(article.content);
    form.setFieldsValue(article);
    setOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values || saving) return;

    const payload = {
      ...values,
      content,
    };

    setSaving(true);
    try {
      if (editing) {
        await articleService.update(editing.id, payload);
        message.success("Cập nhật bài viết thành công");
      } else {
        await articleService.create(payload);
        message.success("Thêm bài viết thành công");
      }

      setOpen(false);
      fetchArticles();
    } catch (err) {
      message.error(getErrorMessage(err, "Lưu bài viết thất bại"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await articleService.delete(id);
      message.success("Xóa bài viết thành công");
      fetchArticles();
    } catch (err) {
      message.error(getErrorMessage(err, "Xóa bài viết thất bại"));
    }
  };

  const columns: ColumnsType<Article> = [
    {
      title: "Ảnh",
      dataIndex: "imageUrl",
      width: 120,
      render: (url) => (
        <Image
          src={url}
          width={100}
          height={60}
          className="!object-cover !rounded-[6px]"
        />
      ),
    },
    {
      title: "Tiêu đề",
      dataIndex: "title",
      ellipsis: true,
    },
    {
      title: "Tóm tắt",
      dataIndex: "summary",
      ellipsis: true,
    },
    {
      title: "Danh mục",
      dataIndex: "category",
      width: 140,
      render: (c) => (
        <Tag color={c === "Promotion" ? "red" : "blue"}>
          {c === "Promotion" ? "Khuyến mãi" : "Điện ảnh"}
        </Tag>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      width: 120,
      render: (v) => (v ? <Tag color="green">Hiển thị</Tag> : <Tag>Ẩn</Tag>),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      width: 160,
    },
    {
      title: "Hành động",
      width: 120,
      align: "center",
      render: (_, record) => (
        <TableActions
          onEdit={() => openEdit(record)}
          onDelete={() => handleDelete(record.id)}
          deleteTitle="Xóa bài viết?"
        />
      ),
    },
  ];

  return (
    <>
      <Title level={3}>Quản lý bài viết</Title>

      <div className="flex justify-between items-center gap-3 mb-4">
        <Input.Search
          placeholder="Tìm theo tiêu đề, tóm tắt"
          allowClear
          enterButton
          onSearch={(v) => setFilters({ search: v })}
          className="!w-[360px] !text-[16px]"
        />
        <AddButton onClick={openCreate}>Thêm bài viết</AddButton>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={pagination}
      />

      <ArticleFormModal
        open={open}
        isEditing={!!editing}
        form={form}
        content={content}
        onContentChange={setContent}
        saving={saving}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

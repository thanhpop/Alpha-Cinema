import React, { useState, useEffect } from "react";
import {
  Table,
  Input,
  Space,
  Form,
  Typography,
  message,
  Select,
  DatePicker,
  Button,
  Segmented,
  Progress,
  Tag,
  Tooltip,
} from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import AddButton from "@/components/AddButton";
import TableActions from "@/components/TableActions";
import AgeRatingBadge from "@/components/AgeRatingBadge";
import type { ColumnsType } from "antd/es/table";
import dayjs, { type Dayjs } from "dayjs";
import { movieService } from "@/services/movieService";
import { theaterService } from "@/services/theaterService";
import { roomService } from "@/services/roomService";
import type { Room } from "@/types/Room";
import type { Movie } from "@/types/Movie";
import type { Theater } from "@/types/Theater";

import {
  showtimeService,
  type Showtime,
  type ShowtimeFilters,
  type ShowtimeStatus,
} from "@/services/showtimeService";
import { usePagedList } from "@/hooks/usePagedList";
import ShowtimeFormModal from "@/pages/admin/Showtime/components/ShowtimeFormModal";
import { getErrorMessage } from "@/utils/getErrorMessage";

const { Title, Text } = Typography;

const ISO_DATE = "YYYY-MM-DD";

const POSTER_FALLBACK =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='60'><rect width='100%' height='100%' fill='%23e6e6e6'/></svg>";

const STATUS_OPTIONS: { label: string; value: ShowtimeStatus | "all" }[] = [
  { label: "Tất cả", value: "all" },
  { label: "Sắp chiếu", value: "upcoming" },
  { label: "Đã chiếu", value: "past" },
];

const AdminShowtimeHookPage: React.FC = () => {
  const { items, loading, filters, setFilters, reload, pagination } =
    usePagedList<Showtime, ShowtimeFilters>(showtimeService.getPaged, {
      initialFilters: { search: "", date: dayjs().format(ISO_DATE) },
      onError: (err) => {
        console.error(err);
        message.error("Lỗi tải dữ liệu");
      },
    });
  const [saving, setSaving] = useState(false);

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editing, setEditing] = useState<Showtime | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form] = Form.useForm();

  // Danh sách đầy đủ phim / rạp / phòng cho dropdown và hiển thị tên, poster
  useEffect(() => {
    let mounted = true;

    Promise.all([
      movieService.getMovies(),
      theaterService.getTheaters(),
      roomService.getRooms(),
    ])
      .then(([m, t, r]) => {
        if (!mounted) return;
        setMovies(m);
        setTheaters(t);
        setRooms(r);
      })
      .catch((err) => {
        console.error(err);
        message.error("Lỗi tải danh sách phim / rạp / phòng chiếu");
      });

    return () => {
      mounted = false;
    };
  }, []);

  const selectedDate = filters.date ? dayjs(filters.date, ISO_DATE) : null;

  const changeDate = (d: Dayjs | null) =>
    setFilters({ date: d ? d.format(ISO_DATE) : undefined });

  const openAddModal = () => {
    form.resetFields();
    setEditing(null);
    form.setFieldsValue({
      price: 0,
      theaterId: filters.theaterId,
      movieId: filters.movieId,
      showDate: selectedDate,
    });
    setIsEditModalVisible(true);
  };

  const openEditModal = (record: Showtime) => {
    setEditing(record);
    form.setFieldsValue({
      movieId: record.movieId,
      theaterId: record.theaterId,
      roomId: record.roomId,
      showDate: dayjs(record.showDateIso, ISO_DATE),
      showTime: dayjs(record.showTime, "HH:mm"),
      price: record.price,
    });
    setIsEditModalVisible(true);
  };

  const closeEditModal = () => {
    form.resetFields();
    setEditing(null);
    setIsEditModalVisible(false);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        movieId: Number(values.movieId),
        roomId: Number(values.roomId),
        showDate: dayjs(values.showDate).format(ISO_DATE),
        showTime: dayjs(values.showTime).format("HH:mm"),
        price: Number(values.price),
      };

      setSaving(true);

      if (editing) {
        await showtimeService.update(editing.id!, payload);
        message.success("Cập nhật thành công");
      } else {
        await showtimeService.create(payload);
        message.success("Tạo lịch chiếu thành công");
      }

      closeEditModal();
      reload();
    } catch (err) {
      console.error(err);
      message.error(getErrorMessage(err, "Lỗi khi lưu"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    try {
      await showtimeService.delete(id);
      message.success("Xóa thành công");
      reload();
    } catch (err) {
      message.error(getErrorMessage(err, "Lỗi xóa lịch chiếu"));
    }
  };

  const columns: ColumnsType<Showtime> = [
    {
      title: "Phim",
      key: "movie",
      render: (_, r) => {
        const movie = movies.find((m) => m.id === r.movieId);
        return (
          <Space size={12}>
            <img
              src={movie?.poster || POSTER_FALLBACK}
              alt={movie?.title ?? "poster"}
              style={{
                width: 40,
                height: 60,
                objectFit: "cover",
                borderRadius: 4,
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = POSTER_FALLBACK;
              }}
            />
            <Space direction="vertical" size={4}>
              <Text strong>{movie?.title ?? `#${r.movieId}`}</Text>
              <Space size={6}>
                <AgeRatingBadge rating={movie?.ageRating} />
                {movie?.duration ? (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {movie.duration} phút
                  </Text>
                ) : null}
              </Space>
            </Space>
          </Space>
        );
      },
    },
    {
      title: "Rạp · Phòng",
      key: "place",
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text>{theaters.find((t) => t.id === r.theaterId)?.name ?? "—"}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.roomName}
          </Text>
        </Space>
      ),
    },
    {
      title: "Thời gian",
      key: "time",
      width: 170,
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text strong>
            {r.showTime}
            {r.endTime ? ` – ${r.endTime}` : ""}
          </Text>
          <Space size={6}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {r.showDate}
            </Text>
            {r.isPast && (
              <Tag style={{ marginInlineEnd: 0, fontSize: 11 }}>Đã chiếu</Tag>
            )}
          </Space>
        </Space>
      ),
    },
    {
      title: "Giá",
      dataIndex: "price",
      align: "right",
      width: 110,
      render: (v: number) => `${v.toLocaleString("vi-VN")} ₫`,
    },
    {
      title: "Đã bán",
      key: "sold",
      width: 160,
      render: (_, r) => {
        const total = r.totalSeats || 0;
        const sold = Math.max(0, total - (r.availableSeats || 0));
        const percent = total ? Math.round((sold / total) * 100) : 0;
        return (
          <Tooltip title={`${sold} / ${total} ghế · ${percent}%`}>
            <div>
              <Text style={{ fontSize: 12 }}>
                {sold} / {total}
              </Text>
              <Progress
                percent={percent}
                size="small"
                showInfo={false}
                style={{ margin: 0 }}
              />
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "Hành động",
      width: 110,
      align: "center",
      render: (_, r) => {
        const hasTickets = r.availableSeats < r.totalSeats;
        return (
          <TableActions
            onEdit={() => openEditModal(r)}
            editDisabled={r.isPast}
            onDelete={() => handleDelete(r.id)}
            deleteDisabled={hasTickets}
            deleteTitle="Xóa lịch chiếu?"
          />
        );
      },
    },
  ];

  return (
    <>
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Title level={3} style={{ margin: 0 }}>
          Quản lý lịch chiếu
        </Title>

        <div className="flex flex-wrap items-center gap-3">
          <Space.Compact>
            <Button
              icon={<LeftOutlined />}
              disabled={!selectedDate}
              onClick={() => changeDate(selectedDate!.subtract(1, "day"))}
            />
            <DatePicker
              value={selectedDate}
              onChange={changeDate}
              format="DD/MM/YYYY"
              placeholder="Tất cả các ngày"
              style={{ width: 170 }}
            />
            <Button
              icon={<RightOutlined />}
              disabled={!selectedDate}
              onClick={() => changeDate(selectedDate!.add(1, "day"))}
            />
          </Space.Compact>
          <Button
            onClick={() => changeDate(dayjs())}
            disabled={selectedDate?.isSame(dayjs(), "day")}
          >
            Hôm nay
          </Button>

          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Tất cả rạp"
            style={{ width: 200 }}
            value={filters.theaterId}
            onChange={(v) => setFilters({ theaterId: v })}
            options={theaters.map((t) => ({ value: t.id, label: t.name }))}
          />

          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Tất cả phim"
            style={{ width: 220 }}
            value={filters.movieId}
            onChange={(v) => setFilters({ movieId: v })}
            options={movies.map((m) => ({ value: m.id, label: m.title }))}
          />

          <Segmented
            options={STATUS_OPTIONS}
            value={filters.status ?? "all"}
            onChange={(v) =>
              setFilters({
                status: v === "all" ? undefined : (v as ShowtimeStatus),
              })
            }
          />

          <Input.Search
            placeholder="Tìm phim, rạp, phòng"
            allowClear
            onSearch={(v) => setFilters({ search: v })}
            style={{ width: 240 }}
          />

          <div className="ml-auto">
            <AddButton onClick={openAddModal}>Tạo lịch chiếu</AddButton>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={items}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          rowClassName={(r) => (r.isPast ? "opacity-60" : "")}
          locale={{
            emptyText: selectedDate
              ? `Không có suất chiếu nào ngày ${selectedDate.format("DD/MM/YYYY")}`
              : "Không có suất chiếu nào",
          }}
        />
      </Space>

      <ShowtimeFormModal
        open={isEditModalVisible}
        editingId={editing?.id}
        saving={saving}
        form={form}
        movies={movies}
        theaters={theaters}
        rooms={rooms}
        onOk={handleSave}
        onCancel={closeEditModal}
      />
    </>
  );
};

export default AdminShowtimeHookPage;

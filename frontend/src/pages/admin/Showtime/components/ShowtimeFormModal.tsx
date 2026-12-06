import { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Select,
  Space,
  Row,
  Col,
  DatePicker,
  TimePicker,
  InputNumber,
  Alert,
  Tag,
  Typography,
  Spin,
} from "antd";
import type { FormInstance } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import type { Movie } from "@/types/Movie";
import type { Theater } from "@/types/Theater";
import type { Room } from "@/types/Room";
import { showtimeService, type Showtime } from "@/services/showtimeService";

const { Text } = Typography;

// Khớp với CleaningMinutes ở ShowtimeService (backend)
const CLEANING_MINUTES = 15;

const POSTER_FALLBACK =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='48'><rect width='100%' height='100%' fill='%23e6e6e6'/></svg>";

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const formatMinutes = (total: number) => {
  const m = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

interface BusySlot {
  id: number;
  title: string;
  start: number;
  end: number;
  freeFrom: number;
}

interface ShowtimeFormModalProps {
  open: boolean;
  editingId?: number;
  saving: boolean;
  form: FormInstance;
  movies: Movie[];
  theaters: Theater[];
  rooms: Room[];
  onOk: () => void;
  onCancel: () => void;
}

const ShowtimeFormModal: React.FC<ShowtimeFormModalProps> = ({
  open,
  editingId,
  saving,
  form,
  movies,
  theaters,
  rooms,
  onOk,
  onCancel,
}) => {
  const isEditing = editingId !== undefined;
  const theaterId = Form.useWatch("theaterId", form);
  const roomId = Form.useWatch("roomId", form);
  const movieId = Form.useWatch("movieId", form);
  const showDate: Dayjs | undefined = Form.useWatch("showDate", form);
  const showTime: Dayjs | undefined = Form.useWatch("showTime", form);

  const theaterRooms = rooms.filter((r) => r.theaterId === theaterId);
  const dateIso = showDate ? dayjs(showDate).format("YYYY-MM-DD") : undefined;

  const [dayShowtimes, setDayShowtimes] = useState<Showtime[]>([]);
  const [loadingDay, setLoadingDay] = useState(false);

  useEffect(() => {
    setDayShowtimes([]);
    if (!open || !roomId || !dateIso) return;

    let cancelled = false;
    setLoadingDay(true);
    showtimeService
      .getRoomDay(roomId, dateIso)
      .then((list) => {
        if (!cancelled) setDayShowtimes(list);
      })
      .catch(() => {
        if (!cancelled) setDayShowtimes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingDay(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, roomId, dateIso]);

  const busySlots: BusySlot[] = dayShowtimes
    .filter((s) => s.id !== editingId)
    .map((s) => {
      const start = toMinutes(s.showTime);
      const movie = movies.find((m) => m.id === s.movieId);
      let end = s.endTime ? toMinutes(s.endTime) : start + (movie?.duration ?? 0);
      if (end < start) end += 1440;
      return {
        id: s.id,
        title: movie?.title ?? `#${s.movieId}`,
        start,
        end,
        freeFrom: end + CLEANING_MINUTES,
      };
    });

  const selectedMovie = movies.find((m) => m.id === movieId);
  const newStart = showTime ? showTime.hour() * 60 + showTime.minute() : undefined;
  const newEnd =
    newStart !== undefined && selectedMovie
      ? newStart + selectedMovie.duration
      : undefined;

  const conflicts =
    newStart !== undefined && newEnd !== undefined
      ? busySlots.filter(
          (b) => newStart < b.freeFrom && b.start < newEnd + CLEANING_MINUTES,
        )
      : [];

  return (
    <Modal
      title={isEditing ? "Sửa lịch chiếu" : "Tạo lịch chiếu"}
      open={open}
      onCancel={onCancel}
      onOk={onOk}
      okText="Lưu"
      cancelText="Hủy"
      confirmLoading={saving}
      width={720}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="movieId"
          label="Phim"
          rules={[{ required: true, message: "Vui lòng chọn phim" }]}
        >
          <Select
            placeholder="Chọn phim"
            optionLabelProp="label"
            showSearch
            filterOption={(input, option) => {
              const title = option?.label?.toString().toLowerCase() ?? "";
              return title.includes(input.toLowerCase());
            }}
          >
            {movies.map((m) => (
              <Select.Option key={m.id} value={m.id} label={m.title}>
                <Space>
                  <img
                    src={m.poster || POSTER_FALLBACK}
                    alt={m.title}
                    style={{
                      width: 32,
                      height: 48,
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = POSTER_FALLBACK;
                    }}
                  />
                  <Space direction="vertical" size={0}>
                    <span>{m.title}</span>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {m.duration} phút
                    </Text>
                  </Space>
                </Space>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="theaterId"
              label="Rạp"
              rules={[{ required: true, message: "Vui lòng chọn rạp" }]}
            >
              <Select
                placeholder="Chọn rạp"
                showSearch
                optionFilterProp="label"
                onChange={() => form.setFieldValue("roomId", undefined)}
                options={theaters.map((t) => ({ value: t.id, label: t.name }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="roomId"
              label="Phòng chiếu"
              rules={[{ required: true, message: "Vui lòng chọn phòng chiếu" }]}
              extra={
                isEditing
                  ? "Chỉ đổi được phòng khi suất chiếu chưa có vé đặt."
                  : undefined
              }
            >
              <Select<number>
                placeholder={theaterId ? "Chọn phòng chiếu" : "Chọn rạp trước"}
                disabled={!theaterId}
                notFoundContent="Rạp chưa có phòng chiếu nào"
                options={theaterRooms.map((r) => ({
                  value: r.id,
                  label: `${r.name} — ${r.totalSeats} ghế`,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="showDate"
              label="Ngày chiếu"
              rules={[{ required: true, message: "Vui lòng chọn ngày chiếu" }]}
            >
              <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="showTime"
              label="Giờ chiếu"
              rules={[{ required: true, message: "Vui lòng chọn giờ chiếu" }]}
              extra={
                newStart !== undefined && newEnd !== undefined
                  ? `Kết thúc ${formatMinutes(newEnd)} · phòng trống lại từ ${formatMinutes(newEnd + CLEANING_MINUTES)}`
                  : undefined
              }
            >
              <TimePicker
                format="HH:mm"
                minuteStep={5}
                needConfirm={false}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        </Row>

        {roomId && dateIso && (
          <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <Text strong style={{ fontSize: 13 }}>
              Lịch của phòng trong ngày {dayjs(dateIso).format("DD/MM/YYYY")}
            </Text>
            <Spin spinning={loadingDay} size="small">
              <div className="mt-2 flex flex-wrap gap-2">
                {busySlots.length === 0 ? (
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {loadingDay ? "Đang tải..." : "Phòng còn trống cả ngày."}
                  </Text>
                ) : (
                  busySlots.map((b) => (
                    <Tag
                      key={b.id}
                      color={conflicts.some((c) => c.id === b.id) ? "red" : "blue"}
                      style={{ marginInlineEnd: 0 }}
                    >
                      {formatMinutes(b.start)}–{formatMinutes(b.end)} · {b.title}
                    </Tag>
                  ))
                )}
              </div>
            </Spin>
          </div>
        )}

        {conflicts.length > 0 && (
          <Alert
            type="error"
            showIcon
            className="mb-4"
            message={`Trùng với suất "${conflicts[0].title}" ${formatMinutes(conflicts[0].start)}–${formatMinutes(conflicts[0].end)}`}
            description={`Phòng chỉ trống lại từ ${formatMinutes(conflicts[0].freeFrom)} (đã tính ${CLEANING_MINUTES} phút dọn phòng).`}
          />
        )}

        <Form.Item
          name="price"
          label="Giá vé (VNĐ)"
          rules={[{ required: true, message: "Vui lòng nhập giá vé" }]}
        >
          <InputNumber<number>
            style={{ width: "100%" }}
            min={0}
            step={5000}
            formatter={(v) => `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
            parser={(v) => Number((v ?? "").replace(/\./g, ""))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ShowtimeFormModal;

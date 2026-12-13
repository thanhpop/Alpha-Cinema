import ErrorLayout from "./ErrorLayout";

type Props = {
  homeUrl?: string;
  label?: string;
};

export default function NotFoundPage({ homeUrl = "/", label = "Về trang chủ" }: Props) {
  return (
    <ErrorLayout
      code="404"
      title="Không tìm thấy trang"
      description="Suất chiếu này không có trong lịch. Đường dẫn có thể đã bị đổi, bị xoá hoặc nhập sai."
      homeUrl={homeUrl}
      homeLabel={label}
    />
  );
}

import { LockFilled } from "@ant-design/icons";
import ErrorLayout from "./ErrorLayout";

type Props = {
  homeUrl?: string;
  label?: string;
  message?: string;
};

export default function ForbiddenPage({
  homeUrl = "/",
  label = "Về trang chủ",
  message = "Tài khoản của bạn không có quyền vào khu vực này. Hãy đăng nhập bằng tài khoản phù hợp hoặc quay lại trang chủ.",
}: Props) {
  return (
    <ErrorLayout
      code="403"
      title="Không có quyền truy cập"
      description={message}
      badge={<LockFilled />}
      homeUrl={homeUrl}
      homeLabel={label}
    />
  );
}

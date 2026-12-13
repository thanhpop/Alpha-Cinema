import { useEffect, useState } from "react";
import { Spin } from "antd";
import { PictureOutlined, WarningOutlined } from "@ant-design/icons";

const DEBOUNCE_MS = 400;

type LoadResult = { url: string; ok: boolean };

type Props = { url?: string; errorHint?: string };

const ImagePreview: React.FC<Props> = ({ url, errorHint }) => {
  const [debouncedUrl, setDebouncedUrl] = useState(url?.trim() ?? "");
  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedUrl(url?.trim() ?? ""), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [url]);

  if (!debouncedUrl) {
    return (
      <div className="h-40 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 gap-1">
        <PictureOutlined className="!text-[28px]" />
        <span className="text-sm">Nhập link ảnh để xem trước</span>
      </div>
    );
  }

  const status = result?.url === debouncedUrl ? (result.ok ? "ok" : "error") : "loading";

  return (
    <div className="relative h-40 rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
      <img
        key={debouncedUrl}
        src={debouncedUrl}
        alt="Xem trước ảnh"
        referrerPolicy="no-referrer"
        onLoad={() => setResult({ url: debouncedUrl, ok: true })}
        onError={() => setResult({ url: debouncedUrl, ok: false })}
        className={`w-full h-full object-cover ${status === "ok" ? "" : "invisible"}`}
      />
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spin />
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-500 gap-1 px-4 text-center">
          <WarningOutlined className="!text-[28px]" />
          <span className="text-sm">
            Không tải được ảnh từ link này.{errorHint ? ` ${errorHint}` : ""}
          </span>
        </div>
      )}
    </div>
  );
};

export default ImagePreview;

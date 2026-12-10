type Props = {
  homeUrl?: string;
  label?: string;
};

export default function NotFoundPage({
  homeUrl = "/",
  label = "Về trang chủ",
}: Props) {
  const goHome = () => {
    window.location.href = homeUrl;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
      <div className="text-center p-6">
        <h1 className="text-[170px] m-0 text-[#1e293b]">404</h1>
        <p className="mt-2 mb-4 text-[18px]">Trang không tìm thấy</p>
        <button
          onClick={goHome}
          className="px-5 py-2.5 text-[16px] cursor-pointer bg-[#2563eb] text-white border-none rounded-md"
        >
          {label}
        </button>
      </div>
    </div>
  );
}

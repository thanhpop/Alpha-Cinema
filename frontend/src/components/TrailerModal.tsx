import React from "react";
import { Modal } from "antd";
import { CloseOutlined } from "@ant-design/icons";

const getEmbedUrl = (url?: string) => {
  if (!url) return "";
  const match = url.match(
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  );
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
  }
  return url;
};

interface TrailerModalProps {
  open: boolean;
  trailerUrl?: string;
  onClose: () => void;
}

const TrailerModal: React.FC<TrailerModalProps> = ({
  open,
  trailerUrl,
  onClose,
}) => (
  <Modal
    title={null}
    open={open}
    onCancel={onClose}
    footer={null}
    width={900}
    centered
    destroyOnHidden
    closeIcon={
      <CloseOutlined className="!text-white !text-[24px] !bg-[rgba(0,0,0,0.5)] !rounded-[50%] !p-2 !w-10 !h-10 !flex !items-center !justify-center" />
    }
    styles={{
      mask: { backgroundColor: "rgba(0, 0, 0, 0.7)" },
      body: { padding: 0, backgroundColor: "black" },
    }}
  >
    <div className="relative pb-[56.25%] h-0 overflow-hidden">
      <iframe
        title="Movie Trailer"
        className="absolute top-0 left-0 w-full h-full border-0"
        src={getEmbedUrl(trailerUrl)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  </Modal>
);

export default TrailerModal;

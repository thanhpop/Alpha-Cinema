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
      <CloseOutlined
        style={{
          color: "white",
          fontSize: "24px",
          backgroundColor: "rgba(0,0,0,0.5)",
          borderRadius: "50%",
          padding: "8px",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      />
    }
    styles={{
      mask: { backgroundColor: "rgba(0, 0, 0, 0.7)" },
      body: { padding: 0, backgroundColor: "black" },
    }}
  >
    <div
      style={{
        position: "relative",
        paddingBottom: "56.25%",
        height: 0,
        overflow: "hidden",
      }}
    >
      <iframe
        title="Movie Trailer"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: 0,
        }}
        src={getEmbedUrl(trailerUrl)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  </Modal>
);

export default TrailerModal;

import React from "react";
import { X } from "lucide-react";

interface NoticeProps {
  message: string;
  onDismiss: () => void;
}

const Notice: React.FC<NoticeProps> = ({ message, onDismiss }) => (
  <div className="tui-notice" role="alert">
    <p className="tui-notice-text">{message}</p>
    <button
      type="button"
      className="tui-btn tui-btn-icon"
      onClick={onDismiss}
      aria-label="Dismiss message"
    >
      <X size={14} />
    </button>
  </div>
);

export default Notice;

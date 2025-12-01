// src/components/common/Modal.jsx
import React, { useEffect } from "react";
import "../../pages/style/modal.css"; // nếu bạn muốn tách CSS riêng
export default function Modal({ title, onClose, width = 600, children }) {
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 9999,
  };

  const contentStyle = {
    background: "#1f2937",
    borderRadius: 10,
    width: "100%",
    maxWidth: width,
    maxHeight: "88vh",
    overflow: "auto",
    padding: 16,
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={contentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0, fontSize: 20 }}>{title}</h2>
          <button className="btn-danger" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}

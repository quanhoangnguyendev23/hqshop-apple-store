// src/pages/admin/sanpham/bienthe/BTHeader.jsx
import React from "react";

const BASE_URL = import.meta.env?.VITE_API_FILE_BASE || "http://localhost:5000";

export default function BTHeader({ sp, fmt }) {
  if (!sp) return null;

  return (
    <div className="admin-card">
      <div className="sp-header">
        {sp.HinhAnh && (
          <img
            src={`${BASE_URL}${sp.HinhAnh}`}
            alt={sp.TenSanPham}
            width="90"
            style={{ borderRadius: 8, marginRight: 16 }}
          />
        )}
        <div>
          <h2>{sp.TenSanPham}</h2>
          <p>{fmt.format(sp.Gia)} ₫</p>
          <p>{sp.TenDanhMuc}</p>
        </div>
      </div>
    </div>
  );
}

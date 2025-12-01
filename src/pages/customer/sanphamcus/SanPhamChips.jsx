// src/pages/customer/sanpham/SanPhamChips.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function SanPhamChips({
  catId,
  chips,
  selectedSeries,
  onPickSeries,
}) {
  const navigate = useNavigate();

  return (
    <>
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          margin: "8px 0 16px",
        }}
      >
        <button
          className="chip"
          onClick={() => navigate(`/so-sanh?cat=${catId || ""}`)}
          disabled={catId == null}
        >
          So sánh
        </button>
      </div>

      <div className="chip-bar">
        <button
          className={`chip ${!selectedSeries ? "active" : ""}`}
          onClick={() => onPickSeries("")}
        >
          <i className="fas fa-filter" style={{ marginRight: 6 }} />
          Tất cả
        </button>
        {chips.map((c) => (
          <button
            key={c.value}
            className={`chip ${
              selectedSeries === c.value ? "active" : ""
            }`}
            onClick={() => onPickSeries(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>
    </>
  );
}

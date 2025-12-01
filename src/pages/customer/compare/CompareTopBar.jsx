// src/pages/customer/compare/CompareTopBar.jsx
import React from "react";

export default function CompareTopBar({
  catId,
  catName,
  catList,
  pickedCount,
  onChangeCategory,
}) {
  return (
    <div className="cmp-topbar">
      <div className="cmp-title">
        <h1>So sánh sản phẩm</h1>
        {catName && <span className="cmp-pill">{catName}</span>}
        {pickedCount >= 2 && (
          <span className="cmp-pill">Đang so sánh {pickedCount} sản phẩm</span>
        )}
      </div>

      <div className="cmp-actions">
        <select
          value={catId || ""}
          onChange={onChangeCategory}
          className="cmp-category-select"
        >
          <option value="">Chọn danh mục...</option>
          {catList.map((c) => (
            <option key={c.MaDanhMuc} value={c.MaDanhMuc}>
              {c.TenDanhMuc}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn ghost"
          onClick={() =>
            navigator.clipboard?.writeText(window.location.href).catch(() => {})
          }
        >
          Chia sẻ
        </button>
      </div>
    </div>
  );
}

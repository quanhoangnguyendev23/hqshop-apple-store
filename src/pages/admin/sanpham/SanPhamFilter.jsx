import React from "react";

export default function SanPhamFilter({
  categoryFilter,
  onChange,
  categories,
}) {
  return (
    <div className="filter-section">
      <select
        value={categoryFilter}
        onChange={(e) => onChange && onChange(e.target.value)}
        className="category-filter"
      >
        <option value="all">Tất cả danh mục</option>
        {(categories || []).map((cat) => (
          <option key={cat.MaDanhMuc} value={cat.MaDanhMuc}>
            {cat.TenDanhMuc}
          </option>
        ))}
      </select>
    </div>
  );
}

import React from "react";
import SanPhamCard from "./SanPhamCard";

export default function SanPhamGrid({ list, flashMap, buildUrl }) {
  if (!list || list.length === 0)
    return <div className="empty">Không có sản phẩm nào.</div>;

  return (
    <div className="grid">
      {list.map((p) => (
        <SanPhamCard
          key={p.MaSanPham}
          p={p}
          flashMap={flashMap}
          buildUrl={buildUrl}
        />
      ))}
    </div>
  );
}

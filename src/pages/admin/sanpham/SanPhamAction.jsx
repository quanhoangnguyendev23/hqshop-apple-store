import React from "react";

export default function SanPhamAction({
  sp,
  selectedList,
  onSelectFlashSale,
  onEdit,
  onGoVariant,
  onGoSpec,
  onDelete,
}) {
  const isSelected = selectedList?.some(
    (p) => p.MaSanPham === sp.MaSanPham
  );

  return (
    <div className="action-panel">
      <button
        className="btn-success"
        onClick={(e) => {
          e.stopPropagation();
          onSelectFlashSale && onSelectFlashSale(sp);
        }}
      >
        {isSelected ? "Bỏ chọn Flash Sale" : "Chọn Flash Sale"}
      </button>

      <button
        className="btn-success"
        onClick={(e) => {
          e.stopPropagation();
          onEdit && onEdit(sp);
        }}
      >
        Sửa
      </button>

      <button
        className="btn-view"
        onClick={(e) => {
          e.stopPropagation();
          onGoVariant && onGoVariant(sp);
        }}
      >
        Biến thể
      </button>

      <button
        className="btn-info"
        onClick={(e) => {
          e.stopPropagation();
          onGoSpec && onGoSpec(sp);
        }}
      >
        ⚙️ Thông số
      </button>

      <button
        className="btn-danger"
        onClick={(e) => {
          e.stopPropagation();
          onDelete && onDelete(sp.MaSanPham);
        }}
      >
        Xóa
      </button>
    </div>
  );
}

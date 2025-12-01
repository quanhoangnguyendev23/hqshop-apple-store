// src/pages/admin/sanpham/SanPhamList.jsx

import React from "react";

export default function SanPhamList({
  items = [],              // <-- mặc định array
  selectedRow = null,      // <-- mặc định null
  selectedList = [],       // <-- mặc định array
  onSelectRow = () => {},  // <-- fallback tránh undefined
  onSelectFlashSale = () => {},
  onEdit = () => {},
  onGoVariant = () => {},
  onGoSpec = () => {},
  onDelete = () => {},
}) {
  return (
    <div className="admin-card">
      <div className="list-header">
        <h2>Danh sách SẢN PHẨM & PHỤ KIỆN ({items.length})</h2>
      </div>

      <table className="bang-sanpham">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Ảnh</th>
            <th>Tên</th>
            <th>Giá</th>
            <th>Danh mục</th>
            <th>Series</th>
            <th>Mô tả</th>
          </tr>
        </thead>

        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                Không có dữ liệu
              </td>
            </tr>
          ) : (
            items.map((sp) => (
              <React.Fragment key={sp.MaSanPham}>
                <tr
                  className={`${selectedRow === sp.MaSanPham ? "row-selected" : ""}`}
                  onClick={() => onSelectRow(sp.MaSanPham)}
                  style={{ cursor: "pointer" }}
                >
                  <td>#{sp.MaSanPham}</td>

                  <td>
                    {sp.HinhAnh ? (
                      <img
                        src={`http://localhost:5000${sp.HinhAnh}`}
                        alt={sp.TenSanPham}
                        width="60"
                        className="sp-img"
                      />
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>{sp.TenSanPham}</td>
                  <td>{Number(sp.Gia).toLocaleString()} ₫</td>
                  <td>{sp.TenDanhMuc || "—"}</td>
                  <td>{sp.TenSeries || "—"}</td>
                  <td>{sp.Mota || sp.MoTa || "—"}</td>
                </tr>

                {selectedRow === sp.MaSanPham && (
                  <tr className="row-action">
                    <td colSpan={7}>
                      <div className="action-panel">

                        <button
                          className="btn-success"
                          onClick={() => onSelectFlashSale(sp)}
                        >
                          {selectedList.some((p) => p.MaSanPham === sp.MaSanPham)
                            ? "Bỏ chọn Flash Sale"
                            : "Chọn Flash Sale"}
                        </button>

                        <button
                          className="btn-success"
                          onClick={() => onEdit(sp)}
                        >
                          Sửa
                        </button>

                        <button
                          className="btn-view"
                          onClick={() => onGoVariant(sp)}
                        >
                          Biến thể
                        </button>

                        <button
                          className="btn-info"
                          onClick={() => onGoSpec(sp)}
                        >
                          ⚙️ Thông số
                        </button>

                        <button
                          className="btn-danger"
                          onClick={() => onDelete(sp.MaSanPham)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

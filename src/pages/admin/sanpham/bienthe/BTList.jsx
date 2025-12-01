// src/pages/admin/sanpham/bienthe/BTList.jsx
import React from "react";

const BASE_URL = import.meta.env?.VITE_API_FILE_BASE || "http://localhost:5000";

export default function BTList({
  bienthe = [],
  selectedBT,
  setSelectedBT,
  loading,
  fmt,
  onOpenImageModal,
  onDelete,
}) {
  return (
    <div className="admin-card">
      <h3>
        Danh sách biến thể{" "}
        {loading && <small style={{ color: "#999" }}>(đang tải...)</small>}
      </h3>

      <table className="bang-quanly">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Hình ảnh</th>
            <th>Giá trị</th>
            <th>Giá bán</th>
            <th>Tồn kho</th>
          </tr>
        </thead>
        <tbody>
          {!bienthe.length ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", color: "#888" }}>
                {loading ? "Đang tải..." : "Chưa có biến thể nào."}
              </td>
            </tr>
          ) : (
            bienthe.map((bt) => (
              <React.Fragment key={bt.MaBienThe}>
                <tr
                  onClick={() =>
                    setSelectedBT(
                      selectedBT === bt.MaBienThe ? null : bt.MaBienThe
                    )
                  }
                  style={{ cursor: "pointer" }}
                >
                  <td>#{bt.MaBienThe}</td>
                  <td>
                    {bt.HinhAnh ? (
                      <img
                        src={`${BASE_URL}${bt.HinhAnh}`}
                        alt="Ảnh biến thể"
                        width="70"
                        height="70"
                        style={{
                          objectFit: "cover",
                          borderRadius: 8,
                          border: "1px solid #ddd",
                        }}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{bt.DanhSachGiaTri || "—"}</td>
                  <td>{fmt.format(bt.GiaBan)} ₫</td>
                  <td>{bt.SoLuongTon}</td>
                </tr>

                {selectedBT === bt.MaBienThe && (
                  <tr>
                    <td colSpan="5">
                      <div
                        className="action-panel"
                        style={{
                          padding: "10px",
                          display: "flex",
                          justifyContent: "center",
                          gap: 10,
                        }}
                      >
                        <button
                          className="btn-success"
                          onClick={() => onOpenImageModal(bt)}
                        >
                          Ảnh
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => onDelete(bt.MaBienThe)}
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

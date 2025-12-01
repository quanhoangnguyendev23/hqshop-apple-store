import React from "react";

export default function DanhMucTable({
  list,
  loading,
  selectedDM,
  setSelectedDM,
  onEdit,
  onDelete,
  onOpenSpec,
  onOpenSeries,
}) {
  const toggleRow = (dm) =>
    setSelectedDM((prev) => (prev === dm.MaDanhMuc ? null : dm.MaDanhMuc));

  return (
    <table className="bang-sanpham" style={{ marginTop: 8 }}>
      <thead>
        <tr>
          <th style={{ width: 80 }}>ID</th>
          <th style={{ width: 110 }}>Hình</th>
          <th>Tên danh mục</th>
        </tr>
      </thead>

      <tbody>
        {/* LOADING */}
        {loading ? (
          <tr>
            <td colSpan={3} style={{ textAlign: "center", padding: 12 }}>
              Đang tải…
            </td>
          </tr>
        ) : list.length === 0 ? (
          /* EMPTY LIST */
          <tr>
            <td colSpan={3} style={{ textAlign: "center", padding: 12 }}>
              Không có danh mục nào.
            </td>
          </tr>
        ) : (
          list.map((dm) => (
            <React.Fragment key={dm.MaDanhMuc}>
              {/* ROW CHÍNH */}
              <tr
                onClick={() => toggleRow(dm)}
                className={selectedDM === dm.MaDanhMuc ? "dm-selected" : ""}
                style={{ cursor: "pointer" }}
              >
                <td>#{dm.MaDanhMuc}</td>
                <td>
                  {dm.HinhAnhUrl ? (
                    <img
                      src={dm.HinhAnhUrl}
                      alt={dm.TenDanhMuc}
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  ) : (
                    <span className="spec-dim">(không có)</span>
                  )}
                </td>
                <td>{dm.TenDanhMuc}</td>
              </tr>

              {/* ROW MỞ RỘNG */}
              {selectedDM === dm.MaDanhMuc && (
                <tr className="dm-expand-row">
                  <td colSpan={3}>
                    <div className="dm-expand-box">
                      <button
                        className="btn-success"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSpec(dm);
                        }}
                      >
                        Thông số danh mục
                      </button>

                      <button
                        className="btn-primary"
                        style={{ marginLeft: 8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSeries(dm);
                        }}
                      >
                        Quản lý series
                      </button>

                      <button
                        className="btn-gray"
                        style={{ marginLeft: 8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(dm);
                        }}
                      >
                        Sửa danh mục
                      </button>

                      <button
                        className="btn-danger"
                        style={{ marginLeft: 8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(dm);
                        }}
                      >
                        Xoá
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
  );
}

// src/pages/customer/chitietsp/ChiTietTabs.jsx
import React from "react";
import DanhGia from "../danhgia";

export default function ChiTietTabs({
  activeTab,
  setActiveTab,
  isAccessory,
  hasSpecs,
  specGroups,
  data,
  FILE_BASE,
  selected,
  rvTotalInTab,
  setRvTotalInTab,
  renderSpecValue,
  DanhGiaComponent = DanhGia,
}) {
  return (
    <div className="chitiet-tabs">
      {/* ==== NÚT TAB ==== */}
      <div className="tab-buttons">
        <button
          className={activeTab === "mota" ? "active" : ""}
          onClick={() => setActiveTab("mota")}
        >
          Mô tả sản phẩm
        </button>

        {!isAccessory && hasSpecs && (
          <button
            className={activeTab === "thongso" ? "active" : ""}
            onClick={() => setActiveTab("thongso")}
          >
            Thông số kỹ thuật
          </button>
        )}

        {!isAccessory && (
          <button
            className={activeTab === "danhgia" ? "active" : ""}
            onClick={() => setActiveTab("danhgia")}
          >
            Đánh giá
            {rvTotalInTab > 0 ? ` (${rvTotalInTab})` : ""}
          </button>
        )}
      </div>

      {/* ==== NỘI DUNG TAB ==== */}
      <div className="tab-content">
        {/* --- TAB MÔ TẢ --- */}
        {activeTab === "mota" && (
          <>
            {Array.isArray(data.HinhAnhMoTa) && data.HinhAnhMoTa.length > 0 ? (
              <div className="mota-anh">
                {data.HinhAnhMoTa.map((img, i) => (
                  <img key={i} src={`${FILE_BASE}${img.DuongDan}`} alt="" />
                ))}
              </div>
            ) : (
              <div className="mota-text">
                {data.Mota ? (
                  <p>{data.Mota}</p>
                ) : (
                  <p style={{ color: "#888" }}>Không có mô tả.</p>
                )}
              </div>
            )}
          </>
        )}

        {/* --- TAB THÔNG SỐ --- */}
        {activeTab === "thongso" && hasSpecs && (
          <div className="thongso-groups">
            {specGroups.map(({ group, items }) =>
              items.length ? (
                <div className="thongso-group" key={group}>
                  <h3 className="thongso-group-title">{group}</h3>
                  <table className="thongso">
                    <tbody>
                      {items.map((s, i) => (
                        <tr key={group + i}>
                          <td className="thongso-key">{s.TenThongSo}</td>
                          <td className="thongso-val">
                            {renderSpecValue(s.GiaTri, s.DonVi)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null
            )}
          </div>
        )}

        {/* --- TAB ĐÁNH GIÁ --- */}
        {activeTab === "danhgia" && !isAccessory && (
          <div className="rv-wrap">
            {!selected?.MaBienThe ? (
              <p style={{ color: "#777" }}>
                Hãy chọn biến thể (màu/dung lượng/…) để xem &amp; gửi đánh giá.
              </p>
            ) : (
              <DanhGiaComponent
                productId={data.MaSanPham}
                variantId={selected.MaBienThe}
                pageSize={6}
                hideTitle={false}   // 🔥 bắt buộc để hiển thị tiêu đề trong FE
                onStatsChange={(stats) =>
                  setRvTotalInTab(Number(stats?.count || 0))
                }
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

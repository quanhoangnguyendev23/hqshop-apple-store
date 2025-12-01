// src/pages/admin/sanpham/bienthe/BTImagesModal.jsx
import React from "react";
import { variantImages } from "../../../../api/api";

const BASE_URL = import.meta.env?.VITE_API_FILE_BASE || "http://localhost:5000";

export default function BTImagesModal({ modal, setModal, reload }) {
  const { bt, images = [], loading } = modal;

  if (!bt) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => setModal({ open: false, bt: null, images: [] })}
    >
      <div
        className="modal-content large"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>
            Quản lý ảnh – {bt.DanhSachGiaTri || `#${bt.MaBienThe}`}
          </h2>
          <button
            className="btn-close"
            onClick={() => setModal({ open: false, bt: null, images: [] })}
          >
            ✖
          </button>
        </div>

        <div className="gallery-container">
          {loading ? (
            <p style={{ color: "#888" }}>Đang tải ảnh…</p>
          ) : images.length ? (
            images.map((img) => (
              <div key={img.MaHinhAnh} className="gallery-item">
                <img
                  src={`${BASE_URL}${img.DuongDan}`}
                  alt="Ảnh biến thể"
                  className="gallery-img"
                />
                {!img.isMain && (
                  <button
                    className="btn-danger small"
                    onClick={async () => {
                      if (!window.confirm("🗑 Xóa ảnh này?")) return;
                      await variantImages.remove(img.MaHinhAnh);
                      reload();
                    }}
                  >
                    🗑
                  </button>
                )}
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>Chưa có ảnh nào cho biến thể này.</p>
          )}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData();
            formData.append("MaBienThe", bt.MaBienThe);
            for (const f of e.target.HinhAnh.files)
              formData.append("HinhAnh", f);
            await variantImages.upload(formData);
            reload();
            e.target.reset();
          }}
        >
          <input type="file" name="HinhAnh" multiple accept="image/*" />
          <button className="btn-primary" type="submit">
            Thêm ảnh
          </button>
        </form>
      </div>
    </div>
  );
}

import React from "react";

export default function SanPhamForm({
  form,
  setForm,
  topCats,
  accCats,
  seriesByCat,
  preview,
  editingId,
  onSubmit,
  onCategoryChange,
  onFileChange,
}) {
  const allCategories = [...(topCats || []), ...(accCats || [])];

  return (
    <div className="admin-card">
      <h2>
        {editingId
          ? "Cập nhật sản phẩm / phụ kiện"
          : "Thêm sản phẩm / phụ kiện"}
      </h2>

      <form onSubmit={onSubmit}>
        <label>Tên</label>
        <input
          value={form.TenSanPham}
          onChange={(e) =>
            setForm({ ...form, TenSanPham: e.target.value })
          }
        />

        <label>Giá bán</label>
        <input
          type="number"
          value={form.Gia}
          onChange={(e) => setForm({ ...form, Gia: e.target.value })}
        />

        <div className="grid-2">
          <div>
            <label>Danh mục</label>
            <select
              value={form.MaDanhMuc}
              onChange={(e) => onCategoryChange && onCategoryChange(e.target.value)}
            >
              <option value="">-- Chọn --</option>
              {allCategories.map((dm) => (
                <option key={dm.MaDanhMuc} value={dm.MaDanhMuc}>
                  {dm.TenDanhMuc}
                </option>
              ))}
            </select>
          </div>

          {form.MaDanhMuc && Number(form.MaDanhMuc) !== 6 && (
            <div>
              <label>Series (Thế hệ)</label>
              <select
                value={form.MaSeries || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, MaSeries: e.target.value }))
                }
                disabled={!seriesByCat.length}
              >
                <option value="">
                  --
                  {seriesByCat.length
                    ? " Chọn series "
                    : " Chưa có series cho danh mục "}
                  --
                </option>
                {seriesByCat.map((s) => (
                  <option key={s.MaSeries} value={s.MaSeries}>
                    {s.TenSeries}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <label>Mô tả</label>
        <textarea
          className="mota-ngan"
          value={form.Mota}
          onChange={(e) => setForm({ ...form, Mota: e.target.value })}
        />

        <label>Ảnh</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) =>
            onFileChange && onFileChange(e.target.files?.[0] || null)
          }
        />
        {preview && (
          <img
            src={preview}
            alt="preview"
            className="preview-img"
            width="100"
          />
        )}

        <button type="submit" className="btn-primary">
          {editingId ? "Lưu thay đổi" : "Thêm mới"}
        </button>
      </form>
    </div>
  );
}

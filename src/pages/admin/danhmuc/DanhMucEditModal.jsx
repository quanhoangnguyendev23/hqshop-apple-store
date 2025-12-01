import React, { useState } from "react";
import { categories as categoriesApi } from "../../../api/api";
import Modal from "../../../components/common/modal";

export default function DanhMucEditModal({ data, onClose, onDone }) {
  const [name, setName] = useState(data.TenDanhMuc || "");
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const TenDanhMuc = name.trim();
    if (!TenDanhMuc) {
      return setMsg("Tên danh mục không được trống");
    }
    try {
      await categoriesApi.update(data.MaDanhMuc, {
        TenDanhMuc,
        HinhAnh: image,
      });
      setMsg("✔ Cập nhật thành công");
      onClose();
      onDone && onDone();
    } catch (err) {
      console.error(err);
      setMsg("Cập nhật thất bại");
    }
  };

  return (
    <Modal title={`Sửa danh mục #${data.MaDanhMuc}`} onClose={onClose} width={520}>
      {msg && <div className="spec-dim">{msg}</div>}

      <form onSubmit={submit}>
        <div className="form-group">
          <label>Tên danh mục</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginTop: 8 }}>
          <label>Hình hiện tại</label>
          {data.HinhAnhUrl ? (
            <img
              src={data.HinhAnhUrl}
              alt=""
              style={{
                width: 80,
                height: 80,
                objectFit: "cover",
                borderRadius: 8,
                marginBottom: 6,
              }}
            />
          ) : (
            <div className="spec-dim">(không có)</div>
          )}

          <label>Đổi hình (tuỳ chọn)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
          {image && <div className="spec-dim">Đã chọn: {image.name}</div>}
        </div>

        <div className="d-flex justify-end gap-8 mt-16">
          <button type="button" className="btn-gray" onClick={onClose}>
            Huỷ
          </button>
          <button className="btn-primary">Lưu</button>
        </div>
      </form>
    </Modal>
  );
}

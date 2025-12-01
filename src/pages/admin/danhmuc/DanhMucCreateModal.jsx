import React, { useState } from "react";
import { categories as categoriesApi } from "../../../api/api";
import Modal from "../../../components/common/modal";

export default function DanhMucCreateModal({ onClose, onDone }) {
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const TenDanhMuc = name.trim();
    if (!TenDanhMuc) {
      return setMsg(" Tên danh mục không được trống");
    }
    try {
      await categoriesApi.create({
        TenDanhMuc,
        HinhAnh: image,
      });
      setMsg("✔ Thêm danh mục thành công");
      onClose();
      onDone && onDone();
    } catch (err) {
      console.error(err);
      setMsg("Thêm danh mục thất bại");
    }
  };

  return (
    <Modal title="Thêm danh mục" onClose={onClose} width={520}>
      {msg && <div className="spec-dim">{msg}</div>}
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Tên danh mục</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Điện thoại"
          />
        </div>

        <div className="form-group" style={{ marginTop: 8 }}>
          <label>Hình ảnh</label>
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

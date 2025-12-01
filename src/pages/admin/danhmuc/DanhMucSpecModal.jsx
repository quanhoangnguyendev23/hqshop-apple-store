import React, { useEffect, useState } from "react";
import { spec } from "../../../api/api";
import Modal from "../../../components/common/modal";

export default function DanhMucSpecModal({ category, onClose }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [newName, setNewName] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const t = await spec.templateByCategory(category.MaDanhMuc);
      setList(Array.isArray(t) ? t : []);
    } catch (e) {
      console.error(e);
      setMsg("Không tải được danh sách thông số");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [category?.MaDanhMuc]);

  const addSpec = async () => {
    const name = newName.trim();
    if (!name) {
      return setMsg("⚠️ Tên thông số không được trống");
    }

    try {
      await spec.templateSet(category.MaDanhMuc, [{ TenChuan: name }]);
      setMsg("✔ Đã thêm thông số");
      setNewName("");
      load();
    } catch (err) {
      console.error(err);
      setMsg("❌ Thêm thông số thất bại");
    }
  };

  const removeItem = async (row) => {
    if (!window.confirm(`Gỡ thông số "${row.TenChuan}" khỏi danh mục?`)) return;

    try {
      await spec.templateRemove(category.MaDanhMuc, { KeyID: row.KeyID });
      setMsg("✔ Đã gỡ thông số");
      load();
    } catch (err) {
      console.error(err);
      setMsg("❌ Gỡ thông số thất bại");
    }
  };

  return (
    <Modal
      title={`Thông số mặc định • ${category.TenDanhMuc} (#${category.MaDanhMuc})`}
      onClose={onClose}
      width={900}
    >
      {/* Input thêm thông số */}
      <div className="d-flex gap-8 mb-12 flex-wrap">
        <input
          className="spec-input"
          placeholder="Nhập tên thông số (VD: Màn hình, Camera...)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSpec()}
          style={{ maxWidth: 360 }}
        />

        <button className="btn-primary" onClick={addSpec}>
          Thêm thông số
        </button>

        {msg && <span className="spec-dim" style={{ alignSelf: "center" }}>{msg}</span>}
      </div>

      {/* Bảng thông số */}
      <table className="bang-sanpham">
        <thead>
          <tr>
            <th style={{ width: 90 }}>KeyID</th>
            <th>Tên chuẩn</th>
            <th>Nhóm</th>
            <th>Đơn vị</th>
            <th style={{ width: 90 }}>Thứ tự</th>
            <th style={{ width: 120 }}>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 12 }}>
                Đang tải…
              </td>
            </tr>
          ) : list.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 12 }}>
                Chưa có thông số nào.
              </td>
            </tr>
          ) : (
            list.map((r) => (
              <tr key={r.KeyID}>
                <td>{r.KeyID}</td>
                <td>{r.TenChuan}</td>
                <td>{r.Nhom || <span className="spec-dim">(—)</span>}</td>
                <td>{r.DonVi || <span className="spec-dim">(—)</span>}</td>
                <td>{r.ThuTu ?? 0}</td>

                <td>
                  <button className="btn-danger" onClick={() => removeItem(r)}>
                    Gỡ
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <p className="spec-dim" style={{ marginTop: 8 }}>
        * Thay đổi Nhóm / Đơn vị / Thứ tự được quản lý ở phần <b>Thông số chuẩn</b>.  
        Modal này chỉ gắn hoặc gỡ thông số khỏi danh mục.
      </p>
    </Modal>
  );
}

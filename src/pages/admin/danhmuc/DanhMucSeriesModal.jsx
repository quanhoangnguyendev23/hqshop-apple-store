import React, { useEffect, useState } from "react";
import { series } from "../../../api/api";
import Modal from "../../../components/common/modal";

export default function DanhMucSeriesModal({ category, onClose }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [newName, setNewName] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await series.listByDM(category.MaDanhMuc);
      setList(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
      setMsg("Không tải được danh sách series");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [category?.MaDanhMuc]);

  const addSeries = async () => {
    const TenSeries = newName.trim();
    if (!TenSeries) return setMsg("Tên series không được trống");

    try {
      await series.create({
        TenSeries,
        MaDanhMuc: category.MaDanhMuc,
      });
      setMsg("✔ Đã thêm series");
      setNewName("");
      load();
    } catch (err) {
      console.error(err);
      setMsg("Thêm series thất bại");
    }
  };

  const saveEdit = async (row) => {
    const TenSeries = editingName.trim();
    if (!TenSeries) return setMsg(" Tên series không được trống");

    try {
      await series.update(row.MaSeries, {
        TenSeries,
        MaDanhMuc: category.MaDanhMuc,
      });
      setMsg("✔ Đã cập nhật series");
      setEditingId(null);
      setEditingName("");
      load();
    } catch (err) {
      console.error(err);
      setMsg(" Cập nhật series thất bại");
    }
  };

  const deleteRow = async (row) => {
    if (!window.confirm(`Xoá series "${row.TenSeries}"?`)) return;

    try {
      await series.remove(row.MaSeries);
      setMsg("Đã xoá series");
      load();
    } catch (err) {
      console.error(err);
      setMsg(" Xoá series thất bại (kiểm tra ràng buộc sản phẩm)");
    }
  };

  return (
    <Modal
      title={`Series • ${category.TenDanhMuc} (#${category.MaDanhMuc})`}
      onClose={onClose}
      width={800}
    >
      <div className="d-flex gap-8 mb-12">
        <input
          className="spec-input"
          placeholder="Tên series (VD: iPhone 16)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSeries()}
          style={{ maxWidth: 360 }}
        />
        <button className="btn-primary" onClick={addSeries}>
          Thêm series
        </button>
        {msg && <span className="spec-dim">{msg}</span>}
      </div>

      <table className="bang-sanpham">
        <thead>
          <tr>
            <th style={{ width: 90 }}>ID</th>
            <th>Tên series</th>
            <th>Slug</th>
            <th style={{ width: 220 }}>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>
                Đang tải…
              </td>
            </tr>
          ) : list.length === 0 ? (
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>
                Chưa có series.
              </td>
            </tr>
          ) : (
            list.map((row) => (
              <tr key={row.MaSeries}>
                <td>#{row.MaSeries}</td>
                <td>
                  {editingId === row.MaSeries ? (
                    <input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(row);
                        if (e.key === "Escape") {
                          setEditingId(null);
                          setEditingName("");
                        }
                      }}
                      style={{ width: "100%" }}
                    />
                  ) : (
                    row.TenSeries
                  )}
                </td>

                <td>{row.Slug || <span className="spec-dim">(auto)</span>}</td>

                <td>
                  {editingId === row.MaSeries ? (
                    <>
                      <button
                        className="btn-success"
                        onClick={() => saveEdit(row)}
                      >
                        Lưu
                      </button>
                      <button
                        className="btn-warning"
                        style={{ marginLeft: 8 }}
                        onClick={() => {
                          setEditingId(null);
                          setEditingName("");
                        }}
                      >
                        Huỷ
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn-gray"
                        onClick={() => {
                          setEditingId(row.MaSeries);
                          setEditingName(row.TenSeries);
                        }}
                      >
                        Sửa tên
                      </button>

                      <button
                        className="btn-danger"
                        style={{ marginLeft: 8 }}
                        onClick={() => deleteRow(row)}
                      >
                        Xoá
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Modal>
  );
}

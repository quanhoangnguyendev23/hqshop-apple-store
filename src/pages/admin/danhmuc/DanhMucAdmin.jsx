// src/pages/admin/danhmuc/DanhMucAdmin.jsx
import React, { useEffect, useState } from "react";
import { categories as categoriesApi } from "../../../api/api";

import DanhMucTable from "./DanhMucTable";
import DanhMucCreateModal from "./DanhMucCreateModal";
import DanhMucEditModal from "./DanhMucEditModal";
import DanhMucSpecModal from "./DanhMucSpecModal";
import DanhMucSeriesModal from "./DanhMucSeriesModal";  
import "../../style/admin.css";

export default function DanhMucAdmin() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [selectedDM, setSelectedDM] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editDM, setEditDM] = useState(null);

  const [openSpec, setOpenSpec] = useState(null);
  const [openSeries, setOpenSeries] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const dm = await categoriesApi.list();
      setList(Array.isArray(dm) ? dm : []);
    } catch (err) {
      console.error(err);
      setMsg("Không tải được danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const removeCategory = async (row) => {
    if (!window.confirm(`Xoá danh mục "${row.TenDanhMuc}"?`)) return;

    try {
      await categoriesApi.remove(row.MaDanhMuc);
      setMsg("✔ Đã xoá danh mục");
      if (selectedDM === row.MaDanhMuc) setSelectedDM(null);
      await load();
    } catch (err) {
      console.error(err);
      setMsg("❌ Xoá danh mục thất bại (kiểm tra ràng buộc series/sản phẩm)");
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-header">
        <h1>Quản lý Danh Mục</h1>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          + Thêm danh mục
        </button>
      </div>

      {msg && <div className="spec-dim">{msg}</div>}

      <DanhMucTable
        list={list}
        loading={loading}
        selectedDM={selectedDM}
        setSelectedDM={setSelectedDM}
        onEdit={(row) => setEditDM(row)}
        onDelete={removeCategory}
        onOpenSpec={setOpenSpec}
        onOpenSeries={setOpenSeries}
      />

      {showCreate && (
        <DanhMucCreateModal onClose={() => setShowCreate(false)} onDone={load} />
      )}

      {editDM && (
        <DanhMucEditModal
          data={editDM}
          onClose={() => setEditDM(null)}
          onDone={load}
        />
      )}

      {openSpec && (
        <DanhMucSpecModal category={openSpec} onClose={() => setOpenSpec(null)} />
      )}

      {openSeries && (
        <DanhMucSeriesModal
          category={openSeries}
          onClose={() => setOpenSeries(null)}
        />
      )}
    </div>
  );
}

// src/pages/admin/sanpham/SanPhamBienTheAdmin.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../../../style/sanphamAdmin.css";
import {
  products,
  variants,
  variantImages,
  variantTypes,
  variantValues,
} from "../../../../../src/api/api";

import BTHeader from "./BTHeader";
import BTList from "./BTList";
import BTCreateModal from "./BTCreateModal";
import BTImagesModal from "./BTImagesModal";

export default function BTAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fmt = new Intl.NumberFormat("vi-VN");

  // ---------- STATE ----------
  const [sp, setSP] = useState(null);
  const [bienthe, setBienThe] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [loai, setLoai] = useState([]);
  const [giaTriTheoLoai, setGiaTriTheoLoai] = useState({});
  const [selectedBT, setSelectedBT] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [imageModal, setImageModal] = useState({
    open: false,
    bt: null,
    images: [],
    loading: false,
  });

  // ---------- FETCH DATA ----------
  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [spRes, btRes] = await Promise.all([
          products.get(id),
          variants.listByProduct(id),
        ]);
        setSP(spRes || null);
        setBienThe(Array.isArray(btRes) ? btRes : []);

        const madm = Number(spRes?.MaDanhMuc);
        if (madm) {
          const loaiRes = await variantTypes.listByCategory(madm);
          const safeLoai = Array.isArray(loaiRes) ? loaiRes : [];
          setLoai(safeLoai);

          const map = {};
          await Promise.all(
            safeLoai.map(async (l) => {
              const gt = await variantValues.listByType(l.MaLoaiBienThe);
              map[l.MaLoaiBienThe] = Array.isArray(gt) ? gt : [];
            })
          );
          setGiaTriTheoLoai(map);
        } else {
          setLoai([]);
          setGiaTriTheoLoai({});
        }
      } catch (err) {
        console.error(err);
        setError(err?.message || "Lỗi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // ---------- XỬ LÝ ẢNH ----------
  const openImageModal = async (bt) => {
    try {
      setImageModal({ open: true, bt, images: [], loading: true });
      const res = await variantImages.list(bt.MaBienThe);
      let finalImages = Array.isArray(res) ? [...res] : [];
      if (bt.HinhAnh && !finalImages.some((img) => img.DuongDan === bt.HinhAnh)) {
        finalImages.unshift({
          MaHinhAnh: `MAIN-${bt.MaBienThe}`,
          DuongDan: bt.HinhAnh,
          isMain: true,
        });
      }
      setImageModal({ open: true, bt, images: finalImages, loading: false });
    } catch (err) {
      console.error("Lỗi lấy hình ảnh biến thể:", err);
      setImageModal({ open: true, bt, images: [], loading: false });
    }
  };

  const handleDelete = async (mabt) => {
    if (!window.confirm("Xóa biến thể này?")) return;
    try {
      await variants.remove(mabt);
      const [spRes, btRes] = await Promise.all([
        products.get(id),
        variants.listByProduct(id),
      ]);
      setSP(spRes || null);
      setBienThe(Array.isArray(btRes) ? btRes : []);
    } catch (e) {
      alert(e?.message || "Xóa thất bại");
    }
  };

  // ---------- RENDER ----------
  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🧩 Quản lý biến thể sản phẩm</h1>
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Quay lại
        </button>
      </div>

      {error && (
        <div className="admin-card" style={{ color: "#b00020" }}>
          {error}
        </div>
      )}

      <BTHeader sp={sp} fmt={fmt} />

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          disabled={loading}
        >
          Thêm biến thể
        </button>
      </div>

      <BTList
        bienthe={bienthe}
        selectedBT={selectedBT}
        setSelectedBT={setSelectedBT}
        loading={loading}
        fmt={fmt}
        onOpenImageModal={openImageModal}
        onDelete={handleDelete}
      />

      {showModal && (
        <BTCreateModal
          sp={sp}
          loai={loai}
          giaTriTheoLoai={giaTriTheoLoai}
          existingVariants={bienthe}
          onClose={() => setShowModal(false)}
          reloadData={async () => {
            const [spRes, btRes] = await Promise.all([
              products.get(id),
              variants.listByProduct(id),
            ]);
            setSP(spRes || null);
            setBienThe(Array.isArray(btRes) ? btRes : []);
          }}
        />
      )}

      {imageModal.open && (
        <BTImagesModal
          modal={imageModal}
          setModal={setImageModal}
          reload={() => openImageModal(imageModal.bt)}
        />
      )}
    </div>
  );
}

// src/pages/customer/sanpham/SanPhamCard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const fmt = new Intl.NumberFormat("vi-VN");

export default function SanPhamCard({ p, flashMap, buildUrl }) {
  const navigate = useNavigate();
  const fs = flashMap?.[Number(p.MaSanPham)];
  const giaGoc = Number(p.Gia) || 0;
  const dangSale = !!fs;
  const giaSale = dangSale
    ? Number(fs.GiaSale ?? Math.round(giaGoc * (1 - (fs.PTGiam || 0) / 100)))
    : giaGoc;
  const ptGiam =
    dangSale && giaGoc > 0
      ? Number(fs.PTGiam || Math.round((1 - giaSale / giaGoc) * 100))
      : 0;

  const getImg = (p) => {
    if (p.HinhAnhUrl) return p.HinhAnhUrl;
    const raw = p.HinhAnh || "";
    if (!raw) return "https://via.placeholder.com/300x300?text=No+Image";
    return buildUrl(raw);
  };

  return (
    <article
      className="pCard"
      onClick={() =>
        navigate(
          Number(p.MaDanhMuc) === 6
            ? `/chitietphukien/${p.MaSanPham}`
            : `/chitiet/${p.MaSanPham}`
        )
      }
    >
      <div className="imgWrap">
        <img
          src={getImg(p)}
          alt={p.TenSanPham}
          loading="lazy"
          onError={(e) => {
            e.target.src =
              "https://via.placeholder.com/300x300?text=No+Image";
          }}
        />
      </div>

      <h3 className="pName">{p.TenSanPham}</h3>

      <div className="price-block">
        <div className="price-main">{fmt.format(giaSale)} ₫</div>
        {dangSale && giaSale < giaGoc && (
          <>
            <div className="price-old">{fmt.format(giaGoc)} ₫</div>
            <div className="price-tag">-{ptGiam}%</div>
          </>
        )}
      </div>
    </article>
  );
}

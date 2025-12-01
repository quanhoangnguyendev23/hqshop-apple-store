// src/pages/customer/compare/CompareTable.jsx
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { cart as cartApi, auth } from "../../../api/api"; // 👈 thêm
const fmt = new Intl.NumberFormat("vi-VN");

function toImg(src) {
  if (!src) return "/fallback.png";
  const s = String(src);
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/uploads/")) return `http://localhost:5000${s}`;
  return `http://localhost:5000/uploads/${s.replace(/^\/+/, "")}`;
}

function getSpecValue(product, key) {
  if (!product) return "";
  const specs =
    product.specs || product.Specs || product.thongso || product.ThongSo;
  if (!specs) return "";

  const code =
    key?.code ?? key?.KeyID ?? key?.KeyId ?? key?.MaThongSo ?? key?.maThongSo;

  if (code == null) return "";
  if (!Array.isArray(specs)) {
    const byNum = specs[code];
    const byStr = specs[String(code)];
    return byNum ?? byStr ?? "";
  }
  const item =
    specs.find(
      (s) =>
        s.KeyID === code ||
        s.KeyID === Number(code) ||
        s.MaThongSo === code ||
        s.MaThongSo === Number(code) ||
        s.SpecKey === code ||
        s.SpecKey === Number(code)
    ) || null;

  if (!item) return "";
  return (
    item.GiaTri ??
    item.Value ??
    item.GiaTriHienThi ??
    item.GiaTriHienThiText ??
    ""
  );
}

export default function CompareTable({
  matrix,
  products,
  variantState,
  onChangeColor,
}) {
  const keysShown = useMemo(() => matrix?.keys || [], [matrix]);
  const navigate = useNavigate();

  const groupedKeys = useMemo(() => {
    const groups = {};
    keysShown.forEach((k) => {
      const g = k.Nhom || k.group || "Thông số khác";
      if (!groups[g]) groups[g] = [];
      groups[g].push(k);
    });
    return groups;
  }, [keysShown]);

  const colTemplate = useMemo(
    () =>
      `180px repeat(${Math.max(products.length || 1, 1)}, minmax(180px, 1fr))`,
    [products.length]
  );

  const isDiffRow = (key) => {
    if (!products.length) return false;
    const vals = products.map((p) => (getSpecValue(p, key) || "").trim());
    if (!vals.length) return false;
    return !vals.every((v) => v === vals[0]);
  };

  // ✅ Hàm thêm vào giỏ ngay từ trang so sánh
  const handleAddToCart = async (product) => {
    const vs = variantState[product.MaSanPham] || {};
    const variants = Array.isArray(vs.variants) ? vs.variants : [];
    const chosen = vs.selected || variants[0] || null;

    if (!chosen || !chosen.MaBienThe) {
      alert("Không xác định được biến thể để thêm vào giỏ hàng.");
      return;
    }

    const maBienThe = Number(chosen.MaBienThe);

    // Nếu đã đăng nhập -> gọi API giỏ hàng
    if (auth.getLocalToken()) {
      try {
        await cartApi.addItem({ MaBienThe: maBienThe, SoLuong: 1 });
        const server = await cartApi.get();
        const mirror = (server?.items || []).map((i) => ({
          MaBienThe: i.MaBienThe,
          TenSanPham: i.TenSanPham,
          GiaBan: Number(i.GiaBan) || 0,
          HinhAnh: i.HinhAnh || "",
          MauSac: i.MauSac || "",
          DungLuong: i.DungLuong || "",
          SoLuong: Number(i.SoLuong) || 0,
        }));
        localStorage.setItem("cart", JSON.stringify(mirror));
        window.dispatchEvent(new Event("cart-updated"));
        alert("✅ Đã thêm vào giỏ hàng!");
        return;
      } catch (e) {
        console.warn("[CompareTable] addItem server fail, fallback local:", e);
      }
    }

    // Nếu chưa login hoặc API lỗi -> lưu localStorage
    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const list = Array.isArray(cart) ? cart : [];

      const existed = list.find((i) => i.MaBienThe === maBienThe);
      if (existed) {
        existed.SoLuong = Number(existed.SoLuong || 0) + 1;
      } else {
        const colorCode = vs.colorFacetCode;
        const colorVal = colorCode ? chosen.attrs?.[colorCode] || "" : "";
        const imgSrc = chosen.HinhAnh || vs.selected?.HinhAnh || product.HinhAnh || "";

        list.push({
          MaBienThe: maBienThe,
          TenSanPham: product.TenSanPham,
          GiaBan: Number(chosen.GiaBan ?? product.Gia ?? 0),
          HinhAnh: imgSrc,
          MauSac: colorVal,
          DungLuong: "", // nếu muốn có dung lượng có thể đọc thêm từ attrs
          SoLuong: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(list));
      window.dispatchEvent(new Event("cart-updated"));
      alert("✅ Đã thêm vào giỏ hàng (local)!");
    } catch (e) {
      console.error("[CompareTable] local cart error:", e);
      alert("Có lỗi khi thêm vào giỏ hàng.");
    }
  };

  return (
    <div className="apple-compare">
      <div className="apple-compare__inner">
        <div
          className="apple-compare__head"
          style={{ gridTemplateColumns: colTemplate }}
        >
          <div className="apple-compare__head-cell--feature"></div>

          {products.map((p) => {
            const vs = variantState[p.MaSanPham] || {};
            const imgSrc = toImg(vs?.selected?.HinhAnh || p.HinhAnh);

            const colorFacetCode = vs.colorFacetCode;
            const colorValues = Array.isArray(vs.colorValues)
              ? vs.colorValues
              : [];
            const currentColor = colorFacetCode
              ? vs.pick?.[colorFacetCode]
              : null;

            const facets = Array.isArray(vs.facets) ? vs.facets : [];
            const selectedVariant = vs.selected || null;
            const attrs = selectedVariant?.attrs || {};

            const otherFacets = facets.filter(
              (f) => (f.code || f.Code) && (f.code || f.Code) !== colorFacetCode
            );

            return (
              <div
                key={p.MaSanPham}
                className="apple-compare__head-cell--product"
                onClick={() => navigate(`/chitiet/${p.MaSanPham}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="apple-compare__thumb">
                  <img src={imgSrc} alt={p.TenSanPham} />
                </div>

                <div className="apple-compare__name">{p.TenSanPham}</div>

                {p.TenSeries && (
                  <div className="apple-compare__series">{p.TenSeries}</div>
                )}

                <div className="apple-compare__price">
                  {fmt.format(p.GiaHienThi || p.Gia)} ₫
                </div>
                {otherFacets.length > 0 && (
                  <div className="apple-compare__variant-tags">
                    {otherFacets.map((f) => {
                      const code = f.code || f.Code;
                      const label = f.label || f.Label || code;
                      const val = attrs?.[code];
                      if (!val) return null;
                      return (
                        <span
                          key={code}
                          className="variant-chip-tag"
                          title={`${label}: ${val}`}
                        >
                          {label}: {val}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* 🔥 Nút thêm vào giỏ ngay tại so sánh */}
                <button
                  type="button"
                  className="compare-add-cart-btn"
                  onClick={(e) => {
                    e.stopPropagation(); // không bị navigate sang chi tiết
                    handleAddToCart(p);
                  }}
                  style={{ marginTop: 8 }}
                >
                  Thêm vào giỏ
                </button>
              </div>
            );
          })}
        </div>

        {Object.entries(groupedKeys).map(([groupName, keys]) => (
          <div key={groupName}>
            <div className="apple-compare__section-title">{groupName}</div>

            {keys.map((k) => (
              <div
                key={k.code ?? k.KeyID}
                className={
                  "apple-compare__row" +
                  (isDiffRow(k) ? " apple-compare__row--diff" : "")
                }
                style={{ gridTemplateColumns: colTemplate }}
              >
                <div className="apple-compare__feature">
                  {k.label ?? k.TenThongSo ?? k.TenChuan}
                </div>

                {products.map((p) => (
                  <div key={p.MaSanPham} className="apple-compare__value">
                    {getSpecValue(p, k) || "—"}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

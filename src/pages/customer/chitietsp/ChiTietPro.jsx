// src/pages/customer/chitietsp/ChiTietPro.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

import DanhGia from "../danhgia";
import {
  detail,
  variantImages,
  auth,
  cart as cartApi,
  variants as variantsApi,
  spec as specApi,
  variantTypes as variantTypesApi,
} from "../../../api/api";

import "../../style/chitietsanpham.css";

import ChiTietImg from "./ChiTietImg";
import ChiTietInfo from "./ChiTietInfo";
import ChiTietTabs from "./ChiTietTabs";

// ==== Base cho ảnh (không set cứng host) ====
const API_BASE =
  (import.meta.env?.VITE_API_URL || "").replace(/\/+$/, "") ||
  "http://localhost:5000/api";
const FILE_BASE = API_BASE.replace(/\/api$/, ""); // vd: http://localhost:5000

const fmt = new Intl.NumberFormat("vi-VN");

const toGB = (s) => {
  const m = String(s || "").trim().match(/(\d+)\s*(GB|TB|T)?/i);
  if (!m) return Number.POSITIVE_INFINITY;
  const val = parseInt(m[1], 10);
  const unit = (m[2] || "GB").toUpperCase();
  return unit.includes("T") ? val * 1024 : val;
};

function renderSpecValue(val, donvi) {
  if (val === 0) return "0" + (donvi ? ` ${donvi}` : "");
  if (!val && val !== 0) return "";
  const s = String(val).trim();
  if (donvi && !new RegExp(`\\b${donvi}\\b`, "i").test(s)) return `${s} ${donvi}`;
  return s;
}

function groupAndSortSpecs(rows) {
  const cleaned = (rows || []).filter(
    (x) =>
      !(
        x.GiaTri === null ||
        x.GiaTri === undefined ||
        String(x.GiaTri).trim() === ""
      )
  );

  const groupWeight = (nhom) => {
    if (!nhom) return 99;
    const n = nhom.toLowerCase();
    if (n.includes("màn hình")) return 10;
    if (n.includes("hiệu năng")) return 20;
    if (n.includes("camera")) return 30;
    if (n.includes("pin")) return 40;
    if (n.includes("thiết kế")) return 50;
    if (n.includes("kết nối")) return 60;
    if (n.includes("khác")) return 90;
    return 80;
  };

  cleaned.sort((a, b) => {
    const ga = groupWeight(a.Nhom || "Khác");
    const gb = groupWeight(b.Nhom || "Khác");
    if (ga !== gb) return ga - gb;
    const ta = Number(a.ThuTu ?? 9999);
    const tb = Number(b.ThuTu ?? 9999);
    if (ta !== tb) return ta - tb;
    return String(a.TenThongSo || "").localeCompare(
      String(b.TenThongSo || ""),
      "vi"
    );
  });

  const byGroup = new Map();
  for (const s of cleaned) {
    const g = s.Nhom || "Khác";
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(s);
  }
  return Array.from(byGroup.entries()).map(([group, items]) => ({
    group,
    items,
  }));
}

function orderFacetsDynamic(facets = [], orderMap) {
  if (!orderMap) return facets;
  return [...facets].sort((a, b) => {
    const ca = String(a.code || "").toLowerCase();
    const cb = String(b.code || "").toLowerCase();
    const ia = orderMap.has(ca) ? orderMap.get(ca) : Number.MAX_SAFE_INTEGER;
    const ib = orderMap.has(cb) ? orderMap.get(cb) : Number.MAX_SAFE_INTEGER;
    if (ia !== ib) return ia - ib;
    return String(a.label || a.code).localeCompare(
      String(b.label || b.code),
      "vi"
    );
  });
}

export default function ChiTietPro() {
  const { id } = useParams();
  const location = useLocation();
  const isAccessory = location.pathname.includes("/phukien/");

  const [data, setData] = useState(null);
  const [variants, setVariants] = useState([]);
  const [facets, setFacets] = useState([]);
  const [pick, setPick] = useState({});
  const [selected, setSelected] = useState(null);

  const [variantImgs, setVariantImgs] = useState([]);
  const [displayImage, setDisplayImage] = useState(null);

  const [activeTab, setActiveTab] = useState("mota");
  const [rvTotalInTab, setRvTotalInTab] = useState(0);

  const [specRows, setSpecRows] = useState([]);

  // ===== LOAD CHI TIẾT + FACETS + THÔNG SỐ =====
  useEffect(() => {
    (async () => {
      try {
        const res = isAccessory
          ? await detail.accessory(id)
          : await detail.product(id);
        const obj = Array.isArray(res) ? res[0] : res;
        setData(obj || null);
        setSelected(null);
        setVariantImgs([]);
        setDisplayImage(obj?.HinhAnh || null);
        setActiveTab("mota");
        setRvTotalInTab(0);

        // Thông số theo sản phẩm
        if (obj?.MaSanPham) {
          try {
            const rows = await specApi.byProduct(obj.MaSanPham);
            setSpecRows(Array.isArray(rows) ? rows : []);
          } catch (e) {
            console.warn(
              "[ChiTietSanPham] spec.byProduct error:",
              e?.message || e
            );
            setSpecRows([]);
          }
        } else {
          setSpecRows([]);
        }

        if (!isAccessory) {
          // Lấy thứ tự facet từ DB
          let orderMap = null;
          if (obj?.MaDanhMuc) {
            try {
              const types = await variantTypesApi.listByCategory(obj.MaDanhMuc);
              orderMap = new Map();
              (types || []).forEach((t, idx) => {
                const code = String(t?.Code || "").toLowerCase();
                if (code) orderMap.set(code, idx);
              });
            } catch (e) {
              console.warn(
                "[ChiTietSanPham] variantTypes.listByCategory error:",
                e?.message || e
              );
            }
          }

          // Lấy variants + facets
          const vf = await variantsApi.listByProductFacets(id);

          // Sort giá trị từng facet
          const rawFacets = Array.isArray(vf?.facets) ? vf.facets : [];
          const normalizedFacets = rawFacets.map((f) => {
            const values = Array.isArray(f.values) ? [...f.values] : [];
            if (/(capacity|dung|storage)/i.test(f.code)) {
              values.sort((a, b) => toGB(a) - toGB(b));
            } else {
              values.sort((a, b) =>
                String(a).localeCompare(String(b), "vi")
              );
            }
            return { ...f, values };
          });

          // Áp thứ tự từ DB
          const orderedFacets = orderFacetsDynamic(normalizedFacets, orderMap);

          setVariants(Array.isArray(vf?.variants) ? vf.variants : []);
          setFacets(orderedFacets);
          setPick({});
        } else {
          setVariants([]);
          setFacets([]);
          setPick({});
        }
      } catch (err) {
        console.error("[ChiTietSanPham] Load error:", err);
        setData(null);
        setVariants([]);
        setFacets([]);
        setPick({});
        setSpecRows([]);
      }
    })();
  }, [id, isAccessory]);

  // ===== PICK BIẾN THỂ MẶC ĐỊNH =====
  useEffect(() => {
    if (!variants.length || isAccessory) return;
    const first =
      variants.find(
        (v) =>
          (v.SoLuongTon ?? v.SoLuong ?? 0) > 0 && (v.TrangThai ?? 1) === 1
      ) || variants[0];

    if (!first?.attrs) return;
    setPick((prev) => {
      if (Object.keys(prev || {}).length) return prev;
      const init = {};
      for (const [code, val] of Object.entries(first.attrs)) init[code] = val;
      return init;
    });
  }, [variants, isAccessory]);

  // ===== TÌM BIẾN THỂ THEO PICK =====
  useEffect(() => {
    if (!variants.length || isAccessory) {
      setSelected(null);
      return;
    }
    const match = variants.find((v) =>
      Object.entries(pick).every(([code, val]) =>
        !val
          ? true
          : String(v.attrs?.[code] || "").toLowerCase() ===
            String(val).toLowerCase()
      )
    );
    setSelected(match || null);
  }, [variants, pick, isAccessory]);

  // ===== ẢNH THEO BIẾN THỂ =====
  useEffect(() => {
    let cancel = false;
    (async () => {
      if (!selected?.MaBienThe) {
        setVariantImgs([]);
        setDisplayImage((prev) => prev || data?.HinhAnh || null);
        return;
      }
      try {
        const list = await variantImages.list(selected.MaBienThe);
        let imgs = Array.isArray(list) ? list : [];
        if (
          selected.HinhAnh &&
          !imgs.some((i) => i.DuongDan === selected.HinhAnh)
        ) {
          imgs = [
            {
              MaHinhAnh: `MAIN-${selected.MaBienThe}`,
              DuongDan: selected.HinhAnh,
            },
            ...imgs,
          ];
        }
        if (!cancel) {
          setVariantImgs(imgs);
          setDisplayImage(
            selected.HinhAnh ||
              imgs[0]?.DuongDan ||
              data?.HinhAnh ||
              null
          );
        }
      } catch {
        if (!cancel) {
          setVariantImgs([]);
          setDisplayImage(selected?.HinhAnh || data?.HinhAnh || null);
        }
      }
    })();
    return () => {
      cancel = true;
    };
  }, [selected, data]);

  const displayPrice = fmt.format(Number(selected?.GiaBan ?? data?.Gia ?? 0));

  const fullName = useMemo(() => {
    const base = data?.TenSanPham || "";
    const extras = (facets || [])
      .map((f) => pick[f.code])
      .filter(Boolean)
      .map((v) => ` ${v}`)
      .join("");
    return (base + extras).trim();
  }, [data?.TenSanPham, facets, pick]);

  const outOfStock = useMemo(() => {
    if (isAccessory) return false;
    if (!selected) return true;
    const stock = Number(selected.SoLuongTon ?? selected.SoLuong ?? 0);
    const on = Number(selected.TrangThai ?? 1) === 1;
    return !(stock > 0 && on);
  }, [isAccessory, selected]);

  const handleAddToCart = async () => {
    const idKey = isAccessory ? null : Number(selected?.MaBienThe) || null;
    if (auth.getLocalToken() && idKey) {
      try {
        await cartApi.addItem({ MaBienThe: idKey, SoLuong: 1 });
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
        alert(" Đã thêm vào giỏ hàng!");
        return;
      } catch (e) {
        console.warn(
          "[AddToCart] server add fail, fallback local:",
          e?.message || e
        );
      }
    }
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    if (!Array.isArray(cart)) cart.length = 0;

    const localKey = isAccessory ? `PK-${data.MaSanPham}` : selected?.MaBienThe;
    if (!localKey) return alert("Không xác định được biến thể/sản phẩm.");

    const existed = cart.find((i) => i.MaBienThe === localKey);
    if (existed) existed.SoLuong = Number(existed.SoLuong || 0) + 1;
    else {
      const mau = pick.color || selected?.attrs?.color || "";
      const dungluong = pick.capacity || selected?.attrs?.capacity || "";

      cart.push({
        MaBienThe: localKey,
        TenSanPham: fullName || data?.TenSanPham,
        GiaBan: Number(selected?.GiaBan ?? data?.Gia ?? 0),
        HinhAnh: displayImage || data?.HinhAnh || "",
        MauSac: mau,
        DungLuong: dungluong,
        SoLuong: 1,
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    alert("✅ Đã thêm vào giỏ hàng!");
  };

  const specGroups = useMemo(() => groupAndSortSpecs(specRows), [specRows]);
  const hasSpecs = specGroups.some((g) => (g.items || []).length > 0);

  if (!data) {
    return (
      <div className="loading">
        Không tải được dữ liệu sản phẩm.
        <br />
        Kiểm tra API:{" "}
        <code>
          /api/chitiet/{isAccessory ? "phukien" : "sanpham"}/{id}
        </code>
      </div>
    );
  }

  return (
    <div className="chitiet-wrapper">
      <Header />

      <div className="chitiet-container">
        <ChiTietImg
          data={data}
          displayImage={displayImage}
          variantImgs={variantImgs}
          FILE_BASE={FILE_BASE}
          setDisplayImage={setDisplayImage}
        />

        <ChiTietInfo
          data={data}
          fullName={fullName}
          displayPrice={displayPrice}
          isAccessory={isAccessory}
          facets={facets}
          pick={pick}
          setPick={setPick}
          outOfStock={outOfStock}
          selected={selected}
          handleAddToCart={handleAddToCart}
        />
      </div>

      <ChiTietTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAccessory={isAccessory}
        hasSpecs={hasSpecs}
        specGroups={specGroups}
        data={data}
        FILE_BASE={FILE_BASE}
        selected={selected}
        rvTotalInTab={rvTotalInTab}
        setRvTotalInTab={setRvTotalInTab}
        renderSpecValue={renderSpecValue}
        DanhGiaComponent={DanhGia}
      />

      <Footer />
    </div>
  );
}

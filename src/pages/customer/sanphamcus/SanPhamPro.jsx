// src/pages/customer/sanpham/SanPhamPro.jsx
import React, { useEffect, useState, useMemo } from "react"; // 👈 thêm useMemo
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "../../style/sanpham.css";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { products, categories as categoriesApi } from "../../../api/api";
import SanPhamHero from "./SanPhamHero";
import SanPhamChips from "./SanPhamChips";
import SanPhamGrid from "./SanPhamGrid";

const normalize = (x) =>
  String(x || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, "");

const buildUrl = (raw) => {
  if (!raw) return "";
  const s = String(raw);
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `http://localhost:5000${s.startsWith("/") ? s : `/${s}`}`;
};

export default function SanPhamPro() {
  const { id, danhMuc } = useParams();
  const key = id ?? danhMuc;
  const navigate = useNavigate();
  const location = useLocation();
  const selectedSeries =
    new URLSearchParams(location.search).get("series") || "";

  const [catId, setCatId] = useState(null);
  const [catName, setCatName] = useState("Danh mục");
  const [catBanner, setCatBanner] = useState("");
  const [list, setList] = useState([]);
  const [chips, setChips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!key) return;
    (async () => {
      try {
        const cats = await categoriesApi.list();
        const arr = Array.isArray(cats) ? cats : [];
        const keyNum = Number(key);
        const found = !Number.isNaN(keyNum)
          ? arr.find((c) => Number(c.MaDanhMuc) === keyNum)
          : arr.find((c) => normalize(c.TenDanhMuc) === normalize(key));
        const currentCatId = found ? Number(found.MaDanhMuc) : null;
        setCatId(currentCatId);
        setCatName(found ? found.TenDanhMuc : "Danh mục");
        setCatBanner(buildUrl(found?.HinhAnhUrl || found?.HinhAnh || ""));
        if (!found) setMsg("Không tìm thấy danh mục tương ứng");
      } catch (e) {
        console.error("Lỗi danh mục:", e);
        setMsg(e.message || "Lỗi tải danh mục");
      }
    })();
  }, [key]);

  useEffect(() => {
    if (catId == null) return;
    (async () => {
      setLoading(true);
      try {
        const data = await products.listByCategory(catId);
        const all = Array.isArray(data) ? data : [];
        setList(all);

        const map = new Map();
        for (const p of all) {
          const id = p.MaSeries == null ? "" : String(p.MaSeries);
          if (!id) continue;
          const label = p.TenSeries || `Series #${id}`;
          if (!map.has(id)) map.set(id, { value: id, label });
        }
        const chipItems = Array.from(map.values()).sort(
          (a, b) => Number(b.value) - Number(a.value)
        );
        setChips(chipItems);
        setMsg("");
      } catch (e) {
        setMsg(e.message || "Lỗi tải sản phẩm theo danh mục");
        setList([]);
        setChips([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [catId]);

  const onPickSeries = (val) => {
    const params = new URLSearchParams(location.search);
    if (!val || val === selectedSeries) params.delete("series");
    else params.set("series", val);
    navigate(
      { pathname: location.pathname, search: params.toString() },
      { replace: false }
    );
  };

  // 👉 Danh sách sản phẩm đã lọc theo series
  const filteredList = useMemo(() => {
    if (!selectedSeries) return list;
    return list.filter(
      (p) => String(p.MaSeries ?? "") === String(selectedSeries)
    );
  }, [list, selectedSeries]);

  return (
    <div className="store">
      <Header />
      <div className="sanpham-page">
        <SanPhamHero catBanner={catBanner} catName={catName} />
        {msg && <div className="alert-msg">{msg}</div>}
        <SanPhamChips
          catId={catId}
          chips={chips}
          selectedSeries={selectedSeries}
          onPickSeries={onPickSeries}
        />
        {loading ? (
          <div className="empty">Đang tải sản phẩm…</div>
        ) : (
          <SanPhamGrid list={filteredList} flashMap={{}} buildUrl={buildUrl} />
        )}
      </div>
      <Footer />
    </div>
  );
}

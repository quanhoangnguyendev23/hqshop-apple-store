// src/pages/customer/Home.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Home.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { products, categories } from "../../api/api"; // lấy danh mục động

const fmt = new Intl.NumberFormat("vi-VN");

const toImg = (p) => {
  if (!p) return "/img/placeholder.png";
  if (/^https?:\/\//i.test(p)) return p;
  return `http://localhost:5000${p}`;
};

/* ===========================
     CARD SẢN PHẨM
=========================== */
function ProductCard({ p }) {
  const navigate = useNavigate();
  return (
    <article
      className="pCard"
      onClick={() => navigate(`/chitiet/${p.MaSanPham}`)}
    >
      <div className="imgWrap">
        <img
          src={toImg(p.HinhAnh)}
          alt={p.TenSanPham}
          loading="lazy"
          onError={(e) => (e.currentTarget.src = "/img/placeholder.png")}
        />
      </div>

      <h3 className="pName">{p.TenSanPham}</h3>
      <p className="pDesc">{p.Mota ?? p.MoTa ?? ""}</p>

      <div className="pPrice">{fmt.format(p.Gia || 0)} ₫</div>
    </article>
  );
}

/* ===========================
     TRANG HOME
=========================== */
export default function Home() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  /* -------------------------
     Load danh mục + sản phẩm
  --------------------------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setErr(null);

        const [sp, dm] = await Promise.all([
          products.list().catch(() => []),
          categories.list().catch(() => []),
        ]);

        if (!alive) return;

        const spList = Array.isArray(sp) ? sp : sp?.data ?? [];
        const dmList = Array.isArray(dm) ? dm : dm?.data ?? [];

        setItems(spList);
        setCats(dmList);
      } catch (e) {
        console.error("load home:", e);
        if (alive) setErr("Không thể tải dữ liệu.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => (alive = false);
  }, []);

  /* -------------------------
     Gom nhóm theo danh mục
  --------------------------- */
  const grouped = useMemo(() => {
    const out = {};
    items.forEach((p) => {
      const catId = p.MaDanhMuc ?? 0;
      if (!out[catId]) out[catId] = [];
      out[catId].push(p);
    });
    return out;
  }, [items]);

  const sections = useMemo(() => {
    return cats
      .map((c) => ({
        cat: c,
        list: grouped[c.MaDanhMuc] || [],
      }))
      .filter((x) => x.list.length > 0);
  }, [cats, grouped]);

  return (
    <div className="store">
      <Header />

      {/* -------------------------
            BANNER (nếu bạn có API)
      --------------------------- */}
      <div className="home-banner">
        {/* Có API thì thay bằng: bannerApi.list() */}
        <img src="/img/banner-default.jpg" alt="banner" />
      </div>

      <main>
        {loading && (
          <p className="muted" style={{ textAlign: "center" }}>
            Đang tải dữ liệu…
          </p>
        )}

        {err && (
          <p className="error" style={{ textAlign: "center" }}>
            {err}
          </p>
        )}

        {!loading &&
          !err &&
          sections.map(({ cat, list }) => (
            <section key={cat.MaDanhMuc} className="category-block">
              <h2 className="category-title">{cat.TenDanhMuc}</h2>

              <div className="grid">
                {list.slice(0, 4).map((item) => (
                  <ProductCard key={item.MaSanPham} p={item} />
                ))}
              </div>

              <div className="viewmore-wrap">
                <button
                  className="btn-viewmore"
                  onClick={() => navigate(`/sanpham/${cat.MaDanhMuc}`)}
                >
                  Xem thêm →
                </button>
              </div>
            </section>
          ))}

        {!loading && !err && sections.length === 0 && (
          <p className="muted" style={{ textAlign: "center" }}>
            Hiện chưa có sản phẩm nào.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
}

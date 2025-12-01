import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../pages/style/Header.css";
import { categories as categoriesApi, auth, cart as cartApi } from "../api/api";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cats, setCats] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const data = await categoriesApi.list();
        setCats(Array.isArray(data) ? data : []);
      } catch {
        setCats([]);
      }
    })();
  }, []);
  const activeId = useMemo(() => {
    const m = location.pathname.match(/^\/sanpham\/(\d+)$/);
    return m ? Number(m[1]) : null;
  }, [location.pathname]);

  const [me, setMe] = useState(() => auth.getLocalUser());
  const isAdmin = me?.LoaiTaiKhoan === "admin";

  useEffect(() => {
    (async () => {
      try {
        if (auth.getLocalToken() && !me) {
          const { user } = await auth.me();
          if (user) {
            localStorage.setItem("user", JSON.stringify(user));
            setMe(user);
          }
        }
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setMe(null);
      }
    })();
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "user" || e.key === "token") {
        setMe(auth.getLocalUser());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const doLogout = async () => {
    await auth.logout();
    localStorage.removeItem("cart");
    window.dispatchEvent(new Event("cart-updated"));
    setMe(null);
    navigate("/");
  };

  // ====== CART ======
  const [cart, setCart] = useState([]);
  const [cartHover, setCartHover] = useState(false);
  const cartRef = useRef(null);

  const refreshCart = () => {
    try {
      const data = JSON.parse(localStorage.getItem("cart")) || [];
      const safe = Array.isArray(data) ? data : [];
      const fixed = safe.map((x) => ({
        ...x,
        GiaBan: Number(x.GiaBan) || 0,
        SoLuong: Number(x.SoLuong) || 0,
      }));
      setCart(fixed);
    } catch {
      setCart([]);
    }
  };

  useEffect(() => {
    refreshCart();
    window.addEventListener("storage", refreshCart);
    window.addEventListener("cart-updated", refreshCart);
    return () => {
      window.removeEventListener("storage", refreshCart);
      window.removeEventListener("cart-updated", refreshCart);
    };
  }, []);

  useEffect(() => {
    (async () => {
      if (!me?.MaNguoiDung || !auth.getLocalToken()) return;
      try {
        const data = await cartApi.get();
        const mirror = (data?.items || []).map((i) => ({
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
      } catch {}
    })();
  }, [me?.MaNguoiDung]);

  const cartCount = useMemo(
    () => cart.reduce((s, i) => s + (Number(i.SoLuong) || 0), 0),
    [cart]
  );
  const cartTotal = useMemo(
    () => cart.reduce((s, i) => s + (Number(i.GiaBan) || 0) * (Number(i.SoLuong) || 0), 0),
    [cart]
  );
  const fmt = new Intl.NumberFormat("vi-VN");

  const toImg = (path) => {
    if (!path) return "/img/placeholder.png";
    const s = String(path);
    if (/^https?:\/\//i.test(s)) return s;
    const normalized = s.startsWith("/uploads/") ? s : `/uploads/${s}`;
    return `http://localhost:5000${normalized}`;
  };

  return (
    <>
      <nav>
        <div className="wrap nav-grid">
          <div className="brand">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
              aria-label="Trang chủ"
            >
              HQ<span>Apple</span>
            </a>
          </div>

          <div className="nav-center">
            <ul className="nav-links">
              {cats.map((c) => (
                <li key={c.MaDanhMuc}>
                  <a
                    href={`/sanpham/${c.MaDanhMuc}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/sanpham/${c.MaDanhMuc}`);
                    }}
                    className={activeId === Number(c.MaDanhMuc) ? "active" : ""}
                  >
                    {c.TenDanhMuc}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="nav-actions">
            <a
              href="/tim-kiem"
              className="icon-link"
              aria-label="Tìm kiếm"
              onClick={(e) => {
                e.preventDefault();
                navigate("/tim-kiem");
              }}
            >
              <i className="fas fa-search" />
            </a>

            {/* CART */}
            <div
              className="cart-wrapper"
              ref={cartRef}
              onMouseEnter={() => setCartHover(true)}
              onMouseLeave={() => setCartHover(false)}
            >
              <a
                href="/giohang"
                className="cart-btn"
                aria-label="Giỏ hàng"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/giohang");
                }}
              >
                <i className="fas fa-shopping-cart" />
                {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
              </a>

              {cartHover && (
                <div className="cart-popup" role="dialog" aria-label="Giỏ hàng">
                  <h4>🛒 Giỏ hàng ({cartCount})</h4>
                  {cart.length === 0 ? (
                    <p className="empty">Chưa có sản phẩm nào</p>
                  ) : (
                    <>
                      <ul className="cart-list">
                        {cart.map((item) => (
                          <li
                            key={
                              item.MaBienThe ||
                              item.id ||
                              `${item.TenSanPham}-${item.GiaBan}-${item.MauSac || ""}-${item.DungLuong || ""}`
                            }
                            className="cart-item"
                          >
                            <img
                              src={toImg(item.HinhAnh)}
                              alt={item.TenSanPham}
                              onError={(e) => (e.currentTarget.src = "/img/placeholder.png")}
                            />
                            <div className="cart-info">
                              <h5>{item.TenSanPham}</h5>
                              <p>
                                {item.MauSac || ""} {item.DungLuong || ""}
                              </p>
                              <span className="cart-price">
                                {fmt.format(Number(item.GiaBan) || 0)} ₫ × {Number(item.SoLuong) || 0}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <div className="cart-footer">
                        <div className="cart-total">
                          Tổng: <strong>{fmt.format(cartTotal)} ₫</strong>
                        </div>
                        <div className="cart-actions">
                          <a
                            href="/giohang"
                            className="view-cart-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              navigate("/giohang");
                            }}
                          >
                            Xem giỏ hàng
                          </a>
                          <a
                            href="#thanh-toan"
                            className="checkout-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("✅ Thanh toán demo (FE)!");
                              localStorage.removeItem("cart");
                              window.dispatchEvent(new Event("cart-updated"));
                            }}
                          >
                            Thanh toán
                          </a>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* USER / AUTH */}
            {me ? (
              <div className="user-menu">
                <button className="user-btn" aria-haspopup="menu">
                  <i className="fas fa-user-circle" />
                  <span className="user-name">{me.TenDangNhap || me.Email || "Tài khoản"}</span>
                </button>
                <div className="user-dropdown" role="menu">
                  {isAdmin && (
                    <a
                      href="/admin"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/admin");
                      }}
                    >
                      Bảng điều khiển Admin
                    </a>
                  )}
                  <a
                    href="/tai-khoan"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/tai-khoan");
                    }}
                  >
                    Thông tin tài khoản
                  </a>
                  <a>Xem đơn hàng</a>
                  <button onClick={doLogout}>Đăng xuất</button>
                </div>
              </div>
            ) : (
              <a
                href="/dang-nhap"
                onClick={(e) => {
                  e.preventDefault();
                  // lưu trang hiện tại để sau khi login quay lại
                  navigate("/dang-nhap", { state: { redirectTo: location.pathname } });
                }}
                aria-label="Đăng nhập"
                className="icon-link"
              >
                <i className="fas fa-user" />
              </a>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}

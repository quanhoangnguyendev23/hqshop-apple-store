import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { cart as cartApi, auth } from "../../api/api";
import "../style/giohang.css";
import { useNavigate } from "react-router-dom"; 

const fmt = new Intl.NumberFormat("vi-VN");

const toImg = (path) => {
  if (!path) return "/img/placeholder.png";
  const s = String(path);
  if (/^https?:\/\//i.test(s)) return s;
  const normalized = s.startsWith("/uploads/") ? s : `/uploads/${s}`;
  return `http://localhost:5000${normalized}`;
};

const getStockFromRow = (row) => {
  const raw =
    row.SoLuongTon ??
    row.SoLuongTonKho ??
    row.TonKho ??
    row.Ton ??
    null;

  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : Infinity;
};

export default function GioHang() {
  const [items, setItems] = useState([]);
  const [serverMode, setServerMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();       

  // load giỏ hàng
  useEffect(() => {
    (async () => {
      try {
        if (auth.getLocalToken()) {
          const data = await cartApi.get();
          setItems(Array.isArray(data?.items) ? data.items : []);
          setServerMode(true);
        } else {
          const local = JSON.parse(localStorage.getItem("cart") || "[]");
          setItems(Array.isArray(local) ? local : []);
          setServerMode(false);
        }
      } catch (e) {
        const local = JSON.parse(localStorage.getItem("cart") || "[]");
        setItems(Array.isArray(local) ? local : []);
        setServerMode(false);
      } finally {
        setLoading(false);
      }
      
    })();
  }, []);
  const saveLocal = (rows) => {
    setItems(rows);
    localStorage.setItem("cart", JSON.stringify(rows));
    window.dispatchEvent(new Event("cart-updated"));
  };
    console.log(localStorage);

  // tăng số lượng
  const handleIncrease = async (row) => {
    const current = Number(row.SoLuong) || 0;
    const stock = getStockFromRow(row);
    const maxAllowed = Math.min(5, stock);
    const next = current + 1;

    if (next > maxAllowed) {
      if (stock < 5 && stock !== Infinity) {
        alert(` Chỉ còn ${stock} sản phẩm trong kho cho biến thể này.`);
      } else {
        alert(" Mỗi biến thể chỉ được mua tối đa 5 sản phẩm.");
      }
      return;
    }

    if (serverMode) {
      await cartApi.updateItem(row.MaChiTietGioHang, { SoLuong: next });
      const data = await cartApi.get();
      setItems(Array.isArray(data?.items) ? data.items : []);
      window.dispatchEvent(new Event("cart-updated"));
    } else {
      const updated = items.map((i) =>
        i.MaBienThe === row.MaBienThe ? { ...i, SoLuong: next } : i
      );
      saveLocal(updated);
    }
  };

  // giảm số lượng
  const handleDecrease = async (row) => {
    const current = Number(row.SoLuong) || 1;
    const next = Math.max(current - 1, 1);

    if (serverMode) {
      await cartApi.updateItem(row.MaChiTietGioHang, { SoLuong: next });
      const data = await cartApi.get();
      setItems(Array.isArray(data?.items) ? data.items : []);
      window.dispatchEvent(new Event("cart-updated"));
    } else {
      const updated = items.map((i) =>
        i.MaBienThe === row.MaBienThe ? { ...i, SoLuong: next } : i
      );
      saveLocal(updated);
    }
  };
  const handleRemove = async (row) => {
    if (serverMode) {
      await cartApi.removeItem(row.MaChiTietGioHang);
      const data = await cartApi.get();
      setItems(Array.isArray(data?.items) ? data.items : []);
      window.dispatchEvent(new Event("cart-updated"));
    } else {
      const updated = items.filter((i) => i.MaBienThe !== row.MaBienThe);
      saveLocal(updated);
    }
  };

  const handleCheckout = () => {
    if (!items.length) return alert("🛒 Giỏ hàng đang trống!");

    if (!serverMode) {
      alert("Demo: Thanh toán local (vì bạn chưa đăng nhập).");
      localStorage.removeItem("cart");
      setItems([]);
      window.dispatchEvent(new Event("cart-updated"));
      return;
    }

    // đã đăng nhập => sang trang đặt hàng riêng
    navigate("/dat-hang"); 
  };

  const totalPrice = items.reduce(
    (sum, it) =>
      sum + Number(it.ThanhTien ?? (Number(it.GiaBan) * Number(it.SoLuong))),
    0
  );

  if (loading) {
    return (
      <div className="giohang-page">
        <Header />
        <div className="giohang-container">
          <p className="empty-cart">Đang tải giỏ hàng…</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="giohang-page">
      <Header />

      <div className="giohang-container">
        <h1>Giỏ hàng của bạn {serverMode ? "(server)" : "(local)"}</h1>

        {items.length === 0 ? (
          <p className="empty-cart">Chưa có sản phẩm nào trong giỏ hàng.</p>
        ) : (
          <>
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Phân loại</th>
                  <th>Giá</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const stock = getStockFromRow(item);
                  const maxAllowed = Math.min(5, stock);
                  const qty = Number(item.SoLuong) || 0;
                  const disablePlus = qty >= maxAllowed;

                  return (
                    <tr
                      key={
                        item.MaChiTietGioHang || item.MaBienThe || item.MaSanPham
                      }
                    >
                      <td>
                        <img
                          src={toImg(item.HinhAnh)}
                          alt={item.TenSanPham}
                          width="70"
                          onError={(e) =>
                            (e.currentTarget.src = "/img/placeholder.png")
                          }
                        />
                      </td>
                      <td>{item.TenSanPham}</td>
                      <td>
                        {[item.MauSac, item.DungLuong]
                          .filter(Boolean)
                          .join(" ")}
                      </td>
                      <td>{fmt.format(Number(item.GiaBan))} ₫</td>
                      <td>
                        <div className="qty-control">
                          <button onClick={() => handleDecrease(item)}>−</button>
                          <span>{qty}</span>
                          <button
                            onClick={() => handleIncrease(item)}
                            disabled={disablePlus}
                            title={
                              disablePlus
                                ? stock < 5 && stock !== Infinity
                                  ? `Chỉ còn ${stock} sản phẩm`
                                  : "Tối đa 5 sản phẩm / biến thể"
                                : ""
                            }
                          >
                            +
                          </button>
                        </div>
                        {stock !== Infinity && (
                          <div className="stock-hint">{`Còn lại: ${stock}`}</div>
                        )}
                      </td>
                      <td>
                        {fmt.format(
                          Number(
                            item.ThanhTien ?? item.GiaBan * item.SoLuong
                          )
                        )}{" "}
                        ₫
                      </td>
                      <td>
                        <button
                          className="remove-btn"
                          onClick={() => handleRemove(item)}
                        >
                          ❌
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="cart-summary">
              <h3>Tổng cộng: {fmt.format(totalPrice)} ₫</h3>
              <button className="checkout-btn" onClick={handleCheckout}>
                Thanh toán
              </button>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

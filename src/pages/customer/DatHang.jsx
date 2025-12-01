// src/pages/client/DatHang.jsx
import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { cart as cartApi, auth, addresses, orders } from "../../api/api";
import { useNavigate } from "react-router-dom";
import "../style/giohang.css"; // tận dụng style bảng giỏ hàng luôn

const fmt = new Intl.NumberFormat("vi-VN");

const toImg = (path) => {
  if (!path) return "/img/placeholder.png";
  const s = String(path);
  if (/^https?:\/\//i.test(s)) return s;
  const normalized = s.startsWith("/uploads/") ? s : `/uploads/${s}`;
  return `http://localhost:5000${normalized}`;
};

export default function DatHang() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addrList, setAddrList] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod"); // "cod" | "online"
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        // bắt buộc phải đăng nhập mới cho đặt hàng
        if (!auth.isLoggedIn()) {
          alert("Vui lòng đăng nhập để đặt hàng");
          navigate("/dang-nhap", { state: { redirectTo: "/dat-hang" } });
          return;
        }

        // 1. load giỏ từ localStorage
        let localCart = [];
        try {
          const raw = JSON.parse(localStorage.getItem("cart") || "[]");
          localCart = Array.isArray(raw) ? raw : [];
        } catch {
          localCart = [];
        }

        if (!localCart.length) {
          alert("Giỏ hàng đang trống");
          navigate("/giohang");
          return;
        }
        setItems(localCart);

        // 2. load địa chỉ
        const addrs = await addresses.listMine().catch(() => []);
        const list = Array.isArray(addrs) ? addrs : [];
        setAddrList(list);
        const def = list.find((a) => a.MacDinh === 1) || list[0];
        if (def) setSelectedAddrId(def.MaDiaChi);
      } catch (e) {
        console.error("DatHang load error:", e);
        alert("❌ Lỗi tải dữ liệu đặt hàng");
        navigate("/giohang");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const selectedAddr = addrList.find((a) => a.MaDiaChi === selectedAddrId);

  const fullAddress = selectedAddr
    ? `${selectedAddr.DiaChi || ""}, ${selectedAddr.PhuongXa || ""}, ${
        selectedAddr.QuanHuyen || ""
      }, ${selectedAddr.TinhThanh || ""}`
        .replace(/(,\s*)+/g, ", ")
        .replace(/^,\s*|\s*,\s*$/g, "")
    : "";

  const totalPrice = items.reduce(
    (sum, it) =>
      sum + Number(it.ThanhTien ?? Number(it.GiaBan) * Number(it.SoLuong)),
    0
  );

  const handlePlaceOrder = async () => {
    if (!items.length) {
      alert("Giỏ hàng đang trống");
      navigate("/giohang");
      return;
    }
    if (!selectedAddr) {
      alert("Vui lòng chọn địa chỉ giao hàng");
      return;
    }

    try {
      // 🔥 sync giỏ hàng local lên server trước khi checkout
      try {
        await cartApi.clear(); // cho sạch giỏ server cũ, optional
      } catch {}

      await cartApi.merge(items);

      if (paymentMethod === "cod") {
        // ===== COD =====
        const resp = await orders.checkoutOnline({
          DiaChiGiaoHang: fullAddress,
        });
        if (resp.paymentUrl) {
          window.location.href = resp.paymentUrl;
        }

        alert(`✅ Đặt hàng thành công (COD). Mã đơn: ${resp.MaDonHang}`);
        // clear giỏ local
        localStorage.removeItem("cart");
        window.dispatchEvent(new Event("cart-updated"));
        navigate("/");
      } else {
        // ===== ONLINE DEMO =====
        const resp = await orders.checkoutOnline({
          DiaChiGiaoHang: fullAddress,
        });

        // clear giỏ local trước khi đi thanh toán
        localStorage.removeItem("cart");
        window.dispatchEvent(new Event("cart-updated"));

        if (resp.paymentUrl) {
          // redirect sang trang thanh toán online (demo)
          window.location.href = resp.paymentUrl;
        } else {
          alert(
            `✅ Đã tạo đơn online (demo). Mã đơn: ${resp.MaDonHang}, nhưng chưa có paymentUrl.`
          );
          navigate("/");
        }
      }
    } catch (e) {
      console.error("handlePlaceOrder:", e);
      alert(e.message || "❌ Lỗi tạo đơn hàng");
    }
  };

  if (loading) {
    return (
      <div className="giohang-page">
        <Header />
        <div className="giohang-container">
          <p className="empty-cart">Đang tải dữ liệu đặt hàng…</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="giohang-page">
      <Header />
      <div className="giohang-container">
        <h1>Đặt hàng</h1>

        {/* Khối địa chỉ giao hàng */}
        <div className="checkout-address">
          <h3>Địa chỉ giao hàng</h3>
          {addrList.length === 0 ? (
            <p>
              Bạn chưa có địa chỉ. Vào mục "Địa chỉ" để thêm trước khi đặt hàng.
            </p>
          ) : (
            <select
              value={selectedAddrId || ""}
              onChange={(e) => setSelectedAddrId(Number(e.target.value))}
            >
              {addrList.map((a) => (
                <option key={a.MaDiaChi} value={a.MaDiaChi}>
                  {a.DiaChi} - {a.PhuongXa} - {a.QuanHuyen} - {a.TinhThanh}
                  {a.MacDinh ? " (Mặc định)" : ""}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Khối phương thức thanh toán */}
        <div className="checkout-payment" style={{ marginTop: 20 }}>
          <h3>Phương thức thanh toán</h3>
          <label style={{ display: "block", marginBottom: 4 }}>
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />{" "}
            Thanh toán khi nhận hàng (COD)
          </label>
          <label style={{ display: "block" }}>
            <input
              type="radio"
              name="paymentMethod"
              value="online"
              checked={paymentMethod === "online"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />{" "}
            Thanh toán online (demo)
          </label>
        </div>

        {/* Khối tóm tắt đơn hàng */}
        <h3 style={{ marginTop: 20 }}>Sản phẩm trong đơn</h3>
        <table className="cart-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Phân loại</th>
              <th>Giá</th>
              <th>Số lượng</th>
              <th>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.MaChiTietGioHang || it.MaBienThe}>
                <td>
                  <img
                    src={toImg(it.HinhAnh)}
                    alt={it.TenSanPham}
                    width="70"
                    onError={(e) =>
                      (e.currentTarget.src = "/img/placeholder.png")
                    }
                  />
                </td>
                <td>{it.TenSanPham}</td>
                <td>{[it.MauSac, it.DungLuong].filter(Boolean).join(" ")}</td>
                <td>{fmt.format(Number(it.GiaBan))} ₫</td>
                <td>{it.SoLuong}</td>
                <td>
                  {fmt.format(
                    Number(
                      it.ThanhTien ?? Number(it.GiaBan) * Number(it.SoLuong)
                    )
                  )}{" "}
                  ₫
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Tổng tiền + nút đặt hàng */}
        <div className="cart-summary" style={{ marginTop: 20 }}>
          <h3>Tổng cộng: {fmt.format(totalPrice)} ₫</h3>
          <button
            className="checkout-btn"
            onClick={handlePlaceOrder}
            disabled={!items.length || !selectedAddr}
          >
            Xác nhận đặt hàng
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}

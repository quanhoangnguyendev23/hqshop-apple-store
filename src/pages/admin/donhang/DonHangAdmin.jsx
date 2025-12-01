// src/pages/admin/donhang/DonHangAdmin.jsx
import React, { useEffect, useState } from "react";
import { orders } from "../../../api/api";
import "../../style/donhang.css";

const fmt = new Intl.NumberFormat("vi-VN");

// Chuẩn hoá TrangThai về mã số 0..4, support cả kiểu string cũ
// 0: Chờ xét duyệt
// 1: Đã xác nhận
// 2: Đang giao
// 3: Giao thành công
// 4: Đã huỷ
const getTrangThaiCode = (o) => {
  const v = o?.TrangThai;
  const n = Number(v);
  if (!Number.isNaN(n)) return n;

  const s = String(v || "").toUpperCase().trim();
  switch (s) {
    case "CHO_PHE_DUYET":
    case "CHO_XU_LY":
      return 0;
    case "DA_XAC_NHAN":
      return 1;
    case "DANG_GIAO":
      return 2;
    case "GIAO_THANH_CONG":
    case "HOAN_THANH":
      return 3;
    case "DA_HUY":
      return 4;
    default:
      return -1;
  }
};

const renderTrangThaiLabel = (codeOrOrder) => {
  const code =
    typeof codeOrOrder === "number"
      ? codeOrOrder
      : getTrangThaiCode(codeOrOrder);

  switch (code) {
    case 0:
      return "Chờ xét duyệt";
    case 1:
      return "Đã xác nhận";
    case 2:
      return "Đang giao";
    case 3:
      return "Giao thành công";
    case 4:
      return "Đã huỷ";
    default:
      return "Không rõ";
  }
};

const renderThanhToanLabel = (raw) => {
  const s = String(raw || "").toLowerCase();
  if (s.includes("chưa")) return "Chưa thanh toán";
  if (s.includes("chờ")) return "Chờ thanh toán";
  if (s.includes("đã") || s.includes("da")) return "Đã thanh toán";
  return raw || "Không rõ";
};

// Tính thống kê từ list đơn hàng
const calcStats = (list) => {
  const totalOrders = list.length;
  const totalRevenue = list.reduce(
    (s, o) => s + Number(o.TongTien || 0),
    0
  );

  const choXuLy = list.filter((x) => getTrangThaiCode(x) === 0).length;
  const daXacNhan = list.filter((x) => getTrangThaiCode(x) === 1).length;
  const dangGiao = list.filter((x) => getTrangThaiCode(x) === 2).length;
  const hoanThanh = list.filter((x) => getTrangThaiCode(x) === 3).length;
  const daHuy = list.filter((x) => getTrangThaiCode(x) === 4).length;

  return {
    totalOrders,
    totalRevenue,
    choXuLy,
    dangGiao,
    daXacNhan,
    hoanThanh,
    daHuy,
  };
};
const STATUS_OPTIONS = [
  { value: 0, label: "Chờ xét duyệt" },
  { value: 1, label: "Đã xác nhận" },
  { value: 2, label: "Đang giao" },
  { value: 3, label: "Giao thành công" },
  { value: 4, label: "Đã huỷ" },
];

export default function DonHangAdmin() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    choXuLy: 0,
    dangGiao: 0,
    daXacNhan: 0,
    hoanThanh: 0,
    daHuy: 0,
  });

  const [ordersList, setOrdersList] = useState([]);
  const [updatingId, setUpdatingId] = useState(null);
  const [filterCode, setFilterCode] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const all = await orders.listAdmin();
        const list = Array.isArray(all?.items)
          ? all.items
          : Array.isArray(all)
          ? all
          : [];

        setOrdersList(list);
        setStats(calcStats(list));
      } catch (e) {
        console.error(e);
        alert(e.message || "Lỗi load dashboard");
      }
    })();
  }, []);

  const latestOrders = ordersList.slice(0, 5);

  const visibleOrders =
    filterCode === null
      ?  ordersList
      : ordersList.filter((o) => getTrangThaiCode(o) === filterCode);

  const handleChangeStatus = async (order, newCode) => {
    const id = order.MaDonHang;
    if (
      !window.confirm(
        `Đổi trạng thái đơn #${id} từ "${renderTrangThaiLabel(
          order
        )}" sang "${renderTrangThaiLabel(newCode)}"?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(id);
      await orders.update(id, { TrangThai: Number(newCode) });

      const newList = ordersList.map((o) =>
        o.MaDonHang === id ? { ...o, TrangThai: Number(newCode) } : o
      );
      setOrdersList(newList);
      setStats(calcStats(newList));
    } catch (e) {
      console.error("change status:", e);
      alert(e.message || "Lỗi cập nhật trạng thái đơn");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Quản Lý Đơn Hàng</h1>

      <div className="stats-grid">
        <div
          className="stat-box blue"
          onClick={() => setFilterCode(null)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.totalOrders}</h3>
          <p>Tổng đơn hàng</p>
        </div>
        <div
          className="stat-box green"
          onClick={() => setFilterCode(null)}
          style={{ cursor: "pointer" }}
        >
          <h3>{fmt.format(stats.totalRevenue)} ₫</h3>
          <p>Tổng doanh thu đơn hàng</p>
        </div>
        <div
          className="stat-box orange"
          onClick={() => setFilterCode(0)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.choXuLy}</h3>
          <p>Chờ xét duyệt</p>
        </div>
        <div
          className="stat-box purple"
          onClick={() => setFilterCode(1)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.daXacNhan}</h3>
          <p>Đã xác nhận</p>
        </div>
        <div
          className="stat-box purple"
          onClick={() => setFilterCode(2)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.dangGiao}</h3>
          <p>Đang giao</p>
        </div>
        <div
          className="stat-box yellow"
          onClick={() => setFilterCode(3)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.hoanThanh}</h3>
          <p>Giao thành công</p>
        </div>
        <div
          className="stat-box red"
          onClick={() => setFilterCode(4)}
          style={{ cursor: "pointer" }}
        >
          <h3>{stats.daHuy}</h3>
          <p>Đã huỷ</p>
        </div>
      </div>

      <h2 style={{ marginTop: 30 }}>5 đơn hàng mới nhất / theo bộ lọc</h2>
      <table className="order-table">
        <thead>
          <tr>
            <th>Mã đơn</th>
            <th>Khách hàng</th>
            <th>Ngày đặt</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th>Thanh toán</th>
          </tr>
        </thead>
        <tbody>
          {visibleOrders.map((o) => {
            const code = getTrangThaiCode(o);
            const safeCode = code < 0 ? 0 : code;

            return (
              <tr key={o.MaDonHang}>
                <td>{o.MaDonHang}</td>
                <td>{o.MaNguoiDung}</td>
                <td>
                  {o.NgayDat || o.NgayTao
                    ? new Date(o.NgayDat || o.NgayTao).toLocaleString("vi-VN")
                    : ""}
                </td>
                <td>{fmt.format(Number(o.TongTien || 0))} ₫</td>
                <td>
                  <select
                    className="status-select"
                    disabled={updatingId === o.MaDonHang}
                    value={safeCode}
                    onChange={(e) =>
                      handleChangeStatus(o, Number(e.target.value))
                    }
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{renderThanhToanLabel(o.TrangThaiThanhToan)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

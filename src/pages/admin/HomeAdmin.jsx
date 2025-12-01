import React, { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import {
  BarChart3,
  ShoppingBag,
  Layers3,
  ClipboardList,
  Menu,
} from "lucide-react";
import "../style/admin.css";

export default function HomeAdmin() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="khung-quantri">
      <aside className={`thanh-ben ${collapsed ? "collapsed" : ""}`}>
        <div className="logo-wrap">
          <h2 className="logo">{collapsed ? "HQ" : "HQ Admin"}</h2>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="menu-admin">
          <NavLink to="/admin" end>
            <BarChart3 size={18} />
            {!collapsed && <span>Tổng quan</span>}
          </NavLink>

          <NavLink to="/admin/sanpham">
            <ShoppingBag size={18} />
            {!collapsed && <span>Sản phẩm</span>}
          </NavLink>

          <NavLink to="/admin/danhmuc">
            <Layers3 size={18} />
            {!collapsed && <span>Danh Mục</span>}
          </NavLink>

          <NavLink to="/admin/flashsale">
            <Layers3 size={18} />
            {!collapsed && <span>Người Dùng</span>}
          </NavLink>

          <NavLink to="/admin/donhang">
            <ClipboardList size={18} />
            {!collapsed && <span>Đơn hàng</span>}
          </NavLink>

        </nav>
      </aside>

      <main className="noi-dung">
        <Outlet />
      </main>
    </div>
  );
}

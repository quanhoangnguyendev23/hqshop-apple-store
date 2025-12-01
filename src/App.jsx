import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./pages/customer/Home";
import SanPham from "./pages/customer/sanphamcus/SanPhamPro";
import ChiTietSanPham from "./pages/customer/chitietsp/ChiTietPro";
import Auth from "../src/components/auth";
import GioHang from "./pages/customer/giohang";
import DatHang from "./pages/customer/DatHang";
import DonHangAdmin from "./pages/admin/donhang/DonHangAdmin";
import SoSanh from "./pages/customer/compare/CompareByCat";
import HomeAdmin from "./pages/admin/HomeAdmin";
import SanPhamAdmin from "./pages/admin/sanpham/SanPhamAdmin";
import SanPhamBienTheAdmin from "./pages/admin/sanpham/bienthe/BTAdmin";
import MotaAdmin from "./pages/admin/motaAdmin";
import ThongSoAdmin from "./pages/admin/thongsoAdmin";
import DanhMucAdmin from "./pages/admin/danhmuc/DanhMucAdmin";
import ThongTin from "./pages/customer/thongtin";
import DanhGia from "./pages/customer/danhgia";
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sanpham/:danhMuc" element={<SanPham />} />
        <Route path="/chitiet/:id" element={<ChiTietSanPham />} />
        <Route path="/giohang" element={<GioHang />} />
        <Route path="/dat-hang" element={<DatHang />} />
        <Route path="/so-sanh" element={<SoSanh />} />
        <Route path="/dang-nhap" element={<Auth />} /> {/* 🆕 */}
        <Route path="/tai-khoan" element={<ThongTin />} />
        <Route path="/danh-gia/:id" element={<DanhGia />} />
        <Route path="/admin" element={<HomeAdmin />}>
          <Route index element={<div>📊 Tổng quan Admin</div>} />
          <Route path="sanpham" element={<SanPhamAdmin />} />
          <Route path="donhang" element={<DonHangAdmin />} />

          <Route path="danhmuc" element={<DanhMucAdmin />} />
          <Route path="thongso" element={<ThongSoAdmin />} />
          <Route path="sanpham/:id/bienthe" element={<SanPhamBienTheAdmin />} />
          <Route path="sanpham/:id/mota" element={<MotaAdmin />} />
          <Route path="sanpham/:id/thongso" element={<ThongSoAdmin />} />
          <Route path="sanpham/:id/series" element={<DanhMucAdmin />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

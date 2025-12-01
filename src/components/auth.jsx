import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth, cart as cartApi } from "../api/api";
import "../pages/style/Auth.css";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialMode = location.state?.mode === "register" ? false : true;

  const [isLogin, setIsLogin] = useState(initialMode);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.email?.trim()) return "Vui lòng nhập email (hoặc tên đăng nhập).";
    if (!form.password?.trim()) return "Vui lòng nhập mật khẩu.";
    if (!isLogin) {
      if (!form.username?.trim()) return "Vui lòng nhập tên người dùng.";
      if (form.username.trim().length < 3) return "Tên người dùng tối thiểu 3 ký tự.";
      if (form.password.length < 6) return "Mật khẩu tối thiểu 6 ký tự.";
    }
    return "";
  };

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const afterLoginSuccess = async () => {
    try {
      const local = JSON.parse(localStorage.getItem("cart") || "[]");
      const rows = (Array.isArray(local) ? local : [])
        .filter((x) => Number(x.SoLuong) > 0 && Number.isInteger(Number(x.MaBienThe)))
        .map((x) => ({ MaBienThe: Number(x.MaBienThe), SoLuong: Number(x.SoLuong) }));
      if (rows.length) await cartApi.merge(rows);
    } catch {}

    localStorage.removeItem("cart");

    try {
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
    } catch {}

    window.dispatchEvent(new Event("cart-updated"));
    const backTo = location.state?.redirectTo || "/";
    navigate(backTo, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const msg = validate();
    if (msg) return setErr(msg);

    setLoading(true);
    try {
      if (isLogin) {
        const payload = { login: form.email.trim(), password: form.password };
        await auth.login(payload);
        await afterLoginSuccess();
      } else {
        const payload = {
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        };
        await auth.register(payload);
        alert("✅ Đăng ký thành công! Hãy đăng nhập.");
        setIsLogin(true);
      }
    } catch (e2) {
      setErr(e2?.message || "Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div style={{ width: "100%", maxWidth: 540, marginBottom: 12 }}>
       
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <h1>{isLogin ? "Đăng nhập" : "Đăng ký"}</h1>
          <p>Chào mừng bạn quay lại 👋</p>
        </div>

        {err && <div className="auth-error">{err}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label>Tên người dùng</label>
              <input
                type="text"
                name="username"
                placeholder="Tên người dùng"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>{isLogin ? "Email hoặc Tên đăng nhập" : "Email"}</label>
            <input
              type="text"
              name="email"
              placeholder={isLogin ? "Email hoặc Tên đăng nhập" : "Email"}
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group password-field">
            <label>Mật khẩu</label>
            <input
              type={showPw ? "text" : "password"}
              name="password"
              placeholder="Mật khẩu"
              value={form.password}
              onChange={handleChange}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              title={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPw ? "🙈" : "👁️"}
            </button>
          </div>

          <div className="auth-actions">
            <button className="submit-btn" type="submit" disabled={loading}>
              {loading ? "Đang xử lý..." : isLogin ? "Đăng nhập" : "Đăng ký"}
            </button>
          </div>
        </form>

        <p className="auth-legal">
          {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
          <button
            onClick={() => {
              setErr("");
              setIsLogin(!isLogin);
            }}
            className="toggle-btn"
            type="button"
          >
            {isLogin ? "Đăng ký" : "Đăng nhập"}
          </button>
          {" · "}
          <button
            type="button"
            className="toggle-btn"
            onClick={() => navigate("/")}
            aria-label="Về trang chủ"
          >
            Về trang chủ
          </button>
        </p>
      </div>

    
    </div>
  );
}

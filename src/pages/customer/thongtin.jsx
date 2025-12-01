// src/pages/customer/TaiKhoan.jsx
import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { auth, users, addresses } from "../../api/api";
import "../style/thongtin.css"
const emptyAddr = {
  DiaChi: "",
  TinhThanh: "",
  QuanHuyen: "",
  PhuongXa: "",
  SoDienThoaiNhan: "",
};

export default function TaiKhoan() {
  const [me, setMe] = useState(null);
  const [profile, setProfile] = useState({
    TenDangNhap: "",
    SoDienThoai: "",
    DiaChi: "",
  });
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null); // null | {MaDiaChi,...} | "new"
  const [formAddr, setFormAddr] = useState(emptyAddr);
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    const { user } = await auth.me();
    setMe(user);
    setProfile({
      TenDangNhap: user.TenDangNhap || "",
      SoDienThoai: user.SoDienThoai || "",
      DiaChi: user.DiaChi || "",
    });
    const rows = await addresses.listMine();
    setList(Array.isArray(rows) ? rows : []);
  };

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const onSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await users.updateProfile(profile);
      alert("✅ Đã cập nhật hồ sơ!");
      const merged = { ...(me || {}), ...updated };
      setMe(merged);
      localStorage.setItem("user", JSON.stringify(merged));
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      alert(err?.message || "Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing("new");
    setFormAddr(emptyAddr);
  };
  const openEdit = (row) => {
    setEditing(row);
    setFormAddr({ ...row });
  };

  const saveAddr = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing === "new") {
        await addresses.create({ ...formAddr, MacDinh: 0 });
      } else {
        await addresses.update(editing.MaDiaChi, { ...formAddr });
      }
      await loadAll();
      setEditing(null);
      alert("✅ Lưu địa chỉ thành công!");
    } catch (err) {
      alert(err?.message || "Lưu địa chỉ thất bại");
    } finally {
      setLoading(false);
    }
  };

  const delAddr = async (id) => {
    if (!window.confirm("Xóa địa chỉ này?")) return;
    try {
      await addresses.remove(id);
      await loadAll();
    } catch (e) {
      alert(e?.message || "Xóa thất bại");
    }
  };

  const makeDefault = async (id) => {
    try {
      await addresses.setDefault(id);
      await loadAll();
    } catch (e) {
      alert(e?.message || "Không đặt mặc định được");
    }
  };

  return (
    <div>
      <Header />

      <div
        className="wrap"
        style={{ maxWidth: 980, margin: "24px auto", padding: "0 12px" }}
      >
        <h1>Thông tin tài khoản</h1>

        {/* Hồ sơ */}
        <section className="card">
          <h3>Hồ sơ</h3>
          <form onSubmit={onSaveProfile} className="form-grid">
            <label>Tên hiển thị</label>
            <input
              value={profile.TenDangNhap}
              onChange={(e) =>
                setProfile({ ...profile, TenDangNhap: e.target.value })
              }
            />

            <label>Email (không đổi tại đây)</label>
            <input value={me?.Email || ""} disabled />

            <label>Số điện thoại</label>
            <input
              value={profile.SoDienThoai}
              onChange={(e) =>
                setProfile({ ...profile, SoDienThoai: e.target.value })
              }
            />

            <label>Địa chỉ (ngắn)</label>
            <input
              value={profile.DiaChi}
              onChange={(e) =>
                setProfile({ ...profile, DiaChi: e.target.value })
              }
            />

            <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
              <button disabled={loading}>Lưu hồ sơ</button>
            </div>
          </form>
        </section>

        {/* Địa chỉ */}
        <section className="card" style={{ marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h3>Địa chỉ nhận hàng</h3>
            <button onClick={openNew}>+ Thêm địa chỉ</button>
          </div>

          {!list.length ? (
            <p style={{ color: "#666" }}>Chưa có địa chỉ nào.</p>
          ) : (
            <ul className="addr-list">
              {list.map((a) => (
                <li key={a.MaDiaChi} className="addr-item">
                  <div>
                    <strong>{a.DiaChi}</strong>
                    <div>
                      {a.PhuongXa}, {a.QuanHuyen}, {a.TinhThanh}
                    </div>
                    <div>📞 {a.SoDienThoaiNhan || me?.SoDienThoai || ""}</div>
                    {a.MacDinh ? <span className="badge">Mặc định</span> : null}
                  </div>
                  <div className="addr-actions">
                    {!a.MacDinh && (
                      <button onClick={() => makeDefault(a.MaDiaChi)}>
                        Đặt mặc định
                      </button>
                    )}
                    <button onClick={() => openEdit(a)}>Sửa</button>
                    <button onClick={() => delAddr(a.MaDiaChi)}>Xóa</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Form thêm/sửa địa chỉ */}
          {editing && (
            <form
              onSubmit={saveAddr}
              className="form-grid"
              style={{ marginTop: 12 }}
            >
              <h4 style={{ gridColumn: "1 / -1" }}>
                {editing === "new" ? "Thêm địa chỉ" : "Sửa địa chỉ"}
              </h4>

              <label>Địa chỉ</label>
              <input
                value={formAddr.DiaChi}
                onChange={(e) =>
                  setFormAddr({ ...formAddr, DiaChi: e.target.value })
                }
                required
              />

              <label>Tỉnh/Thành</label>
              <input
                value={formAddr.TinhThanh}
                onChange={(e) =>
                  setFormAddr({ ...formAddr, TinhThanh: e.target.value })
                }
                required
              />

              <label>Quận/Huyện</label>
              <input
                value={formAddr.QuanHuyen}
                onChange={(e) =>
                  setFormAddr({ ...formAddr, QuanHuyen: e.target.value })
                }
                required
              />

              <label>Phường/Xã</label>
              <input
                value={formAddr.PhuongXa}
                onChange={(e) =>
                  setFormAddr({ ...formAddr, PhuongXa: e.target.value })
                }
                required
              />

              <label>SĐT nhận</label>
              <input
                value={formAddr.SoDienThoaiNhan || ""}
                onChange={(e) =>
                  setFormAddr({
                    ...formAddr,
                    SoDienThoaiNhan: e.target.value,
                  })
                }
              />

              <div
                style={{
                  gridColumn: "1 / -1",
                  marginTop: 8,
                  display: "flex",
                  gap: 8,
                }}
              >
                <button disabled={loading}>Lưu</button>
                <button type="button" onClick={() => setEditing(null)}>
                  Hủy
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
}

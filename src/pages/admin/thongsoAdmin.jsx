import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { spec, products as productsApi } from "../../api/api";
import "../style/thongsoAdmin.css";

const toPairs = (arr = []) =>
  arr.map((x) => ({
    KeyID: Number(x.KeyID || 0),
    TenThongSo: x.TenThongSo || "",
    GiaTri: x.GiaTri ?? "",
    Nhom: x.Nhom || "",
    DonVi: x.DonVi || "",
    ThuTu: Number(x.ThuTu || 0),
  }));

export default function ThongSoAdmin() {
  const { id } = useParams();
  const pid = Number(id || 0);

  const [prod, setProd] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pid) return;
    (async () => {
      setLoading(true);
      setMsg("");
      try {
        const p = await productsApi.get(pid);
        setProd(p);

        const s = await spec.byProduct(pid);
        setSpecs(toPairs(s));

        if (!s || s.length === 0) {
          setMsg(
            "Danh mục của sản phẩm chưa khai báo thông số. Vào 'Danh mục' → 'Thông số danh mục' để thêm template."
          );
        }
      } catch (e) {
        console.error(e);
        setMsg("Không tải được dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, [pid]);

  const setSpecField = (i, val) => {
    setSpecs((arr) => {
      const cp = [...arr];
      cp[i] = { ...cp[i], GiaTri: val };
      return cp;
    });
  };

  const saveSpecs = async () => {
    if (!pid) {
      setMsg(" ID sản phẩm không hợp lệ.");
      return;
    }
    try {
      setSaving(true);
      setMsg("");

      const items = specs.map((x) => ({
        KeyID: x.KeyID,
        GiaTri: String(x.GiaTri || "").trim(),
      }));

      await spec.saveProduct(pid, items);

      const s = await spec.byProduct(pid);
      setSpecs(toPairs(s));

      setMsg(" Đã lưu thông số cho sản phẩm");
    } catch (e) {
      console.error(e);
      setMsg(" Lưu thông số thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (!pid) return <div>❗ ID sản phẩm không hợp lệ.</div>;
  if (loading) return <div>Đang tải…</div>;

  return (
    <div className="spec-container">
      <h2 className="spec-title">
        ⚙️ Thông số SẢN PHẨM #{pid} — {prod?.TenSanPham || "(không tên)"}
      </h2>

      {msg && <div className="spec-note">{msg}</div>}

      <div>
        <button className="btn" onClick={saveSpecs} disabled={saving}>
          {saving ? "Đang lưu…" : "💾 Lưu thông số sản phẩm"}
        </button>

        <table className="spec-table" style={{ marginTop: 20 }}>
          <thead>
            <tr>
              <th>Thông số</th>
              <th>Giá trị</th>
            </tr>
          </thead>

          <tbody>
            {specs.length === 0 ? (
              <tr>
                <td colSpan={2} style={{ textAlign: "center", padding: 12 }}>
                  Chưa có thông số nào cho sản phẩm này.
                  <br />
                  Hãy kiểm tra template ở màn{" "}
                  <b>Danh mục &gt; Thông số danh mục</b>.
                </td>
              </tr>
            ) : (
              specs.map((r, i) => (
                <tr key={`${r.KeyID}-${i}`}>
                  <td>
                    {r.TenThongSo}
                    {r.DonVi ? ` (${r.DonVi})` : ""}
                  </td>
                  <td>
                    <input
                      className="spec-input"
                      value={r.GiaTri}
                      onChange={(e) => setSpecField(i, e.target.value)}
                      placeholder="Nhập giá trị thông số cho sản phẩm"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

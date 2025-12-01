import React, { useState, useMemo, useEffect } from "react";
import { variants } from "../../../../api/api";

export default function BTCreateModal({
  sp,
  loai = [],
  giaTriTheoLoai = {},
  existingVariants = [],
  onClose,
  reloadData,
}) {
  const fmt = new Intl.NumberFormat("vi-VN");

  const [saving, setSaving] = useState(false);
  const [colorPrimary, setColorPrimary] = useState("");
  const [colorImage, setColorImage] = useState(null);
  const [colorPreview, setColorPreview] = useState(null);

  const [groupSelects, setGroupSelects] = useState({});
  const [comboInputs, setComboInputs] = useState({});
  const [fallbackImage, setFallbackImage] = useState(null);
  const [fallbackPreview, setFallbackPreview] = useState(null);

  useEffect(() => {
    return () => {
      if (colorPreview) URL.revokeObjectURL(colorPreview);
      if (fallbackPreview) URL.revokeObjectURL(fallbackPreview);
    };
  }, [colorPreview, fallbackPreview]);

  // --- phân loại loại "Màu" riêng
  const looksLikeColor = (name = "") =>
    String(name).toLowerCase().includes("màu") ||
    String(name).toLowerCase().includes("color");

  const { colorType, otherTypes } = useMemo(() => {
    if (!Array.isArray(loai) || loai.length === 0)
      return { colorType: null, otherTypes: [] };
    const colorIdx = loai.findIndex((l) => looksLikeColor(l.TenThuocTinh));
    if (colorIdx !== -1) {
      const ct = loai[colorIdx];
      const rest = loai.filter((_, i) => i !== colorIdx);
      return { colorType: ct, otherTypes: rest };
    }
    return { colorType: null, otherTypes: loai };
  }, [loai]);

  // --- tạo tổ hợp các biến thể được chọn
  const comboRows = useMemo(() => {
    if (colorType && !colorPrimary) return [];
    const groups = otherTypes.map((t) => {
      const selSet = groupSelects[t.MaLoaiBienThe];
      const list = selSet && selSet.size ? [...selSet] : [];
      return { type: t, selected: list };
    });

    if (groups.length === 0) return [{ key: "__single__", ids: [], labels: [] }];
    if (groups.some((g) => g.selected.length === 0)) return [];

    const arrays = groups.map((g) => g.selected);
    const product = cartesian(...arrays);

    return product.map((idTuple) => {
      const labels = idTuple.map((id, idx) => {
        const t = otherTypes[idx];
        const val = (giaTriTheoLoai[t.MaLoaiBienThe] || []).find(
          (x) => String(x.MaGiaTri) === String(id)
        );
        return `${t.TenThuocTinh}: ${val?.GiaTri ?? id}`;
      });
      const key = idTuple.join("|");
      return { key, ids: idTuple, labels };
    });
  }, [colorType, colorPrimary, otherTypes, groupSelects, giaTriTheoLoai]);

  function cartesian(...arrs) {
    if (arrs.length === 0) return [[]];
    return arrs.reduce(
      (a, b) => a.flatMap((x) => b.map((y) => [...x, y])),
      [[]]
    );
  }

  const existingSignatures = useMemo(() => {
    const norm = (s) =>
      String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
    return new Set((existingVariants || []).map((bt) => norm(bt.DanhSachGiaTri)));
  }, [existingVariants]);

  const signatureFromSelection = (ids, includeColor) => {
    const parts = [];
    if (includeColor && colorType) {
      const v =
        (giaTriTheoLoai[colorType.MaLoaiBienThe] || []).find(
          (x) => String(x.MaGiaTri) === String(colorPrimary)
        )?.GiaTri || colorPrimary;
      parts.push(`${colorType.TenThuocTinh}: ${v}`);
    }
    ids.forEach((id, idx) => {
      const t = otherTypes[idx];
      const v =
        (giaTriTheoLoai[t.MaLoaiBienThe] || []).find(
          (x) => String(x.MaGiaTri) === String(id)
        )?.GiaTri || id;
      parts.push(`${t.TenThuocTinh}: ${v}`);
    });
    return parts.join(", ").toLowerCase().replace(/\s+/g, " ").trim();
  };

  const setColorFileWithPreview = (file) => {
    if (colorPreview) URL.revokeObjectURL(colorPreview);
    setColorImage(file || null);
    setColorPreview(file ? URL.createObjectURL(file) : null);
  };

  const setFallbackFileWithPreview = (file) => {
    if (fallbackPreview) URL.revokeObjectURL(fallbackPreview);
    setFallbackImage(file || null);
    setFallbackPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (colorType && !colorPrimary)
        return alert(`Vui lòng chọn 1 giá trị cho "${colorType.TenThuocTinh}".`);
      if (otherTypes.length > 0 && comboRows.length === 0)
        return alert("Hãy chọn ít nhất 1 giá trị ở mỗi loại để tạo tổ hợp.");

      const rows =
        otherTypes.length === 0 ? [{ key: "__single__", ids: [] }] : comboRows;

      for (const row of rows) {
        const inp = comboInputs[row.key] || {};
        if (inp.GiaBan === "" || inp.GiaBan == null)
          return alert("Nhập giá cho từng tổ hợp.");
        if (inp.SoLuong === "" || inp.SoLuong == null)
          return alert("Nhập số lượng cho từng tổ hợp.");
      }

      const filterNewRows = rows.filter((row) => {
        const sig = signatureFromSelection(row.ids, !!colorType);
        return !existingSignatures.has(sig);
      });

      if (filterNewRows.length === 0)
        return alert("Các tổ hợp bạn chọn đã tồn tại.");

      const baseIds = [];
      if (colorType) baseIds.push(String(colorPrimary));

      for (const row of filterNewRows) {
        const values = [...baseIds, ...row.ids.map(String)];
        const inp = comboInputs[row.key] || {};
        const fileToUse = colorType ? colorImage : fallbackImage;

        const formData = new FormData();
        formData.append("MaSanPham", sp?.MaSanPham);
        formData.append("GiaTriChon", JSON.stringify(values));
        formData.append("GiaBan", Number(inp.GiaBan) || 0);
        formData.append("SoLuong", Number(inp.SoLuong) || 0);
        if (fileToUse) formData.append("HinhAnh", fileToUse);

        await variants.create(formData);
      }

      alert("✅ Đã thêm biến thể mới!");
      onClose();
      reloadData();
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi thêm biến thể!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Thêm biến thể mới</h2>

        {colorType && (
          <div className="loai-block">
            <label className="loai-label">{colorType.TenThuocTinh}</label>
            <div className="radio-group">
              {(giaTriTheoLoai[colorType.MaLoaiBienThe] || []).map((g) => (
                <label key={g.MaGiaTri} className="radio-option">
                  <input
                    type="radio"
                    name={`color_${colorType.MaLoaiBienThe}`}
                    value={String(g.MaGiaTri)}
                    checked={String(colorPrimary) === String(g.MaGiaTri)}
                    onChange={(e) => setColorPrimary(e.target.value)}
                  />
                  {g.GiaTri}
                </label>
              ))}
            </div>

            <div style={{ marginTop: 8 }}>
              <label>Ảnh cho màu đã chọn (tuỳ chọn)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setColorFileWithPreview(e.target.files?.[0] || null)
                }
                disabled={!colorPrimary}
              />
              {!colorPrimary && (
                <p className="hint">Hãy chọn màu trước khi chọn ảnh.</p>
              )}
              {colorPreview && (
                <div style={{ marginTop: 8 }}>
                  <img
                    src={colorPreview}
                    alt="Preview ảnh màu"
                    width="140"
                    height="140"
                    style={{
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid #ddd",
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {otherTypes.map((t) => {
          const values = giaTriTheoLoai[t.MaLoaiBienThe] || [];
          const sel = groupSelects[t.MaLoaiBienThe] || new Set();
          return (
            <div key={t.MaLoaiBienThe} className="loai-block">
              <label className="loai-label">{t.TenThuocTinh}</label>
              <div className="checkbox-group">
                {values.map((v) => {
                  const checked = sel.has(v.MaGiaTri);
                  return (
                    <label key={v.MaGiaTri} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = new Set(sel);
                          if (e.target.checked) next.add(v.MaGiaTri);
                          else next.delete(v.MaGiaTri);
                          setGroupSelects((prev) => ({
                            ...prev,
                            [t.MaLoaiBienThe]: next,
                          }));
                        }}
                      />
                      {v.GiaTri}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* bảng tổ hợp */}
        <div className="loai-block">
          <label className="loai-label">Tổ hợp biến thể</label>

          {comboRows.length === 0 ? (
            <p className="empty-text">
              {otherTypes.length > 0
                ? "Hãy chọn ít nhất 1 giá trị ở mỗi loại để tạo tổ hợp."
                : colorType
                ? "Không có loại nào khác – sẽ tạo 1 biến thể cho màu đã chọn."
                : "Không có loại nào – sẽ tạo 1 biến thể duy nhất."}
            </p>
          ) : (
            <table className="bang-dungluong">
              <thead>
                <tr>
                  <th>Tổ hợp</th>
                  <th>Giá bán (₫)</th>
                  <th>Số lượng</th>
                </tr>
              </thead>
              <tbody>
                {comboRows.map((row) => {
                  const inp = comboInputs[row.key] || {};
                  return (
                    <tr key={row.key}>
                      <td>
                        {colorType && (
                          <span className="tag">
                            {colorType.TenThuocTinh}:{" "}
                            {
                              (giaTriTheoLoai[colorType.MaLoaiBienThe] || []).find(
                                (x) =>
                                  String(x.MaGiaTri) === String(colorPrimary)
                              )?.GiaTri || colorPrimary
                            }
                          </span>
                        )}
                        {row.labels.map((lb, i) => (
                          <span key={i} className="tag" style={{ marginLeft: 6 }}>
                            {lb}
                          </span>
                        ))}
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="table-input"
                          placeholder="Giá"
                          value={inp.GiaBan || ""}
                          onChange={(e) =>
                            setComboInputs((prev) => ({
                              ...prev,
                              [row.key]: {
                                ...prev[row.key],
                                GiaBan: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="table-input"
                          placeholder="SL"
                          value={inp.SoLuong || ""}
                          onChange={(e) =>
                            setComboInputs((prev) => ({
                              ...prev,
                              [row.key]: {
                                ...prev[row.key],
                                SoLuong: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ảnh fallback */}
        {!colorType && (
          <div className="input-section">
            <label>Ảnh dự phòng (tuỳ chọn)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFallbackFileWithPreview(e.target.files?.[0] || null)
              }
            />
            {fallbackPreview && (
              <div style={{ marginTop: 8 }}>
                <img
                  src={fallbackPreview}
                  alt="Preview ảnh dự phòng"
                  width="140"
                  height="140"
                  style={{
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu biến thể"}
          </button>
          <button className="btn-danger" onClick={onClose} disabled={saving}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

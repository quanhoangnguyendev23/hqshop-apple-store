import React, { useState, useEffect, useMemo } from "react";
import {
  products,
  categories as categoriesApi,
  variantTypes,
  variantValues,
  series as seriesApi,
} from "../../../api/api";
import { useNavigate } from "react-router-dom";
import "../../style/sanphamAdmin.css";
import SanPhamForm from "./SanPhamFrom";
import SanPhamFilter from "./SanPhamFilter";
import SanPhamList from "./sanphamList";
export default function SanPhamAdmin() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("list");

  const [sanpham, setSanPham] = useState([]);
  const [selectedList, setSelectedList] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const [topCats, setTopCats] = useState([]); // != 6
  const [accCats, setAccCats] = useState([]); // == 6

  const [seriesByCat, setSeriesByCat] = useState([]);

  const [form, setForm] = useState({
    TenSanPham: "",
    Gia: "",
    MaDanhMuc: "",
    MaSeries: "",
    Mota: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [selectedDM, setSelectedDM] = useState("");
  const [loaiTheoDM, setLoaiTheoDM] = useState([]);
  const [tenLoai, setTenLoai] = useState("");
  const [selectedLoai, setSelectedLoai] = useState("");
  const [giatri, setGiaTri] = useState([]);
  const [giaTriMoi, setGiaTriMoi] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    (async () => {
      await fetchCategories();
      await fetchSanPham();
    })();
  }, []);

  const fetchCategories = async () => {
    const data = await categoriesApi.list();
    const arr = Array.isArray(data) ? data : [];
    const tops = arr
      .filter((c) => Number(c.MaDanhMuc) !== 6)
      .sort((a, b) =>
        (a.TenDanhMuc || "").localeCompare(b.TenDanhMuc || "", "vi")
      );
    const acc = arr
      .filter((c) => Number(c.MaDanhMuc) === 6)
      .sort((a, b) =>
        (a.TenDanhMuc || "").localeCompare(b.TenDanhMuc || "", "vi")
      );
    setTopCats(tops);
    setAccCats(acc);
  };

  const fetchSanPham = async () => {
    const data = await products.list();
    setSanPham(Array.isArray(data) ? data : []);
  };

  const refreshSeriesByCat = async (madm) => {
    if (!madm || Number(madm) === 6) {
      setSeriesByCat([]);
      setForm((p) => ({ ...p, MaSeries: "" }));
      return;
    }
    const s = await seriesApi.listByDM(Number(madm));
    const list = Array.isArray(s) ? s : [];
    setSeriesByCat(list);
    setForm((p) => {
      const stillValid = list.some(
        (x) => Number(x.MaSeries) === Number(p.MaSeries)
      );
      return stillValid ? p : { ...p, MaSeries: "" };
    });
  };

  const decorated = useMemo(() => {
    return (sanpham || []).map((sp) => {
      const isPK = Number(sp.MaDanhMuc) === 6;
      return { ...sp, __isPK: isPK };
    });
  }, [sanpham]);

  const displayList = useMemo(() => {
    let filtered = decorated;
    if (categoryFilter !== "all") {
      filtered = filtered.filter(
        (item) => String(item.MaDanhMuc) === String(categoryFilter)
      );
    }
    return filtered;
  }, [decorated, categoryFilter]);

  const resetForm = () => {
    setForm({
      TenSanPham: "",
      Gia: "",
      MaDanhMuc: "",
      MaSeries: "",
      Mota: "",
    });
    setFile(null);
    setPreview(null);
    setEditingId(null);
    setSeriesByCat([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.TenSanPham || !form.Gia || !form.MaDanhMuc) {
      alert("Vui lòng nhập đầy đủ Tên, Giá, Danh mục!");
      return;
    }
    if (Number(form.MaDanhMuc) !== 6 && !form.MaSeries) {
      if (!window.confirm("Sản phẩm chưa gắn Series. Bạn muốn tiếp tục?"))
        return;
    }

    const fd = new FormData();
    fd.append("TenSanPham", String(form.TenSanPham).trim());
    fd.append("Gia", String(form.Gia));
    fd.append("MaDanhMuc", Number(form.MaDanhMuc));
    if (Number(form.MaDanhMuc) !== 6 && form.MaSeries) {
      fd.append("MaSeries", Number(form.MaSeries));
    } else {
      fd.append("MaSeries", "");
    }
    fd.append("Mota", form.Mota || "");
    if (file) fd.append("HinhAnh", file);

    if (editingId) await products.update(editingId, fd);
    else await products.create(fd);

    resetForm();
    await fetchSanPham();
    setActiveTab("list");
  };

  const handleEdit = async (sp) => {
    setActiveTab("add");

    setForm({
      TenSanPham: sp.TenSanPham || "",
      Gia: sp.Gia || "",
      MaDanhMuc: sp.MaDanhMuc || "",
      MaSeries: sp.MaSeries || "",
      Mota: sp.Mota || sp.MoTa || "",
    });

    setPreview(sp.HinhAnh ? `http://localhost:5000${sp.HinhAnh}` : null);
    setEditingId(sp.MaSanPham);
    setSelectedRow(sp.MaSanPham);
    setFile(null);

    await refreshSeriesByCat(sp.MaDanhMuc);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa sản phẩm?")) return;
    await products.delete(id);
    fetchSanPham();
  };

  const handleSelect = (product) => {
    setSelectedList((prev) => {
      const exists = prev.find((p) => p.MaSanPham === product.MaSanPham);
      return exists
        ? prev.filter((p) => p.MaSanPham !== product.MaSanPham)
        : [...prev, product];
    });
  };

  // ==== xử lý thuộc tính / giá trị biến thể (tab 'thuoc_tinh') ====

  const fetchLoaiTheoDM = async (madm) => {
    const list = await variantTypes.listByCategory(Number(madm));
    setLoaiTheoDM(Array.isArray(list) ? list : []);
  };

  const handleAddLoai = async (e) => {
    e.preventDefault();
    if (!selectedDM || !tenLoai.trim()) return;
    await variantTypes.create({
      MaDanhMuc: Number(selectedDM),
      TenThuocTinh: tenLoai.trim(),
    });
    setTenLoai("");
    await fetchLoaiTheoDM(selectedDM);
  };

  const handleEditLoai = async (MaLoaiBienThe, TenThuocTinh) => {
    if (!TenThuocTinh.trim()) return;
    await variantTypes.update(MaLoaiBienThe, {
      TenThuocTinh: TenThuocTinh.trim(),
    });
    await fetchLoaiTheoDM(selectedDM);
  };

  const handleDeleteLoai = async (MaLoaiBienThe) => {
    if (!window.confirm("Xoá loại biến thể này?")) return;
    await variantTypes.remove(MaLoaiBienThe);
    if (String(selectedLoai) === String(MaLoaiBienThe)) {
      setSelectedLoai("");
      setGiaTri([]);
    }
    await fetchLoaiTheoDM(selectedDM);
  };

  const fetchGiaTri = async (MaLoaiBienThe) => {
    const list = await variantValues.listByType(Number(MaLoaiBienThe));
    setGiaTri(Array.isArray(list) ? list : []);
  };

  const handleAddGiaTri = async (e) => {
    e.preventDefault();
    if (!selectedLoai || !giaTriMoi.trim()) return;
    await variantValues.create({
      MaLoaiBienThe: Number(selectedLoai),
      GiaTri: giaTriMoi.trim(),
    });
    setGiaTriMoi("");
    await fetchGiaTri(selectedLoai);
  };

  const handleEditGiaTri = async (MaGiaTri, GiaTri) => {
    if (!GiaTri.trim()) return;
    await variantValues.update(MaGiaTri, { GiaTri: GiaTri.trim() });
    await fetchGiaTri(selectedLoai);
  };

  const handleDeleteGiaTri = async (MaGiaTri) => {
    if (!window.confirm("Xoá giá trị này?")) return;
    await variantValues.remove(MaGiaTri);
    await fetchGiaTri(selectedLoai);
  };

  // ==== callback cho form con ====

  const handleCategoryChange = async (value) => {
    setForm((p) => ({ ...p, MaDanhMuc: value }));
    await refreshSeriesByCat(value);
  };

  const handleFileChange = (f) => {
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const allCategories = [...topCats, ...accCats];

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Quản lý sản phẩm & phụ kiện</h1>

        <div className="tab-menu">
          <button
            className="btn-primary"
            disabled={selectedList.length === 0}
            onClick={() =>
              navigate("/admin/flashsale", { state: { list: selectedList } })
            }
          >
            Flash Sale ({selectedList.length})
          </button>

          <button
            className={activeTab === "list" ? "active" : ""}
            onClick={() => setActiveTab("list")}
          >
            Danh sách
          </button>
          <button
            className={activeTab === "add" ? "active" : ""}
            onClick={() => {
              setActiveTab("add");
              resetForm();
            }}
          >
            {editingId ? "Sửa" : "Thêm mới"}
          </button>
          <button
            className={activeTab === "thuoc_tinh" ? "active" : ""}
            onClick={() => setActiveTab("thuoc_tinh")}
          >
            Thuộc tính & Giá trị
          </button>
        </div>
      </div>

      {/* TAB LIST */}
      {activeTab === "list" && (
        <div className="admin-card">
          <div className="list-header">
            <h2>Danh sách SẢN PHẨM & PHỤ KIỆN ({displayList.length})</h2>

            <SanPhamFilter
              categoryFilter={categoryFilter}
              onChange={setCategoryFilter}
              categories={allCategories}
            />
          </div>

          <SanPhamList
            items={displayList}
            selectedRow={selectedRow}
            onSelectRow={(id) =>
              setSelectedRow(selectedRow === id ? null : id)
            }
            selectedList={selectedList}
            onSelectFlashSale={handleSelect}
            onEdit={handleEdit}
            onGoVariant={(sp) =>
              navigate(`/admin/sanpham/${sp.MaSanPham}/bienthe`)
            }
            onGoSpec={(sp) =>
              navigate(`/admin/sanpham/${sp.MaSanPham}/thongso`)
            }
            onDelete={handleDelete}
          />
        </div>
      )}

      {/* TAB FORM */}
      {activeTab === "add" && (
        <SanPhamForm
          form={form}
          setForm={setForm}
          topCats={topCats}
          accCats={accCats}
          seriesByCat={seriesByCat}
          preview={preview}
          editingId={editingId}
          onSubmit={handleSubmit}
          onCategoryChange={handleCategoryChange}
          onFileChange={handleFileChange}
        />
      )}

      {/* TAB THUỘC TÍNH & GIÁ TRỊ */}
      {activeTab === "thuoc_tinh" && (
        <div className="admin-card bienthe-manager">
          <h2>Thuộc tính & Giá trị</h2>

          <div className="chon-danhmuc">
            <label>Chọn danh mục</label>
            <select
              value={selectedDM}
              onChange={async (e) => {
                const val = e.target.value;
                setSelectedDM(val);
                setSelectedLoai("");
                setGiaTri([]);
                if (val) await fetchLoaiTheoDM(val);
                else setLoaiTheoDM([]);
              }}
            >
              <option value="">-- Chọn danh mục --</option>
              {allCategories.map((dm) => (
                <option key={dm.MaDanhMuc} value={dm.MaDanhMuc}>
                  {dm.TenDanhMuc}
                </option>
              ))}
            </select>
          </div>

          {selectedDM && (
            <div className="loai-section">
              <div className="loai-header">
                <h3>Danh sách loại biến thể</h3>
                <form onSubmit={handleAddLoai} className="them-form">
                  <input
                    placeholder="Nhập tên loại (VD: Màu sắc, Dung lượng)"
                    value={tenLoai}
                    onChange={(e) => setTenLoai(e.target.value)}
                  />
                  <button type="submit" className="btn-primary">
                    Thêm loại
                  </button>
                </form>
              </div>

              {loaiTheoDM.length === 0 ? (
                <p className="empty-text">Chưa có loại biến thể nào.</p>
              ) : (
                <table className="bang-bienthe">
                  <thead>
                    <tr>
                      <th>Mã</th>
                      <th>Tên loại</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loaiTheoDM.map((loai) => (
                      <tr key={loai.MaLoaiBienThe}>
                        <td>#{loai.MaLoaiBienThe}</td>
                        <td>
                          <input
                            value={loai.TenThuocTinh}
                            onChange={(e) => {
                              const updated = loaiTheoDM.map((item) =>
                                item.MaLoaiBienThe === loai.MaLoaiBienThe
                                  ? { ...item, TenThuocTinh: e.target.value }
                                  : item
                              );
                              setLoaiTheoDM(updated);
                            }}
                            className="input-inline"
                          />
                        </td>
                        <td className="action-cell">
                          <button
                            className="btn-success"
                            onClick={() =>
                              handleEditLoai(
                                loai.MaLoaiBienThe,
                                loai.TenThuocTinh
                              )
                            }
                          >
                            Lưu
                          </button>
                          <button
                            className="btn-view"
                            onClick={() => {
                              setSelectedLoai(loai.MaLoaiBienThe);
                              fetchGiaTri(loai.MaLoaiBienThe);
                            }}
                          >
                            Xem giá trị
                          </button>
                          <button
                            className="btn-danger"
                            onClick={() =>
                              handleDeleteLoai(loai.MaLoaiBienThe)
                            }
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {selectedLoai && (
            <div className="giatri-section">
              <h3>Giá trị cho loại #{selectedLoai}</h3>

              <form onSubmit={handleAddGiaTri} className="them-form">
                <input
                  placeholder="Nhập giá trị (VD: Xanh, Đen, 128GB...)"
                  value={giaTriMoi}
                  onChange={(e) => setGiaTriMoi(e.target.value)}
                />
                <button type="submit" className="btn-success">
                  Thêm giá trị
                </button>
              </form>

              {giatri.length === 0 ? (
                <p className="empty-text">Chưa có giá trị nào.</p>
              ) : (
                <table className="bang-bienthe">
                  <thead>
                    <tr>
                      <th>Mã</th>
                      <th>Giá trị</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {giatri.map((g) => (
                      <tr key={g.MaGiaTri}>
                        <td>#{g.MaGiaTri}</td>
                        <td>
                          <input
                            value={g.GiaTri}
                            onChange={(e) => {
                              const updated = giatri.map((item) =>
                                item.MaGiaTri === g.MaGiaTri
                                  ? { ...item, GiaTri: e.target.value }
                                  : item
                              );
                              setGiaTri(updated);
                            }}
                            className="input-inline"
                          />
                        </td>
                        <td className="action-cell">
                          <button
                            className="btn-success"
                            onClick={() =>
                              handleEditGiaTri(g.MaGiaTri, g.GiaTri)
                            }
                          >
                            Lưu
                          </button>
                          <button
                            className="btn-danger"
                            onClick={() => handleDeleteGiaTri(g.MaGiaTri)}
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

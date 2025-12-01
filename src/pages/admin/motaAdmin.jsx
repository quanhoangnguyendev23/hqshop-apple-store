import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../style/admin.css";

export default function MotaAdmin() {
  const { id } = useParams();
  const [files, setFiles] = useState([]);
  const [anhHienTai, setAnhHienTai] = useState([]);
  useEffect(() => {
    if (id) fetchAnh();
  }, [id]);

  const fetchAnh = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/hinhanhmota/${id}`);
      setAnhHienTai(res.data);
    } catch (err) {
      console.error("Lỗi tải ảnh mô tả:", err);
    }
  };
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return alert("⚠️ Vui lòng chọn ít nhất 1 ảnh!");

    const formData = new FormData();
    for (let f of files) formData.append("HinhAnh", f);

    try {
      await axios.post(`http://localhost:5000/api/hinhanhmota/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Upload ảnh mô tả thành công!");
      setFiles([]);
      fetchAnh();
    } catch (err) {
      console.error("Lỗi upload ảnh:", err);
      alert("Không thể upload ảnh mô tả!");
    }
  };

  const handleDelete = async (maHinh) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa ảnh này không?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/hinhanhmota/${maHinh}`);
      fetchAnh();
    } catch (err) {
      console.error("Lỗi xóa ảnh:", err);
    }
  };

  return (
    <div className="khung-bienthe">
      <h2> Mô tả sản phẩm #{id}</h2>
      <form onSubmit={handleUpload} className="them-form">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles([...e.target.files])}
        />
        <button type="submit">Upload ảnh mô tả</button>
      </form>

      <div className="gallery">
        {anhHienTai.length > 0 ? (
          anhHienTai.map((a) => (
            <div key={a.MaHinh} className="gallery-item">
              <img
                src={`http://localhost:5000${a.DuongDan}`}
                alt="ảnh mô tả"
              />
              <button onClick={() => handleDelete(a.MaHinh)}>Xóa</button>
            </div>
          ))
        ) : (
          <p style={{ color: "#888" }}>Chưa có ảnh mô tả nào cho sản phẩm này.</p>
        )}
      </div>
    </div>
  );
}

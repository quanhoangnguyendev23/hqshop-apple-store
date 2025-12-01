// src/pages/customer/chitietsp/ChiTietImg.jsx
import React from "react";

export default function ChiTietImg({
  FILE_BASE,
  displayImage,
  data,
  variantImgs,
  setDisplayImage,
}) {
  const mainImg = displayImage || data?.HinhAnh || "";

  return (
    <div className="chitiet-image">
      <img
        className="main-img"
        src={`${FILE_BASE}${mainImg}`}
        alt={data?.TenSanPham || ""}
        onError={(e) => {
          e.currentTarget.src = "/fallback.png";
        }}
      />

      {Array.isArray(variantImgs) && variantImgs.length > 0 && (
        <div className="thumbs-bar">
          {variantImgs.map((img) => (
            <button
              key={img.MaHinhAnh}
              className={`thumb ${
                displayImage === img.DuongDan ? "active" : ""
              }`}
              onClick={() => setDisplayImage(img.DuongDan)}
              title=""
            >
              <img src={`${FILE_BASE}${img.DuongDan}`} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

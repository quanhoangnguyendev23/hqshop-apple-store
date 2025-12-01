// src/pages/customer/chitietsp/ChiTietInfo.jsx
import React from "react";

export default function ChiTietInfo({
  data,
  fullName,
  displayPrice,
  isAccessory,
  facets,
  pick,
  setPick,
  outOfStock,
  selected,
  handleAddToCart,
}) {
  return (
    <div className="chitiet-info">
      <h1>{fullName || data.TenSanPham}</h1>
      <div className="price">{displayPrice} ₫</div>

      {!isAccessory && facets.length > 0 && (
        <>
          {facets.map((f) => (
            <div className="options" key={f.code}>
              <span>{f.label}:</span>
              <div className="opt-wrap">
                {f.values.map((val) => (
                  <button
                    key={val}
                    className={`opt-btn ${
                      pick[f.code] === val ? "active" : ""
                    }`}
                    onClick={() => setPick({ ...pick, [f.code]: val })}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      <button
        className="cart-btn"
        disabled={!isAccessory && (outOfStock || !selected)}
        onClick={handleAddToCart}
        title={
          !isAccessory && (outOfStock || !selected)
            ? "Hết hàng / chưa chọn biến thể hợp lệ"
            : ""
        }
      >
        {!isAccessory && (outOfStock || !selected)
          ? "Hết hàng"
          : "🛒 Thêm vào giỏ hàng"}
      </button>
    </div>
  );
}

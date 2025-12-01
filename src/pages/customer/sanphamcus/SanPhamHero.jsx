import React from "react";

export default function SanPhamHero({ catBanner, catName }) {
  return (
    <div className="category-hero">
      <div
        className="category-hero__bg"
        style={{
          backgroundImage: catBanner
            ? `url(${catBanner})`
            : "radial-gradient(circle at top, #1f2937, #020617)",
        }}
      />
      <div className="category-hero__overlay" />
      <div className="category-hero__content">
        <p className="category-hero__eyebrow">Danh mục sản phẩm</p>
        <h1 className="category-hero__title">{catName}</h1>
      </div>
      {catBanner && (
        <div className="category-hero__art">
          <img src={catBanner} alt={catName} />
        </div>
      )}
    </div>
  );
}

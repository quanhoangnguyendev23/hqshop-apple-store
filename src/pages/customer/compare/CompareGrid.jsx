import React from "react";

export default function CompareGrid({ slots, all, setSlot, clearSlot }) {
  const handleChange = (slotIndex, value) => {
    if (!value) {
      setSlot(slotIndex, "");
      return;
    }

    const isDuplicated = slots.some(
      (slotValue, idx) => idx !== slotIndex && slotValue === value
    );

    if (isDuplicated) {
      alert("Sản phẩm này đã được chọn ở ô khác.");
      return;
    }

    setSlot(slotIndex, value);
  };

  return (
    <div className="slot-grid">
      {slots.map((id, i) => (
        <div key={i} className="slot-card">
          <div className="slot-card__select">
            <select
              value={id || ""}
              onChange={(e) => handleChange(i, e.target.value)}
            >
              <option value="">Chọn sản phẩm…</option>
              {all.map((p) => {
                const isUsedInOtherSlot = slots.some(
                  (slotValue, idx) =>
                    idx !== i && slotValue === p.MaSanPham
                );

                return (
                  <option
                    value={p.MaSanPham}
                    key={p.MaSanPham}
                    disabled={isUsedInOtherSlot}
                  >
                    {p.TenSanPham}
                  </option>
                );
              })}
            </select>

            {id && (
              <button
                type="button"
                className="slot-card__clear"
                onClick={() => clearSlot(i)}
              >
                ×
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

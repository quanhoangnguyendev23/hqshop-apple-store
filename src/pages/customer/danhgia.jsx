import React, { useEffect, useMemo, useState } from "react";
import { reviews as reviewsApi, auth } from "../../api/api";
import "../../pages/style/danhgia.css"; // dùng scope .rv để tránh ảnh hưởng trang khác

function Star({ filled, onClick, size = 20 }) {
  return (
    <button type="button" onClick={onClick} className="rv-star-btn" aria-label={filled ? "star filled" : "star empty"}>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.788 1.402 8.168L12 18.896l-7.336 3.871 1.402-8.168L.132 9.211l8.2-1.193z"
              fill={filled ? "#f5a623" : "none"} stroke="#f5a623" strokeWidth="1" />
      </svg>
    </button>
  );
}
function Stars({ value = 0, editable = false, onChange }) {
  return (
    <span className="rv-stars">
      {[1,2,3,4,5].map(n => (
        <Star key={n} filled={n <= value} onClick={editable ? () => onChange?.(n) : undefined} />
      ))}
    </span>
  );
}

/** Props:
 *  productId: MaSanPham (bắt buộc)
 *  variantId: MaBienThe (optional – truyền từ ChiTietSanPham để lọc theo biến thể)
 *  pageSize: số item / trang (optional, default 6)
 *  hideTitle: ẩn tiêu đề khi embed (optional)
 */
export default function DanhGia({ productId, variantId = null, pageSize = 6, hideTitle = true }) {
  const [summary, setSummary] = useState({ avg: 0, count: 0, breakdown: { 5:0,4:0,3:0,2:0,1:0 } });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [myRating, setMyRating] = useState(0);
  const [myContent, setMyContent] = useState("");
  const loggedIn = !!auth.getLocalToken();

  const loadSummary = async () => {
    const s = await reviewsApi.summary({ MaSanPham: productId, MaBienThe: variantId });
    const breakdown = { 5:+(s?.breakdown?.["5"]||0), 4:+(s?.breakdown?.["4"]||0), 3:+(s?.breakdown?.["3"]||0),
                        2:+(s?.breakdown?.["2"]||0), 1:+(s?.breakdown?.["1"]||0) };
    setSummary({ avg:+(s?.avg||0), count:+(s?.count||0), breakdown });
  };
  const loadList = async (p=1) => {
    const res = await reviewsApi.list({ MaSanPham: productId, MaBienThe: variantId, page:p, pageSize });
    const list = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
    setItems(list); setTotal(+(res?.total ?? list.length ?? 0));
  };

  useEffect(() => {
    setPage(1);
    loadSummary().catch(()=>{});
    loadList(1).catch(()=>{});
    setMyRating(0); setMyContent("");
  }, [productId, variantId, pageSize]);

  useEffect(() => { loadList(page).catch(()=>{}); }, [page]);

  const pages = Math.max(1, Math.ceil(total / pageSize));

  const submitReview = async (e) => {
    e.preventDefault();
    if (!loggedIn) return alert("Vui lòng đăng nhập để đánh giá.");
    if (!(myRating >= 1 && myRating <= 5)) return alert("Vui lòng chọn số sao (1-5).");
    await reviewsApi.create({
      MaSanPham: Number(productId),
      MaBienThe: variantId ? Number(variantId) : undefined,
      SoSao: Number(myRating),
      NoiDung: String(myContent || "").trim(),
    });
    setPage(1);
    await loadSummary();
    await loadList(1);
    setMyRating(0); setMyContent("");
    alert("✅ Cảm ơn bạn đã đánh giá!");
  };

  return (
    <div className="rv">
      <div className="rv-card">
        {!hideTitle && <h3 className="rv-title">Đánh giá 1({summary.count})</h3>}
        <div className="rv-summary">
          <div className="rv-avg">{summary.avg.toFixed(1)}</div>
          <div>
            <Stars value={Math.round(summary.avg)} />
            <div className="rv-count">{summary.count} đánh giá 1</div>
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          {[5,4,3,2,1].map(s => {
            const c = summary.breakdown?.[s] || 0;
            const pct = summary.count ? Math.round((c*100)/summary.count) : 0;
            return (
              <div key={s} className="rv-bar">
                <span className="rv-bar-label">{s} ★</span>
                <div className="rv-bar-track"><div className="rv-bar-fill" style={{width:`${pct}%`}} /></div>
                <span className="rv-bar-label" style={{textAlign:"right"}}>{c}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rv-card" style={{ marginTop: 12 }}>
        {loggedIn ? (
          <form onSubmit={submitReview} className="rv-form">
            <div className="rv-row">
              <span>Đánh giá của bạn:</span>
              <Stars value={myRating} editable onChange={setMyRating} />
            </div>
            <textarea
              placeholder="Chia sẻ trải nghiệm của bạn…"
              value={myContent}
              onChange={(e) => setMyContent(e.target.value)}
              minLength={10}
              required
            />
            <div style={{ marginTop: 8 }}>
              <button className="rv-submit-btn" type="submit">Gửi đánh giá</button>
            </div>
          </form>
        ) : (
          <p className="rv-login-hint">Vui lòng đăng nhập để đánh giá.</p>
        )}
      </div>

      <div className="rv-card" style={{ marginTop: 12 }}>
        {!items.length ? (
          <p className="rv-empty">Chưa có đánh giá cho tuỳ chọn này.</p>
        ) : (
          <>
            <ul className="rv-list">
              {items.map((r) => (
                <li key={r.MaDanhGia || `${r.MaSanPham}-${r.MaBienThe}-${r.MaNguoiDung}-${r.NgayTao || r.CreatedAt || Math.random()}`}
                    className="rv-item">
                  <div className="rv-item-head">
                    <Stars value={Number(r.SoSao ?? r.Diem) || 0} />
                    <strong>{r.TenNguoiDung || r.TenDangNhap || r.Email || "Người dùng"}</strong>
                    <span className="rv-item-time">
                      {r.NgayTao || r.CreatedAt ? new Date(r.NgayTao || r.CreatedAt).toLocaleString("vi-VN") : ""}
                    </span>
                  </div>
                  {r.NoiDung ? <p className="rv-item-body">{r.NoiDung}</p> : null}
                </li>
              ))}
            </ul>

            <div className="rv-paging">
              <button className="rv-opt-btn" disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>← Trước</button>
              <span style={{ alignSelf:"center" }}>Trang {page}/{pages}</span>
              <button className="rv-opt-btn" disabled={page>=pages} onClick={()=>setPage(p=>Math.min(pages,p+1))}>Sau →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

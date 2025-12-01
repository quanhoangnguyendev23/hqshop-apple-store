import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import {
  products,
  compare,
  categories,
  variants as variantsApi,
} from "../../../api/api";
import "../../style/sosanh.css";
import CompareTopBar from "./CompareTopBar";
import CompareGrid from "./CompareGrid";
import CompareTable from "./CompareTable";

const DEFAULT_SLOTS = 3;

export default function CompareByCat() {
  const [searchParams, setSearchParams] = useSearchParams();
  const catId = Number(searchParams.get("cat") || 0) || null;

  const [slots, setSlots] = useState(() => {
    const raw = (searchParams.get("ids") || "")
      .split(",")
      .map((x) => Number(x) || null)
      .slice(0, DEFAULT_SLOTS);

    while (raw.length < DEFAULT_SLOTS) raw.push(null);
    return raw;
  });

  const [catName, setCatName] = useState("");
  const [catList, setCatList] = useState([]);
  const [all, setAll] = useState([]);
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const debounceRef = useRef(null);
  const reqIdRef = useRef(0);
  const [variantState, setVariantState] = useState({});

  useEffect(() => {
    categories
      .list()
      .then((list) => {
        const arr = Array.isArray(list) ? list : [];
        setCatList(arr);
        if (catId) {
          const c = arr.find((x) => Number(x.MaDanhMuc) === catId);
          setCatName(c?.TenDanhMuc || "");
        } else {
          setCatName("");
        }
      })
      .catch(() => setCatList([]));
  }, [catId]);

  useEffect(() => {
    if (!catId) {
      setAll([]);
      return;
    }
    setErr("");
    products
      .listByCategory(catId)
      .then((rs) => setAll(Array.isArray(rs) ? rs : []))
      .catch(() => setErr("Không tải được danh sách sản phẩm"));
  }, [catId]);

  useEffect(() => {
    if (!all.length) {
      setSlots((old) => old.map(() => null));
      return;
    }
    const validIds = new Set(all.map((p) => p.MaSanPham));
    setSlots((old) =>
      old.map((id) => (id && !validIds.has(id) ? null : id))
    );
  }, [all]);

  useEffect(() => {
    const ids = slots.filter(Boolean);
    if (ids.length < 2) {
      setMatrix(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    const localReq = ++reqIdRef.current;

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await compare.specMatrix(ids);
        if (reqIdRef.current === localReq) setMatrix(res);
      } catch {
        setErr("Không tải được dữ liệu so sánh");
      } finally {
        if (reqIdRef.current === localReq) setLoading(false);
      }
    }, 200);
  }, [slots]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (catId) next.set("cat", String(catId));
    next.set(
      "ids",
      slots
        .map((x) => (x ? Number(x) : 0))
        .slice(0, DEFAULT_SLOTS)
        .join(",")
    );
    setSearchParams(next, { replace: true });
  }, [slots, catId, setSearchParams]);

  const loadVariantsForProduct = async (productId) => {
    if (!productId) return;
    setVariantState((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] || {}), loading: true },
    }));
    try {
      const vf = await variantsApi.listByProductFacets(productId);
      const variants = Array.isArray(vf?.variants) ? vf.variants : [];
      const facets = Array.isArray(vf?.facets) ? vf.facets : [];
      const colorFacet =
        facets.find((f) => {
          const code = (f.code || f.Code || "").toLowerCase();
          const label = (f.label || f.Label || "").toLowerCase();
          return code.includes("mau") || label.includes("màu");
        }) || null;

      const colorFacetCode = colorFacet?.code || null;
      const colorValues = Array.isArray(colorFacet?.values)
        ? colorFacet.values
        : [];

      setVariantState((prev) => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          loading: false,
          variants,
          facets,
          colorFacetCode,
          colorValues,
        },
      }));
    } catch {
      setVariantState((prev) => ({
        ...prev,
        [productId]: { ...(prev[productId] || {}), loading: false },
      }));
    }
  };

  useEffect(() => {
    slots.filter(Boolean).forEach((pid) => {
      if (pid && !variantState[pid]) loadVariantsForProduct(pid);
    });
  }, [slots]);

  const handleChangeColor = (pid, val) => {
    setVariantState((prev) => {
      const cur = prev[pid];
      if (!cur) return prev;
      const code = cur.colorFacetCode;
      const variants = cur.variants || [];
      const chosen =
        variants.find(
          (v) =>
            String(v.attrs?.[code] || "").toLowerCase() ===
            String(val).toLowerCase()
        ) || cur.selected;
      return {
        ...prev,
        [pid]: { ...cur, pick: { [code]: val }, selected: chosen },
      };
    });
  };

  const mergedProducts = useMemo(() => {
    if (!matrix?.products) return [];
    const mapById = new Map(
      matrix.products.map((mp) => [Number(mp.MaSanPham), mp])
    );
    return slots
      .map((id) => {
        const mp = mapById.get(Number(id));
        const origin = all.find((o) => o.MaSanPham === id);
        return mp && origin ? { ...origin, ...mp } : null;
      })
      .filter(Boolean);
  }, [matrix, all, slots]);

  const pickedCount = slots.filter(Boolean).length;

  return (
    <div className="compare-page">
      <Header />
      <div className="container">
        <CompareTopBar
          catId={catId}
          catName={catName}
          catList={catList}
          pickedCount={pickedCount}
          onChangeCategory={(e) => {
            const val = Number(e.target.value) || 0;
            const next = new URLSearchParams();
            if (val) next.set("cat", String(val));
            const zeros = Array(DEFAULT_SLOTS).fill(0);
            next.set("ids", zeros.join(","));
            setSearchParams(next, { replace: true });
            setMatrix(null);
            setSlots(Array(DEFAULT_SLOTS).fill(null));
          }}
        />

        {err && <p className="error">{err}</p>}

        {!catId ? (
          <div className="empty-state">
            Vui lòng chọn danh mục ở trên để bắt đầu so sánh.
          </div>
        ) : (
          <>
            <CompareGrid
              slots={slots}
              all={all}
              setSlot={(i, val) => {
                setSlots((old) => {
                  const cp = [...old];
                  cp[i] = val ? Number(val) : null;
                  return cp;
                });
              }}
              clearSlot={(i) =>
                setSlots((old) => {
                  const cp = [...old];
                  cp[i] = null;
                  return cp;
                })
              }
            />
            {loading && <div className="skeleton-table" />}
            {!loading && pickedCount < 2 && (
              <div className="empty-state">
                Chọn ít nhất 2 sản phẩm để so sánh.
              </div>
            )}
            {matrix && mergedProducts.length > 0 && (
              <CompareTable
                matrix={matrix}
                products={mergedProducts}
                variantState={variantState}
                onChangeColor={handleChangeColor}
              />
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}

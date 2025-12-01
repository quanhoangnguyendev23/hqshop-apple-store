// src/api/api.js
import axios from "axios";

// ===== Axios instance =====
const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || "http://localhost:5000/api",
  timeout: 15000,
});

api.defaults.withCredentials = true;
api.interceptors.request.use((cfg) => {
  const method = (cfg.method || "get").toLowerCase();
  const hasBody = ["post", "put", "patch"].includes(method);

  if (hasBody && !(cfg.data instanceof FormData)) {
    cfg.headers = cfg.headers || {};
    if (!cfg.headers["Content-Type"]) {
      cfg.headers["Content-Type"] = "application/json";
    }
  }
  try {
    const tk = localStorage.getItem("token");
    if (tk) {
      cfg.headers = cfg.headers || {};
      cfg.headers.Authorization = `Bearer ${tk}`;
    }
  } catch {}

  return cfg;
});
api.interceptors.response.use(
  (resp) => resp,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        delete api.defaults.headers.common?.Authorization;
        window.dispatchEvent(new Event("storage"));
      } catch {}
    }
    return Promise.reject(error);
  }
);
const normalizeError = (resp, err) => {
  const r = resp || err?.response;
  const status = r?.status ?? 0;
  const statusText = r?.statusText;
  const url = r?.config?.url;

  let message =
    r?.data?.error ||
    r?.data?.message ||
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    null;

  if (!message && typeof r?.data === "string") {
    const text = r.data.trim();
    if (text) message = text.slice(0, 200);
  }

  if (!message && status) {
    message = `${status} ${statusText || ""}`.trim();
  }

  if (!message) message = "Lỗi kết nối";

  const e = new Error(String(message));
  e.status = status || 500;
  e.url = url;
  e.raw = r || err;
  return e;
};
const handle = async (promise) => {
  try {
    const resp = await promise;
    return resp?.data;
  } catch (err) {
    throw normalizeError(null, err);
  }
};
const unwrapList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.rows)) return res.rows;
  return [];
};
export const auth = {
  register: (payload) => handle(api.post("/auth/register", payload)),

  login: async (payload) => {
    const data = await handle(api.post("/auth/login", payload));
    try {
      const tk =
        data?.token || data?.accessToken || data?.jwt || data?.bearer;
      if (tk) {
        localStorage.setItem("token", tk);
        api.defaults.headers.common.Authorization = `Bearer ${tk}`;
      }
      if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
    } catch {}
    return {
      ...data,
      token: data?.token || data?.accessToken || data?.jwt || data?.bearer,
    };
  },

  me: () => handle(api.get("/auth/me")),

  logout: async () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      delete api.defaults.headers.common.Authorization;
      window.dispatchEvent(new Event("storage"));
    } catch {}
    return { success: true };
  },

  getLocalUser: () => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },
  getLocalToken: () => {
    try {
      return localStorage.getItem("token");
    } catch {
      return null;
    }
  },
  isLoggedIn: () => !!localStorage.getItem("token"),
};
export const users = {
  me: () => handle(api.get("/auth/me")),
  updateProfile: (payload) => handle(api.put("/user/me", payload)),
  changePassword: (payload) => handle(api.post("/user/change-password", payload)),
};
users.updateMe = (payload) => users.updateProfile(payload);

export const addresses = {
  listMine: () => handle(api.get("/diachi")),
  create: (payload) => handle(api.post("/diachi", payload)),
  update: (id, payload) => handle(api.put(`/diachi/${Number(id)}`, payload)),
  remove: (id) => handle(api.delete(`/diachi/${Number(id)}`)),
  setDefault: (id) => handle(api.post(`/diachi/${Number(id)}/default`)),
};
addresses.list = () => addresses.listMine();

// ================== PRODUCTS ==================
export const products = {
  list: () => handle(api.get("/sanpham")).then(unwrapList),
  listMain: () => handle(api.get("/sanpham/main")).then(unwrapList),
  listAccessories: () => handle(api.get("/sanpham/phukien")).then(unwrapList),
  listByCategory: (madm, { series } = {}) =>
    handle(
      api.get(`/sanpham/by-category/${Number(madm)}`, { params: { series } })
    ).then(unwrapList),
  get: (id) => handle(api.get(`/sanpham/${Number(id)}`)),
  create: (formData) => handle(api.post("/sanpham", formData)),
  update: (id, formData) => handle(api.put(`/sanpham/${Number(id)}`, formData)),
  delete: (id) => handle(api.delete(`/sanpham/${Number(id)}`)),
};
export const variants = {
  listByProduct: (productId) =>
    handle(api.get(`/sanphambienthe/byProduct/${Number(productId)}`)),
  listByProductFacets: (productId) =>
    handle(api.get(`/sanphambienthe/byProductFacets/${Number(productId)}`)),
  listAll: () => handle(api.get("/sanphambienthe")).then(unwrapList),
  create: (formData) => handle(api.post("/sanphambienthe", formData)),
  update: (id, formData) => handle(api.put(`/sanphambienthe/${Number(id)}`, formData)),
  remove: (id) => handle(api.delete(`/sanphambienthe/${Number(id)}`)),
  updateStockByProduct: (MaSanPham) =>
    handle(api.put(`/sanphambienthe/update-stock/${Number(MaSanPham)}`)),

  listTypeByDM: (MaDanhMuc) =>
    handle(api.get(`/bienthe/loai/${Number(MaDanhMuc)}`)).then(unwrapList),
  listValueByType: (MaLoaiBienThe) =>
    handle(api.get(`/bienthe/giatri/${Number(MaLoaiBienThe)}`)).then(unwrapList),
};
export const variantImages = {
  list: (MaBienThe) => handle(api.get(`/hinhanhbienthe/${Number(MaBienThe)}`)),
  upload: (formData) => handle(api.post("/hinhanhbienthe", formData)),
  remove: (MaHinhAnh) => handle(api.delete(`/hinhanhbienthe/${Number(MaHinhAnh)}`)),
};
export const images = {
  listByProduct: (MaSanPham) => handle(api.get(`/hinhanhmota/${Number(MaSanPham)}`)),
  uploadMany: (MaSanPham, formData) =>
    handle(api.post(`/hinhanhmota/${Number(MaSanPham)}`, formData)),
  remove: (MaHinh) => handle(api.delete(`/hinhanhmota/${Number(MaHinh)}`)),
};
export const spec = {
  templateByCategory: (MaDanhMuc) =>
    handle(api.get(`/thongso/template/${Number(MaDanhMuc)}`)).then(unwrapList),

  templateSet: (MaDanhMuc, items) =>
    handle(
      api.post(`/thongso/template/set`, {
        MaDanhMuc: Number(MaDanhMuc),
        items: (items || []).map((x) => ({
          TenChuan: String(x.TenChuan || "").trim(),
        })),
      })
    ),

  templateRemove: (MaDanhMuc, item) =>
    handle(
      api.post(`/thongso/template/remove`, {
        MaDanhMuc: Number(MaDanhMuc),
        KeyID: Number(item?.KeyID || 0),
      })
    ),

  byProduct: (MaSanPham) =>
    handle(api.get(`/thongso/product/${Number(MaSanPham)}`)).then(unwrapList),

  saveProduct: (MaSanPham, items) =>
    handle(
      api.post(`/thongso/product`, {
        MaSanPham: Number(MaSanPham),
        items: (items || []).map((x) => ({
          KeyID: Number(x.KeyID),
          GiaTri: String(x.GiaTri ?? "").trim(),
        })),
      })
    ),
};
export const categories = {
  list: () => handle(api.get("/danhmuc")).then(unwrapList),
  listNo6: () => handle(api.get("/danhmuc/no6")).then(unwrapList),
  create: (payload = {}) => {
    const fd = new FormData();
    if (payload.TenDanhMuc) fd.append("TenDanhMuc", String(payload.TenDanhMuc).trim());
    if (payload.HinhAnh instanceof File) fd.append("HinhAnh", payload.HinhAnh);
    return handle(api.post("/danhmuc", fd));
  },
  update: (id, payload = {}) => {
    const fd = new FormData();
    if (payload.TenDanhMuc) fd.append("TenDanhMuc", String(payload.TenDanhMuc).trim());
    if (payload.HinhAnh instanceof File) fd.append("HinhAnh", payload.HinhAnh);
    return handle(api.put(`/danhmuc/${Number(id)}`, fd));
  },
  remove: (id) => handle(api.delete(`/danhmuc/${Number(id)}`)),
};
export const variantTypes = {
  list: () => handle(api.get("/bienthe/loai")).then(unwrapList),
  listByCategory: (madm) =>
    handle(api.get(`/bienthe/loai/${Number(madm)}`)).then(unwrapList),
  create: (payload) => handle(api.post("/bienthe/loai", payload)),
  update: (id, payload) => handle(api.put(`/bienthe/loai/${Number(id)}`, payload)),
  remove: (id) => handle(api.delete(`/bienthe/loai/${Number(id)}`)),
};

export const variantValues = {
  listByType: (maloai) =>
    handle(api.get(`/bienthe/giatri/${Number(maloai)}`)).then(unwrapList),
  create: (payload) => handle(api.post("/bienthe/giatri", payload)),
  update: (id, payload) => handle(api.put(`/bienthe/giatri/${Number(id)}`, payload)),
  remove: (id) => handle(api.delete(`/bienthe/giatri/${Number(id)}`)),
};
export const flashsale = {
  list: () => handle(api.get("/flashsale")).then(unwrapList),
  saveMany: (items = []) => handle(api.post("/flashsale/bulk", { items })),
  getActiveByProduct: (id) => handle(api.get(`/flashsale/active/${Number(id)}`)),
};
export const detail = {
  one: (id) => handle(api.get(`/chitiet/${Number(id)}`)),
  product: (id) => handle(api.get(`/chitiet/${Number(id)}`)),
  accessory: (id) => handle(api.get(`/chitiet/${Number(id)}`)),
};
export const series = {
  list: () => handle(api.get("/series")).then(unwrapList),
  listByDM: (MaDanhMuc) =>
    handle(api.get(`/series/by-category/${Number(MaDanhMuc)}`)).then(unwrapList),
  create: (payload) => handle(api.post("/series", payload)),
  update: (id, payload) => handle(api.put(`/series/${Number(id)}`, payload)),
  remove: (id) => handle(api.delete(`/series/${Number(id)}`)),
};
export const cart = {
  get: () => handle(api.get("/giohang")),
  addItem: (payload) => handle(api.post("/giohang/item", payload)),
  updateItem: (MaChiTietGioHang, payload) => {
    const id = Number(MaChiTietGioHang);
    if (!Number.isFinite(id) || id <= 0) {
      return Promise.reject(new Error("MaChiTietGioHang không hợp lệ"));
    }
    return handle(api.put(`/giohang/item/${id}`, payload));
  },
  removeItem: (MaChiTietGioHang) => {
    const id = Number(MaChiTietGioHang);
    if (!Number.isFinite(id) || id <= 0) {
      return Promise.reject(new Error("MaChiTietGioHang không hợp lệ"));
    }
    return handle(api.delete(`/giohang/item/${id}`));
  },
  clear: () => handle(api.delete("/giohang")),
  merge: (rows) => handle(api.post("/giohang/merge", rows)),
};
export const reviews = {
  list: ({ MaSanPham, MaBienThe = null, page = 1, pageSize = 10 } = {}) =>
    handle(
      api.get(`/danhgia`, {
        params: {
          MaSanPham: Number(MaSanPham),
          MaBienThe: MaBienThe ? Number(MaBienThe) : undefined,
          page: Number(page),
          pageSize: Number(pageSize),
        },
      })
    ),
  summary: ({ MaSanPham, MaBienThe = null } = {}) =>
    handle(
      api.get(`/danhgia/summary`, {
        params: {
          MaSanPham: Number(MaSanPham),
          MaBienThe: MaBienThe ? Number(MaBienThe) : undefined,
        },
      })
    ),
  create: (payload) => handle(api.post(`/danhgia`, payload)),
};
export const compare = {
  suggest: (productId) =>
    handle(api.get(`/compare/suggest/${Number(productId)}`)).then(unwrapList),
  matrix: (ids) => handle(api.post(`/compare/matrix`, { ids })),
};
compare.specMatrix = (ids = []) => {
  const cleanIds = (ids || [])
    .map((x) => Number(x))
    .filter((x) => !Number.isNaN(x) && x > 0);

  return handle(
    api.post("/thongso/matrix", {
      ids: cleanIds,
    })
  );
};

export const orders = {
  checkout: (payload) => handle(api.post("/donhang/checkout", payload)),
  checkoutOnline: (payload) => handle(api.post("/donhang/checkout-online", payload)),
  listMine: () => handle(api.get("/donhang/me")),
  get: (id) => handle(api.get(`/donhang/${Number(id)}`)),
  listAdmin: (params = {}) =>
    handle(api.get("/donhang", { params })),
  update: (id, payload) =>
    handle(api.put(`/donhang/${Number(id)}`, payload)),
};

export default {
  api,
  auth,
  users,
  addresses,
  products,
  detail,
  variants,
  variantImages,
  images,
  spec,
  categories,
  variantTypes,
  variantValues,
  flashsale,
  series,
  cart,
  reviews,
  compare,
  orders,
};

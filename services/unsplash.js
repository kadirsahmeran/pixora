import axios from "axios";

const BASE_URL = "https://api.unsplash.com";
const ACCESS_KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY;

const unsplash = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Client-ID ${ACCESS_KEY}`,
    "Accept-Version": "v1",
  },
});

// ── Fotoğraf alanlarını normalize et ──────────────────────
// API'den gelen ham veriyi uygulama genelinde kullanılacak
// temiz bir formata dönüştürür.
export function normalizePhoto(photo) {
  return {
    id: photo.id,
    url: photo.urls.regular,
    thumbUrl: photo.urls.small,
    fullUrl: photo.urls.full,
    rawUrl: photo.urls.raw,
    width: photo.width,
    height: photo.height,
    color: photo.color ?? "#161B22",
    likes: photo.likes,
    description: photo.description ?? photo.alt_description ?? null,
    photographer: {
      name: photo.user.name,
      username: photo.user.username,
      avatarUrl: photo.user.profile_image?.medium ?? null,
    },
  };
}

// ── Endpoints ─────────────────────────────────────────────

// Editör seçimi — "All" kategorisi için
export async function fetchEditorialPhotos({ page = 1, perPage = 20 }) {
  const { data } = await unsplash.get("/photos", {
    params: { page, per_page: perPage, order_by: "popular" },
  });
  return data.map(normalizePhoto);
}

// Kategoriye göre arama
export async function fetchPhotosByCategory({ query, page = 1, perPage = 20 }) {
  const { data } = await unsplash.get("/search/photos", {
    params: { query, page, per_page: perPage, order_by: "relevant" },
  });
  return data.results.map(normalizePhoto);
}

// Tek fotoğraf detayı
export async function fetchPhotoById(id) {
  const { data } = await unsplash.get(`/photos/${id}`);
  return normalizePhoto(data);
}

// Benzer fotoğraflar
export async function fetchRelatedPhotos(id) {
  const { data } = await unsplash.get(`/photos/${id}/related`);
  return data.results.map(normalizePhoto);
}

// Arama
export async function searchPhotos({ query, page = 1, perPage = 20 }) {
  const { data } = await unsplash.get("/search/photos", {
    params: { query, page, per_page: perPage },
  });
  return {
    photos: data.results.map(normalizePhoto),
    total: data.total,
    pages: data.total_pages,
  };
}

export default unsplash;

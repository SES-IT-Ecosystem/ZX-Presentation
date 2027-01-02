import type { Listing } from "../data/listings";

/** An error the server explained, safe to show to the person using the page. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 20000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`/api/${path}`, {
      credentials: "same-origin",
      ...init,
      headers: { "X-Requested-With": "jameenx", ...init.headers },
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok) throw new ApiError(data.error || "Request failed", res.status);
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError("Could not reach the server. Please try again.", 0);
  } finally {
    clearTimeout(timer);
  }
}

const post = <T>(path: string, body: unknown = {}): Promise<T> =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export type LeadStatus = "new" | "contacted" | "closed";

export interface Lead {
  id: number;
  createdAt: string;
  kind: string;
  name: string;
  email: string;
  phone: string;
  details: [string, string][];
  status: LeadStatus;
}

export interface AdminListing extends Listing {
  published: boolean;
  updatedAt: string;
}

export type ListingInput = Omit<Listing, "id" | "url" | "img" | "art"> & {
  published: boolean;
};

export interface EnquiryInput {
  kind: string;
  name: string;
  email: string;
  phone: string;
  details: [string, string][];
  website: string;
}

export interface ArticleInput {
  title: string;
  category: string;
  summary: string;
  author: string;
  body: string;
  sources: string;
  published: boolean;
}

export interface AdminArticle extends ArticleInput {
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  ga4: string;
  google: string;
  bing: string;
}

export const api = {
  listings: () => request<{ listings: Listing[] }>("listings", {}, 8000),
  sendEnquiry: (enquiry: EnquiryInput) => post("enquiries", enquiry),

  me: () => request<{ signedIn: boolean; configured: boolean }>("auth/me"),
  login: (password: string) => post("auth/login", { password }),
  logout: () => post("auth/logout"),
  requestPasswordLink: () => post("auth/request-link"),
  setPassword: (token: string, password: string) =>
    post("auth/set-password", { token, password }),

  adminListings: () => request<{ listings: AdminListing[] }>("admin/listings"),
  saveListing: (id: string | null, listing: ListingInput) =>
    post<{ id: string }>(id ? `admin/listings/${id}` : "admin/listings", listing),
  deleteListing: (id: string) => post(`admin/listings/${id}/delete`),
  uploadPhoto: (photo: Blob) => {
    const body = new FormData();
    body.append("photo", photo, "photo.jpg");
    return request<{ url: string }>("admin/photos", { method: "POST", body }, 90000);
  },

  articles: () => request<{ articles: AdminArticle[] }>("admin/articles"),
  saveArticle: (slug: string | null, article: ArticleInput) =>
    post<{ slug: string }>(
      slug ? `admin/articles/${slug}` : "admin/articles",
      article
    ),
  deleteArticle: (slug: string) => post(`admin/articles/${slug}/delete`),

  settings: () => request<{ settings: SiteSettings }>("admin/settings"),
  saveSettings: (settings: SiteSettings) =>
    post<{ settings: SiteSettings }>("admin/settings", settings),

  leads: () => request<{ leads: Lead[] }>("admin/leads"),
  setLeadStatus: (id: number, status: LeadStatus) =>
    post(`admin/leads/${id}`, { status }),
  deleteLead: (id: number) => post(`admin/leads/${id}/delete`),
};

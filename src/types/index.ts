export interface Page {
  id: number;
  slug: string;
  title: string;
  topic: string;
  content: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpsertPage {
  slug: string;
  title: string;
  topic: string;
  content: string;
  summary: string;
}

export interface InputLog {
  type: "text" | "url";
  raw_input: string;
  extracted?: string;
  page_id?: number;
}

export interface GenerateRequest {
  type: "text" | "url";
  content: string;
}

export interface GenerateResponse {
  page: Page;
  action: "created" | "updated";
}

export interface PageListResponse {
  pages: Page[];
  total: number;
}

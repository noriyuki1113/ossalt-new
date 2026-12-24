/**
 * カテゴリのアイコン（24×24の線画。SVGの path の d だけを持つ）
 * カテゴリが増えて、まだ描いていないときは既定の形を出す。
 */
export const CATEGORY_ICONS: Record<string, string> = {
  "note-docs": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  communication: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
  project: "M4 4h16v16H4zM8 8v8M12 8v4M16 8v6",
  database: "M5 6a7 3 0 1 0 14 0a7 3 0 1 0-14 0M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  cms: "M3 5h18v14H3zM3 9h18M7 13h4v3H7zM14 13h3M14 16h3",
  analytics: "M4 20h16M7 16v-5M12 16V5M17 16V9",
  observability: "M3 12h4l3-7 4 14 3-7h4",
  security: "M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3M12 14.5v2",
  devtools: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  automation: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5",
  files: "M3 6h6l2 2h10v11H3zM6 16l3.5-3.5L12 15l2.5-2 3.5 3",
  design: "M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3M13 20h7",
  nocode: "M4 4h7v7H4zM13 13h7v7h-7zM16.5 4v7M13 7.5h7M4 13h7v7H4z",
  marketing: "M4 10v4h3l9 4V6L7 10zM7 14l1.5 5H11l-1.2-3.8M19 10v4",
  support: "M5 14v-2a7 7 0 0 1 14 0v2M4 13h3v5H4zM17 13h3v5h-3zM18.5 18c0 2-2 3-5 3",
  scheduling: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  crm: "M8 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 20c0-4 2.5-6 6-6s6 2 6 6M16 5.5a3 3 0 0 1 0 5M18 14.5c1.6 1 2.5 2.8 2.5 5.5",
  documents: "M7 3h10v5H7zM5 8h14v8H5zM8 13h8v8H8z",
  office: "M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v2",
  email: "M3 6h18v13H3zM3 7l9 7 9-7",
  hr: "M4 4h16v16H4zM9.5 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M7.5 17c.5-2.3 2-3.5 4.5-3.5s4 1.2 4.5 3.5",
  accounting: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 7l3 4 3-4M12 11v5M9.5 13h5",
  legal: "M4 20h16M5 16c2-6 4-10 6-10 3 0-3 9 0 9 2 0 2-3 3.5-3s.5 3 4.5 3",
  backup: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-1 8.5M12 21v-8M9 16l3-3 3 3",
  ai: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4M11 11h2v2h-2z",
  video: "M3 6h12v12H3zM15 11l6-3.5v9L15 13",
  ecommerce: "M3 4h3l2.5 11H18l2.5-8H7M8.5 19.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0M15.5 19.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  translation: "M4 6h9M8.5 4v2M11 6c-1 4-3.5 6.5-7 8M6 9c1 2.3 3 4 5.5 5M12 20l4-10 4 10M13.3 17h5.4",
  seo: "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5L21 21M8 12.5v-2M10.5 12.5v-4M13 12.5v-3",
};

export const DEFAULT_CATEGORY_ICON = "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z";

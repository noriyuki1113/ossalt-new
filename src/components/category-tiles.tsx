"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from "@/lib/category-icons";

export type CategoryTile = { slug: string; nameJa: string; count: number; examples: string[] };

/**
 * トップの「用途から探す」。件数の多い順に渡す。
 * リンクは常に全件をHTMLに出し、スマホの幅でだけ、9件目からをCSS（home.css の nth-child(n + 9)）で畳む。
 */
const FIRST = 8;

export function CategoryTiles({ items }: { items: CategoryTile[] }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    // 開いた分はボタンより上に出るので、キーボードや読み上げの位置を、開いた先頭へ移す
    if (next) requestAnimationFrame(() => {
      list.current?.children[FIRST]?.querySelector("a")?.focus({ preventScroll: true });
    });
    else list.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <ul ref={list} id="cat-tiles" className={open ? "cat-tiles is-open" : "cat-tiles"}>
        {items.map((c) => (
          <li key={c.slug}>
            <Link className="cat-tile" href={`/categories/${c.slug}/`}>
              <svg className="cat-tile__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d={CATEGORY_ICONS[c.slug] ?? DEFAULT_CATEGORY_ICON} />
              </svg>
              <span className="cat-tile__name">{c.nameJa}</span>
              <span className="cat-tile__n">{c.count}<small>件</small></span>
              <span className="cat-tile__eg">
                {c.examples.map((name, i) => <span key={name}>{i < c.examples.length - 1 ? `${name}、` : name}</span>)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {items.length > FIRST && (
        <button type="button" className="btn cat-more" aria-expanded={open} aria-controls="cat-tiles" onClick={toggle}>
          {open ? "たたむ" : `すべて見る（全${items.length}分類）`}
        </button>
      )}
      <noscript>
        <style>{".cat-tiles > li { display: block !important; } .cat-more { display: none !important; }"}</style>
      </noscript>
    </>
  );
}

import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactToolbar } from "../src/features/contacts/contact-toolbar";

// Support the repository's JSX-preserve configuration when running TSX in Node.
Object.assign(globalThis, { React });

for (const layout of ["board", "table"] as const) {
  for (const active of ["All contacts", "My contacts"]) {
    test(`${layout} toolbar has exactly the requested contact tabs; ${active} is active`, () => {
      const noop = () => undefined;
      const html = renderToStaticMarkup(React.createElement(ContactToolbar, { activeSegment: active, setActiveSegment: noop, onTable: noop, onBoard: noop, filtersVisible: false, setFiltersVisible: noop, sortBy: "firstName", sortDirection: "asc", setSortBy: noop, setSortDirection: noop, search: "", setSearch: noop, activeView: layout }));
      const tabs = html.slice(0, html.indexOf("</div>"));
      const buttons = [...tabs.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
      assert.deepEqual(buttons.map((button) => button[2].replace(/<[^>]+>/g, "")), ["All contacts", "My contacts"]);
      assert.match(buttons.find((button) => button[2].includes(active))![1], /border-\[#ff5c35\]/);
      assert.doesNotMatch(html, /Newsletter subscribers|Unsubscribed|All customers/);
      assert.match(html, /Search contacts/);
      assert.match(html, /Board view/);
      assert.match(html, /Table view/);
    });
  }
}

const fs = require("fs");

// Clerk v6+: auth() é async em server-side (retorna Promise)
// Este script migra ocorrências simples de `= auth();` -> `= await auth();`
// em arquivos que utilizam auth() em contextos async (actions/route handlers/server components).

const files = [
  "app/(platform)/(dashboard)/board/[boardId]/layout.tsx",
  "app/(platform)/(dashboard)/board/[boardId]/page.tsx",
  "app/(platform)/(dashboard)/organization/[organizationId]/layout.tsx",
  "app/(platform)/(dashboard)/organization/[organizationId]/_components/board-list.tsx",
  "app/(platform)/(dashboard)/organization/[organizationId]/activity/_components/activity-list.tsx",
  "app/api/cards/[cardId]/route.ts",
  "app/api/cards/[cardId]/logs/route.ts",
  "actions/copy-list/index.ts",
  "actions/copy-card/index.ts",
  "actions/create-board/index.ts",
  "actions/create-card/index.ts",
  "actions/create-list/index.ts",
  "actions/delete-board/index.ts",
  "actions/delete-card/index.ts",
  "actions/delete-list/index.ts",
  "actions/stripe-redirect/index.ts",
  "actions/update-board/index.ts",
  "actions/update-card/index.ts",
  "actions/update-card-order/index.ts",
  "actions/update-list/index.ts",
  "actions/update-list-order/index.ts",
  "lib/create-audit-log.ts",
  "lib/org-limit.ts",
  "lib/subscription.ts",
];

const re = /=\s*auth\(\);/g;

for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  const next = s.replace(re, "= await auth();");
  if (next !== s) {
    fs.writeFileSync(f, next);
  }
}

console.log("migrated", files.length, "files");



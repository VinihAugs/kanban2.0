import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher(["/", "/api/webhook", "/api/webhook(.*)"]);
const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);
const isOrgSelectionRoute = createRouteMatcher(["/select-org(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, orgId } = await auth();

  // Rotas públicas e rotas de autenticação do Clerk não devem ser "protegidas" pelo middleware
  const allowUnauthenticated = isPublicRoute(req) || isAuthRoute(req);

  // Se o usuário já está logado e acessa uma rota pública/auth, redireciona para a org (ou seleção de org)
  if (userId && allowUnauthenticated) {
    let path = "/select-org";

    if (orgId) {
      path = `/organization/${orgId}`;
    }

    return NextResponse.redirect(new URL(path, req.url));
  }

  // Deixa rotas públicas/auth seguirem sem proteção
  if (allowUnauthenticated) {
    return NextResponse.next();
  }

  // Protege todo o resto
  await auth.protect();

  // Garante seleção de organização antes de acessar dashboard
  if (!orgId && !isOrgSelectionRoute(req)) {
    return NextResponse.redirect(new URL("/select-org", req.url));
  }
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
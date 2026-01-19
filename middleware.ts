import { NextResponse, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher(["/", "/api/webhook", "/api/webhook(.*)"]);
const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);
const isOrgSelectionRoute = createRouteMatcher(["/select-org(.*)"]);

const clerk = clerkMiddleware(
  async (auth, req) => {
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
  },
  {
    // Workaround para ambientes onde `NEXT_PUBLIC_*` não é exposto no Edge/Middleware.
    // Configure CLERK_PUBLISHABLE_KEY na Vercel com o mesmo valor do publishable key (pk_...).
    publishableKey:
      process.env.CLERK_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    secretKey: process.env.CLERK_SECRET_KEY,
  }
);

export default function middleware(req: NextRequest, event: any) {
  // Evita 500 no Edge quando env vars não foram injetadas no deployment (causa comum do MIDDLEWARE_INVOCATION_FAILED)
  const publishableKey =
    process.env.CLERK_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const secretKey = process.env.CLERK_SECRET_KEY;

  if (!publishableKey || !secretKey) {
    console.error("[middleware] Missing Clerk keys in Edge runtime", {
      hasPublishableKey: Boolean(publishableKey),
      hasSecretKey: Boolean(secretKey),
    });

    // Degradação graciosa: não bloqueia o site inteiro com 500
    return NextResponse.next();
  }

  return clerk(req, event);
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
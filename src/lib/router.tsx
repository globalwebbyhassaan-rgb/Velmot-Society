import { createContext, useContext, useEffect, useState, type ReactNode, type MouseEvent, type AnchorHTMLAttributes } from "react";

interface RouterCtxValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterCtx = createContext<RouterCtxValue>({ path: "/", navigate: () => {} });

export const useRoute = () => useContext(RouterCtx);

/** True when the URL hash is a Supabase auth callback rather than a route. */
export function isAuthCallbackHash(hash: string): boolean {
  return (
    /^(access_token|refresh_token|expires_in|token_type|type)=/.test(hash) ||
    hash.includes("access_token=") ||
    hash.includes("error=") ||
    hash.includes("error_description=")
  );
}

function currentPath() {
  const h = window.location.hash.replace(/^#/, "");
  if (h === "") return "/";
  // Supabase implicit-flow callbacks land in the hash. Treat them as the
  // auth-redirect route so tokens aren't mistaken for page paths.
  if (isAuthCallbackHash(h)) return "/auth/redirect";
  return h;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(() => (typeof window === "undefined" ? "/" : currentPath()));

  useEffect(() => {
    const onChange = () => {
      setPath(currentPath());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = (to: string) => {
    if (currentPath() === to) {
      window.scrollTo({ top: 0 });
      return;
    }
    window.location.hash = to;
  };

  return <RouterCtx.Provider value={{ path, navigate }}>{children}</RouterCtx.Provider>;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
  };
  return (
    <a href={"#" + to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

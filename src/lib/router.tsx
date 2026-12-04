import { createContext, useContext, useEffect, useState, type ReactNode, type MouseEvent, type AnchorHTMLAttributes } from "react";

interface RouterCtxValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterCtx = createContext<RouterCtxValue>({ path: "/", navigate: () => {} });

export const useRoute = () => useContext(RouterCtx);

function currentPath() {
  const h = window.location.hash.replace(/^#/, "");
  // OAuth returns can arrive as #access_token=… (implicit) or with error
  // fragments instead of a route. Those are authentication payloads, not
  // pages — send the member to the dashboard rather than the 404 screen.
  if (h !== "" && !h.startsWith("/") && /access_token=|error_description=|error=/.test(h)) {
    return "/dashboard";
  }
  return h === "" ? "/" : h;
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

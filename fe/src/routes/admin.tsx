import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { useQuery } from "@tanstack/react-query";
import { createGetMeQueryOptions } from "@/lib/tanstack/options/user";
import { useEffect } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: RouteComponent
});

function RouteComponent() {
  const navigate = useNavigate();
  const { data: me, isLoading } = useQuery(createGetMeQueryOptions());

  useEffect(() => {
    if (!isLoading && me && me.roleName !== "ADMIN" && me.roleName !== "PRODUCT_MANAGER") {
      navigate({ to: "/" });
    }
  }, [isLoading, me, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="text-primary h-10 w-10 animate-spin" />
          <p className="text-muted-foreground text-lg">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!me || (me.roleName !== "ADMIN" && me.roleName !== "PRODUCT_MANAGER")) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground text-center">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b">
          <div className="flex items-center gap-2 px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
        </header>
        <div className="flex flex-1 flex-col px-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

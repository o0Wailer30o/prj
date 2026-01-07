import * as React from "react";
import { LayoutDashboard, Users, Package, ShoppingCart } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail
} from "@/components/ui/sidebar";
import { Link, useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { createGetMeQueryOptions } from "@/lib/tanstack/options/user";

const allNavItems = [
  {
    title: "Bảng điều khiển",
    url: "/admin",
    icon: LayoutDashboard,
    roles: ["ADMIN", "PRODUCT_MANAGER"]
  },
  {
    title: "Người dùng",
    url: "/admin/users",
    icon: Users,
    roles: ["ADMIN"]
  },
  {
    title: "Sản phẩm",
    url: "/admin/products",
    icon: Package,
    roles: ["ADMIN", "PRODUCT_MANAGER"]
  },
  {
    title: "Đơn hàng",
    url: "/admin/orders",
    icon: ShoppingCart,
    roles: ["ADMIN"]
  }
];

export function AdminSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const location = useLocation();
  const { data: me } = useQuery(createGetMeQueryOptions());
  const userRole = me?.roleName;

  const nav = React.useMemo(() => {
    if (!userRole) return [];
    return allNavItems.filter((item) => item.roles.includes(userRole));
  }, [userRole]);

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/admin">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <LayoutDashboard className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-medium">Bảng Quản Trị</span>
                  <span className="">v1.0.0</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {nav.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                  <a href={item.url} className="flex items-center gap-2">
                    <item.icon className="size-4" />
                    {item.title}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Link to="/">
          <Button className="w-full" variant={"secondary"}>
            Quay về trang chủ
          </Button>
        </Link>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

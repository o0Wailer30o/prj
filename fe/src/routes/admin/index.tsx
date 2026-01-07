import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Package, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { createGetMeQueryOptions } from "@/lib/tanstack/options/user";

export const Route = createFileRoute("/admin/")({
  component: RouteComponent
});

function RouteComponent() {
  const { data: me } = useQuery(createGetMeQueryOptions());
  const userRole = me?.roleName;

  const allSections = [
    {
      title: "Sản phẩm",
      icon: <Package className="h-6 w-6" />,
      path: "/admin/products",
      description: "Quản lý sản phẩm",
      roles: ["ADMIN", "PRODUCT_MANAGER"]
    },
    {
      title: "Người dùng",
      icon: <Users className="h-6 w-6" />,
      path: "/admin/users",
      description: "Quản lý người dùng",
      roles: ["ADMIN"]
    },
    {
      title: "Đơn hàng",
      icon: <ShoppingCart className="h-6 w-6" />,
      path: "/admin/orders",
      description: "Xem và quản lý đơn hàng",
      roles: ["ADMIN"]
    }
  ];

  const adminSections = allSections.filter((section) => 
    userRole && section.roles.includes(userRole)
  );

  return (
    <div className="space-y-6 p-8">
      <h1 className="text-center text-3xl font-bold">
        Bảng điều khiển quản trị
      </h1>
      <p className="text-muted-foreground text-center">
        Truy cập nhanh các chức năng quản trị hệ thống
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
        {adminSections.map((section) => (
          <Link key={section.title} to={section.path}>
            <Card className="cursor-pointer transition-shadow duration-200 hover:shadow-lg">
              <CardContent className="flex flex-col items-center justify-center space-y-2 p-6">
                {section.icon}
                <CardTitle className="text-lg font-semibold">
                  {section.title}
                </CardTitle>
                <p className="text-muted-foreground text-center text-sm">
                  {section.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

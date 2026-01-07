"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Package, Home, ShoppingBag } from "lucide-react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/order-success/")({ component: OrderSuccessPage });

function OrderSuccessPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top when page loads
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container mx-auto min-h-screen px-4 py-16">
      <div className="mx-auto max-w-2xl">
        {/* Success Icon */}
        <div className="mb-8 flex justify-center">
          <div className="bg-primary/10 flex h-24 w-24 items-center justify-center rounded-full">
            <CheckCircle2 className="text-primary h-12 w-12" />
          </div>
        </div>

        {/* Success Message */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold">Đặt Hàng Thành Công!</h1>
          <p className="text-muted-foreground text-lg">
            Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được nhận và đang được xử lý.
          </p>
        </div>

        {/* Order Details Card */}
        <Card className="mb-6 p-6">
          <div className="mb-6 flex items-center gap-3 border-b pb-4">
            <Package className="text-primary h-6 w-6" />
            <h2 className="text-xl font-semibold">Tiếp Theo Là Gì?</h2>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="bg-primary/10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full">
                <span className="text-primary font-bold">1</span>
              </div>
              <div className="flex-1">
                <h3 className="mb-1 font-semibold">Xác Nhận Đơn Hàng</h3>
                <p className="text-muted-foreground text-sm">
                  Bạn sẽ nhận được email xác nhận với chi tiết đơn hàng trong thời gian ngắn.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-primary/10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full">
                <span className="text-primary font-bold">2</span>
              </div>
              <div className="flex-1">
                <h3 className="mb-1 font-semibold">Xử Lý</h3>
                <p className="text-muted-foreground text-sm">
                  Đội ngũ của chúng tôi đang chuẩn bị đơn hàng của bạn để vận chuyển. Việc này thường mất 1-2 ngày làm việc.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-primary/10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full">
                <span className="text-primary font-bold">3</span>
              </div>
              <div className="flex-1">
                <h3 className="mb-1 font-semibold">Giao Hàng</h3>
                <p className="text-muted-foreground text-sm">
                  Sau khi vận chuyển, bạn sẽ nhận được thông tin theo dõi để giám sát việc giao hàng của mình.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <Button size="lg" className="flex-1" onClick={() => navigate({ to: "/" })}>
            <Home className="mr-2 h-5 w-5" />
            Về Trang Chủ
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="flex-1 bg-transparent"
            onClick={() => navigate({ to: "/" })}
          >
            <ShoppingBag className="mr-2 h-5 w-5" />
            Tiếp Tục Mua Sắm
          </Button>
        </div>

        {/* Help Section */}
        <div className="bg-muted mt-8 rounded-lg p-6 text-center">
          <p className="text-muted-foreground text-sm">
            Cần trợ giúp với đơn hàng của bạn? Liên hệ đội hỗ trợ của chúng tôi tại{" "}
            <a href="mailto:support@mediabox.com" className="text-primary hover:underline">
              support@mediabox.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

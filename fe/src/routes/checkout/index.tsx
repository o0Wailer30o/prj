"use client";

import type React from "react";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createCartProductsQueryOptions } from "@/lib/tanstack/options/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { PaymentMethod, CreateOrderRequest, OrderItemDTO } from "@/lib/types/order";
import {
  ShoppingBag,
  CreditCard,
  Banknote,
  Loader2,
  Minus,
  Plus,
  Trash2,
  Wallet
} from "lucide-react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCartStore } from "@/stores/cart-store";
import { useState } from "react";
import { calculateCartTotal } from "@/utils/cart/cart-calculation";
import { usePlaceOrder } from "@/hooks/use-place-order";

export const Route = createFileRoute("/checkout/")({ component: CheckoutPage });

function CheckoutPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const incrementQuantity = useCartStore((state) => state.incrementQuantity);
  const decrementQuantity = useCartStore((state) => state.decrementQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

  const productIds = useMemo(() => items.map((item) => item.productId), [items]);

  const { data: products, isLoading } = useQuery(
    createCartProductsQueryOptions({ ids: productIds })
  );

  const [formData, setFormData] = useState({
    userFullName: "",
    userEmail: "",
    userPhoneNumber: "",
    shippingStreet: "",
    shippingCity: "",
    shippingDistrict: "",
    shippingCountry: "",
    shippingZip: "",
    shippingNumber: "",
    orderNotes: ""
  });

  const { placeOrder, isLoading: isProcessing } = usePlaceOrder();

  const totals = calculateCartTotal(products, items);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!products || products.length === 0) {
      alert("Your cart is empty");
      return;
    }

    const orderItems: OrderItemDTO[] = products.map((product) => {
      const cartItem = items.find((item) => item.productId === product.id);
      return {
        productId: product.id,
        quantity: cartItem?.quantity || 1
      };
    });

    const orderRequest: CreateOrderRequest = {
      order: {
        ...formData,
        tax: totals.tax,
        deliveryFee: totals.deliveryFee,
        discount: 0,
        totalPrice: totals.total
      },
      orderItems,
      paymentMethod
    };

    await placeOrder(orderRequest, paymentMethod);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="text-muted-foreground mx-auto mb-4 h-16 w-16" />
        <h2 className="mb-2 text-2xl font-bold">Giỏ hàng của bạn trống</h2>
        <p className="text-muted-foreground mb-6">Thêm sản phẩm để thanh toán</p>
        <Button onClick={() => navigate({ to: "/" })}>Tiếp tục mua sắm</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Thanh toán</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">Thông Tin Giao Hàng</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label htmlFor="userFullName">Họ tên *</Label>
                  <Input
                    id="userFullName"
                    required
                    value={formData.userFullName}
                    onChange={(e) => setFormData({ ...formData, userFullName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="userEmail">Email *</Label>
                  <Input
                    id="userEmail"
                    type="email"
                    required
                    value={formData.userEmail}
                    onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="userPhoneNumber">Số điện thoại *</Label>
                  <Input
                    id="userPhoneNumber"
                    type="tel"
                    required
                    value={formData.userPhoneNumber}
                    onChange={(e) => setFormData({ ...formData, userPhoneNumber: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="shippingStreet">Địa chỉ đường phố *</Label>
                  <Input
                    id="shippingStreet"
                    required
                    value={formData.shippingStreet}
                    onChange={(e) => setFormData({ ...formData, shippingStreet: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shippingCity">Thành phố *</Label>
                  <Input
                    id="shippingCity"
                    required
                    value={formData.shippingCity}
                    onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shippingDistrict">Quận/Huyện *</Label>
                  <Input
                    id="shippingDistrict"
                    required
                    value={formData.shippingDistrict}
                    onChange={(e) => setFormData({ ...formData, shippingDistrict: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shippingCountry">Quốc gia *</Label>
                  <Input
                    id="shippingCountry"
                    required
                    value={formData.shippingCountry}
                    onChange={(e) => setFormData({ ...formData, shippingCountry: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shippingZip">Mã bưu điện *</Label>
                  <Input
                    id="shippingZip"
                    required
                    value={formData.shippingZip}
                    onChange={(e) => setFormData({ ...formData, shippingZip: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="shippingNumber">Thông tin địa chỉ bổ sung</Label>
                  <Input
                    id="shippingNumber"
                    placeholder="Căn hộ, phòng, v.v."
                    value={formData.shippingNumber}
                    onChange={(e) => setFormData({ ...formData, shippingNumber: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="orderNotes">Ghi chú đơn hàng (Tùy chọn)</Label>
                  <Textarea
                    id="orderNotes"
                    placeholder="Hướng dẫn đặc biệt cho việc giao hàng"
                    value={formData.orderNotes}
                    onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">Payment Method</h2>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              >
                <div className="flex items-center space-x-3 rounded-lg border p-4">
                  <RadioGroupItem value="CASH" id="cash" />
                  <Label htmlFor="cash" className="flex flex-1 cursor-pointer items-center gap-2">
                    <Banknote className="h-5 w-5" />
                    <div>
                      <p className="font-medium">Cash on Delivery</p>
                      <p className="text-muted-foreground text-sm">Thanh toán khi nhận hàng</p>
                    </div>
                  </Label>
                </div>
                {/* <div className="flex items-center space-x-3 rounded-lg border p-4">
                  <RadioGroupItem value="STRIPE" id="stripe" />
                  <Label htmlFor="stripe" className="flex flex-1 cursor-pointer items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <div>
                      <p className="font-medium">Stripe</p>
                      <p className="text-muted-foreground text-sm">Thanh toán qua thẻ</p>
                    </div>
                  </Label>
                </div> */}
                {/* New PAYOS option */}
                <div className="hover:bg-accent flex items-center space-x-3 rounded-lg border p-4 transition-colors">
                  <RadioGroupItem value="PAYOS" id="payos" />
                  <Label htmlFor="payos" className="flex flex-1 cursor-pointer items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    <div>
                      <p className="font-medium">PayOS</p>
                      <p className="text-muted-foreground text-sm">Chuyển khoản QR nhanh chóng</p>
                    </div>
                  </Label>
                </div>

                {/* New PAYPAL option */}
                <div className="hover:bg-accent flex items-center space-x-3 rounded-lg border p-4 transition-colors">
                  <RadioGroupItem value="PAYPAL" id="paypal" />
                  <Label htmlFor="paypal" className="flex flex-1 cursor-pointer items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <div>
                      <p className="font-medium">PayPal</p>
                      <p className="text-muted-foreground text-sm">Thanh toán quốc tế bảo mật</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-4 p-6">
              <h2 className="mb-4 text-xl font-semibold">Tóm Tắt Đơn Hàng</h2>

              <div className="space-y-4">
                {products.map((product) => {
                  const cartItem = items.find((item) => item.productId === product.id);
                  const quantity = cartItem?.quantity || 0;

                  return (
                    <div key={product.id} className="flex gap-3">
                      <div
                        className="h-16 w-16 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg bg-white transition-opacity hover:opacity-80"
                        onClick={() => navigate({ to: `/product/${product.id}` })}
                      >
                        <img
                          src={product.imageUrl || "/placeholder.svg"}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className="flex-1 cursor-pointer"
                            onClick={() => navigate({ to: `/product/${product.id}` })}
                          >
                            <p className="hover:text-primary line-clamp-2 text-sm font-medium transition-colors">
                              {product.title}
                            </p>
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="bg-background flex items-center rounded-md border">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 rounded-md"
                              onClick={() => decrementQuantity(product.id)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-6 text-center text-xs">{quantity}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 rounded-md"
                              onClick={() => incrementQuantity(product.id)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="text-sm font-semibold">
                            VND {product.currentPrice * quantity}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Tạm tính</span>
                  <span>VND {totals.subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Thuế (10%)</span>
                  <span>VND {totals.tax}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Phí giao hàng</span>
                  <span>VND {totals.deliveryFee}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Tổng cộng</span>
                  <span>VND {totals.total}</span>
                </div>
              </div>

              <Button type="submit" className="mt-6 w-full" size="lg" disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  "Đặt Hàng"
                )}
              </Button>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { updateOrder, getOrderById } from "@/lib/axios/order";
import { toast } from "sonner";
import type { OrderDTO, OrderStatus } from "@/lib/types/order";
import { Loader2 } from "lucide-react";

interface OrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId?: number;
}

const orderStatuses: { value: OrderStatus; label: string }[] = [
  { value: "PENDING", label: "Đang chờ" },
  { value: "PROCESSING", label: "Đang xử lý" },
  { value: "RETURNED", label: "Đã trả lại" },
  { value: "CANCELLED", label: "Đã hủy" },
  { value: "COMPLETED", label: "Hoàn thành" }
];

export function OrderFormDialog({ open, onOpenChange, orderId }: OrderFormDialogProps) {
  const isEditMode = !!orderId;
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<Partial<OrderDTO>>({
    userFullName: "",
    userEmail: "",
    userPhoneNumber: "",
    shippingStreet: "",
    shippingCity: "",
    shippingDistrict: "",
    shippingCountry: "",
    shippingZip: "",
    shippingNumber: "",
    tax: 0,
    deliveryFee: 0,
    discount: 0,
    totalPrice: 0,
    status: "PENDING",
    orderNotes: ""
  });

  // Fetch order data if editing
  const { data: orderData } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId!),
    enabled: isEditMode && open
  });

  useEffect(() => {
    if (orderData && isEditMode) {
      setFormData(orderData);
    } else if (!isEditMode) {
      // Reset form for create mode
      setFormData({
        userFullName: "",
        userEmail: "",
        userPhoneNumber: "",
        shippingStreet: "",
        shippingCity: "",
        shippingDistrict: "",
        shippingCountry: "",
        shippingZip: "",
        shippingNumber: "",
        tax: 0,
        deliveryFee: 0,
        discount: 0,
        totalPrice: 0,
        status: "PENDING",
        orderNotes: ""
      });
    }
  }, [orderData, isEditMode, open]);

  const updateMutation = useMutation({
    mutationFn: updateOrder,
    onSuccess: () => {
      toast.success("Order updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update order: ${error.message}`);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.userFullName || !formData.userEmail) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (isEditMode && orderId) {
      updateMutation.mutate({ ...formData, id: orderId } as OrderDTO);
    } else {
      toast.error("Create order functionality should be implemented separately with order items");
    }
  };

  const isLoading = updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Chỉnh Sửa Đơn Hàng" : "Xem Chi Tiết Đơn Hàng"}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Cập nhật thông tin đơn hàng và trạng thái"
              : "Chi tiết đơn hàng và thông tin vận chuyển"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order Code (Read-only) */}
          {isEditMode && formData.code && (
            <div className="space-y-2">
              <Label>Mã đơn hàng</Label>
              <Input value={formData.code} disabled />
            </div>
          )}

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">
              Trạng thái đơn hàng <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value as OrderStatus })}
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                {orderStatuses.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin khách hàng</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userFullName">
                  Họ tên <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="userFullName"
                  value={formData.userFullName}
                  onChange={(e) => setFormData({ ...formData, userFullName: e.target.value })}
                  placeholder="Nhập họ tên"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userEmail">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="userEmail"
                  type="email"
                  value={formData.userEmail}
                  onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                  placeholder="Nhập email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userPhoneNumber">Số điện thoại</Label>
                <Input
                  id="userPhoneNumber"
                  value={formData.userPhoneNumber}
                  onChange={(e) => setFormData({ ...formData, userPhoneNumber: e.target.value })}
                  placeholder="Nhập số điện thoại"
                />
              </div>
            </div>
          </div>

          {/* Shipping Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin vận chuyển</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="shippingStreet">Địa chỉ đường</Label>
                <Input
                  id="shippingStreet"
                  value={formData.shippingStreet}
                  onChange={(e) => setFormData({ ...formData, shippingStreet: e.target.value })}
                  placeholder="Nhập địa chỉ đường"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingCity">Thành phố</Label>
                <Input
                  id="shippingCity"
                  value={formData.shippingCity}
                  onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                  placeholder="Nhập thành phố"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingDistrict">Quận/Huyện</Label>
                <Input
                  id="shippingDistrict"
                  value={formData.shippingDistrict}
                  onChange={(e) => setFormData({ ...formData, shippingDistrict: e.target.value })}
                  placeholder="Nhập quận/huyện"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingCountry">Quốc gia</Label>
                <Input
                  id="shippingCountry"
                  value={formData.shippingCountry}
                  onChange={(e) => setFormData({ ...formData, shippingCountry: e.target.value })}
                  placeholder="Nhập quốc gia"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingZip">Mã bưu điện</Label>
                <Input
                  id="shippingZip"
                  value={formData.shippingZip}
                  onChange={(e) => setFormData({ ...formData, shippingZip: e.target.value })}
                  placeholder="Nhập mã bưu điện"
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="shippingNumber">Mã vận đơn</Label>
                <Input
                  id="shippingNumber"
                  value={formData.shippingNumber || ""}
                  onChange={(e) => setFormData({ ...formData, shippingNumber: e.target.value })}
                  placeholder="Nhập mã vận đơn"
                />
              </div>
            </div>
          </div>

          {/* Pricing Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin giá</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tax">Thuế</Label>
                <Input
                  id="tax"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.tax}
                  onChange={(e) =>
                    setFormData({ ...formData, tax: Number.parseFloat(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryFee">Phí giao hàng</Label>
                <Input
                  id="deliveryFee"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.deliveryFee}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryFee: Number.parseFloat(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Giảm giá (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.discount}
                  onChange={(e) =>
                    setFormData({ ...formData, discount: Number.parseFloat(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalPrice">Tổng giá</Label>
                <Input
                  id="totalPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.totalPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, totalPrice: Number.parseFloat(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          {/* Order Notes */}
          <div className="space-y-2">
            <Label htmlFor="orderNotes">Ghi chú đơn hàng</Label>
            <Textarea
              id="orderNotes"
              value={formData.orderNotes || ""}
              onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
              placeholder="Thêm ghi chú về đơn hàng này..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            {isEditMode && (
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Cập Nhật Đơn Hàng
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { useCartStore } from "@/stores/cart-store"
import { useMutation } from "@tanstack/react-query"

import {
  createOrderMutationOptions,
  createStripePaymentMutationOptions,
  createCashPaymentMutationOptions,
  createPayOSPaymentMutationOptions,
  createPaypalPaymentMutationOptions,
} from "@/lib/tanstack/options/order"
import type { CreateOrderRequest, PaymentMethod } from "@/lib/types/order"
import { toast } from "sonner"

export const usePlaceOrder = () => {
  const clearCart = useCartStore((state) => state.clearCart)

  const createOrderMutation = useMutation({
    ...createOrderMutationOptions(),
    onError: (err) => {
      toast.error(err.response?.data?.message || "Đã có lỗi xảy ra")
    },
  })
  const createStripePaymentMutation = useMutation(createStripePaymentMutationOptions())
  const createCashPaymentMutation = useMutation(createCashPaymentMutationOptions())
  const createPayOSPaymentMutation = useMutation(createPayOSPaymentMutationOptions())
  const createPaypalPaymentMutation = useMutation(createPaypalPaymentMutationOptions())

  const placeOrder = async (orderRequest: CreateOrderRequest, paymentMethod: PaymentMethod) => {
    try {
      // Step 1: Create order
      const orderResponse = await createOrderMutation.mutateAsync(orderRequest)

      if (!orderResponse.result.id) {
        throw new Error("Order ID không tồn tại")
      }

      const orderId = orderResponse.result.id
      const amount = orderResponse.result.totalPrice

      // Step 2: Process payment based on method
      if (paymentMethod === "STRIPE") {
        // ... existing Stripe logic ...
      } else if (paymentMethod === "PAYOS") {
        const payOSResponse = await createPayOSPaymentMutation.mutateAsync({
          orderCode: orderId,
          amount: Math.round(amount),
          description: `Thanh toán đơn hàng #${orderId}`,
          cancelUrl: window.location.origin + "/checkout",
          returnUrl: window.location.origin + "/order-success",
        })

        if (payOSResponse.data?.checkoutUrl) {
          clearCart()
          window.location.href = payOSResponse.data.checkoutUrl
        } else {
          throw new Error("Không lấy được URL thanh toán PayOS")
        }
      } else if (paymentMethod === "PAYPAL") {
        const paypalResponse = await createPaypalPaymentMutation.mutateAsync({
          orderId,
          returnUrl: window.location.origin + "/order-success",
          cancelUrl: window.location.origin + "/checkout",
        })

        if (paypalResponse.approveUrl) {
          clearCart()
          window.location.href = paypalResponse.approveUrl
        } else {
          throw new Error("Không lấy được URL thanh toán PayPal")
        }
      } else {
        // Cash payment
        // ... existing cash logic ...
      }
    } catch (error) {
      console.error("Lỗi đặt hàng:", error)
      toast.error("Không thể xử lý thanh toán. Vui lòng thử lại.")
      throw error
    }
  }

  return {
    placeOrder,
    isLoading:
      createOrderMutation.isPending ||
      createStripePaymentMutation.isPending ||
      createCashPaymentMutation.isPending ||
      createPayOSPaymentMutation.isPending ||
      createPaypalPaymentMutation.isPending,
  }
}

import type { ProductDTO } from "@/lib/types/product"

export interface CartItem {
  productId: number
  quantity: number
}

export type ShippingLocation = "HN_HCM" | "OTHER"

export interface CartCalculations {
  subtotal: number
  tax: number
  deliveryFeeBeforeDiscount: number
  shippingDiscount: number
  deliveryFee: number
  total: number
  totalWeight: number
}

export function calculateCartSubtotal(products: ProductDTO[] | undefined, items: CartItem[]): number {
  if (!products || products.length === 0) return 0

  return products.reduce((sum, product) => {
    const item = items.find((i) => i.productId === product.id)
    return sum + product.currentPrice * (item?.quantity ?? 0)
  }, 0)
}

export function calculateTotalWeight(products: ProductDTO[] | undefined, items: CartItem[]): number {
  if (!products || products.length === 0) return 0

  return products.reduce((sum, product) => {
    const item = items.find((i) => i.productId === product.id)
    return sum + (product.weight || 0) * (item?.quantity ?? 0)
  }, 0)
}

export function calculateDeliveryFee(
  totalWeight: number,
  location: ShippingLocation,
  subtotal: number,
): { feeBeforeDiscount: number; discount: number; finalFee: number } {
  let basePrice = 0
  let baseWeightLimit = 0

  if (location === "HN_HCM") {
    basePrice = 22000
    baseWeightLimit = 3 // 3kg đầu tiên
  } else {
    basePrice = 30000
    baseWeightLimit = 0.5 // 0.5kg đầu tiên
  }

  let extraFee = 0
  if (totalWeight > baseWeightLimit) {
    const extraWeight = totalWeight - baseWeightLimit
    // Mỗi 0.5kg tiếp theo tính 2,500 VNĐ
    const extraBlocks = Math.ceil(extraWeight / 0.5)
    extraFee = extraBlocks * 2500
  }

  const feeBeforeDiscount = basePrice + extraFee

  // Miễn phí vận chuyển cho đơn hàng > 100,000 VNĐ, tối đa 25,000 VNĐ
  let discount = 0
  if (subtotal > 100000) {
    discount = Math.min(feeBeforeDiscount, 25000)
  }

  return {
    feeBeforeDiscount,
    discount,
    finalFee: feeBeforeDiscount - discount,
  }
}

export function calculateCartTotal(
  products: ProductDTO[] | undefined,
  items: CartItem[],
  location: ShippingLocation = "HN_HCM",
): CartCalculations {
  const subtotal = calculateCartSubtotal(products, items)
  const totalWeight = calculateTotalWeight(products, items)

  // Thuế 10% trên giá trị sản phẩm (phí vận chuyển không chịu thuế)
  const tax = subtotal * 0.1

  const { feeBeforeDiscount, discount, finalFee } = calculateDeliveryFee(totalWeight, location, subtotal)

  return {
    subtotal,
    tax,
    deliveryFeeBeforeDiscount: feeBeforeDiscount,
    shippingDiscount: discount,
    deliveryFee: finalFee,
    total: subtotal + tax + finalFee,
    totalWeight,
  }
}

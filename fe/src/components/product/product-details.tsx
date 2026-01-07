"use client";

import { Star, ShoppingCart, Heart, Truck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";

import RatingDistribution from "@/components/product/rating-distribution";
import ReviewSection from "@/components/product/review-section";
import CustomerGallery from "@/components/product/customer-gallery";
import { ImageWithFallback } from "@/components/image-with-fallback";
import type {
  ProductType,
  NewspaperDetails,
  BookDetails,
  CDDetails,
  DVDDetails
} from "@/lib/types/product";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { createProductDetailsQueryOptions } from "@/lib/tanstack/options/product";
import { useCartStore } from "@/stores/cart-store";
import { useState } from "react";
import { toast } from "sonner";

// Fake reviews & customer photos tạm thời vẫn mock
const mockReviews = [
  {
    id: 1,
    author: "Cristofer Torff",
    rating: 4.5,
    verified: true,
    date: "5-1-2025",
    text: "Almost complete building my replacement website and very pleased with the result. Although the customization is freate the theme's features and customer support have also been great.",
    helpful: 25,
    notHelpful: 1,
    avatar: "/images/image.png"
  },
  {
    id: 2,
    author: "Cris Baptista",
    rating: 4.5,
    verified: true,
    date: "11-12-2023",
    text: "Really nicely designed theme and quite fast loading. The quickness of page loads you can really appreciatence you turn off page transition theme options. Custom support was really quick to respond to all my questions and resolve all my issues.",
    helpful: 33,
    notHelpful: 3,
    avatar: "/images/image.png"
  },
  {
    id: 3,
    author: "Cheyenne",
    rating: 4.5,
    verified: true,
    date: "8-11-2023",
    text: "Very high quality theme and perfect for any business modal that wants to showcase it's products or services. Great work!",
    helpful: 20,
    notHelpful: 0,
    avatar: "/images/image.png"
  }
];

const mockCustomerPhotos = [
  { id: 1, url: "/images/image.png", alt: "Customer photo 1" },
  { id: 2, url: "/images/image.png", alt: "Customer photo 2" },
  { id: 3, url: "/images/image.png", alt: "Customer photo 3" },
  { id: 4, url: "/images/image.png", alt: "Customer photo 4" },
  { id: 5, url: "/images/image.png", alt: "Customer photo 5" },
  { id: 6, url: "/images/image.png", alt: "Customer photo 6" },
  { id: 7, url: "/images/image.png", alt: "Customer photo 7" }
];

export default function ProductDetail() {
  const { id } = useParams({ from: "/_shop/product/$id" });

  const addToCart = useCartStore((state) => state.addToCart);
  const navigate = useNavigate();
  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = async () => {
    if (isAdded) return;

    try {
      setIsAdded(true);
      addToCart(product.id);
      toast.success("Added to cart");
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setTimeout(() => setIsAdded(false), 1000);
    }
  };

  const { data } = useQuery({ ...createProductDetailsQueryOptions({ id: Number(id) }) });

  if (!data) return <div>Error...</div>;

  const { product, book, cd, dvd, newspaper } = data;
  const discount =
    product.originalValue > product.currentPrice
      ? Math.round(((product.originalValue - product.currentPrice) / product.originalValue) * 100)
      : 0;

  const priceToDisplay = product.currentPrice ?? product.originalValue;

  const breadcrumbCategoryByType: Record<ProductType, string> = {
    BOOK: "Sách",
    DVD: "DVD & Phim",
    CD: "Đĩa Nhạc",
    NEWSPAPER: "Tin Tức & Tạp Chí"
  };

  const detailTitleByType: Record<ProductType, string> = {
    BOOK: "Thông Tin Sách",
    DVD: "Thông Tin DVD",
    CD: "Thông Tin CD",
    NEWSPAPER: "Thông Tin Báo"
  };

  const renderTypeDetails = () => {
    switch (product.type) {
      case "BOOK": {
        const d = book as BookDetails | undefined;
        if (!d) return null;
        return (
          <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-3">
            <DetailItem label="Tác giả" value={d.authors} />
            <DetailItem label="Nhà xuất bản" value={d.publisher} />
            <DetailItem label="Loại bìa" value={d.coverType} />
            <DetailItem label="Số trang" value={d.pages} />
            <DetailItem label="Ngôn ngữ" value={d.language} />
            <DetailItem label="Thể loại" value={d.genre} />
            <DetailItem
              label="Ngày xuất bản"
              value={new Date(d.publicationDate).toLocaleDateString()}
            />
          </div>
        );
      }
      case "CD": {
        const d = cd as CDDetails | undefined;
        if (!d) return null;
        return (
          <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-3">
            <DetailItem label="Nghệ sĩ" value={d.artists} />
            <DetailItem label="Hãng đĩa" value={d.recordLabel} />
            <DetailItem label="Thể loại" value={d.genre} />
            <DetailItem label="Ngày phát hành" value={new Date(d.releaseDate).toLocaleDateString()} />
            <DetailItem label="Độ dài (giây)" value={d.lengthSeconds} />
          </div>
        );
      }
      case "DVD": {
        const d = dvd as DVDDetails | undefined;
        if (!d) return null;
        return (
          <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-3">
            <DetailItem label="Loại đĩa" value={d.discType} />
            <DetailItem label="Đạo diễn" value={d.director} />
            <DetailItem label="Thời lượng" value={`${d.runtimeMinutes} phút`} />
            <DetailItem label="Hãng phim" value={d.studio} />
            <DetailItem label="Ngôn ngữ" value={d.language} />
            <DetailItem label="Phụ đề" value={d.subtitles} />
            <DetailItem label="Ngày phát hành" value={new Date(d.releaseDate).toLocaleDateString()} />
            <DetailItem label="Thể loại" value={d.genre} />
          </div>
        );
      }
      case "NEWSPAPER": {
        const d = newspaper as NewspaperDetails | undefined;
        if (!d) return null;
        return (
          <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-3">
            <DetailItem label="Tổng biên tập" value={d.editorInChief} />
            <DetailItem label="Nhà xuất bản" value={d.publisher} />
            <DetailItem
              label="Ngày xuất bản"
              value={new Date(d.publicationDate).toLocaleDateString()}
            />
            <DetailItem label="Số phát hành" value={d.issueNumber} />
            <DetailItem label="Tần suất" value={d.frequency} />
            <DetailItem label="ISSN" value={d.issn} />
            <DetailItem label="Ngôn ngữ" value={d.language} />
            <DetailItem label="Các phần" value={d.sections} />
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-muted-foreground mb-8 flex items-center gap-2 text-sm">
        <span className="hover:text-foreground">{breadcrumbCategoryByType[product.type]}</span>
        <span>›</span>
        <span className="text-foreground">{product.title}</span>
      </nav>

      {/* Main Product Section */}
      <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Product Image */}
        <div className="bg-secondary flex min-h-96 items-center justify-center overflow-hidden rounded-lg">
          <ImageWithFallback
            src={product.imageUrl || "/placeholder.svg"}
            alt={product.title}
            width={400}
            height={500}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="mb-4 text-3xl font-bold text-balance">{product.title}</h1>

            {/* Rating */}
            <div className="mb-6 flex items-center gap-4">
              <div className="flex items-center gap-1">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      className={
                        i < Math.floor(product.averageRating)
                          ? "fill-orange-400 text-orange-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-lg font-semibold">{product.averageRating.toFixed(1)}</span>
              </div>
              <span className="text-muted-foreground">210 Đánh giá</span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="mb-2 flex items-center gap-3">
                <span className="text-4xl font-bold">VND {priceToDisplay}</span>
                {product.originalValue > priceToDisplay && (
                  <>
                    <span className="text-muted-foreground text-lg line-through">
                    VND {product.originalValue}
                    </span>
                    <span className="rounded bg-green-100 px-2 py-1 text-sm font-semibold text-green-700">
                      Giảm {discount}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-foreground mb-8 leading-relaxed text-balance">
              {product.description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mb-8 flex gap-4">
            <Button
              onClick={handleAddToCart}
              className="bg-primary text-primary-foreground hover:bg-primary/90 w-60 transition-all duration-200 ease-in-out hover:scale-[1.02]"
              size="lg"
            >
              <ShoppingCart className="mr-2" size={20} />
              Thêm vào giỏ
            </Button>
            <Button
              onClick={() => {
                handleAddToCart();
                navigate({ to: "/checkout" });
              }}
              variant="outline"
              className="hover:scale-[1.1]"
              size="lg"
            >
              Mua Ngay!
            </Button>
          </div>

          {/* Delivery Info Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <Truck size={24} className="text-primary mt-1" />
                <div>
                  <h3 className="mb-1 font-semibold">Giao Hàng Miễn Phí</h3>
                  <p className="text-muted-foreground text-sm">
                    Nhập mã bưu điện của bạn để
                    <br />
                    kiểm tra khả năng giao hàng
                  </p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <RotateCcw size={24} className="text-primary mt-1" />
                <div>
                  <h3 className="mb-1 font-semibold">Đổi Trả</h3>
                  <p className="text-muted-foreground text-sm">
                    Đổi trả miễn phí trong 30 ngày
                    <br />
                    <a href="#" className="underline">
                      Đổi trả.
                    </a>{" "}
                    <a href="#" className="underline">
                      Chi tiết
                    </a>
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Product Details Accordion */}
      <div className="mb-12">
        <h2 className="mb-6 text-2xl font-bold">Chi Tiết Sản Phẩm</h2>
        <Accordion type="single" collapsible className="w-full">
          {/* Specifications */}
          <AccordionItem value="specifications">
            <AccordionTrigger className="text-lg font-semibold">Thông Số Kỹ Thuật</AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-6 py-4 md:grid-cols-3">
                <DetailItem label="Mã sản phẩm" value={product.id} />
                <DetailItem label="Mã vạch" value={product.barcode} />
                <DetailItem
                  label="Tình trạng kho"
                  value={`Còn ${product.stock} sản phẩm`}
                  valueClassName="text-green-600"
                />
                <DetailItem label="Chiều cao" value={`${product.height} cm`} />
                <DetailItem label="Chiều rộng" value={`${product.width} cm`} />
                <DetailItem label="Chiều dài" value={`${product.length} cm`} />
                <DetailItem label="Trọng lượng" value={`${product.weight} kg`} />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Product Type Details */}
          <AccordionItem value="details">
            <AccordionTrigger className="text-lg font-semibold">
              {detailTitleByType[product.type]}
            </AccordionTrigger>
            <AccordionContent>{renderTypeDetails()}</AccordionContent>
          </AccordionItem>

          {/* Ratings & Reviews */}
          <AccordionItem value="ratings">
            <AccordionTrigger className="text-lg font-semibold">
              Đánh Giá & Nhận Xét (210)
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-8 py-6">
                <RatingDistribution />
                <CustomerGallery photos={mockCustomerPhotos} />
                <ReviewSection reviews={mockReviews} />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Shipping & Returns */}
          <AccordionItem value="shipping">
            <AccordionTrigger className="text-lg font-semibold">
              Vận Chuyển & Đổi Trả
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 py-4">
                <div>
                  <h3 className="mb-2 font-semibold">Giao Hàng Miễn Phí</h3>
                  <p className="text-muted-foreground">
                    Nhận giao hàng miễn phí cho đơn hàng trên VND 100.000. Giao hàng tiêu chuẩn mất 5-7 ngày làm việc.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Chính Sách Đổi Trả</h3>
                  <p className="text-muted-foreground">
                    Chúng tôi cung cấp đổi trả miễn phí trong vòng 30 ngày kể từ ngày mua. Sản phẩm phải chưa sử dụng và còn nguyên tình trạng ban đầu. Liên hệ đội hỗ trợ của chúng tôi để bắt đầu đổi trả.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Giao Hàng Nhanh</h3>
                  <p className="text-muted-foreground">
                    Nâng cấp lên giao hàng nhanh để nhận hàng vào ngày hôm sau ở các khu vực được chọn. Có phí bổ sung.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}

interface DetailItemProps {
  label: string;
  value: string | number;
  valueClassName?: string;
}

function DetailItem({ label, value, valueClassName }: DetailItemProps) {
  return (
    <div>
      <p className="text-muted-foreground mb-1 text-sm">{label}</p>
      <p className={`font-semibold ${valueClassName ?? ""}`}>{value}</p>
    </div>
  );
}

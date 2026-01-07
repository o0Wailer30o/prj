import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { SectionProducts } from "@/components/product/section-products";
import { ArrowRight, BookOpen, Disc3, Music, Newspaper, Star } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import { useRef } from "react";
export const Route = createFileRoute("/_shop/")({
  component: HomePage
});
const HERO_SLIDES = [
  {
    id: 1,
    title: "Khám phá Những Câu chuyện",
    subtitle: "Đầy Ý nghĩa",
    description:
      "Khám phá bộ sưu tập được tuyển chọn gồm sách, nhạc, DVD và báo từ khắp nơi trên thế giới",
    image: "/beautiful-library-books-shelf-warm-lighting.jpg"
  },
  {
    id: 2,
    title: "Bộ Sưu tập Của Bạn",
    subtitle: "Đang Chờ",
    description: "Phương tiện và giải trí cao cấp cho những người sưu tập khó tính",
    image: "/vinyl-records-collection-colorful-cd-dvds-display.jpg"
  },
  {
    id: 3,
    title: "Luôn Kết nối",
    subtitle: "Luôn Cập nhật",
    description: "Báo và tạp chí mới nhất được giao kèm tin tức và thông tin chọn lọc",
    image: "/newspaper-magazine-collection-stack-morning-coffee.jpg"
  }
];

const CATEGORY_FEATURES = [
  {
    icon: BookOpen,
    title: "Sách Cao Cấp",
    description: "Sách bán chạy, cổ điển và phiên bản hiếm",
    count: "5000+"
  },
  {
    icon: Disc3,
    title: "Phim & DVD",
    description: "Phát hành mới nhất và điện ảnh kinh điển",
    count: "2000+"
  },
  {
    icon: Music,
    title: "Đĩa Nhạc",
    description: "Tất cả thể loại, nghệ sĩ và thời đại",
    count: "3500+"
  },
  {
    icon: Newspaper,
    title: "Tin Tức & Truyền thông",
    description: "Báo hàng ngày và tạp chí",
    count: "100+"
  }
];

export default function HomePage() {
  const navigate = useNavigate();
  const shopRef = useRef<HTMLDivElement>(null);

  return (
    <main className="bg-background min-h-screen">
      {/* Hero Carousel */}
      <section className="relative w-full overflow-hidden">
        <Carousel
          opts={{
            loop: true,
            duration: 6000,
            align: "start"
          }}
          plugins={[
            Autoplay({
              active: true,
              delay: 0,
              playOnInit: true,
              stopOnInteraction: false,
              // stopOnMouseEnter: true,
              // stopOnFocusIn: true,
              jump: false
            })
          ]}
        >
          <CarouselContent>
            {HERO_SLIDES.map((slide) => (
              <CarouselItem key={slide.id}>
                <div
                  className="relative h-[500px] w-full bg-cover bg-center md:h-[600px]"
                  style={{ backgroundImage: `url(${slide.image.toString()})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

                  <div className="relative flex h-full flex-col items-start justify-center px-6 md:px-16">
                    <div className="max-w-2xl space-y-6">
                      <div className="flex items-center gap-2">
                        <div className="h-1 w-12 bg-gradient-to-r from-amber-400 to-amber-600"></div>
                        <span className="text-sm font-semibold tracking-widest text-amber-400 uppercase">
                          Bộ Sưu Tập Mới
                        </span>
                      </div>

                      <h1 className="font-serif text-5xl leading-tight font-bold text-white md:text-6xl">
                        {slide.title}
                        <br />
                        <span className="text-amber-400">{slide.subtitle}</span>
                      </h1>

                      <p className="max-w-lg text-lg leading-relaxed text-gray-200">
                        {slide.description}
                      </p>

                      <div className="flex flex-wrap gap-4 pt-4">
                        <Button
                          onClick={() => shopRef.current?.scrollIntoView({ behavior: "smooth" })}
                          className="bg-amber-600 px-8 py-6 text-base font-semibold text-white shadow-lg hover:bg-amber-700"
                        >
                          Mua Ngay
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                        <Button
                          onClick={() => navigate({ to: "/search" })}
                          variant="outline"
                          className="border-white bg-transparent px-8 py-6 text-base font-semibold text-white hover:bg-white/10"
                        >
                          Khám Phá Bộ Sưu Tập
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </section>

      {/* Category Features */}
      <section className="from-background to-background w-full bg-gradient-to-b via-slate-50 px-4 py-20 md:px-10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 space-y-4 text-center">
            <span className="text-sm font-semibold tracking-widest text-amber-600 uppercase">
              Những Gì Chúng Tôi Cung Cấp
            </span>
            <h2 className="text-foreground font-serif text-4xl font-bold md:text-5xl">
              Bộ Sưu Tập Được Tuyển Chọn
            </h2>
            <p className="text-muted-foreground mx-auto max-w-2xl text-lg">
              Một loạt phương tiện, giải trí và thông tin được lựa chọn cẩn thận qua nhiều danh mục
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_FEATURES.map((category, idx) => {
              const Icon = category.icon;
              return (
                <div
                  key={idx}
                  className="group border-border bg-card relative overflow-hidden rounded-xl border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-400/0 to-amber-600/0 transition-all group-hover:from-amber-400/5 group-hover:to-amber-600/10" />

                  <div className="relative space-y-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-amber-600">
                      <Icon className="h-6 w-6 text-white" />
                    </div>

                    <div>
                      <h3 className="text-foreground mb-2 text-xl font-semibold">
                        {category.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">{category.description}</p>
                    </div>

                    <div className="border-border border-t pt-4">
                      <span className="text-2xl font-bold text-amber-600">{category.count}</span>
                      <span className="text-muted-foreground ml-2 text-sm">sản phẩm có sẵn</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <div ref={shopRef} />
      {/* Product Carousel Sections */}
      <SectionProducts title="SÁCH" types={["BOOK"]} />
      <SectionProducts title="DVD & PHIM" types={["DVD"]} direction="ltr" />
      <SectionProducts title="ĐĨA NHẠC" types={["CD"]} />
      <SectionProducts title="TIN TỨC & TẠP CHÍ" types={["NEWSPAPER"]} direction="ltr" />

      {/* Featured Banner Section */}
      <section className="w-full bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-20 md:px-10 dark:from-amber-950/20 dark:to-orange-950/20">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold tracking-widest text-amber-600 uppercase dark:bg-amber-900/30">
                  Ưu Đãi Độc Quyền
                </span>
                <h2 className="text-foreground font-serif text-4xl font-bold md:text-5xl">
                  Lợi Ích Thành Viên Cao Cấp
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  Tham gia cộng đồng của những người sưu tập và đam mê. Nhận quyền truy cập độc quyền vào các món hàng hiếm, phát hành sớm và giảm giá đặc biệt cho phương tiện yêu thích của bạn.
                </p>
              </div>

              <ul className="space-y-3">
                {[
                  "Miễn phí vận chuyển cho đơn hàng trên $50",
                  "Truy cập độc quyền vào phiên bản giới hạn",
                  "Giảm 15% cho mọi giao dịch mua",
                  "Hỗ trợ khách hàng ưu tiên"
                ].map((benefit, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                    <span className="text-foreground font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>

              <Button className="bg-amber-600 px-8 py-6 text-base font-semibold text-white hover:bg-amber-700">
                Tham Gia Premium Ngay Hôm Nay
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            <div className="relative h-96 overflow-hidden rounded-2xl shadow-2xl md:h-full">
              <img
                src="/luxury-collection-rare-books-dvds-organized-booksh.jpg"
                alt="Bộ sưu tập cao cấp"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-background w-full px-4 py-16 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {[
              { number: "50K+", label: "Khách Hàng Hài Lòng" },
              { number: "10K+", label: "Sản Phẩm" },
              { number: "99%", label: "Tỷ Lệ Hài Lòng" },
              { number: "24/7", label: "Hỗ Trợ Khách Hàng" }
            ].map((stat, idx) => (
              <div key={idx} className="space-y-2">
                <p className="font-serif text-3xl font-bold text-amber-600 md:text-4xl">
                  {stat.number}
                </p>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

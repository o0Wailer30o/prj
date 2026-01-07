"use client";

import { useState, useMemo } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  batchDeleteProductsMutationOptions,
  createInfiniteProductsQueryOptions,
  deleteProductMutationOptions
} from "@/lib/tanstack/options/product";
import type { ProductDTO, ProductSortField } from "@/lib/types/product";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import type { ColumnDef, ColumnFiltersState, SortingState } from "@tanstack/react-table";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
// import { statusMap } from "@/lib/status-map";
import { useDebounceValue } from "@/hooks/use-debounce-value";
import { ProductFormDialog } from "@/components/admin/product/product-form-dialog";
import { DataTableColumnHeader } from "@/components/admin/table/column-header";
import { DataTable } from "@/components/admin/table/data-table";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/products/")({
  component: ProductsPage
});

export const statusMap: Record<
  number,
  { label: string; variant: "default" | "destructive" | "outline" | "secondary" }
> = {
  0: { label: "Không hoạt động", variant: "destructive" },
  1: { label: "Hoạt động", variant: "secondary" }
};

const ActionsCell = ({ product }: { product: ProductDTO }) => {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const deleteMutation = useMutation({
    ...deleteProductMutationOptions(),
    onSuccess: () => {
      toast.success("Đã xóa sản phẩm thành công!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => {
      toast.error(`Xóa sản phẩm thất bại: ${error.message}`);
    }
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem
            onClick={() => {
                  navigator.clipboard.writeText(String(product.id));
                  toast.success("Đã sao chép ID!");
                }}
              >
                Sao chép ID
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => setEditDialogOpen(true)}>Chỉnh sửa</DropdownMenuItem>

              <DropdownMenuItem className="text-red-600" onClick={() => setDeleteDialogOpen(true)}>
                Xóa
              </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProductFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        product={product}
        mode="edit"
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn không?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này sẽ xóa vĩnh viễn sản phẩm "{product.title}". Hành động này không thể
              hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                deleteMutation.mutate(product.id);
                setDeleteDialogOpen(false);
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const columns: ColumnDef<ProductDTO>[] = [
  {
    id: "select",
    header: ({ table }) => (
      // <Checkbox
      //   checked={
      //     table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")
      //   }
      //   onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      // />
    null),
    cell: ({ row, table }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        disabled={table.getSelectedRowModel().rows.length  >= 10 && !table.getSelectedRowModel().rows.includes(row)}
      />
    ),
    enableSorting: false,
    enableHiding: false
  },
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tiêu đề" />,
    enableSorting: true
  },
  {
    accessorKey: "type",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Loại" />,
    enableSorting: false
  },
  {
    accessorKey: "currentPrice",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Giá" />,
    enableSorting: true
  },
  {
    accessorKey: "originalValue",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Giá gốc" />,
    enableSorting: true
  },
  {
    accessorKey: "averageRating",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Đánh giá" />,
    enableSorting: true
  },
  {
    accessorKey: "stock",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tồn kho" />,
    enableSorting: true
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Trạng thái" />,
    cell: ({ row }) => {
      const status = row.original.status;
      const info = statusMap[status] ?? { label: "Không xác định", variant: "secondary" };
      return <Badge variant={info.variant}>{info.label}</Badge>;
    },
    enableSorting: false
  },
  {
    id: "actions",
    cell: ({ row }) => <ActionsCell product={row.original} />,
    enableSorting: false,
    enableHiding: false
  }
];

export default function ProductsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [batchDeleteDialogOpen, setBatchDeleteDialogOpen] = useState(false);

  const keyword = (columnFilters.find((f) => f.id === "title")?.value as string) ?? "";
  const [debouncedKeyword] = useDebounceValue(keyword, 300);
const queryClient = useQueryClient();
  const sortFieldMap: Record<string, ProductSortField> = {
    title: "title",
    currentPrice: "currentPrice",
    originalValue: "originalValue",
    averageRating: "averageRating",
    stock: "stock"
  };

  const sort = sorting[0];
  const sortBy = sort ? sortFieldMap[sort.id] : undefined;
  const sortDir = sort?.desc ? "desc" : "asc";

  const batchDeleteMutation = useMutation({
    ...batchDeleteProductsMutationOptions(),
    onSuccess: () => {
      toast.success("Đã xóa sản phẩm thành công!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setRowSelection({});
      setBatchDeleteDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`Xóa sản phẩm thất bại: ${error.message}`);
    }
  });

  const query = useInfiniteQuery({
    ...createInfiniteProductsQueryOptions({
      opts: {
        keyword: debouncedKeyword || undefined,
        types: ["BOOK", "CD", "DVD", "NEWSPAPER"],
        sortBy: sortBy,
        sortDir,
        paging: {
          page: pagination.pageIndex,
          limit: pagination.pageSize
        }
      }
    })
  });

  const total = query.data?.pages[0].total ?? 0;

  const products = useMemo(() => {
    if (!query.data?.pages) return [];
    return query.data.pages.flatMap((p) => p.items ?? []);
  }, [query.data]);

  const table = useReactTable({
    data: products,
    columns,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    state: { pagination, sorting, columnFilters, rowSelection },
    pageCount: Math.ceil(total / pagination.pageSize),
    getCoreRowModel: getCoreRowModel(),
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: true
  });


  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedProductIds = selectedRows.map((row) => row.original.id);
  const selectedCount = selectedProductIds.length;

  return (
    <div className="container mx-auto flex flex-col gap-4 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sản Phẩm</h1>
          <p className="text-muted-foreground">Quản lý kho sản phẩm của bạn</p>
        </div>
        <div className="flex items-center gap-2">

      {selectedCount > 0 && (
        <Button variant="destructive" onClick={() => setBatchDeleteDialogOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Xóa {selectedCount} sản phẩm
            </Button>
          )}
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm Sản Phẩm
        </Button>
          </div>

      </div>

      <AlertDialog open={batchDeleteDialogOpen} onOpenChange={setBatchDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn không?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này sẽ xóa vĩnh viễn {selectedCount} sản phẩm.
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => batchDeleteMutation.mutate(selectedProductIds)}
              className="bg-red-600 hover:bg-red-700"
              disabled={batchDeleteMutation.isPending}
            >
              {batchDeleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DataTable table={table} filterKey="title" />

      <ProductFormDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} mode="create" />
    </div>
  );
}

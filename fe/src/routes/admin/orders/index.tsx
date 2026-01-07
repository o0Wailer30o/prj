"use client";

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DataTable } from "@/components/admin/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { createGetMeQueryOptions } from "@/lib/tanstack/options/user";
import { useEffect } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  getCoreRowModel,
  useReactTable,
  type RowSelectionState
} from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/admin/table/column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useMemo } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDebounceValue } from "@/hooks/use-debounce-value";
import type { OrderDTO, OrderSortField, OrderStatus } from "@/lib/types/order";
import { createInfiniteOrdersQueryOptions } from "@/lib/tanstack/options/order";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { OrderFormDialog } from "@/components/admin/order/order-form-dialog";
import { deleteOrder, batchDeleteOrders } from "@/lib/axios/order";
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
import { StatusFilter } from "@/components/admin/order/status-filter";

export const Route = createFileRoute("/admin/orders/")({
  component: Index
});

/* -------------------------------- Status Map -------------------------------- */

const statusMap: Record<
  OrderStatus,
  { label: string; variant: "default" | "destructive" | "outline" | "secondary" }
> = {
  PENDING: { label: "Đang chờ", variant: "outline" },
  PROCESSING: { label: "Đang xử lý", variant: "default" },
  COMPLETED: { label: "Hoàn thành", variant: "secondary" },
  CANCELLED: { label: "Đã hủy", variant: "destructive" },
  RETURNED: { label: "Đã trả lại", variant: "destructive" }
};

function Index() {
  const navigate = useNavigate();
  const { data: me, isLoading: isLoadingUser } = useQuery(createGetMeQueryOptions());

  useEffect(() => {
    if (!isLoadingUser && me && me.roleName !== "ADMIN") {
      navigate({ to: "/admin" });
    }
  }, [isLoadingUser, me, navigate]);

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingOrderId, setViewingOrderId] = useState<number | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
  const [batchDeleteDialogOpen, setBatchDeleteDialogOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<OrderStatus[]>([
    "COMPLETED",
    "PENDING",
    "PROCESSING",
    "RETURNED",
    "CANCELLED"
  ]);

  const queryClient = useQueryClient();

  if (isLoadingUser) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="text-primary h-10 w-10 animate-spin" />
          <p className="text-muted-foreground text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!me || me.roleName !== "ADMIN") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground text-center">
          You do not have permission to view this page. Only administrators can access this page.
        </p>
      </div>
    );
  }

  const deleteMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      toast.success("Đã xóa đơn hàng thành công!");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setDeleteDialogOpen(false);
      setDeletingOrderId(null);
    },
    onError: (error: Error) => {
      toast.error(`Xóa đơn hàng thất bại: ${error.message}`);
    }
  });

  const batchDeleteMutation = useMutation({
    mutationFn: batchDeleteOrders,
    onSuccess: (count) => {
      toast.success(`Đã xóa thành công ${count} đơn hàng!`);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setBatchDeleteDialogOpen(false);
      setRowSelection({});
    },
    onError: (error: Error) => {
      toast.error(`Xóa đơn hàng thất bại: ${error.message}`);
    }
  });

  const handleDelete = (orderId: number) => {
    setDeletingOrderId(orderId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deletingOrderId) {
      deleteMutation.mutate(deletingOrderId);
    }
  };

  const handleBatchDelete = () => {
    setBatchDeleteDialogOpen(true);
  };

  const confirmBatchDelete = () => {
    const selectedIds = Object.keys(rowSelection)
      .filter((key) => rowSelection[key])
      .map((key) => orders[Number.parseInt(key)].id);

    if (selectedIds.length > 0) {
      batchDeleteMutation.mutate(selectedIds);
    }
  };

  const handleView = (orderId: number) => {
    setViewingOrderId(orderId);
    setIsFormOpen(true);
  };

  const columns: ColumnDef<OrderDTO>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
          />
        ),
        enableSorting: false,
        enableHiding: false
      },
        {
          accessorKey: "code",
          header: ({ column }) => <DataTableColumnHeader title="Mã đơn hàng" column={column} />,
          enableSorting: true
        },
        {
          accessorKey: "userFullName",
          header: ({ column }) => <DataTableColumnHeader title="Tên khách hàng" column={column} />,
          enableSorting: true
        },
        {
          accessorKey: "userEmail",
          header: ({ column }) => <DataTableColumnHeader title="Email" column={column} />,
          enableSorting: true
        },
        {
          accessorKey: "totalPrice",
          header: ({ column }) => <DataTableColumnHeader title="Tổng giá" column={column} />,
        cell: ({ row }) => {
          const amount = Number.parseFloat(row.getValue("totalPrice"));
          const formatted = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
          }).format(amount);
          return <div className="font-medium">{formatted}</div>;
        },
        enableSorting: true
      },
        {
          accessorKey: "status",
          header: ({ column }) => <DataTableColumnHeader title="Trạng thái" column={column} />,
          cell: ({ row }) => {
            const status = row.original.status;
            const info = statusMap[status];
            return <Badge variant={info.variant}>{info.label}</Badge>;
          },
          enableSorting: true
        },
        {
          accessorKey: "createdAt",
          header: ({ column }) => <DataTableColumnHeader title="Ngày tạo" column={column} />,
        cell: ({ row }) => {
          const date = row.original.createdAt;
          if (!date) return "-";
          return new Date(date).toLocaleDateString();
        },
        enableSorting: true
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const order = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={() => {
                  navigator.clipboard.writeText(order.code);
                  toast.success("Đã sao chép mã đơn hàng!");
                }}
              >
                Sao chép mã
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => handleView(order.id)}>Xem/Chỉnh sửa</DropdownMenuItem>

              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(order.id)}>
                Xóa
              </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
        enableSorting: false,
        enableHiding: false
      }
    ],
    []
  );

  const keyword = (columnFilters.find((f) => f.id === "code")?.value as string) ?? "";
  const [debouncedKeyword] = useDebounceValue(keyword, 300);

  const sortMap: Record<string, OrderSortField> = {
    code: "code",
    userFullName: "userFullName",
    userEmail: "userEmail",
    totalPrice: "totalPrice",
    status: "status",
    createdAt: "createdAt"
  };

  const sort = sorting[0];
  const sortBy = sort ? sortMap[sort.id] : undefined;
  const sortDir = sort?.desc ? "desc" : "asc";

  const query = useInfiniteQuery({
    ...createInfiniteOrdersQueryOptions({
      opts: {
        keyword: debouncedKeyword || undefined,
        status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
        sortBy,
        sortDir,
        paging: {
          page: pagination.pageIndex + 1,
          limit: pagination.pageSize
        }
      }
    })
  });

  const total = query.data?.pages[0]?.total ?? 0;

  const orders = useMemo(() => {
    if (!query.data?.pages) return [];
    return query.data.pages.flatMap((o) => o.items ?? []);
  }, [query.data]);

  const table = useReactTable({
    data: orders,
    columns: columns,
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

  const selectedRowCount = Object.keys(rowSelection).filter((key) => rowSelection[key]).length;

  return (
    <div className="container mx-auto flex flex-col gap-4 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Đơn Hàng</h1>
          <p className="text-muted-foreground">Xem và quản lý đơn hàng khách hàng</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <StatusFilter selectedStatuses={selectedStatuses} onStatusChange={setSelectedStatuses} />

        {selectedRowCount > 0 && (
          <Button variant="destructive" size="sm" onClick={handleBatchDelete} className="gap-2">
            <Trash2 className="h-4 w-4" />
            Xóa {selectedRowCount} đơn hàng
          </Button>
        )}
      </div>

      <DataTable table={table} filterKey="code" />

      <OrderFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} orderId={viewingOrderId} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn không?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Điều này sẽ xóa vĩnh viễn đơn hàng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={batchDeleteDialogOpen} onOpenChange={setBatchDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa {selectedRowCount} đơn hàng?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Điều này sẽ xóa vĩnh viễn các đơn hàng đã chọn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBatchDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={batchDeleteMutation.isPending}
            >
              {batchDeleteMutation.isPending ? "Đang xóa..." : "Xóa tất cả"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

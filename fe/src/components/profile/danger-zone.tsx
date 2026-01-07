import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios/instance";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { useAuthStore } from "@/stores/auth-store";
import { useNavigate } from "@tanstack/react-router";

export function DangerZone({ userId }: { userId: number }) {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.clear);
  const navigate = useNavigate();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await axiosInstance.delete(`/user/delete/${userId}`);
    },
    onSuccess: () => {
      toast.success("Account deleted successfully");

      queryClient.setQueryData(["me"], null);

      queryClient.clear();

      logout();

      navigate({ to: "/" });
    },
    onError: () => {
      toast.error("Failed to delete account");
    }
  });

  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="text-destructive">Khu Vực Nguy Hiểm</CardTitle>
        <CardDescription>Hãy cẩn thận — hành động này là vĩnh viễn</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-medium">Xóa Tài Khoản</p>
            <p className="text-muted-foreground text-sm">Xóa vĩnh viễn tài khoản này</p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Xóa Tài Khoản
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Bạn có chắc chắn không?</AlertDialogTitle>
              </AlertDialogHeader>

              <p className="text-muted-foreground text-sm">
                Hành động này không thể hoàn tác. Điều này sẽ xóa vĩnh viễn tài khoản của bạn.
              </p>

              <AlertDialogFooter>
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90 text-white"
                  onClick={() => deleteMutation.mutate()}
                >
                  Xóa
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}

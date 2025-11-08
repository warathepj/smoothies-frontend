import React, { useState } from 'react';
import { MenuItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { MenuItemForm } from './MenuItemForm';
import { useMenuAdmin } from '@/hooks/useMenu';
import { useToast } from '@/hooks/use-toast';
import { useMenu } from '@/contexts/MenuContext';

export const MenuItemList: React.FC = () => {
  const {
    menuItems,
    loading,
    error,
    updateItem,
    deleteItem,
    toggleAvailability
  } = useMenuAdmin();
  
  const { createMenuItem } = useMenu();
  const { toast } = useToast();
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleDelete = (item: MenuItem) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      try {
        await deleteItem(itemToDelete.id);
        toast({
          title: 'ลบเมนูสำเร็จ',
        });
      } catch (error) {
        toast({
          title: 'เกิดข้อผิดพลาด',
          description: error instanceof Error ? error.message : 'ไม่สามารถลบเมนูได้',
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await toggleAvailability(item.id);
      toast({
        title: `เมนู "${item.name}" ${item.available ? 'ถูกปิดใช้งาน' : 'ถูกเปิดใช้งาน'}`,
      });
    } catch (error) {
      toast({
        title: 'เกิดข้อผิดพลาด',
        description: error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนสถานะได้',
        variant: 'destructive',
      });
    }
  };

  const handleFormSubmit = async (data: Omit<MenuItem, 'id'>) => {
    try {
      if (editingItem) {
        await updateItem(editingItem.id, data);
      } else {
        await createMenuItem(data);
      }
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (error) {
      // Error is already handled in the form component
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'fruit': return 'ผลไม้';
      case 'berry': return 'เบอร์รี่';
      case 'tropical': return 'เขตร้อน';
      case 'green': return 'สุขภาพ';
      default: return category;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'fruit': return 'bg-orange-100 text-orange-800';
      case 'berry': return 'bg-purple-100 text-purple-800';
      case 'tropical': return 'bg-yellow-100 text-yellow-800';
      case 'green': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-800">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>จัดการเมนู</CardTitle>
          <Button onClick={handleAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            เพิ่มเมนูใหม่
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ชื่อเมนู</TableHead>
              <TableHead>ราคา</TableHead>
              <TableHead>หมวดหมู่</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {menuItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {item.description}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>฿{item.price}</TableCell>
                <TableCell>
                  <Badge className={getCategoryColor(item.category)}>
                    {getCategoryLabel(item.category)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.available ?? true}
                      onCheckedChange={() => handleToggleAvailability(item)}
                    />
                    <span className="text-sm">
                      {item.available ? 'พร้อมขาย' : 'หมด'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(item)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(item)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Form Dialog */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'แก้ไขเมนู' : 'เพิ่มเมนูใหม่'}
              </DialogTitle>
            </DialogHeader>
            <MenuItemForm
              item={editingItem || undefined}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingItem(null);
              }}
              loading={loading}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>ยืนยันการลบเมนู</AlertDialogTitle>
              <AlertDialogDescription>
                คุณต้องการลบเมนู "{itemToDelete?.name}" ใช่หรือไม่?
                การกระทำนี้ไม่สามารถยกเลิกได้
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                ลบ
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};
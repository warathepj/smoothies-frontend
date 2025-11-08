import React, { useState, useEffect } from 'react';
import { MenuItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface MenuItemFormProps {
  item?: MenuItem;
  onSubmit: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const MenuItemForm: React.FC<MenuItemFormProps> = ({ 
  item, 
  onSubmit, 
  onCancel, 
  loading = false 
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    price: 0,
    image: '',
    description: '',
    category: 'fruit',
    available: true,
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        price: item.price,
        image: item.image,
        description: item.description,
        category: item.category,
        available: item.available ?? true,
      });
    }
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: 'กรุณากรอกชื่อเมนู',
        variant: 'destructive',
      });
      return;
    }

    if (formData.price <= 0) {
      toast({
        title: 'ราคาต้องมากกว่า 0',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.image.trim()) {
      toast({
        title: 'กรุณากรอก URL รูปภาพ',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.description.trim()) {
      toast({
        title: 'กรุณากรอกรายละเอียดเมนู',
        variant: 'destructive',
      });
      return;
    }

    try {
      await onSubmit(formData);
      toast({
        title: item ? 'อัปเดตเมนูสำเร็จ' : 'เพิ่มเมนูสำเร็จ',
      });
    } catch (error) {
      toast({
        title: 'เกิดข้อผิดพลาด',
        description: error instanceof Error ? error.message : 'ไม่สามารถบันทึกเมนูได้',
        variant: 'destructive',
      });
    }
  };

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{item ? 'แก้ไขเมนู' : 'เพิ่มเมนูใหม่'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">ชื่อเมนู</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="กรอกชื่อเมนู"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">ราคา (บาท)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                placeholder="กรอกราคา"
                disabled={loading}
                min="0"
                step="1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">URL รูปภาพ</Label>
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => handleInputChange('image', e.target.value)}
              placeholder="/smoothies/example.jpg"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">หมวดหมู่</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => handleInputChange('category', value)}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="เลือกหมวดหมู่" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fruit">ผลไม้</SelectItem>
                <SelectItem value="berry">เบอร์รี่</SelectItem>
                <SelectItem value="tropical">เขตร้อน</SelectItem>
                <SelectItem value="green">สุขภาพ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">รายละเอียด</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="กรอกรายละเอียดเมนู"
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="available"
              checked={formData.available}
              onCheckedChange={(checked) => handleInputChange('available', checked)}
              disabled={loading}
            />
            <Label htmlFor="available">พร้อมขาย</Label>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'กำลังบันทึก...' : (item ? 'อัปเดต' : 'เพิ่มเมนู')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
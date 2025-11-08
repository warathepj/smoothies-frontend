import { MenuItem as MenuItemType } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

interface MenuItemProps {
  item: MenuItemType;
  onAddToCart: (item: MenuItemType) => void;
}

export const MenuItem = ({ item, onAddToCart }: MenuItemProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2">
      <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>
      <CardContent className="p-4">
        <h3 className="font-bold text-lg mb-1">{item.name}</h3>
        <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary">฿{item.price}</span>
          <Button
            onClick={() => onAddToCart(item)}
            size="sm"
            className="rounded-full shadow-lg hover:shadow-xl transition-shadow"
          >
            <Plus className="w-4 h-4 mr-1" />
            เพิ่ม
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

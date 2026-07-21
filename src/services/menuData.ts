import { Category, FoodItem, MenuSectionData } from '../types';
import rawMenuData from '../constants/menuData.json';

interface RawDish {
  id: string;
  name: string;
  description: string;
  price: number;
  tag?: string | null;
  image: string;
  rating: number;
  isVeg: boolean;
  calories?: number;
  prepTimeMinutes?: number;
}

interface RawSubcategory {
  id: string;
  name: string;
  dishes: RawDish[];
}

interface RawCategory {
  id: string;
  name: string;
  subcategories: RawSubcategory[];
}

function toFoodItem(dish: RawDish, categoryId: string, subcategory: string | undefined): FoodItem {
  return {
    id: dish.id,
    name: dish.name,
    description: dish.description,
    price: dish.price,
    tag: dish.tag,
    image: { uri: dish.image },
    rating: dish.rating,
    isVeg: dish.isVeg,
    calories: dish.calories,
    prepTimeMinutes: dish.prepTimeMinutes,
    categoryId,
    subcategory,
  };
}

export interface MenuData {
  categories: Category[];
  sections: MenuSectionData[];
}

export async function fetchMenuData(): Promise<MenuData> {
  const rawCategories = (rawMenuData as { categories: RawCategory[] }).categories;

  const sections: MenuSectionData[] = rawCategories.map((category) => {
    // A category with a single subcategory sharing the category's own name is
    // "flat" (e.g. Drinks, Desserts) — its items get no subcategory grouping.
    const isFlat = category.subcategories.length === 1 && category.subcategories[0].id === 'all';

    return {
      id: category.id,
      title: category.name,
      items: category.subcategories.flatMap((subcategory) =>
        subcategory.dishes.map((dish) => toFoodItem(dish, category.id, isFlat ? undefined : subcategory.name)),
      ),
    };
  });

  const categories: Category[] = [
    { id: 'all', name: 'All Items' },
    ...sections.map((section) => ({ id: section.id, name: section.title })),
  ];

  return { categories, sections };
}

import type { ImageSourcePropType } from 'react-native';
import type { Category } from '@/types';

const CATEGORY_IMAGES: Record<Category, ImageSourcePropType> = {
  entree: require('../../assets/images/recipes/entree.png') as ImageSourcePropType,
  plat: require('../../assets/images/recipes/plat.png') as ImageSourcePropType,
  dessert: require('../../assets/images/recipes/dessert.png') as ImageSourcePropType,
  'petit-dejeuner': require('../../assets/images/recipes/petit-dejeuner.png') as ImageSourcePropType,
  snack: require('../../assets/images/recipes/snack.png') as ImageSourcePropType,
};

const RECIPE_IMAGES: Record<string, ImageSourcePropType> = {
  'pates-thon.jpg': require('../../assets/images/recipes/pates-thon.png') as ImageSourcePropType,
  'omelette-champignons.jpg': require('../../assets/images/recipes/omelette-champignons.png') as ImageSourcePropType,
  'riz-saute.jpg': require('../../assets/images/recipes/riz-saute.png') as ImageSourcePropType,
  'poulet-curry.jpg': require('../../assets/images/recipes/poulet-curry.png') as ImageSourcePropType,
  'chili-sin-carne.jpg': require('../../assets/images/recipes/chili-sin-carne.png') as ImageSourcePropType,
  'salade-lentilles.jpg': require('../../assets/images/recipes/salade-lentilles.png') as ImageSourcePropType,
  'bruschetta.jpg': require('../../assets/images/recipes/bruschetta.png') as ImageSourcePropType,
  'veloute-carottes.jpg': require('../../assets/images/recipes/veloute-carottes.png') as ImageSourcePropType,
  'tzatziki.jpg': require('../../assets/images/recipes/tzatziki.png') as ImageSourcePropType,
  'oeufs-mimosa.jpg': require('../../assets/images/recipes/oeufs-mimosa.png') as ImageSourcePropType,
  'mug-cake.jpg': require('../../assets/images/recipes/mug-cake.png') as ImageSourcePropType,
  'crepes.jpg': require('../../assets/images/recipes/crepes.png') as ImageSourcePropType,
  'compote-pomme.jpg': require('../../assets/images/recipes/compote-pomme.png') as ImageSourcePropType,
  'mousse-chocolat.jpg': require('../../assets/images/recipes/mousse-chocolat.png') as ImageSourcePropType,
  'tiramisu.jpg': require('../../assets/images/recipes/tiramisu.png') as ImageSourcePropType,
  'porridge.jpg': require('../../assets/images/recipes/porridge.png') as ImageSourcePropType,
  'pancakes.jpg': require('../../assets/images/recipes/pancakes.png') as ImageSourcePropType,
  'avocado-toast.jpg': require('../../assets/images/recipes/avocado-toast.png') as ImageSourcePropType,
  'smoothie-bowl.jpg': require('../../assets/images/recipes/smoothie-bowl.png') as ImageSourcePropType,
  'pain-perdu.jpg': require('../../assets/images/recipes/pain-perdu.png') as ImageSourcePropType,
  'houmous.jpg': require('../../assets/images/recipes/houmous.png') as ImageSourcePropType,
  'energy-balls.jpg': require('../../assets/images/recipes/energy-balls.png') as ImageSourcePropType,
  'pois-chiches-grilles.jpg': require('../../assets/images/recipes/pois-chiches-grilles.png') as ImageSourcePropType,
  'guacamole.jpg': require('../../assets/images/recipes/guacamole.png') as ImageSourcePropType,
  'wrap-thon.jpg': require('../../assets/images/recipes/wrap-thon.png') as ImageSourcePropType,
};

export function resolveRecipeImageSource(
  image: string,
  category: Category,
): ImageSourcePropType {
  if (
    image.startsWith('file://') ||
    image.startsWith('content://') ||
    image.startsWith('/')
  ) {
    const uri = image.startsWith('/') ? `file://${image}` : image;
    return { uri };
  }
  return RECIPE_IMAGES[image] ?? CATEGORY_IMAGES[category];
}

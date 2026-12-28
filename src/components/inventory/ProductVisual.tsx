import React from 'react';
import { InventoryProduct } from '../../types';
import { SALON_IMAGES } from '../../data/assets';

interface Props {
  product: InventoryProduct;
  alt: string;
}

const SKU_IMAGE_MAP: Record<string, string> = {
  'AL-HP-001': SALON_IMAGES.invHairOil,
  'AL-HP-002': SALON_IMAGES.invShampoo,
  'AL-HP-003': SALON_IMAGES.invConditioner,
  'AL-HP-004': SALON_IMAGES.invHairMask,
  'AL-HP-005': SALON_IMAGES.invClearGloss,
  'AL-HP-006': SALON_IMAGES.invColorTube,
  'AL-HP-007': SALON_IMAGES.invDeveloper,
  'AL-HP-008': SALON_IMAGES.invSprayBottle,
  'AL-HP-009': SALON_IMAGES.invSeaSaltSpray,
  'AL-HP-010': SALON_IMAGES.invHeatSerum,
  'AL-HP-011': SALON_IMAGES.invClayLightener,
  'AL-SK-001': SALON_IMAGES.productSkincare,
  'AL-SK-002': SALON_IMAGES.invSkincareCream,
  'AL-SK-003': SALON_IMAGES.invEnzymePowder,
  'AL-SK-004': SALON_IMAGES.invRosewaterMist,
  'AL-SK-005': SALON_IMAGES.invGuaShaOil,
  'AL-SK-006': SALON_IMAGES.invHydroMask,
  'AL-SK-007': SALON_IMAGES.invRetinolElixir,
  'AL-BP-001': SALON_IMAGES.invNailPolish,
  'AL-BP-002': SALON_IMAGES.invNailPolishIvory,
  'AL-BP-003': SALON_IMAGES.invBaseCoat,
  'AL-BP-004': SALON_IMAGES.invLashBrowKit,
  'AL-BP-005': SALON_IMAGES.invBrowTint,
  'AL-BP-006': SALON_IMAGES.invCuticleOil,
  'AL-CO-001': SALON_IMAGES.invCottonTowels,
  'AL-CO-002': SALON_IMAGES.invGlovesBox,
  'AL-CO-003': SALON_IMAGES.invFoilRoll,
  'AL-CO-004': SALON_IMAGES.invHerbalTea,
  'AL-CO-005': SALON_IMAGES.invStylingCape,
  'AL-EQ-001': SALON_IMAGES.invHairDryer,
  'AL-EQ-002': SALON_IMAGES.invCurlingWand,
  'AL-EQ-003': SALON_IMAGES.invLedPanel,
};

function getProductImage(product: InventoryProduct): string {
  const exact = SKU_IMAGE_MAP[product.sku];
  if (exact) return exact;

  const name = `${product.nameEn} ${product.nameDe}`.toLowerCase();
  if (name.includes('shampoo')) return SALON_IMAGES.invShampoo;
  if (name.includes('conditioner')) return SALON_IMAGES.invConditioner;
  if (name.includes('mask') || name.includes('maske')) {
    return product.category === 'skincare' ? SALON_IMAGES.invHydroMask : SALON_IMAGES.invHairMask;
  }
  if (name.includes('oil') || name.includes('öl')) {
    return product.category === 'beauty_products'
      ? SALON_IMAGES.invCuticleOil
      : product.category === 'skincare'
      ? SALON_IMAGES.invGuaShaOil
      : SALON_IMAGES.invHairOil;
  }
  if (name.includes('spray') || name.includes('mist')) {
    return name.includes('rose') ? SALON_IMAGES.invRosewaterMist : SALON_IMAGES.invSprayBottle;
  }
  if (name.includes('serum') || name.includes('elixir')) {
    return product.category === 'skincare' ? SALON_IMAGES.invRetinolElixir : SALON_IMAGES.invHeatSerum;
  }
  if (name.includes('cream') || name.includes('creme')) return SALON_IMAGES.invSkincareCream;
  if (name.includes('gloss')) return SALON_IMAGES.invClearGloss;
  if (name.includes('toner') || name.includes('color') || name.includes('farbe')) {
    return SALON_IMAGES.invColorTube;
  }
  if (name.includes('polish') || name.includes('shellac')) return SALON_IMAGES.invNailPolish;
  if (name.includes('lash') || name.includes('brow')) return SALON_IMAGES.invLashBrowKit;
  if (name.includes('towel') || name.includes('handtuch')) return SALON_IMAGES.invCottonTowels;
  if (name.includes('glove') || name.includes('handschuh')) return SALON_IMAGES.invGlovesBox;
  if (name.includes('foil') || name.includes('folie')) return SALON_IMAGES.invFoilRoll;
  if (name.includes('tea') || name.includes('tee')) return SALON_IMAGES.invHerbalTea;
  if (name.includes('cape') || name.includes('umhang')) return SALON_IMAGES.invStylingCape;
  if (name.includes('dryer') || name.includes('trockner')) return SALON_IMAGES.invHairDryer;
  if (name.includes('curl') || name.includes('lockenstab')) return SALON_IMAGES.invCurlingWand;
  if (name.includes('led')) return SALON_IMAGES.invLedPanel;

  switch (product.category) {
    case 'skincare':
      return SALON_IMAGES.productSkincare;
    case 'beauty_products':
      return SALON_IMAGES.invNailPolish;
    case 'consumables':
      return SALON_IMAGES.invCottonTowels;
    case 'equipment':
      return SALON_IMAGES.invHairDryer;
    default:
      return SALON_IMAGES.productCollection;
  }
}

export const ProductVisual: React.FC<Props> = ({ product, alt }) => {
  const imageSrc = getProductImage(product);

  return (
    <div className="relative aspect-[4/3] bg-[#ebe4da] dark:bg-[#17251D] overflow-hidden">
      <img
        src={imageSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-white/92 dark:bg-[#101B16]/90 font-mono-num text-[10px] text-[#4A5A51] dark:text-[#d9cfc5]">
        {product.sku}
      </span>
    </div>
  );
};

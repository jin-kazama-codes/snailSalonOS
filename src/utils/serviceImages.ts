import { ServiceItem } from '../types';
import { SALON_IMAGES } from '../data/assets';

export function getExactServiceImage(srv: ServiceItem): string {
  const combined = `${srv.nameEn} ${srv.nameDe}`.toLowerCase();

  // Specific men's service -> Men's haircut image (never match "women's" / "damen")
  const isWomens = combined.includes('women') || combined.includes('damen');
  const isMens =
    !isWomens &&
    (/\bmen[’']s\b/.test(combined) ||
      combined.includes('herrenschnitt') ||
      combined.includes('grooming') ||
      srv.id === 'srv-2');

  if (isMens) {
    return SALON_IMAGES.serviceMensCut;
  }

  // Bundles matched to exact hero ritual
  if (srv.id === 'srv-bundle-2') return SALON_IMAGES.serviceBalayage;
  if (srv.id === 'srv-bundle-3') return SALON_IMAGES.serviceMassage;
  if (srv.id === 'srv-bundle-1') return SALON_IMAGES.serviceSpa;

  // Coloring / Balayage / Glossing
  if (
    srv.category === 'coloring' ||
    combined.includes('balayage') ||
    combined.includes('gloss') ||
    combined.includes('color') ||
    combined.includes('farbe')
  ) {
    return SALON_IMAGES.serviceBalayage;
  }

  // Nails: Manicure & Pedicure
  if (
    srv.category === 'manicure' ||
    srv.category === 'pedicure' ||
    combined.includes('manik') ||
    combined.includes('pedik') ||
    combined.includes('shellac') ||
    combined.includes('nail')
  ) {
    return SALON_IMAGES.serviceManicure;
  }

  // Massage
  if (
    srv.category === 'massage' ||
    combined.includes('massage') ||
    combined.includes('tension') ||
    combined.includes('rücken')
  ) {
    return SALON_IMAGES.serviceMassage;
  }

  // Beauty: Brows & Lashes
  if (
    srv.category === 'beauty' ||
    combined.includes('brow') ||
    combined.includes('lash') ||
    combined.includes('wimper') ||
    combined.includes('braue')
  ) {
    return SALON_IMAGES.serviceBeautyBrows;
  }

  // Skincare serums / barrier / microdermabrasion
  if (srv.category === 'skincare') {
    return SALON_IMAGES.productSkincare;
  }

  // Facial / Gua Sha spa treatments
  if (srv.category === 'facial') {
    return SALON_IMAGES.serviceSpa;
  }

  // Women's Haircut & Styling / Blowout / Updo
  return SALON_IMAGES.serviceHair;
}

export function isPortraitServiceImage(src: string): boolean {
  return (
    src === SALON_IMAGES.serviceMensCut ||
    src === SALON_IMAGES.serviceHair ||
    src === SALON_IMAGES.serviceBalayage ||
    src === SALON_IMAGES.serviceBeautyBrows
  );
}

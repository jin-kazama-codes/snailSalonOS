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

  // Exact unique mapping per default service & bundle ID
  switch (srv.id) {
    case 'srv-1':
      return SALON_IMAGES.serviceHair;
    case 'srv-3':
      return SALON_IMAGES.serviceBalayage;
    case 'srv-4':
      return SALON_IMAGES.invColorTube;
    case 'srv-5':
      return SALON_IMAGES.serviceGloss;
    case 'srv-6':
      return SALON_IMAGES.serviceBlowout;
    case 'srv-7':
      return SALON_IMAGES.serviceBridalUpdo;
    case 'srv-8':
      return SALON_IMAGES.serviceSpa;
    case 'srv-9':
      return SALON_IMAGES.invGuaShaOil;
    case 'srv-10':
      return SALON_IMAGES.productSkincare;
    case 'srv-11':
      return SALON_IMAGES.invSkincareCream;
    case 'srv-12':
      return SALON_IMAGES.serviceManicure;
    case 'srv-13':
      return SALON_IMAGES.invCuticleOil;
    case 'srv-14':
      return SALON_IMAGES.servicePedicure;
    case 'srv-15':
      return SALON_IMAGES.serviceMassage;
    case 'srv-16':
      return SALON_IMAGES.invCottonTowels;
    case 'srv-17':
      return SALON_IMAGES.serviceBeautyBrows;
    case 'srv-18':
      return SALON_IMAGES.invLashBrowKit;
    case 'srv-bundle-1':
      return SALON_IMAGES.galleryLounge;
    case 'srv-bundle-2':
      return SALON_IMAGES.serviceBalayage;
    case 'srv-bundle-3':
      return SALON_IMAGES.editorialSpa;
    default:
      break;
  }

  // Fallback by category/keywords for custom services added via CRM
  if (
    srv.category === 'coloring' ||
    combined.includes('balayage') ||
    combined.includes('color') ||
    combined.includes('farbe')
  ) {
    return combined.includes('gloss') || combined.includes('toner')
      ? SALON_IMAGES.serviceGloss
      : SALON_IMAGES.serviceBalayage;
  }

  if (srv.category === 'pedicure' || combined.includes('pedik') || combined.includes('pedicure')) {
    return SALON_IMAGES.servicePedicure;
  }

  if (
    srv.category === 'manicure' ||
    combined.includes('manik') ||
    combined.includes('shellac') ||
    combined.includes('nail')
  ) {
    return SALON_IMAGES.serviceManicure;
  }

  if (srv.category === 'massage' || combined.includes('massage') || combined.includes('rücken')) {
    return SALON_IMAGES.serviceMassage;
  }

  if (srv.category === 'beauty' || combined.includes('brow') || combined.includes('lash')) {
    return combined.includes('lash') || combined.includes('wimper')
      ? SALON_IMAGES.invLashBrowKit
      : SALON_IMAGES.serviceBeautyBrows;
  }

  if (srv.category === 'skincare') {
    return SALON_IMAGES.productSkincare;
  }

  if (srv.category === 'facial') {
    return SALON_IMAGES.serviceSpa;
  }

  if (srv.category === 'styling') {
    return combined.includes('updo') || combined.includes('braut') || combined.includes('hochsteck')
      ? SALON_IMAGES.serviceBridalUpdo
      : SALON_IMAGES.serviceBlowout;
  }

  return SALON_IMAGES.serviceHair;
}

export function isPortraitServiceImage(src: string): boolean {
  return (
    src === SALON_IMAGES.serviceMensCut ||
    src === SALON_IMAGES.serviceHair ||
    src === SALON_IMAGES.serviceBalayage ||
    src === SALON_IMAGES.serviceBeautyBrows ||
    src === SALON_IMAGES.galleryLounge
  );
}


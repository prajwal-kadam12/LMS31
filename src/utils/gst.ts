export interface GSTInfo {
  rate: number;
  label: string;
  description: string;
}

export const GST_TREATMENTS = {
  REGISTERED_REGULAR: 'Registered Business - Regular',
  REGISTERED_COMPOSITION: 'Registered Business - Composition',
  UNREGISTERED: 'Unregistered Business',
  CONSUMER: 'Consumer',
  OVERSEAS: 'Overseas',
  SEZ: 'Special Economic Zone',
  DEEMED_EXPORT: 'Deemed Export',
} as const;

export function getGSTInfo(gstTreatment: string | null | undefined): GSTInfo {
  if (!gstTreatment) {
    return {
      rate: 0.18,
      label: 'GST (18%)',
      description: 'Default GST rate applied'
    };
  }

  const treatment = gstTreatment.toLowerCase().trim();
  
  if (treatment.includes('overseas') || (treatment.includes('export') && !treatment.includes('deemed'))) {
    return {
      rate: 0,
      label: 'GST (0%)',
      description: 'Zero-rated for overseas/export'
    };
  }
  
  if (treatment.includes('sez') || treatment.includes('special economic zone')) {
    return {
      rate: 0,
      label: 'GST (0%)',
      description: 'Exempt for SEZ'
    };
  }
  
  if (treatment.includes('deemed export')) {
    return {
      rate: 0,
      label: 'GST (0%)',
      description: 'Zero-rated for deemed export'
    };
  }
  
  if (treatment.includes('composition')) {
    return {
      rate: 0,
      label: 'GST (0%)',
      description: 'Composition scheme - No GST on output'
    };
  }
  
  if (treatment.includes('unregistered')) {
    return {
      rate: 0.18,
      label: 'GST (18%)',
      description: 'Unregistered business - Buyer pays GST'
    };
  }
  
  if (treatment.includes('consumer')) {
    return {
      rate: 0.18,
      label: 'GST (18%)',
      description: 'Consumer - Standard GST applies'
    };
  }
  
  if (treatment.includes('registered') || treatment.includes('regular')) {
    return {
      rate: 0.18,
      label: 'GST (18%)',
      description: 'Registered business - Regular GST'
    };
  }

  return {
    rate: 0.18,
    label: 'GST (18%)',
    description: 'Default GST rate'
  };
}

export function getGSTRate(gstTreatment: string | null | undefined): number {
  return getGSTInfo(gstTreatment).rate;
}

export function getGSTLabel(gstTreatment: string | null | undefined): string {
  return getGSTInfo(gstTreatment).label;
}

export function formatGSTPercentage(rate: number): string {
  return `${(rate * 100).toFixed(0)}%`;
}

// Demo brand names for the dummy medicines. Set real brands in Admin > Add medicine / Stock > Edit.
const known={NovaCure:['Paracetamol 500mg','Azithromycin 500mg','Cetirizine 10mg','Cough Syrup'],
  MediSure:['Digital Thermometer','BP Monitor','Bandage Roll','Antiseptic Liquid','Hand Sanitizer'],
  VedaLife:['Vitamin C Tablets','Vitamin D3 Capsules','ORS Sachet'],
  GastroCare:['Pantoprazole 40mg','Antacid Gel'],LittleNest:['Baby Diapers Pack'],
  HerbaNest:['Ashwagandha Tablets', 'Chyawanprash 500g', 'Tulsi Drops', 'Aloe Vera Gel'],FitFuel:['Protein Powder 400g', 'Glucose Powder', 'Multivitamin Syrup', 'Calcium Tablets'],SkinGlow:['Sunscreen SPF 50', 'Moisturising Lotion', 'Antifungal Powder', 'Medicated Soap'],FlexiAid:['Knee Support', 'Crepe Bandage', 'Walking Stick'],SmileCare:['Toothpaste Sensitive', 'Mouthwash 250ml', 'Soft Toothbrush']};
export const brandOf=b=>b.brand?.trim()||Object.keys(known).find(k=>known[k].some(n=>n.toLowerCase()===b.name.toLowerCase()))||'Other';

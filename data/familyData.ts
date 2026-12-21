
import { FamilyMember } from "../types";

export const familyData: FamilyMember[] = [
  // --- GROOM SIDE ---
  
  // Groom Paternal Grandparents (Father's Parents)
  { id: 'g-p-grandpa', name: 'Janab Abdul Shukoor', relation: 'Grandfather', side: 'groom', role: 'grandparent', details: '(LATE - Paternal ) Remembered with love.', initials: 'AS' },
  { id: 'g-p-grandma', name: 'Mrs. Khairunnisa', relation: 'Grandmother', side: 'groom', role: 'grandparent', details: '(LATE - Paternal ) Matriarch of the family.', initials: 'KA' },

  // Groom Maternal Grandparents (Mother's Parents)
  { id: 'g-m-grandpa', name: 'Janab Mohamed Ghouse', relation: 'Grandfather', side: 'groom', role: 'grandparent', details: '(LATE - Maternal )Always in our prayers.', initials: 'MG' },
  { id: 'g-m-grandma', name: 'Mrs. Zeharabee', relation: 'Grandmother', side: 'groom', role: 'grandparent', details: '(LATE - Maternal )Source of wisdom.', initials: 'ZB' },

  // Groom Parents
  { id: 'g-father', name: 'Mr. Azeezur Rashad', relation: 'Father of Groom', side: 'groom', role: 'parent', details: '(LATE) A pillar of strength and guidance.', initials: 'AR' },
  { id: 'g-mother', name: 'Mrs. Shabnam Banu', relation: 'Mother of Groom', side: 'groom', role: 'parent', details: '(LATE) The heart of the family.', initials: 'RSB' },
  
  // Groom Self
  { id: 'g-self', name: 'Mohamed Suhaib', relation: 'Groom', side: 'groom', role: 'self', details: 'The man of the hour.', initials: 'MS' },
  
  // Groom Siblings & Family
  { id: 'g-sib1', name: 'Qubaib R', relation: 'Brother of Groom', side: 'groom', role: 'sibling', details: 'Married to Anjummunissa, blessed with baby girl Ayzal. Always there to support.', initials: 'QR' },
  { id: 'g-sib1-spouse', name: 'Anjummunissa', relation: 'Sister-in-law', side: 'groom', role: 'spouse', details: 'Wife of Qubaib R and loving mother of baby Ayzal.', initials: 'AN' },
  { id: 'g-sib1-child', name: 'Ayzal', relation: 'Niece', side: 'groom', role: 'child', details: 'Our adorable baby girl, daughter of Qubaib & Anjummunissa.', initials: 'AZ' },
  { id: 'g-sib2', name: 'Imran Md R', relation: 'Brother of Groom', side: 'groom', role: 'sibling', details: 'Entertainer & Joy', initials: 'MIR' },
  
  // --- BRIDE SIDE ---

  // Bride Paternal Grandparents (Father's Parents)
  { id: 'b-p-grandpa', name: 'Janab Niyamathullah S.M', relation: 'Grandfather', side: 'bride', role: 'grandparent', details: '(Paternal) Pillar of wisdom and blessings.', initials: 'NS' },
  { id: 'b-p-grandma', name: 'Mrs. Rehana Fathima', relation: 'Grandmother', side: 'bride', role: 'grandparent', details: '(LATE - Paternal) Forever in our prayers.', initials: 'RF' },

  // Bride Maternal Grandparents (Mother's Parents)
  { id: 'b-m-grandpa', name: 'Janab Syed Ibrahim', relation: 'Grandfather', side: 'bride', role: 'grandparent', details: '(Maternal) Source of kindness and guidance.', initials: 'SI' },
  { id: 'b-m-grandma', name: 'Mrs. Haja Begum', relation: 'Grandmother', side: 'bride', role: 'grandparent', details: '(Maternal) Graceful and loving matriarch.', initials: 'HB' },

  // Bride Parents
  { id: 'b-father', name: 'Mr. Abdullah', relation: 'Father of Bride', side: 'bride', role: 'parent', details: 'Full of wisdom and kindness.', initials: 'AB' },
  { id: 'b-mother', name: 'Mrs. Siddiqa', relation: 'Mother of Bride', side: 'bride', role: 'parent', details: 'Graceful and loving.', initials: 'SD' },
  
  // Bride Self
  { id: 'b-self', name: 'Shazia Sulthana', relation: 'Bride', side: 'bride', role: 'self', details: 'The beautiful bride.', initials: 'Z' },

  // Bride Siblings
  { id: 'b-sib1', name: 'Najeeba', relation: 'Sister of Bride', side: 'bride', role: 'sibling', details: 'Her best friend and confidant.', initials: 'NJ' },
  { id: 'b-sib2', name: 'Bareera', relation: 'Sister of Bride', side: 'bride', role: 'sibling', details: 'Always brings joy and laughter.', initials: 'BR' },
];

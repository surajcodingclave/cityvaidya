export const conditions = ['Rheumatoid Arthritis','Ankylosing Spondylitis','Back Pain','Cervical Spondylosis','Fibromyalgia','Gout','Hip Joint Pain','Knee Pain','Lumbar Spondylosis','Neck Pain','Osteoarthritis','Osteoporosis','Post-Viral Arthritis','Psoriatic Arthritis','Reactive Arthritis','Uric Acid','Anemia','Blood Pressure','High Cholesterol','Coronary Artery Disease','Alcohol De-Addiction','Drug De-Addiction','Smoking De-addiction','Abdominal Pain','Acidity','Chronic Fatigue Syndrome','Constipation','Flatulence','Irritable Bowel Syndrome (IBS)','Piles','Ulcerative Colitis','Diabetes','Obesity','Thyroid','Leucorrhoea','Menopause','Polycystic Ovarian Disease','Kidney Failure','Kidney Stones','Fatty Liver','Jaundice','Liver Cirrhosis','Anxiety Disorder','Depression','Insomnia','Migraine','Sciatica Pain','Asthma','Sinusitis','Rhinitis','Chronic Laryngitis','Erectile Dysfunction','Oligospermia','Premature Ejaculation','Eczema','Fungal Infection','Psoriasis','Urinary Tract Infection (UTI)'];

export const phone = '+919044836602';
export const phoneLabel = '+91 90448 36602';
export const email = 'cityvaidyaclinic@hotmail.com';
export const address = '9D-1 GT Road, IIT Gate, near Royal Enfield Showroom, Kanpur, Uttar Pradesh 208016';
const mapQuery = encodeURIComponent('City Vaidya Ayurveda Clinic And Panchkarma Centre, 9D-1 GT Road, IIT Gate, Kalyanpur, Kanpur');
const mapPlaceId = 'ChIJ7SU02oU5nDkRrrjfnBHH4sM';
export const maps = `https://www.google.com/maps/search/?api=1&query=${mapQuery}&query_place_id=${mapPlaceId}`;
export const mapEmbed = `https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s${mapQuery}`;
export const mapDirections = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}&destination_place_id=${mapPlaceId}`;
export const consultations = ['Video consultation', 'Audio consultation', 'In-clinic (OPD)'];
export const navigation = [['Home', '/'], ['About us', '/about-us'], ['Services', '/services'], ['Shop', '/shop'], ['Gallery', '/gallery']];

export function whatsapp(message = '') {
  const base = 'https://wa.me/919044836602';
  return message ? base + '?text=' + encodeURIComponent(message) : base;
}

export const categories = [
  ['Joints & mobility', 0, 16],
  ['Heart & circulation', 16, 20],
  ['De-addiction', 20, 23],
  ['Digestion', 23, 31],
  ['Metabolic health', 31, 34],
  ['Women’s health', 34, 37],
  ['Kidney & liver', 37, 42],
  ['Sleep, mood & nerves', 42, 47],
  ['Respiratory health', 47, 51],
  ['Men’s health', 51, 54],
  ['Skin health', 54, 57],
  ['Urinary health', 57, 58],
];

export const featured = [
  ['Rheumatoid Arthritis', 'Amavata', 'Discuss joint stiffness, pain and how they affect your daily routine.'],
  ['Asthma', 'Shwas Rog', 'Speak with the clinic about breathing concerns and your current care.'],
  ['Diabetes', 'Madhumeha', 'Discuss your health history and day-to-day concerns with the clinic.'],
  ['Insomnia', 'Nidranasha', 'Talk about difficulty falling asleep, staying asleep or waking rested.'],
];

export const products = [
  { slug: 'hair-rejuvenating-kit-for-men-and-women', name: 'Hair Rejuvenating Kit', category: 'Hair care', description: 'A hair care kit listed for men and women.', price: 2000, image: 'hair' },
  { slug: 'immunity-booster-kit-protect-your-body-from-infections', name: 'Immunity Booster Kit', category: 'Wellness', description: 'Ask the clinic about the kit and whether it suits your needs.', price: 3000, image: 'immunity' },
  { slug: 'insomnia-kit-sleep-management', name: 'Insomnia Kit', category: 'Sleep', description: 'Listed in the clinic’s shop for sleep support enquiries.', price: 2000, image: 'insomnia' },
  { slug: 'medohar-kit-obesity-killer', name: 'Medohar Kit', category: 'Weight management', description: 'Listed in the clinic’s shop for weight management enquiries.', price: 2000, image: 'medohar' },
  { slug: 'purush-shakti-vandhak-kit-male-potency-booster', name: 'Purush Shakti Vandhak Kit', category: 'Men’s wellness', description: 'A men’s wellness kit available by enquiry.', price: 3000, image: 'purush' },
];

export const formatPrice = (price) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(price);

export function productOrder(product) {
  return whatsapp('Hello City Vaidya Clinic, I would like to ask about ordering the ' + product.name + ' (' + formatPrice(product.price) + '). Please confirm availability and delivery options.');
}

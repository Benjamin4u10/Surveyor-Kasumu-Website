export const WHATSAPP_NUMBER = '2348038453471';

// Google Maps pin for the Abeokuta office
export const OFFICE_MAP_LINK = 'https://maps.app.goo.gl/gUxZ4QZehWpyb9EN6';

export const CONSULTATION_SERVICES = [
  'Registered Survey Plan',
  'B2B Plan Vetting & Record-Copy Lodgement',
  'Boundary Verification (RTK GNSS)',
  'Topographic Survey & Layout',
];

// Build the wa.me link that opens a chat with the consultation details pre-filled
export function buildConsultationLink({ name, phone, service, location, details }) {
  const lines = [
    'Hello Surveyor Kasumu Taiwo, I need a consultation.',
    '',
    `*Name:* ${name.trim()}`,
    `*Phone:* ${phone.trim()}`,
    `*Service:* ${service}`,
  ];
  if (location.trim()) lines.push(`*Location:* ${location.trim()}`);
  if (details.trim()) lines.push(`*Details:* ${details.trim()}`);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

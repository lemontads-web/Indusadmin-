// The custom sizes a buyer can give for any product (all optional).
// Used on the product page and in the quote request list.
// `key` is what the team sees in the enquiry email and admin inbox ("Diameter (mm): 12").
export const SIZE_FIELDS = [
  { key: 'Diameter (mm)', label: 'Diameter', unit: 'mm', placeholder: 'e.g. 12' },
  { key: 'Length (mm)', label: 'Length', unit: 'mm', placeholder: 'e.g. 150' },
  { key: 'Voltage (V)', label: 'Voltage', unit: 'V', placeholder: 'e.g. 230' },
];

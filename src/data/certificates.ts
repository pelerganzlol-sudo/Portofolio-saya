/**
 * Certificates — carried over unchanged from the previous frontend
 * (src/data/certificate.ts). Image paths are absolute /img/... URLs.
 */
export interface RawCertificate {
  title: string;
  urlDirect?: string;
  published: string;
  srcImage: string;
  srcImageSecondary?: string;
  secondaryLabel?: string;
  thisAcademic: boolean;
  best?: boolean;
  tags?: string[];
  /** Optional longer description kept for the detail modal. */
  description?: string;
}

export const rawCertificates: RawCertificate[] = [
  {
    "title": "Nap Champion (just for fun)",
    "published": "2026",
    "srcImage": "/kucing.jpg",
    "urlDirect": "",
    "thisAcademic": true,
    "tags": [
      "Cat"
    ],
    "best": true
  }
];

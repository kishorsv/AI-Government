import { PublicDataset } from '../types';

export const DATASETS_DATABASE: PublicDataset[] = [
  {
    id: 'upi-digital-payments-growth',
    title: 'Digital Payments & UPI Annual Transaction Volumes (2018 - 2025)',
    department: 'National Payments Corporation of India (NPCI) & RBI',
    ministry: 'Ministry of Electronics and Information Technology / Ministry of Finance',
    category: 'Digital Economy & Banking',
    description: 'Annual growth of Unified Payments Interface (UPI) transaction volume in Billion transactions and transaction value in Lakh Crores INR.',
    updateFrequency: 'Monthly',
    lastUpdated: '2026-06-30',
    sourceUrl: 'https://www.npci.org.in/what-we-do/upi/product-statistics',
    dataPoints: [
      { period: '2018', value: 3.74, metricLabel: 'Billion Transactions', secondaryValue: 5.86, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2019', value: 10.78, metricLabel: 'Billion Transactions', secondaryValue: 18.36, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2020', value: 22.33, metricLabel: 'Billion Transactions', secondaryValue: 41.03, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2021', value: 38.74, metricLabel: 'Billion Transactions', secondaryValue: 71.59, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2022', value: 74.05, metricLabel: 'Billion Transactions', secondaryValue: 125.95, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2023', value: 117.65, metricLabel: 'Billion Transactions', secondaryValue: 182.84, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2024', value: 162.80, metricLabel: 'Billion Transactions', secondaryValue: 248.50, secondaryLabel: 'Value (₹ Lakh Cr)' },
      { period: '2025', value: 215.40, metricLabel: 'Billion Transactions', secondaryValue: 310.20, secondaryLabel: 'Value (₹ Lakh Cr)' }
    ],
    summaryInsights: [
      'UPI transactions expanded over 57x from 3.74 Billion in 2018 to over 215 Billion in 2025.',
      'Total annual transaction value reached ₹310.2 Lakh Crore (~$3.7 Trillion USD), representing roughly 80% of India’s GDP velocity in retail digital payments.',
      'Over 85% of transactions are low-ticket Person-to-Merchant (P2M) payments, demonstrating deep grassroots financial inclusion.'
    ]
  },
  {
    id: 'dbt-welfare-disbursement',
    title: 'Direct Benefit Transfer (DBT) Cumulative Welfare Transfer by Financial Year',
    department: 'DBT Mission, Cabinet Secretariat',
    ministry: 'Government of India',
    category: 'Welfare & Social Inclusion',
    description: 'Total cumulative welfare transfer amount disbursed directly to beneficiaries through Aadhaar Payment Bridge (APB) under 310+ Central & Centrally Sponsored Schemes.',
    updateFrequency: 'Quarterly',
    lastUpdated: '2026-07-15',
    sourceUrl: 'https://dbtbharat.gov.in',
    dataPoints: [
      { period: 'FY 2018-19', value: 3.29, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 214, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2019-20', value: 3.82, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 236, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2020-21', value: 5.53, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 311, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2021-22', value: 6.30, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 345, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2022-23', value: 7.16, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 379, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2023-24', value: 8.24, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 412, secondaryLabel: 'Beneficiary Count (Cr)' },
      { period: 'FY 2024-25', value: 9.60, metricLabel: '₹ Lakh Crore Disbursed', secondaryValue: 448, secondaryLabel: 'Beneficiary Count (Cr)' }
    ],
    summaryInsights: [
      'DBT has transferred over ₹44+ Lakh Crore directly into citizen bank accounts without middlemen.',
      'Estimated fiscal savings of over ₹2.8 Lakh Crore achieved by weeding out fake and duplicate beneficiaries.',
      'Aadhaar seeding coverage in welfare schemes exceeds 99.4%.'
    ]
  },
  {
    id: 'pmjay-health-authorizations',
    title: 'Ayushman Bharat PM-JAY: Hospital Admissions & Treatment Value',
    department: 'National Health Authority (NHA)',
    ministry: 'Ministry of Health and Family Welfare',
    category: 'Healthcare & Public Health',
    description: 'Annual cumulative hospital admissions authorized and total free treatment claims settled for secondary and tertiary care under PM-JAY.',
    updateFrequency: 'Monthly',
    lastUpdated: '2026-06-15',
    sourceUrl: 'https://dashboard.pmjay.gov.in',
    dataPoints: [
      { period: '2019', value: 6.8, metricLabel: 'Million Hospitalizations', secondaryValue: 9100, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2020', value: 14.5, metricLabel: 'Million Hospitalizations', secondaryValue: 18400, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2021', value: 24.1, metricLabel: 'Million Hospitalizations', secondaryValue: 29800, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2022', value: 41.5, metricLabel: 'Million Hospitalizations', secondaryValue: 48900, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2023', value: 62.8, metricLabel: 'Million Hospitalizations', secondaryValue: 79200, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2024', value: 87.3, metricLabel: 'Million Hospitalizations', secondaryValue: 112000, secondaryLabel: 'Claim Value (₹ Cr)' },
      { period: '2025', value: 114.6, metricLabel: 'Million Hospitalizations', secondaryValue: 151500, secondaryLabel: 'Claim Value (₹ Cr)' }
    ],
    summaryInsights: [
      'Cumulative free hospital admissions crossed 114 Million cases.',
      'Saved out-of-pocket healthcare expenses of over ₹1.5 Lakh Crore for poor and vulnerable Indian families.',
      'Over 55% of total claims utilization accounted for by female patients, particularly in oncology, obstetrics, and cardiology.'
    ]
  },
  {
    id: 'renewable-solar-capacity',
    title: 'India Installed Solar & Renewable Energy Capacity (Gigawatts GW)',
    department: 'Central Electricity Authority (CEA) & MNRE',
    ministry: 'Ministry of New and Renewable Energy',
    category: 'Clean Energy & Environment',
    description: 'Total grid-connected solar power and total renewable energy generation capacity installed across India from 2018 to 2025.',
    updateFrequency: 'Monthly',
    lastUpdated: '2026-07-01',
    sourceUrl: 'https://cea.nic.in',
    dataPoints: [
      { period: '2018', value: 25.8, metricLabel: 'Solar Power (GW)', secondaryValue: 74.0, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2019', value: 34.9, metricLabel: 'Solar Power (GW)', secondaryValue: 86.3, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2020', value: 39.1, metricLabel: 'Solar Power (GW)', secondaryValue: 94.4, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2021', value: 49.3, metricLabel: 'Solar Power (GW)', secondaryValue: 104.9, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2022', value: 63.3, metricLabel: 'Solar Power (GW)', secondaryValue: 120.9, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2023', value: 73.3, metricLabel: 'Solar Power (GW)', secondaryValue: 133.8, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2024', value: 92.1, metricLabel: 'Solar Power (GW)', secondaryValue: 156.4, secondaryLabel: 'Total Renewable (GW)' },
      { period: '2025', value: 118.5, metricLabel: 'Solar Power (GW)', secondaryValue: 195.2, secondaryLabel: 'Total Renewable (GW)' }
    ],
    summaryInsights: [
      'Solar capacity grew over 4.5x in 7 years, reaching 118.5 GW.',
      'Total non-fossil fuel installed capacity now accounts for ~46% of total national electricity generation capacity, ahead of the COP26 2030 target.',
      'Rooftop solar under PM Surya Ghar is the fastest growing segment with 35% year-on-year growth.'
    ]
  }
];

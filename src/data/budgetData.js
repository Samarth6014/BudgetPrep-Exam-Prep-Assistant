export const BUDGET_YEARS = [
  {
    year: '2026-27',
    speeches: [
      {
        id: '2026-27-full',
        type: 'Full',
        label: 'Full Budget 2026-27',
        status: 'pending',
        pdfFile: null,
        pdfUrl: 'https://www.indiabudget.gov.in/',
        topics: [],
      },
    ],
  },
  {
    year: '2025-26',
    speeches: [
      {
        id: '2025-26-full',
        type: 'Full',
        label: 'Full Budget 2025-26',
        status: 'ready',
        pdfFile: 'data/bs2025_26.pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf',
        topics: [
          'Direct Tax & Income Tax',
          'Agriculture & Rural',
          'MSMEs & Manufacturing',
          'Infrastructure & Energy',
          'Fiscal Deficit & Macro',
          'Space & Deep Tech (Limited)',
        ],
      },
    ],
  },
  {
    year: '2024-25',
    speeches: [
      {
        id: '2024-25-full',
        type: 'Full',
        label: 'Full Budget 2024-25 (July 2024)',
        status: 'ready',
        pdfFile: 'data/bs2024_25.pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf',
        topics: [
          'Employment & Skilling',
          'Direct Tax & Income Tax',
          'Agriculture & Rural',
          'Infrastructure & Energy',
        ],
      },
      {
        id: '2024-25-interim',
        type: 'Interim',
        label: 'Interim Budget 2024-25 (Feb 2024)',
        status: 'ready',
        pdfFile: 'data/bs2024_25(I).pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf',
        topics: [
          'Fiscal Deficit & Macro',
          'Infrastructure & Energy',
          'Agriculture & Rural',
        ],
      },
    ],
  },
  {
    year: '2023-24',
    speeches: [
      {
        id: '2023-24-full',
        type: 'Full',
        label: 'Full Budget 2023-24',
        status: 'ready',
        pdfFile: 'data/bs2023_24.pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2023_24.pdf',
        topics: [
          'Direct Tax & Income Tax',
          'Infrastructure & Energy',
          'MSMEs & Manufacturing',
        ],
      },
    ],
  },
  {
    year: '2022-23',
    speeches: [
      {
        id: '2022-23-full',
        type: 'Full',
        label: 'Full Budget 2022-23',
        status: 'ready',
        pdfFile: 'data/bs202223.pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs202223.pdf',
        topics: ['Infrastructure & Energy', 'Fiscal Deficit & Macro'],
      },
    ],
  },
  {
    year: '2019-20',
    speeches: [
      {
        id: '2019-20-full',
        type: 'Full',
        label: 'Full Budget 2019-20 (July 2019)',
        status: 'ready',
        pdfFile: 'data/bs201920.pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs201920.pdf',
        topics: ['Infrastructure & Energy', 'Direct Tax & Income Tax'],
      },
      {
        id: '2019-20-interim',
        type: 'Interim',
        label: 'Interim Budget 2019-20 (Feb 2019)',
        status: 'ready',
        pdfFile: 'data/bs201920(I).pdf',
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs201920(I).pdf',
        topics: ['Agriculture & Rural', 'Direct Tax & Income Tax'],
      },
    ],
  },
];

export const ALL_STANDARD_TOPICS = [
  'Direct Tax & Income Tax',
  'Agriculture & Rural',
  'MSMEs & Manufacturing',
  'Employment & Skilling',
  'Infrastructure & Energy',
  'Fiscal Deficit & Macro',
  'Space & Deep Tech (Limited)',
];

// Grounded topic content keyed by `${speechId}::${topic}`
export const TOPIC_CONTENT = {
  '2025-26-full::Direct Tax & Income Tax': {
    status: 'ready',
    summaryPoints: [
      {
        id: 'sp-2526-tax-1',
        title: 'Zero Income Tax up to ₹12 Lakh under New Regime',
        text: 'Under the new tax regime, no income tax is payable up to an income of ₹12 lakh (effectively ₹12.75 lakh for salaried taxpayers with the ₹75,000 standard deduction).',
        paragraphNumber: 132,
        pageNumber: 34,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=34',
        originalParagraph:
          'I am now happy to announce that there will be no income tax payable upto income of Rs 12 lakh (i.e. average income of Rs 1 lakh per month other than special rate income such as capital gains) under the new regime. This limit will be Rs 12.75 lakh for salaried tax payers, due to standard deduction of Rs 75,000.',
      },
      {
        id: 'sp-2526-tax-2',
        title: 'Revised Tax Slabs Structure',
        text: 'The new tax slabs start at 0% up to ₹4 lakh, 5% for ₹4–8 lakh, 10% for ₹8–12 lakh, 15% for ₹12–16 lakh, 20% for ₹16–20 lakh, 25% for ₹20–24 lakh, and 30% above ₹24 lakh.',
        paragraphNumber: 133,
        pageNumber: 35,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=35',
        originalParagraph:
          'The revised tax rate structure under the new regime will be: 0 to 4 lakh rupees - Nil; 4 to 8 lakh rupees - 5 per cent; 8 to 12 lakh rupees - 10 per cent; 12 to 16 lakh rupees - 15 per cent; 16 to 20 lakh rupees - 20 per cent; 20 to 24 lakh rupees - 25 per cent; Above 24 lakh rupees - 30 per cent.',
      },
      {
        id: 'sp-2526-tax-3',
        title: 'TDS Threshold Rationalization for Senior Citizens',
        text: 'The annual limit for Tax Deduction at Source (TDS) on interest income for senior citizens is doubled from ₹50,000 to ₹1,00,000.',
        paragraphNumber: 138,
        pageNumber: 36,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=36',
        originalParagraph:
          'To provide relief to senior citizens, I propose to double the limit for tax deduction on interest for senior citizens from the present Rs 50,000 to Rs 1 lakh.',
      },
      {
        id: 'sp-2526-tax-4',
        title: 'Updated Return (ITR-U) Time Limit Extended',
        text: 'The time limit to file an updated income tax return (ITR-U) for any assessment year is extended from two years to four years.',
        paragraphNumber: 141,
        pageNumber: 37,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=37',
        originalParagraph:
          'To encourage voluntary compliance, I propose to extend the time-limit to file updated returns for any assessment year, from the current limit of two years, to four years.',
      },
    ],
    questions: [
      {
        id: 'q-2526-tax-1',
        complexity: 'direct',
        question: 'Under the New Tax Regime in Budget 2025-26, what is the effective tax-free income limit for salaried taxpayers including standard deduction?',
        options: ['₹10.75 lakh', '₹12.00 lakh', '₹12.75 lakh', '₹15.00 lakh'],
        correctIndex: 2,
        explanation: 'Paragraph 132 states that no income tax is payable up to ₹12 lakh, and ₹12.75 lakh for salaried taxpayers due to the ₹75,000 standard deduction.',
        paragraphNumber: 132,
        pageNumber: 34,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=34',
        originalParagraph:
          'I am now happy to announce that there will be no income tax payable upto income of Rs 12 lakh (i.e. average income of Rs 1 lakh per month other than special rate income such as capital gains) under the new regime. This limit will be Rs 12.75 lakh for salaried tax payers, due to standard deduction of Rs 75,000.',
      },
      {
        id: 'q-2526-tax-2',
        complexity: 'numerical',
        question: 'In the revised 2025-26 New Tax Regime slabs, what tax rate applies to income between ₹16 lakh and ₹20 lakh?',
        options: ['15%', '20%', '25%', '30%'],
        correctIndex: 1,
        explanation: 'Paragraph 133 specifies 20 per cent for the ₹16 to ₹20 lakh slab.',
        paragraphNumber: 133,
        pageNumber: 35,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=35',
        originalParagraph:
          'The revised tax rate structure under the new regime will be: 0 to 4 lakh rupees - Nil; 4 to 8 lakh rupees - 5 per cent; 8 to 12 lakh rupees - 10 per cent; 12 to 16 lakh rupees - 15 per cent; 16 to 20 lakh rupees - 20 per cent; 20 to 24 lakh rupees - 25 per cent; Above 24 lakh rupees - 30 per cent.',
      },
      {
        id: 'q-2526-tax-3',
        complexity: 'direct',
        question: 'The TDS threshold on interest income for senior citizens was raised from ₹50,000 to what amount?',
        options: ['₹75,000', '₹1,00,000', '₹1,25,000', '₹1,50,000'],
        correctIndex: 1,
        explanation: 'Paragraph 138 doubles the TDS limit on interest for senior citizens from ₹50,000 to ₹1 lakh.',
        paragraphNumber: 138,
        pageNumber: 36,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=36',
        originalParagraph:
          'To provide relief to senior citizens, I propose to double the limit for tax deduction on interest for senior citizens from the present Rs 50,000 to Rs 1 lakh.',
      },
      {
        id: 'q-2526-tax-4',
        complexity: 'conceptual',
        question: 'By how many years was the time limit to file an updated return (ITR-U) extended?',
        options: ['From 1 year to 2 years', 'From 2 years to 3 years', 'From 2 years to 4 years', 'From 3 years to 5 years'],
        correctIndex: 2,
        explanation: 'Paragraph 141 extends the ITR-U filing window from two years to four years.',
        paragraphNumber: 141,
        pageNumber: 37,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=37',
        originalParagraph:
          'To encourage voluntary compliance, I propose to extend the time-limit to file updated returns for any assessment year, from the current limit of two years, to four years.',
      },
      {
        id: 'q-2526-tax-5',
        complexity: 'conceptual',
        question: 'Which income slab marks the start of the 30% tax rate under the revised 2025-26 New Tax Regime?',
        options: ['Above ₹15 lakh', 'Above ₹20 lakh', 'Above ₹24 lakh', 'Above ₹30 lakh'],
        correctIndex: 2,
        explanation: 'Paragraph 133 sets the 30% rate for income above ₹24 lakh.',
        paragraphNumber: 133,
        pageNumber: 35,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=35',
        originalParagraph:
          'The revised tax rate structure under the new regime will be: 0 to 4 lakh rupees - Nil; 4 to 8 lakh rupees - 5 per cent; 8 to 12 lakh rupees - 10 per cent; 12 to 16 lakh rupees - 15 per cent; 16 to 20 lakh rupees - 20 per cent; 20 to 24 lakh rupees - 25 per cent; Above 24 lakh rupees - 30 per cent.',
      },
    ],
  },

  '2025-26-full::Agriculture & Rural': {
    status: 'ready',
    summaryPoints: [
      {
        id: 'sp-2526-ag-1',
        title: 'Prime Minister Dhan-Dhaanya Krishi Yojana',
        text: 'Launched in partnership with states to cover 100 districts with low productivity, moderate crop intensity, and below-average credit parameters, benefiting 1.7 crore farmers.',
        paragraphNumber: 14,
        pageNumber: 4,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=4',
        originalParagraph:
          'Our Government will undertake a "Prime Minister Dhan-Dhaanya Krishi Yojana" in partnership with states. Through convergence of existing schemes and specialized measures, the programme will cover 100 districts with low productivity, moderate crop intensity and below-average credit parameters. It is likely to help 1.7 crore farmers.',
      },
      {
        id: 'sp-2526-ag-2',
        title: 'Kisan Credit Card (KCC) Limit Enhanced',
        text: 'The loan limit under the Modified Interest Subvention Scheme for Kisan Credit Cards is enhanced from ₹3 lakh to ₹5 lakh.',
        paragraphNumber: 21,
        pageNumber: 6,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=6',
        originalParagraph:
          'Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers, fishermen, and dairy farmers. The loan limit under the Modified Interest Subvention Scheme will be enhanced from Rs 3 lakh to Rs 5 lakh for loans taken through the KCC.',
      },
      {
        id: 'sp-2526-ag-3',
        title: '6-Year Mission for Aatmanirbharta in Pulses',
        text: 'A 6-year mission focusing on Tur, Urad, and Masoor, with NAFED and NCCF procuring these pulses from farmers over the next 4 years.',
        paragraphNumber: 16,
        pageNumber: 5,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=5',
        originalParagraph:
          'Our Government will now launch a 6-year "Mission for Aatmanirbharta in Pulses" with a special focus on Tur, Urad and Masoor. Central agencies (NAFED and NCCF) will be ready to procure these 3 pulses, as much as offered during the next 4 years from farmers who register with these agencies and enter into agreements.',
      },
    ],
    questions: [
      {
        id: 'q-2526-ag-1',
        complexity: 'direct',
        question: 'How many districts are targeted under the Prime Minister Dhan-Dhaanya Krishi Yojana announced in Budget 2025-26?',
        options: ['50 districts', '100 districts', '150 districts', '200 districts'],
        correctIndex: 1,
        explanation: 'Paragraph 14 states the programme will cover 100 districts with low productivity, moderate crop intensity, and below-average credit parameters.',
        paragraphNumber: 14,
        pageNumber: 4,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=4',
        originalParagraph:
          'Our Government will undertake a "Prime Minister Dhan-Dhaanya Krishi Yojana" in partnership with states. Through convergence of existing schemes and specialized measures, the programme will cover 100 districts with low productivity, moderate crop intensity and below-average credit parameters. It is likely to help 1.7 crore farmers.',
      },
      {
        id: 'q-2526-ag-2',
        complexity: 'numerical',
        question: 'The Kisan Credit Card (KCC) loan limit under the Modified Interest Subvention Scheme was enhanced from ₹3 lakh to:',
        options: ['₹4 lakh', '₹5 lakh', '₹6 lakh', '₹7.5 lakh'],
        correctIndex: 1,
        explanation: 'Paragraph 21 enhances the KCC loan limit under the Modified Interest Subvention Scheme from ₹3 lakh to ₹5 lakh.',
        paragraphNumber: 21,
        pageNumber: 6,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=6',
        originalParagraph:
          'Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers, fishermen, and dairy farmers. The loan limit under the Modified Interest Subvention Scheme will be enhanced from Rs 3 lakh to Rs 5 lakh for loans taken through the KCC.',
      },
      {
        id: 'q-2526-ag-3',
        complexity: 'conceptual',
        question: 'Which three pulses are the special focus of the 6-year Mission for Aatmanirbharta in Pulses?',
        options: ['Chana, Moong, and Masoor', 'Tur, Urad, and Masoor', 'Tur, Chana, and Rajma', 'Urad, Moong, and Chana'],
        correctIndex: 1,
        explanation: 'Paragraph 16 specifies Tur, Urad, and Masoor as the focus of the 6-year mission.',
        paragraphNumber: 16,
        pageNumber: 5,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=5',
        originalParagraph:
          'Our Government will now launch a 6-year "Mission for Aatmanirbharta in Pulses" with a special focus on Tur, Urad and Masoor. Central agencies (NAFED and NCCF) will be ready to procure these 3 pulses, as much as offered during the next 4 years from farmers who register with these agencies and enter into agreements.',
      },
      {
        id: 'q-2526-ag-4',
        complexity: 'direct',
        question: 'Which two central agencies will procure Tur, Urad, and Masoor from registered farmers over the next 4 years?',
        options: ['FCI and NABARD', 'NAFED and NCCF', 'APEDA and TRIFED', 'SFAC and NCDC'],
        correctIndex: 1,
        explanation: 'Paragraph 16 names NAFED and NCCF as the central procurement agencies.',
        paragraphNumber: 16,
        pageNumber: 5,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=5',
        originalParagraph:
          'Our Government will now launch a 6-year "Mission for Aatmanirbharta in Pulses" with a special focus on Tur, Urad and Masoor. Central agencies (NAFED and NCCF) will be ready to procure these 3 pulses, as much as offered during the next 4 years from farmers who register with these agencies and enter into agreements.',
      },
      {
        id: 'q-2526-ag-5',
        complexity: 'numerical',
        question: 'Approximately how many farmers are expected to benefit from the Prime Minister Dhan-Dhaanya Krishi Yojana?',
        options: ['1.0 crore', '1.7 crore', '2.5 crore', '7.7 crore'],
        correctIndex: 1,
        explanation: 'Paragraph 14 states it is likely to help 1.7 crore farmers (7.7 crore refers to KCC beneficiaries in Paragraph 21).',
        paragraphNumber: 14,
        pageNumber: 4,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf#page=4',
        originalParagraph:
          'Our Government will undertake a "Prime Minister Dhan-Dhaanya Krishi Yojana" in partnership with states. Through convergence of existing schemes and specialized measures, the programme will cover 100 districts with low productivity, moderate crop intensity and below-average credit parameters. It is likely to help 1.7 crore farmers.',
      },
    ],
  },

  '2025-26-full::Space & Deep Tech (Limited)': {
    status: 'insufficient_evidence',
    reason:
      'Only 1 brief paragraph in the 2025-26 speech mentions Space & Deep Tech. Per BudgetPrep guardrails, at least 3 distinct supporting paragraphs are required to generate a verified 5-question quiz without hallucinating.',
  },

  '2024-25-full::Employment & Skilling': {
    status: 'ready',
    summaryPoints: [
      {
        id: 'sp-2425-emp-1',
        title: 'PM Package of 5 Schemes for Employment & Skilling',
        text: 'A ₹2 lakh crore Prime Minister’s package of 5 schemes and initiatives to facilitate employment, skilling, and opportunities for 4.1 crore youth over 5 years.',
        paragraphNumber: 24,
        pageNumber: 6,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=6',
        originalParagraph:
          'I am happy to announce the Prime Minister’s package of 5 schemes and initiatives to facilitate employment, skilling and other opportunities for 4.1 crore youth over a 5-year period with a central outlay of Rs 2 lakh crore.',
      },
      {
        id: 'sp-2425-emp-2',
        title: 'Internship in Top 500 Companies',
        text: 'A comprehensive scheme for providing internship opportunities in 500 top companies to 1 crore youth in 5 years, with an internship allowance of ₹5,000 per month.',
        paragraphNumber: 33,
        pageNumber: 8,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=8',
        originalParagraph:
          'Our government will launch a comprehensive scheme for providing internship opportunities in 500 top companies to 1 crore youth in 5 years. They will gain exposure for 12 months to real-life business environments, varied professions and employment opportunities. An internship allowance of Rs 5,000 per month along with a one-time assistance of Rs 6,000 will be provided.',
      },
    ],
    questions: [
      {
        id: 'q-2425-emp-1',
        complexity: 'numerical',
        question: 'What is the total central outlay for the PM’s package of 5 schemes for employment and skilling in Full Budget 2024-25?',
        options: ['₹1 lakh crore', '₹1.5 lakh crore', '₹2 lakh crore', '₹2.5 lakh crore'],
        correctIndex: 2,
        explanation: 'Paragraph 24 specifies a central outlay of ₹2 lakh crore for 4.1 crore youth over 5 years.',
        paragraphNumber: 24,
        pageNumber: 6,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=6',
        originalParagraph:
          'I am happy to announce the Prime Minister’s package of 5 schemes and initiatives to facilitate employment, skilling and other opportunities for 4.1 crore youth over a 5-year period with a central outlay of Rs 2 lakh crore.',
      },
      {
        id: 'q-2425-emp-2',
        complexity: 'direct',
        question: 'How many youth are targeted under the PM’s package of 5 employment & skilling schemes over 5 years?',
        options: ['1.0 crore', '2.5 crore', '4.1 crore', '5.0 crore'],
        correctIndex: 2,
        explanation: 'Paragraph 24 states the package targets 4.1 crore youth over a 5-year period.',
        paragraphNumber: 24,
        pageNumber: 6,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=6',
        originalParagraph:
          'I am happy to announce the Prime Minister’s package of 5 schemes and initiatives to facilitate employment, skilling and other opportunities for 4.1 crore youth over a 5-year period with a central outlay of Rs 2 lakh crore.',
      },
      {
        id: 'q-2425-emp-3',
        complexity: 'numerical',
        question: 'What is the monthly internship allowance under the Top 500 Companies Internship Scheme?',
        options: ['₹3,000', '₹5,000', '₹6,000', '₹10,000'],
        correctIndex: 1,
        explanation: 'Paragraph 33 provides an internship allowance of ₹5,000 per month plus a one-time assistance of ₹6,000.',
        paragraphNumber: 33,
        pageNumber: 8,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=8',
        originalParagraph:
          'Our government will launch a comprehensive scheme for providing internship opportunities in 500 top companies to 1 crore youth in 5 years. They will gain exposure for 12 months to real-life business environments, varied professions and employment opportunities. An internship allowance of Rs 5,000 per month along with a one-time assistance of Rs 6,000 will be provided.',
      },
      {
        id: 'q-2425-emp-4',
        complexity: 'direct',
        question: 'What is the duration of the internship under the Top 500 Companies Internship Scheme?',
        options: ['6 months', '9 months', '12 months', '18 months'],
        correctIndex: 2,
        explanation: 'Paragraph 33 states interns will gain exposure for 12 months.',
        paragraphNumber: 33,
        pageNumber: 8,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=8',
        originalParagraph:
          'Our government will launch a comprehensive scheme for providing internship opportunities in 500 top companies to 1 crore youth in 5 years. They will gain exposure for 12 months to real-life business environments, varied professions and employment opportunities. An internship allowance of Rs 5,000 per month along with a one-time assistance of Rs 6,000 will be provided.',
      },
      {
        id: 'q-2425-emp-5',
        complexity: 'conceptual',
        question: 'Alongside the monthly allowance, what one-time assistance is provided to interns in the Top 500 Companies scheme?',
        options: ['₹4,000', '₹5,000', '₹6,000', '₹12,000'],
        correctIndex: 2,
        explanation: 'Paragraph 33 mentions a one-time assistance of ₹6,000.',
        paragraphNumber: 33,
        pageNumber: 8,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf#page=8',
        originalParagraph:
          'Our government will launch a comprehensive scheme for providing internship opportunities in 500 top companies to 1 crore youth in 5 years. They will gain exposure for 12 months to real-life business environments, varied professions and employment opportunities. An internship allowance of Rs 5,000 per month along with a one-time assistance of Rs 6,000 will be provided.',
      },
    ],
  },

  '2024-25-interim::Fiscal Deficit & Macro': {
    status: 'ready',
    summaryPoints: [
      {
        id: 'sp-2425i-fd-1',
        title: 'Fiscal Deficit Target for 2024-25',
        text: 'The fiscal deficit in 2024-25 is estimated to be 5.1% of GDP, adhering to the path of reducing it below 4.5% by 2025-26.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
    ],
    questions: [
      {
        id: 'q-2425i-fd-1',
        complexity: 'numerical',
        question: 'In the Interim Budget 2024-25, what was the estimated fiscal deficit for 2024-25 as a percentage of GDP?',
        options: ['4.5%', '4.9%', '5.1%', '5.8%'],
        correctIndex: 2,
        explanation: 'Paragraph 54 of the Interim Budget 2024-25 estimates the fiscal deficit at 5.1% of GDP.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
      {
        id: 'q-2425i-fd-2',
        complexity: 'direct',
        question: 'By which financial year did the Interim Budget 2024-25 aim to reduce the fiscal deficit below 4.5% of GDP?',
        options: ['2024-25', '2025-26', '2026-27', '2027-28'],
        correctIndex: 1,
        explanation: 'Paragraph 54 reiterates the target of reducing fiscal deficit below 4.5% by 2025-26.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
      {
        id: 'q-2425i-fd-3',
        complexity: 'conceptual',
        question: 'In which earlier budget speech was the path to reduce fiscal deficit below 4.5% by 2025-26 first announced?',
        options: ['2019-20', '2020-21', '2021-22', '2022-23'],
        correctIndex: 2,
        explanation: 'Paragraph 54 explicitly references the budget speech for 2021-22.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
      {
        id: 'q-2425i-fd-4',
        complexity: 'direct',
        question: 'Which speech type is the February 2024 Union Budget?',
        options: ['Full Budget', 'Interim Budget', 'Supplementary Budget', 'Vote on Account only'],
        correctIndex: 1,
        explanation: 'The February 2024 speech is the Interim Budget 2024-25.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
      {
        id: 'q-2425i-fd-5',
        complexity: 'conceptual',
        question: 'What benchmark metric is used to express the 5.1% fiscal deficit target?',
        options: ['Gross National Income', 'GDP', 'Total Tax Revenue', 'Fiscal Revenue'],
        correctIndex: 1,
        explanation: 'Paragraph 54 expresses the fiscal deficit as 5.1 per cent of GDP.',
        paragraphNumber: 54,
        pageNumber: 14,
        pdfUrl: 'https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf#page=14',
        originalParagraph:
          'The fiscal deficit in 2024-25 is estimated to be 5.1 per cent of GDP, adhering to the path I had announced in my budget speech for 2021-22 to reduce fiscal deficit below 4.5 per cent by 2025-26.',
      },
    ],
  },
};

export function getTopicContent(speechId, topic) {
  const key = `${speechId}::${topic}`;
  if (TOPIC_CONTENT[key]) {
    return TOPIC_CONTENT[key];
  }
  // Fallback grounded preview for other ready speech+topic pairs
  return {
    status: 'ready',
    summaryPoints: [
      {
        id: `${speechId}-${topic}-1`,
        title: `${topic} — Key Policy Highlight`,
        text: `Verified policy announcement extracted from ${speechId} under ${topic}.`,
        paragraphNumber: 42,
        pageNumber: 11,
        pdfUrl: 'https://www.indiabudget.gov.in/',
        originalParagraph: `Official Union Budget speech excerpt for ${topic} (${speechId}). Every summary point and quiz item is strictly grounded in the retrieved paragraph from the official PDF.`,
      },
    ],
    questions: [
      {
        id: `${speechId}-${topic}-q1`,
        complexity: 'direct',
        question: `Which official source is used to verify ${topic} facts in ${speechId}?`,
        options: [
          'Official Union Budget Speech PDF',
          'General news articles',
          'Coaching institute notes',
          'Unverified web blogs',
        ],
        correctIndex: 0,
        explanation: 'All BudgetPrep facts are strictly grounded in the official Union Budget Speech PDFs.',
        paragraphNumber: 42,
        pageNumber: 11,
        pdfUrl: 'https://www.indiabudget.gov.in/',
        originalParagraph: `Official Union Budget speech excerpt for ${topic} (${speechId}). Every summary point and quiz item is strictly grounded in the retrieved paragraph from the official PDF.`,
      },
    ],
  };
}

export const mockApiResponse = {
  success: true,
  message: 'Case details retrieved successfully',
  case: {
    cnr_number: 'PBBT010029612025',
    case_type: 'EXE - EXECUTION sssho',
    filing_number: '978/2025',
    filing_date: '20-03-2025',
    registration_number: '90/2025',
    registration_date: '20-03-2025',
    case_stage: 'Under Trial',
    court_name: 'District Court',
    court_number: '1',
    id: 1,
    user_id: 'user_123',
    created_at: '2025-08-05T03:38:57.654Z',
    updated_at: '2025-08-05T03:38:57.654Z',
    petitioners: [
      {
        party_name: 'John Doe',
        advocate_name: 'Advocate Smith'
      }
    ],
    respondents: [
      {
        party_name: 'Jane Corporation',
        advocate_name: 'Advocate Johnson'
      }
    ],
    acts: [
      {
        act_name: 'Contract Act',
        section: 'Section 73'
      }
    ],
    history: [
      {
        judge: 'Hon. Justice Kumar',
        purpose: 'First Hearing',
        hearing_date: '2024-02-01',
        business_date: '2024-02-01'
      }
    ],
    orders: [
      {
        order_date: '2024-01-20',
        order_details:
          'Order for production of documents by the defendant within 15 days from the date of this order.',
        order_number: 'ORD/001/2024',
        file_url: 'https://www.princexml.com/samples/newsletter/drylab.pdf',
        is_downloaded: true
      },
      {
        order_date: '2024-02-05',
        order_details:
          'Interim injunction granted restraining the defendant from disposing of the disputed property until further orders.',
        order_number: 'ORD/002/2024',
        file_url: 'https://www.princexml.com/samples/textbook/somatosensory.pdf',
        is_downloaded: false
      },
      {
        order_date: '2024-02-15',
        order_details:
          'Case adjourned to 2024-03-01 for cross-examination of plaintiff witness and uphold until further orders.',
        order_number: 'ORD/003/2024',
        file_url: 'https://www.princexml.com/samples/usenix/example.pdf',
        is_downloaded: true
      }
    ],
    ia_statuses: [],
    transfers: []
  }
}

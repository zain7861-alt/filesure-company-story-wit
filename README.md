# FileSure – Company Story

A responsive company intelligence website that presents a fictional company's corporate history, financial performance, and filing data quality observations.

##

## Project Overview

This project transforms company filing records provided in JSON format into an easy-to-understand company story. It presents important corporate events, year-by-year financial performance, and potential inconsistencies in the source data.

**Company:** Tarangini Packaging Private Limited
**Note:** The company and all financial figures are fictional.

## Features

- Company overview and corporate history.
- Year-by-year revenue and profit/loss information.
- Financial summary cards.
- Corporate filing timeline.
- Data quality observations.
- Downloadable original JSON filings.
- Responsive layout for desktop and mobile screens.

## Technologies Used

- HTML – webpage structure.
- CSS – styling and responsive layout.
- JavaScript – data processing and dynamic content.
- JSON – source filing data.
- GitHub Pages – website deployment.

## Data Processing and Handling

- Loaded filing records from the supplied JSON file using JavaScript Fetch API.
- Converted rupees and crores into lakhs for consistent financial comparison.
- Used one financial record per year in the financial summary.
- Preferred revised accounts where available.
- Preserved the original filing records in the timeline.
- Sorted company events by filing date.
- Displayed missing financial information separately rather than treating it as zero.

## Data Quality Observations

1. Duplicate filing ID: S1081 appears twice with the same financial figures and different date formats.
2. Loan chronology inconsistency: The loan repayment date precedes the loan registration date.
3. Missing financial year: No accounts filing for FY 2020–21 was included in the dataset.
4. Revised accounts: FY 2021–22 contains original and revised financial figures.
5. Mixed units: Financial values are supplied in rupees, lakhs, and crores.
6. Unusual revenue movement: A significant revenue decline appears between FY 2022–23 and FY 2023–24 and requires verification.

## Project Structure

```text
FileSure-Company-Story/
│
├── index.html
├── style.css
├── script.js
├── README.md
└── data/
    └── filings.json
```

## Run Locally

1. Download or clone the repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using Live Server.
4. The website loads filing data from `data/filings.json`.

## Deployment

Hosted using GitHub Pages.

## Disclaimer

This project uses fictional company information for demonstration and educational purposes.

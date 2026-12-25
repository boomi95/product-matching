# Competitor Product Matching

Finds the competitor product that does the same job, even when the brand, name and units are different.

I worked on this problem in retail pricing. I proposed guided search with Claude in place of scraping whole websites, and wrote guides that tell the AI which details decide a match in each category. This repository is a rebuild with made-up stores, products and codes. It contains no company code, guides or data.

| | |
|---|---|
| **Problem** | Whole websites were scraped, and people compared products by hand |
| **Approach** | Search with UPC, MPN, brand and category, then compare what the product does |
| **Output** | Exact match, good match, not enough details or not a match, with the reason |
| **Result in the original** | About 50% more matches than before. In regular use for one retailer |
| **Test** | 21 of 21 right matches and none wrong on clean pages. 4 of 10 right on harder pages |

## See it work

Download the folder and open `index.html` in a browser. There is nothing to install.

| Try this | What happens |
|---|---|
| Tarvo 18V Cordless Drill Driver Kit | Matches a "20V MAX" kit from another brand and rejects the same drill without batteries |
| Tarvo 10 in. Adjustable Wrench | Matches a 250 mm spanner |
| All products | Shows the full match list, with a download for Excel |
| Copy prompt | Gives the category guide as an instruction for an AI model |

## Architecture

![Solution architecture](docs/images/solution-architecture.png)

In the demo, rules take the place of Claude and the websites are made up. No AI service or real website is called.

## Design choices

- **A guide for each category.** Voltage decides a drill match. Finish decides a paint match.
- **Brand does not decide.** The aim is a product that does the same job.
- **One important difference is enough to reject.** A high average score cannot hide a wrong voltage.
- **Missing is not the same as different.** The result says "Not enough details" and does not guess.

## What the tests show

| Test | Category guide | Shared words in the title |
|---|---|---|
| 15 products, 21 right matches | 21 found, 0 wrong | 13 found, 6 wrong |
| 10 harder pages | 4 of 10 right, 1 wrong match accepted | Not tested |

The pages in the first test are clean, and the same person wrote the products and the rules. The harder pages have unusual words and metric sizes, which fixed rules miss. An AI model that reads the page is meant for these cases.

## Files

| File | Purpose |
|---|---|
| `index.html` | The demo page |
| `guides.js` | The details that decide a match in each category |
| `match.js` | Reads details, converts units and compares products |
| `products.js` | Made-up products and competitor pages |
| `test/` | Right answers, harder pages and the test script |
| `docs/BRD.md` | Requirements, design, test results and risks |

Run the tests with Node.js: `node test/run.js`

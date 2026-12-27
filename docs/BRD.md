# Business Requirements Document: Competitor Product Matching

| | |
|---|---|
| **Author** | Boominathan R M |
| **Version** | 1.1, portfolio edition |
| **Status** | The original approach is in regular use for one retailer. This document and repository are a rebuild |
| **Author's role in the original** | Proposed guided search with Claude, supplied the search details and wrote the category guides |
| **Related files** | `README.md`, `index.html`, `guides.js`, `match.js`, `products.js`, `test/` |

This document was written for a portfolio. It is not an employer's document, and it names no company or client. Every requirement carries one of three tags so that the original work is never mixed with the rebuild:

- **Original:** part of the approach used at work
- **Demo:** built and tested in this repository
- **Proposed:** recommended for a production version, not built

## 1. Executive summary

A retailer needs to know what competitors charge for the same product. This starts with a correct match. The same drill can have a different brand, name and unit of measure on another website, while two products with almost the same name can do different jobs.

The original approach changed two steps. Search became guided: Claude received the UPC, MPN, brand, category and website links, so it did not read whole websites. Matching became functional: a guide for each category told Claude which details decide a match, and it read titles, descriptions and specifications without a person checking each product.

**Outcome of the original:** the approach added about 50% more product matches to those that already existed, and it is in regular use for one retailer. This measures the number of matches, not how many are right. No accuracy figure is quoted.

## 2. Context

### 2.1 Stakeholders

| Stakeholder | Need |
|---|---|
| Pricing analyst | Compare prices of products that do the same job |
| Category manager | Know which competitor products matter in each category |
| Data team | Read fewer pages and maintain fewer website scripts |
| Customer success manager | Explain to the retailer why two products were matched |
| Retailer | Trust the price recommendation |

### 2.2 Current process and where it falls short

![Current process: whole competitor websites are scraped and a person compares each product](images/current-process.png)

| Limitation | Effect |
|---|---|
| 1. The whole website is scraped | Many pages have nothing to do with our products |
| 2. A person compares each product | Slow, and hard to repeat for thousands of products |
| 3. Similar names can be different products | A bare tool can be matched with a kit that has two batteries |
| 4. A wrong match reaches pricing | The recommended price is based on the wrong product |

### 2.3 Problem statement

> Product names do not show what a product does. Matching needs the details that matter in each category, and those details are often in the long description or the specifications.

## 3. Goals and non-goals

| Goal | Metric | Original result | Target for next version |
|---|---|---|---|
| Accept only right matches | Right matches among accepted matches | Not quoted | 95% *(proposed)* |
| Find most matches | Right matches found among those that exist | About 50% more matches than before. Share of all possible matches not known | 85% *(proposed)* |
| Read fewer pages | Pages opened for each product | Substantially better, not quantified | Below 10 *(proposed)* |
| Reduce checking by hand | Products checked by a person | No person in the matching step. The author and the customer checked the new matches afterwards | 5% sample *(proposed)* |

**Non-goals:** setting prices, matching private or signed-in pages, and matching by image.

## 4. User stories

| ID | As a | I want to | So that |
|---|---|---|---|
| US-1 | Pricing analyst | see the competitor product that does the same job | my price comparison is fair |
| US-2 | Pricing analyst | see why two products were matched | I can trust or reject it |
| US-3 | Category manager | decide which details must match | the result fits my category |
| US-4 | Data team member | search only relevant pages | the job is quicker and lighter |
| US-5 | Pricing analyst | see when details are missing | I do not use a weak match |

## 5. Functional requirements

| ID | Requirement | Acceptance criteria | Priority | Status |
|---|---|---|---|---|
| FR-1 | Search with product details | UPC, MPN, brand, category and website links are given to the AI | Must | Original |
| FR-2 | Read the full page | Title, description, long description and specifications are used | Must | Original. Demo uses title and description |
| FR-3 | Apply a guide for each category | Each category has its own deciding details | Must | Original |
| FR-4 | Compare function, not brand | A different brand alone never rejects a match | Must | Original |
| FR-5 | Match without a person for each product | The step runs from start to end | Must | Original |
| FR-6 | Mark the same product | Same UPC or MPN gives an exact match | Must | Demo |
| FR-7 | Convert units | For example, 128 fl oz equals 1 gallon | Must | Demo |
| FR-8 | Reject on one important difference | An 18V kit does not match an 18V bare tool | Must | Demo |
| FR-9 | Do not guess | A missing important detail gives "Not enough details" | Must | Demo |
| FR-10 | Show the reason | Each result lists the details of both products | Must | Demo |
| FR-11 | Export | The match list can be opened in Excel | Should | Demo |
| FR-12 | Check matches by hand | The author checked random samples of the new matches, and the customer also checked. Next: a person reviews 5% each month | Should | Checks: Live. Monthly 5%: Proposed |
| FR-13 | Watch for changes | A changed or removed page is matched again | Should | Proposed |

## 6. Non-functional requirements

| ID | Area | Requirement | Status |
|---|---|---|---|
| NFR-1 | Website terms | Respect each website's terms and robots file, and limit the request rate | Proposed |
| NFR-2 | Safety | Text on a competitor page is data, never an instruction to the AI | Demo, in the prompt |
| NFR-3 | Cost | Cheap checks such as UPC run before the AI reads a page | Proposed |
| NFR-4 | Traceability | The page link and date are stored with each match | Proposed |
| NFR-5 | Repeatability | The same input and guide give the same result | Demo |

## 7. Solution design

### 7.1 Architecture

![Solution architecture: Claude finds the right competitor pages using search details, then compares products using a guide for each category](images/solution-architecture.png)

The diagram shows the approach with Claude. The demo runs in the browser: rules in `match.js` take the place of Claude, and the competitor websites are made up. The page also creates the prompt for the same task.

### 7.2 Category guides

| Category | Must match | Useful | Not used |
|---|---|---|---|
| Power tools | Tool type, power source, voltage, working size, battery in the box | Motor | Brand, colour |
| Paint | Paint or primer, interior or exterior, finish, size | Base | Brand, marketing names |
| Hand tools | Type, length, head weight, pieces | None | Brand, handle, colour |

These guides were written for the demo from the same principle as the original. They are not the original guides.

### 7.3 Decision logic

| Order | Condition | Result |
|---|---|---|
| 1 | Same UPC or MPN | Exact match |
| 2 | An important detail is different | Not a match |
| 3 | An important detail is missing on one page | Not enough details |
| 4 | All important details agree | Good match |

### 7.4 Units and names

| Page says | Read as | Why |
|---|---|---|
| 20V MAX | 18V class | The first is the peak voltage and the second is the working voltage |
| 128 fl oz | 1 gallon | Same volume |
| 1 lb hammer head | 16 oz | Same weight |
| 250 mm | 10 in. | Rounded trade size |
| Matte | Flat | Treated as one finish in this guide |

## 8. Failure handling

| Situation | Behaviour | Status |
|---|---|---|
| No similar product exists | "No match found" | Demo |
| Details are missing | "Not enough details", with the missing detail named | Demo |
| The page lists an accessory | May be matched by mistake. See section 9 | Known gap |
| The website blocks the request | Stop and record it. Do not work around it | Proposed |

## 9. Test results

All data is synthetic. These results describe the rules in the demo. They say nothing about Claude or the original.

| Test | Category guide | Shared words in the title |
|---|---|---|
| 15 products kept for the final test, 21 right matches | 21 found, 0 wrong | 13 found, 6 wrong |

| Other test | Result |
|---|---|
| 10 harder pages with unusual words, metric sizes or missing details | 4 of 10 right, 1 wrong match accepted |
| Pages opened for each product, from 58 pages on two made-up websites | 4.8 on average |
| Demo page in a browser, laptop and phone width | Passed |
| Claude on real pages | Not tested in this repository |

The title method accepts the closest title above a similarity of 0.25. The first test is clean, as the products, pages and rules have the same author. The harder pages show the limit of fixed rules: "Crescent-Style Wrench" and "453 g" were not understood, and a belt clip for a tape measure was accepted as a tape measure. This is why the original approach uses an AI model that can read the page.

## 10. Rollout plan

*(proposed)*

1. **Prepare:** write the guide for one category with the category manager.
2. **Measure:** have a person match 200 products, then compare the AI with that list.
3. **Pilot:** use the matches for one retailer and one category.
4. **Extend:** add a category only after it reaches the target.

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| A wrong match changes a price | High | Reject on one important difference, monthly sample check |
| A website does not allow scraping | High | Check the terms, use official data feeds where available |
| The AI invents a detail | High | Quote the text from the page for each detail |
| A guide misses an important detail | Medium | Review rejected and wrong matches with the category manager |
| Reading pages costs too much | Medium | Match by UPC and MPN first |

## 12. Assumptions and open questions

**Assumptions**

- Limitations 2 to 4 in section 2.2 are typical for this kind of work and are not measured.
- Different pack sizes are not a match. Some retailers may prefer a price per unit.

**Open questions**

1. Should a retailer's own brand be matched in a different way?
2. How often should each category be matched again?
3. Who approves a change to a guide?

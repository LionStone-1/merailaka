# Mera Elaka | Market evidence and sizing

Sources checked 3 December 2026 unless labelled as repository evidence. Companion to the [business plan](india-business-plan.md). These figures describe different populations and periods. Do not add them together.

## What the evidence supports

| Evidence | What it supports | What it does not show |
|---|---|---|
| The [World Bank’s 2022 urban infrastructure report announcement](https://www.worldbank.org/en/news/press-release/2022/11/14/india-s-urban-infrastructure-needs-to-cross-840-billion-over-next-15-years-new-world-bank-report) projects around **600 million urban residents by 2036**, roughly 40% of India’s population. | Urban service navigation will matter at substantial scale. | Current users, paying customers or software spending. The Bank’s infrastructure investment estimate is not our TAM. |
| [Janaagraha’s Swachhata platform page](https://www.janaagraha.org/work/swachhata-technology-platform/) reports **2.7 crore+ complaints** and **4,503 cities** in its impact section. It describes filing and reopening sanitation complaints. | Strong direct evidence that people use a digital channel for at least one category of civic issue. It also establishes a competitor that does real filing and reopening. | Annual volume, unique complainants, cross-agency friction, independently verified repairs, or demand for Mera Elaka. The operator reports cumulative programme impact, not an annual market estimate. |
| [DARPG’s August 2026 report](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/sep/doc_9987_20260925_17393501.pdf), executive summary and CSC section: **98,997 public grievances received for states/UTs** in the month, and **8,999 grievances registered through Common Service Centres** as separately reported. | People use official grievance systems, including assisted channels. | These counts cover broader public grievances, not just municipal issues. Do not add the two figures or infer the proportion of civic cases handled offline. |
| [TRAI, April–June 2025, via PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2163330): **113.83 urban vs 46.73 rural internet subscriptions per 100 people**. | Design for uneven connectivity; test low-data web and assisted access alongside WhatsApp. | Percent of people online, individual adoption, or smartphone use. These are subscriptions and can exceed 100 per 100 people. |
| The [Bengaluru research notes](bengaluru-daily-services-research.md) cite the [IMD 2026 Bengaluru profile](https://www.imd.org/wp-content/uploads/2026/03/20260325-SmartCityIndex-2026.pdf#page=42): **63.9%** of surveyed respondents selected road congestion and **41.8%** selected basic amenities including water and waste among priorities. | A reason to investigate local roads and basic services in the pilot. | Ward-level demand, complaint volumes, or evidence anyone will pay. Based on existing repository research; not an independent re-analysis of the survey. |
| [Mygate’s own site](https://mygate.com/) advertises **30,000+ communities** and a society helpdesk/complaint workflow. | A distribution benchmark from one vendor and a credible incumbent in association workflows. | The number of eligible or paying buyers for Mera Elaka. Mygate is self-reporting; its communities may not have an unmet civic workflow need. |

**Missing problem evidence:** How often did a resident have to try the wrong channel, repeat the story, or lose a reference? How many staff minutes does a case consume now? The sources establish that civic services matter and people use complaint channels. They do not establish how much of the journey Mera Elaka can improve. Record baselines from actual cases in both cities rather than asking only whether people like the idea.

## First-pass competitive landscape

| Alternative | What it already does well | Test for Mera Elaka |
|---|---|---|
| [Swachhata-MoHUA / Janaagraha](https://www.janaagraha.org/work/swachhata-technology-platform/) | Direct filing, status and reopening for supported sanitation services. | Route people there when it is the best option. Prove value on cross-agency decisions, ambiguous ownership, preparation and follow-up across services. |
| [Bengaluru municipal channels](https://site.bbmp.gov.in/departmentwebsites/BBMPIT/mobileapps.html), [BWSSB](https://cms.bwssb.gov.in/module/complain/new_complaint.php), [BESCOM Mithra](https://play.google.com/store/apps/details?id=com.bescom.consumerengagementmasters), and [Delhi civic routes](https://mcdonline.nic.in/) | An agency can accept and act on a complaint. Some channels already track status. | Help users avoid the wrong portal and repeated data entry. Confirm each current path locally. Don’t duplicate a good agency workflow. |
| [Mygate](https://mygate.com/) and other society-management products | Existing resident distribution and shared complaint tooling. | Ask whether the incumbent handles external civic issues already. If it does, test a verified embed rather than making customers buy a second helpdesk. |
| Neighbourhood WhatsApp, phone calls and a knowledgeable volunteer | Familiar, trusted and no new account. | Compare against a pinned contact list or volunteer’s instructions. If those work as well, charging for routing alone is unlikely to work. |

Public feature comparison only; no competitor pricing, review analysis, partnerships or integration access is asserted.

## Revenue sizing: model the buyer, not the population

**Potential TAM (all eligible buyers): not measured.** Count eligible active organisations, not households, and establish paid demand by segment. A federation paying for 20 member groups is one contract; do not also count those groups as individual customers. Develop separate counts for data/API buyers and funded coverage contracts; avoid counting an embed bundled into a coverage deal twice.

**Serviceable market (where we can deliver): not yet counted.** Build a deduplicated list for Bengaluru and Delhi, starting with associations and markets that already coordinate at least one priority issue. Tag geography, how they handle cases today, decision maker, competing software and ability to buy. A small reachable list lets us replace broad assumptions with named prospects before the deck.

**Obtainable market: illustrative Community Pro scenarios, not forecast or traction.** ₹1,500/month × 12 months = ₹18,000 annualised per paying organisation. Assumes that price is collected and excludes discounts, tax, churn, other streams and costs. Reachable-account counts and conversion rates are unverified inputs.

| Scenario | Reachable eligible accounts | Paid conversion | Paying accounts | Annualised run-rate |
|---|---:|---:|---:|---:|
| Conservative | 500 | 5% | 25 | ₹4.5 lakh |
| Base hypothesis | 1,000 | 10% | 100 | ₹18 lakh |
| Expansion hypothesis | 2,000 | 15% | 300 | ₹54 lakh |

These scenarios expose the scale problem: ₹1,500/month alone is not a convincing national growth model if every account requires a founder-led sale. Measure sales time and collect actual payments; test federation distribution and one paid embed. API revenue would be **contracted organisations × annual contract value** plus any paid overage; sponsorship revenue would be **sold placements or coverage contracts × contracted price**. Keep both out of the base case until there is a price and buyer to point to.

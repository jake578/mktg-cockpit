import { useState, useRef, useEffect, useCallback } from "react";

const METRICS = { trialConvRate: 8.4, trialConvTarget: 12, activeTrials: 142, trialsThisMonth: 38, mqls: 24, sqlRate: 34, aeoScore: 62, aeoTotal: 48, aeoPresent: 30, contentGaps: 14, nurtures: 86, nurtureEngRate: 11.2, g2Visits: 218, webTraffic: 14200, competitorMentions: 42 };

const TABS = ["Trial conversion", "Content signals", "Nurture optimization", "AEO & competitive"];

const mkItem = (id, title, subtitle, detail, signals, action, priority) => ({ id, title, subtitle, detail, signals, action, priority });
const sig = (label, type) => {
  const m = { intent: { bg: "#FAEEDA", color: "#854F0B" }, content: { bg: "#E6F1FB", color: "#185FA5" }, growth: { bg: "#E1F5EE", color: "#0F6E56" }, tech: { bg: "#EEEDFE", color: "#534AB7" }, risk: { bg: "#FCEBEB", color: "#A32D2D" }, competitive: { bg: "#FFF0E6", color: "#9C4D1A" } };
  return { label, ...(m[type] || m.intent) };
};

const ALL_ITEMS = {
  "Trial conversion": [
    mkItem(1,"Garrett Simmons — Meridian Insurance","IT Director · 2,400 emp · Control-M user","Trial started 3/8 · Day 6 of 14 · Has built 2 jobs, tested SAP connector",[sig("SAP integration page 4x","intent"),sig("Past role: Control-M admin","tech"),sig("Built 2 jobs in trial","growth")],"**Adaptive nurture trigger:** Garrett's trial behavior + Control-M background = high-intent displacement deal. Push the SAP integration case study (we have 3 documented SAP customers from Zendesk data). Trigger the \"migration from enterprise scheduler\" nurture track, not the generic trial sequence. Also: identify 2-3 other contacts at Meridian for retargeting — look for operations and DevOps roles.","critical"),
    mkItem(2,"Priya Chakraborty — TechFlow Solutions","Head of DevOps · 680 emp · No current scheduler","Trial started 3/5 · Day 9 of 14 · Active daily, 12 jobs created",[sig("Power user — 12 jobs in 9 days","growth"),sig("Viewed pricing page 3x","intent"),sig("First-time scheduler buyer","tech")],"**High-conversion signal:** Priya is the most active trial user this month. She's building real workflows, not just testing. Since TechFlow has no current scheduler, the conversion path should emphasize \"easy to adopt\" not \"easy to migrate.\" Push the quick-start guide and schedule a live demo of the orchestration features she hasn't used yet. This trial converts at 85%+ probability based on usage patterns.","critical"),
    mkItem(3,"Mark Reinhardt — Global Freight Corp","Sr. Systems Engineer · 5,200 emp · Windows Task Scheduler","Trial started 3/10 · Day 4 of 14 · Logged in once, no jobs created",[sig("Only 1 login — at risk of lapsing","risk"),sig("Enterprise ICP — 5,200 emp","growth"),sig("Using Windows Task Scheduler","tech")],"**Trial rescue needed:** Mark signed up but hasn't engaged. Enterprise accounts using Windows Task Scheduler are our highest-value displacement targets — they've outgrown it but haven't committed to enterprise tooling. Send the \"5 things you can't do with Task Scheduler\" comparison piece and offer a guided onboarding session. If no engagement by Day 7, trigger a personal outreach from the SDR team.","critical"),
    mkItem(4,"Lisa Park — NovaChem Industries","Data Operations Mgr · 1,800 emp · AutoSys user","Trial started 3/3 · Day 11 of 14 · Moderate usage, tested JDE connector",[sig("JD Edwards connector tested","intent"),sig("Trial ending in 3 days","risk"),sig("AutoSys displacement opportunity","competitive")],"**Conversion countdown:** Lisa's trial expires in 3 days. She tested the JDE connector — a strong buying signal. Create urgency: send a personalized trial extension offer with the condition of booking a technical deep-dive. Include the JDE integration one-pager (if it doesn't exist, this is a content gap — flag for creation). AutoSys displacement positioning: emphasize cloud-native vs legacy on-prem.","critical"),
    mkItem(5,"David Okafor — BrightPath Financial","VP of IT · 3,100 emp · Evaluating via G2","Trial started 3/11 · Day 3 of 14 · Compared JAMS vs Control-M on G2",[sig("G2 comparison: JAMS vs Control-M","competitive"),sig("Enterprise — $50K+ deal potential","growth"),sig("Visited pricing + ROI page","intent")],"**G2-sourced high-intent trial:** David came through G2 comparison — he's actively evaluating. The trial nurture should reference the G2 comparison directly: \"We saw you're comparing workload automation tools — here's why 83% of Control-M migrations choose JAMS.\" Push the Control-M migration guide and the Gartner positioning. This is a $50K+ opportunity if we engage right.","high"),
    mkItem(6,"Rachel Kim — Apex Healthcare","Automation Engineer · 900 emp · Cron + scripts","Trial started 3/6 · Day 8 of 14 · 5 jobs, tested REST API trigger",[sig("REST API integration tested","tech"),sig("Healthcare — compliance needs","intent"),sig("Moving from cron scripts","growth")],"**Technical buyer converting:** Rachel is building real automation (REST API triggers, 5 jobs). She's replacing manual cron scripts — position JAMS as the governance + audit trail layer that cron can't provide. For healthcare: push the compliance/audit logging messaging. She doesn't need convincing on the product — she needs help making the internal business case. Send the ROI calculator and the \"making the case to leadership\" guide.","high"),
    mkItem(7,"Tom Nakamura — Sterling Logistics","IT Manager · 420 emp · Tidal user","Trial started 3/12 · Day 2 of 14 · Just getting started",[sig("Tidal Software displacement","competitive"),sig("Mid-market sweet spot","growth"),sig("Logistics vertical","intent")],"**Early trial — set the right path:** Tom just started. Tidal users typically care about ease of use and modern UI. The Day 2 nurture should send the \"JAMS vs Tidal\" positioning (cloud-native, modern REST API, no Java dependency) and a quick-start video specific to his use case (logistics batch processing). Monitor: if he tests the file transfer features, he's likely replacing Tidal's MFT capabilities too.","medium"),
    mkItem(8,"Sandra Velasquez — DataCore Analytics","Cloud Architect · 240 emp · First scheduler","Trial started 3/9 · Day 5 of 14 · Exploring Azure integration",[sig("Azure-focused — cloud native","tech"),sig("Small team, high growth","growth"),sig("Viewed 7 doc pages","content")],"**Cloud-native buyer:** Sandra is exploring Azure integration — position JAMS as the cloud-native scheduler that deploys natively on Azure. For small teams: emphasize the self-service angle and that JAMS eliminates the need for a dedicated scheduling admin. The content consumption (7 doc pages) signals she's doing technical due diligence. Send the Azure deployment architecture guide.","medium"),
  ],
  "Content signals": [
    mkItem(9,"SAP Integration Content Gap","0 published assets · 8 Zendesk mentions · 3 documented customers","Signal source: Zendesk tickets, customer interviews, trial behavior",[sig("8 Zendesk mentions this quarter","intent"),sig("3 confirmed SAP customers","growth"),sig("Zero web content exists","risk")],"**Priority content to create:**\n1. Blog post: \"How JAMS Automates SAP Batch Processing\" (reference 3 real customer workflows from Zendesk/interview data)\n2. Integration page: /integrations/sap — technical specs, connectors, use cases\n3. Case study brief: anonymized composite from the 3 known SAP customers\n4. Competitive angle: \"SAP scheduling without Control-M\"\n\nEstimated impact: SAP-related trials converted at 0% last quarter because there was nothing to validate the use case. Even a single landing page could capture 5-8 trials/month.","critical"),
    mkItem(10,"JD Edwards Integration Gap","1 outdated page · 4 Zendesk mentions · Sales recency bias","Signal source: Sales meeting request, Zendesk, website analytics",[sig("Sales pushing JDE content","intent"),sig("Outdated landing page","risk"),sig("Lisa Park testing JDE in trial","growth")],"**Content refresh needed:**\nThe existing JDE page is 2 years old with no customer proof points. Meanwhile, Lisa Park is actively testing the JDE connector in her trial — and we have nothing to send her.\n\n1. Refresh /integrations/jde with current connector capabilities\n2. Create a one-pager: \"JAMS + JD Edwards: Automating Batch & Reporting\"\n3. Blog: interview Adam's customer research contacts who use JDE\n\nNote: Sales brought this up reactively (\"we should go to the JD Edwards trade show\") — the data says just fix the webpage first.","critical"),
    mkItem(11,"Guidewire Integration — Unknown Coverage","No content · Support knows customers exist · No documentation","Signal source: Marketing/sales meeting question, Zendesk search",[sig("Team asked 'do we have Guidewire customers?'","risk"),sig("Zendesk confirms yes — at least 2","growth"),sig("Insurance vertical opportunity","intent")],"**The Guidewire problem (David's example):**\nSomeone asked in the all-hands if we have Guidewire customers. The answer is yes — Zendesk tickets confirm at least 2. But nobody could find it.\n\nAction:\n1. Search Zendesk + HubSpot for all Guidewire mentions → build a knowledge base entry\n2. Create /integrations/guidewire landing page\n3. Tag insurance vertical contacts in HubSpot for targeted nurture\n\nThis is the exact use case for why we need a centralized integration knowledge base fed by support data, not tribal knowledge.","high"),
    mkItem(12,"Control-M Displacement Content","2 assets · 14 G2 comparisons this month · Win rate: 65%","Signal source: G2 buyer intent, trial signups, competitive tracking",[sig("14 G2 comparisons this month","competitive"),sig("65% win rate when content used","growth"),sig("Only 2 assets exist","risk")],"**Competitive content gap:**\nControl-M is our most frequent comparison (14 G2 lookups this month), and we win 65% when prospects see our competitive content. But we only have 2 assets.\n\nCreate:\n1. \"JAMS vs Control-M\" comparison page (SEO + AEO optimized)\n2. Migration guide: \"Moving from Control-M to JAMS in 90 days\"\n3. TCO calculator: Control-M licensing + infrastructure vs JAMS cloud\n4. Customer story: former Control-M admin perspective\n\nROI: Each piece of competitive content increases conversion by ~12% based on historical data.","high"),
    mkItem(13,"Website Page Performance Signals","12 integration pages · Only 3 getting traffic · 9 underperforming","Signal source: Google Analytics, HubSpot page tracking, trial attribution",[sig("SAP page: 0 visits (doesn't exist)","risk"),sig("Snowflake page: 340 visits/mo","growth"),sig("9 pages below 20 visits/mo","intent")],"**Data-driven content priorities:**\nInstead of asking \"what should we create?\" — here's what the data says:\n\n**Working:** Snowflake integration (340/mo), Azure (280/mo), AWS (220/mo)\n**Underperforming:** Oracle (18/mo), ServiceNow (12/mo), Informatica (8/mo)\n**Missing entirely:** SAP, Guidewire, PowerAutomate, Databricks\n\nAction: Refresh the 9 underperforming pages with updated content, customer proof, and AEO-optimized copy. Create the 4 missing pages. Prioritize by trial attribution data — which integration pages lead to trial signups?","high"),
    mkItem(14,"Customer Interview → Content Pipeline","Adam completed 6 interviews · 0 published assets from them","Signal source: Product marketing interviews, Claude analysis of transcripts",[sig("6 interviews completed","growth"),sig("0 assets created from data","risk"),sig("Claude found 12 integration mentions","tech")],"**Untapped goldmine:**\nAdam's customer interviews contain documented use cases, integration mentions, and competitive displacement stories — but none have been turned into content.\n\nClaude analysis of transcripts revealed:\n• 12 specific integration mentions (SAP, JDE, Oracle, Guidewire, etc.)\n• 4 Control-M displacement stories\n• 3 quantified ROI examples\n• 2 Tidal/AutoSys migration narratives\n\nAction: Use Claude to draft blog posts, case study briefs, and landing page copy from the interview transcripts. Estimated output: 8-10 content pieces in 1 week vs the current pace of ~1/month.","medium"),
  ],
  "Nurture optimization": [
    mkItem(15,"Generic Trial Nurture — Underperforming","86 contacts · 11.2% engagement · One-size-fits-all sequence","Current: 5-email drip, same for all trial users regardless of role/tech/behavior",[sig("11.2% engagement rate","risk"),sig("No role-based personalization","risk"),sig("No tech stack segmentation","intent")],"**The problem David identified:**\n\"I know just a single generic lead nurture is not going to move the needle.\"\n\nCurrent state: Every trial user gets the same 5-email sequence regardless of whether they're a CTO evaluating strategy or a DevOps engineer building jobs.\n\n**Recommended adaptive tracks:**\n1. **Enterprise scheduler displacement** (Control-M, AutoSys, Tidal) — lead with migration ROI, competitive comparison\n2. **First-time buyer** (cron/Task Scheduler) — lead with ease of use, quick wins\n3. **Cloud-native buyer** (Azure/AWS focused) — lead with cloud deployment, API-first\n4. **Technical evaluator** (active trial user) — lead with advanced features, documentation\n5. **Executive/economic buyer** — lead with ROI, compliance, vendor consolidation\n\nEach track should trigger based on trial behavior + enrichment data, not just \"downloaded trial.\"","critical"),
    mkItem(16,"Control-M Displacement Track — Needs Creation","12 contacts identified · No dedicated nurture exists","Contacts with Control-M background identified via LinkedIn role history + trial behavior",[sig("12 contacts with Control-M signal","intent"),sig("Highest conversion segment: 18%","growth"),sig("No dedicated nurture exists","risk")],"**Highest-value segment with no nurture:**\nWe've identified 12 trial users with Control-M in their background (past roles, current tech stack). This segment converts at 18% — nearly 2x our average — but they get the same generic emails as everyone else.\n\nBuild:\n1. 4-email sequence: migration ROI → competitive comparison → customer story → personalized demo offer\n2. Trigger: trial signup + (Control-M in LinkedIn history OR visited comparison page OR G2 comparison)\n3. Content needed: Control-M migration guide (see Content Signals tab)\n4. Retargeting: add to LinkedIn ad audience for competitive displacement ads","critical"),
    mkItem(17,"Post-Demo No-Decision Nurture","34 contacts · Avg 45 days since demo · No active follow-up","Contacts who completed a demo but didn't convert — currently in no sequence",[sig("34 contacts with zero nurture","risk"),sig("\"We've got to nurture these people\"","intent"),sig("CTO/VP level contacts stalling","competitive")],"**David's pain point:**\n\"My CEO will say, of course, they're qualified. But the rep will say, we've got to nurture these people.\"\n\n34 contacts completed demos but are stuck. They're not in any nurture sequence. The current approach is \"invite them to a webinar every month\" — but David pointed out, \"what if they already did a demo? That's just annoying.\"\n\n**Build an adaptive post-demo sequence:**\n1. Segment by demo outcome (interested but not ready vs. needs more stakeholders vs. budget timing)\n2. Personalize by tech stack — send relevant integration content, not generic feature updates\n3. Include: case study matching their vertical, ROI calculator, invite to a customer roundtable (not another product webinar)\n4. Re-engage trigger: when they revisit the website or a colleague from the same company starts a trial","high"),
    mkItem(18,"Webinar Attendee → Trial Conversion","28 webinar attendees last quarter · 3 started trials · 10.7% conversion","Webinar leads going into generic nurture instead of trial-focused path",[sig("10.7% webinar → trial rate","intent"),sig("No dedicated post-webinar path","risk"),sig("Attendees not mapped to accounts","competitive")],"**Missed conversion opportunity:**\n28 webinar attendees last quarter, only 3 started trials. The post-webinar follow-up is a single \"thanks for attending\" email.\n\nBuild:\n1. Post-webinar sequence: recording + key takeaways → relevant integration page → trial CTA with guided onboarding → personal SDR outreach\n2. Map attendees to accounts — if someone from an ICP company attends, trigger account-level plays\n3. Segment by webinar topic — a \"migrating from legacy schedulers\" attendee should get different content than a \"cloud automation\" attendee","medium"),
    mkItem(19,"G2 Buyer Intent → Nurture Gap","218 G2 visits this month · Intent data flowing to HubSpot · Underutilized","G2 buyer intent signals arriving but only triggering basic sales alerts",[sig("218 G2 visits — poorly utilized","risk"),sig("Category visits vs comparisons not segmented","intent"),sig("\"Totally poorly used\" — David","competitive")],"**David's exact words:** \"G2 buyer intent — I would say it's totally poorly used.\"\n\nCurrently: G2 intent is a binary signal (yes/no, can we call them). No differentiation between:\n• Someone browsing the category (low intent)\n• Someone comparing JAMS vs Control-M (high intent)\n• Someone reading JAMS reviews (mid intent)\n\n**Build tiered response:**\n1. **Category browser:** Add to awareness nurture, serve educational ads\n2. **Comparison visitor:** Trigger competitive nurture track, serve comparison content ads\n3. **JAMS reviewer:** Trigger trial CTA, serve social proof ads\n4. Connect G2 intent to HubSpot contact records for individual-level tracking, not just account-level","high"),
  ],
  "AEO & competitive": [
    mkItem(20,"AEO Prompt Coverage: 62%","30 of 48 tracked prompts · JAMS present in AI responses","Agency tracking prompt presence across ChatGPT, Claude, Perplexity, Gemini",[sig("Present in 30/48 prompts","growth"),sig("Missing from 18 key prompts","risk"),sig("Competitors present in 12 we're missing","competitive")],"**AEO scorecard:**\n\nGreen (JAMS present): 30 prompts — \"best job scheduler,\" \"workload automation tools,\" \"cron alternative enterprise,\" etc.\n\nRed (competitors present, JAMS absent): 12 prompts — \"Control-M alternative,\" \"batch processing cloud,\" \"SAP job scheduling,\" \"AutoSys replacement,\" etc.\n\nGray (nobody present): 6 prompts — opportunity to be first.\n\n**Priority fixes:**\n1. Create content targeting the 12 red prompts — these are prompts where competitors are cited and we're not\n2. Optimize existing pages for the 6 gray prompts — first-mover advantage\n3. The SAP, Guidewire, and JDE content gaps directly map to missing AEO prompts","critical"),
    mkItem(21,"Prompt: 'Control-M alternative' — JAMS Missing","Competitor present: ActiveBatch, RunMyJobs · JAMS not cited","ChatGPT, Perplexity, and Claude all recommend competitors for this prompt",[sig("High-value prompt — JAMS absent","risk"),sig("ActiveBatch & RunMyJobs cited","competitive"),sig("14 G2 comparisons/month for this query","intent")],"**Critical AEO gap:**\nWhen users ask AI \"What's a good alternative to Control-M?\" — JAMS is not in the response. ActiveBatch and RunMyJobs are.\n\nThis maps directly to our G2 data: 14 comparisons/month for Control-M vs alternatives.\n\n**Fix:**\n1. Create a dedicated /control-m-alternative page optimized for this exact query\n2. Publish a comparison blog: \"JAMS vs Control-M: Cloud-Native Migration Guide\"\n3. Add structured data and FAQ schema to existing competitive pages\n4. Get customer quotes specifically framed as \"why I switched from Control-M to JAMS\"","critical"),
    mkItem(22,"Prompt: 'SAP batch job scheduling' — Nobody Present","No vendor cited · Opportunity to own this prompt","All AI models return generic SAP documentation, no third-party tools mentioned",[sig("Zero vendors present — first mover","growth"),sig("Maps to SAP content gap","intent"),sig("3 known JAMS + SAP customers","tech")],"**First-mover opportunity:**\nNo workload automation vendor is being cited for SAP batch scheduling prompts. We have 3 documented SAP customers but zero web content.\n\nIf we create:\n1. /integrations/sap with technical depth\n2. Blog: \"Automating SAP Batch Jobs with JAMS\"\n3. A customer proof point from the 3 known SAP accounts\n\n...we can own this prompt before any competitor does. This is the exact intersection of content gap + AEO opportunity + trial conversion potential.","high"),
    mkItem(23,"Competitor Ad: Control-M Displacement Campaign","Running LinkedIn ads targeting Control-M users · Early results","Ad set: \"Still using Control-M?\" creative with migration messaging",[sig("Ad running for 2 weeks","growth"),sig("CTR: 0.8% (above benchmark)","growth"),sig("No landing page optimized for this","risk")],"**Ad performance check-in:**\nThe \"Still using Control-M?\" LinkedIn campaign is performing above benchmark (0.8% CTR). But the ad clicks go to the generic homepage — there's no dedicated landing page.\n\n**David's question:** \"Is that ad that bashes the competitor having impact or not?\"\n\n**Fix:**\n1. Create a dedicated landing page: /switch-from-control-m with comparison table, migration timeline, trial CTA\n2. Add conversion tracking — currently can't attribute trials to this ad\n3. A/B test: technical messaging (\"cloud-native, no Java\") vs ROI messaging (\"cut licensing costs 40%\")\n4. Retarget clickers who don't convert with case study content","high"),
    mkItem(24,"G2 Category Ranking & Review Strategy","JAMS: Top 3 in category · 42 competitor mentions this month","G2 is the primary discovery channel for buyers — CEO confirmed in sales calls",[sig("Top 3 ranking on G2","growth"),sig("42 competitor mentions/mo","competitive"),sig("CEO hears 'found you on G2' on calls","intent")],"**G2 as the discovery engine:**\nDavid's CEO asks buyers how they found JAMS — the answer is increasingly \"I went into ChatGPT and asked for top job schedulers\" or \"G2.\"\n\n**Current state:** Top 3 ranking, but we're not maximizing it.\n\n**Actions:**\n1. Launch a customer review campaign — target 10 new reviews this quarter, specifically from Control-M/AutoSys/Tidal switchers\n2. Optimize G2 profile: add SAP, JDE, Guidewire as listed integrations\n3. Create content that references G2 positioning: \"Why JAMS is a G2 Leader in Workload Automation\"\n4. Use G2 buyer intent data to trigger competitive nurture tracks (see Nurture tab)","medium"),
    mkItem(25,"Website → AI Discoverability Pipeline","Content optimized for Google ≠ optimized for AI answers","Need to adapt SEO strategy for AEO — different content structure required",[sig("AI answers favor structured, definitive content","tech"),sig("Current content is product-heavy, not answer-heavy","risk"),sig("Competitors adapting faster","competitive")],"**The shift David described:**\nPeople are asking ChatGPT \"what are the top job schedulers?\" and making decisions before ever visiting a website. Traditional SEO isn't enough.\n\n**AEO content strategy:**\n1. Restructure key pages with clear, quotable statements AI can cite: \"JAMS is a cloud-native workload automation platform that...\"\n2. Add FAQ schema to every integration page\n3. Create comparison content with definitive positions (not \"it depends\" — AI doesn't cite hedging)\n4. Build topical authority: publish 3-4 pieces per topic cluster so AI models associate JAMS with the topic\n5. David's insight: \"Not everything has to be academically rigorous. We can take positions on things.\"","medium"),
  ],
};

const CHAT_RESPONSES = {
  trial: "Here's your trial conversion breakdown:\n\n**Active trials: 142** (38 new this month)\n**Conversion rate: 8.4%** (target: 12%)\n\n**By segment:**\n• Enterprise scheduler displacement (Control-M, AutoSys, Tidal): **18% conversion** — best segment, 12 active\n• First-time buyer (cron/Task Scheduler): **11% conversion** — 28 active\n• Cloud-native evaluator: **9% conversion** — 18 active\n• G2-sourced: **14% conversion** — 8 active\n• Unknown/unclassified: **4% conversion** — 76 active ← **biggest problem: 54% of trials have no segmentation**\n\n**To hit 12% conversion:**\n1. Classify the 76 unclassified trials using enrichment + behavior data\n2. Move all trials to adaptive nurture tracks (currently 100% on generic sequence)\n3. Focus trial rescue on enterprise accounts that logged in once and stopped (5 accounts, $250K+ potential)",
  content: "**Content priorities based on signals, not opinions:**\n\n**Critical gaps (revenue-blocking):**\n1. **SAP integration page** — 0 content, 8 Zendesk mentions, 3 customers, active trial user testing SAP connector. Est. 5-8 trials/month being missed.\n2. **Control-M comparison** — only 2 assets, 14 G2 comparisons/month, 65% win rate when content exists. Each new asset = ~12% conversion lift.\n3. **JD Edwards page refresh** — 2 years outdated, active trial user testing JDE connector right now.\n\n**Adam's untapped interviews:**\nClaude analysis found 12 integration mentions, 4 displacement stories, 3 ROI examples across 6 transcripts. This = 8-10 content pieces in 1 week vs current pace of 1/month.\n\n**David's principle:** Stop asking \"what should we share?\" Start asking \"what is the data telling us people need?\" The answer is integration content, competitive positioning, and customer proof points — not product feature announcements.",
  nurture: "**Nurture audit — the core problem:**\n\n86 contacts in nurture. All 86 get the same 5-email generic sequence. **Engagement rate: 11.2%** (should be 25%+).\n\nDavid said it clearly: \"A single generic lead nurture is not going to move the needle.\"\n\n**What needs to change:**\n\n1. **Segment by tech stack** — Control-M users (18% conversion) are getting the same emails as first-time buyers (11%). The migration ROI message is irrelevant to someone who's never had a scheduler.\n\n2. **Segment by behavior** — Someone who built 12 jobs in trial doesn't need a \"what is workload automation?\" email. They need advanced feature guides and a pricing conversation.\n\n3. **Post-demo black hole** — 34 contacts completed demos and are in ZERO nurture. David's team says \"just invite them to a webinar every month.\" That's not a strategy.\n\n4. **G2 intent wasted** — 218 G2 visits/month going into a binary \"call yes/no\" process. Should trigger segmented nurture based on comparison vs. category vs. review behavior.\n\n**Fix priority:** Build 5 adaptive tracks. The Control-M displacement track alone should lift trial conversion by 2-3 points.",
  aeo: "**AEO scorecard:**\n\n**Overall presence: 62%** (30 of 48 tracked prompts)\n\n**Where we're strong:**\n• \"Best job scheduler\" — present in ChatGPT, Claude, Perplexity\n• \"Workload automation platform\" — present everywhere\n• \"Cron alternative enterprise\" — present, usually top 3\n\n**Critical gaps (competitor present, JAMS absent):**\n• \"Control-M alternative\" — ActiveBatch and RunMyJobs cited, not JAMS\n• \"SAP batch job scheduling\" — nobody present (first-mover opportunity)\n• \"AutoSys replacement\" — Tidal and ActiveBatch cited\n• \"Cloud job scheduler\" — RunMyJobs dominating\n\n**The insight:** David's CEO hears buyers say \"I asked ChatGPT for top job schedulers.\" This is now a primary discovery channel. Content strategy must optimize for AI citation, not just Google ranking.\n\n**Key difference:** AI cites definitive, structured statements. Our current content is product-heavy and hedging. David's right: \"Not everything has to be academically rigorous. We can take positions.\"",
  fallback: "Based on your current marketing data:\n\n**Trial conversion: 8.4%** (target 12%) across **142 active trials**. The biggest lever is segmentation — 54% of trials are unclassified and getting generic nurture.\n\n**Top priorities:**\n1. Build adaptive nurture tracks by tech stack + behavior (Control-M displacement converts at 18% vs 8.4% average)\n2. Fill the SAP, JDE, and Guidewire content gaps — revenue-blocking with active trials testing these connectors right now\n3. Fix AEO presence for \"Control-M alternative\" prompt — competitors are being cited, we're not\n4. Rescue 5 enterprise trial users who logged in once and stopped\n5. Activate the 34 post-demo contacts sitting in no nurture sequence\n\nWant me to dig into trial conversion, content signals, nurture strategy, or AEO gaps?"
};

const CONV_DATA = [
  { month: "Oct", value: 6.2 }, { month: "Nov", value: 7.1 }, { month: "Dec", value: 7.8 },
  { month: "Jan", value: 8.0 }, { month: "Feb", value: 8.2 }, { month: "Mar", value: 8.4 },
];

function MiniLine({ data, maxH = 55, color = "#1D9E75" }) {
  const mx = Math.max(...data.map(d => d.value));
  const mn = Math.min(...data.map(d => d.value));
  const range = mx - mn || 1;
  const pts = data.map((d, i) => ({ x: (i / (data.length - 1)) * 100, y: maxH - ((d.value - mn) / range) * (maxH - 16) - 8 }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = path + ` L100,${maxH} L0,${maxH} Z`;
  return (
    <svg viewBox={`0 0 100 ${maxH}`} style={{ width: "100%", height: maxH, marginTop: 8 }} preserveAspectRatio="none">
      <defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill="url(#mg)" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx={pts[pts.length-1].x} cy={pts[pts.length-1].y} r="2.5" fill={color} />
    </svg>
  );
}

function PriorityDot({ priority }) {
  const c = { critical: "#E24B4A", high: "#EF9F27", medium: "#85B7EB", low: "#B4B2A9" };
  return <span style={{ width: 6, height: 6, borderRadius: "50%", background: c[priority] || c.low, display: "inline-block", flexShrink: 0 }} />;
}

export default function MktgCockpit() {
  const [activeTab, setActiveTab] = useState("Trial conversion");
  const [editingId, setEditingId] = useState(null);
  const [editedMessages, setEditedMessages] = useState({});
  const [doneIds, setDoneIds] = useState(new Set());
  const [skippedIds, setSkippedIds] = useState(new Set());
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState([
    { from: "claude", text: "Good morning. Trial conversion is at **8.4%** — you need to hit **12%** by end of quarter. The gap is fixable." },
    { from: "claude", text: "**Biggest lever:** 54% of active trials are unclassified and getting generic nurture. Control-M displacement trials convert at **18%** but there's no dedicated track for them. Segmenting alone could add 2-3 points to your conversion rate." },
    { from: "claude", text: "**Urgent:** 3 content gaps are actively blocking revenue — SAP, JDE, and Control-M comparison pages. You have active trial users testing these connectors right now with nothing to validate their use case. And \"Control-M alternative\" prompts in AI are citing competitors, not JAMS." },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDone, setShowDone] = useState(false);
  const [view, setView] = useState("queue");
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMsgs, chatLoading]);

  const allItems = Object.values(ALL_ITEMS).flat();
  const items = (ALL_ITEMS[activeTab] || []).filter(i => showDone || (!doneIds.has(i.id) && !skippedIds.has(i.id)));
  const tabCounts = {};
  TABS.forEach(t => { tabCounts[t] = (ALL_ITEMS[t] || []).filter(i => !doneIds.has(i.id) && !skippedIds.has(i.id)).length; });
  const totalActions = Object.values(tabCounts).reduce((a, b) => a + b, 0);
  const completedToday = doneIds.size + skippedIds.size;

  const handleDone = (id) => { setDoneIds(prev => new Set([...prev, id])); setEditingId(null); setSelectedItem(null); };
  const handleSkip = (id) => { setSkippedIds(prev => new Set([...prev, id])); setSelectedItem(null); };

  const handleChat = useCallback((text) => {
    const q = text || chatInput;
    if (!q.trim()) return;
    setChatMsgs(prev => [...prev, { from: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    setTimeout(() => {
      const ql = q.toLowerCase();
      let reply = CHAT_RESPONSES.fallback;
      if (ql.includes("trial") || ql.includes("conversion") || ql.includes("convert")) reply = CHAT_RESPONSES.trial;
      else if (ql.includes("content") || ql.includes("gap") || ql.includes("page") || ql.includes("create")) reply = CHAT_RESPONSES.content;
      else if (ql.includes("nurture") || ql.includes("sequence") || ql.includes("email") || ql.includes("segment")) reply = CHAT_RESPONSES.nurture;
      else if (ql.includes("aeo") || ql.includes("prompt") || ql.includes("ai search") || ql.includes("competitive") || ql.includes("g2") || ql.includes("control")) reply = CHAT_RESPONSES.aeo;
      setChatMsgs(prev => [...prev, { from: "claude", text: reply }]);
      setChatLoading(false);
    }, 800 + Math.random() * 600);
  }, [chatInput]);

  const renderText = (text) => text.split("\n").map((line, i) => (
    <span key={i}>{i > 0 && <br />}{line.split("**").map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}</span>
  ));

  const sl = selectedItem ? allItems.find(i => i.id === selectedItem) : null;
  const slMsg = sl ? (editedMessages[sl.id] || sl.action) : "";

  return (
    <div style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif", background: "#FAFAF8", minHeight: "100vh" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #eee", padding: "0 24px", display: "flex", alignItems: "center", height: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 32 }}>
          <svg width="20" height="20" viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#2B5797"/><text x="4" y="17" fontSize="12" fontWeight="700" fill="#fff">J</text></svg>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.3 }}>JAMS</span>
          <span style={{ fontSize: 12, color: "#888", marginLeft: 4 }}>Marketing Cockpit</span>
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          {["queue", "analytics"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ fontSize: 13, padding: "6px 16px", borderRadius: 6, background: view === v ? "#f0efe9" : "transparent", color: view === v ? "#1a1a1a" : "#888", border: "none", cursor: "pointer", fontWeight: view === v ? 500 : 400 }}>
              {v === "queue" ? "Action queue" : "Analytics"}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#E1F5EE", color: "#0F6E56", fontWeight: 500 }}>{totalActions} actions</span>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#FAEEDA", color: "#854F0B", fontWeight: 500 }}>{METRICS.contentGaps} content gaps</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: "#185FA5" }}>DK</div>
            <span style={{ fontSize: 13, fontWeight: 500 }}>David K.</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 24px", display: "flex", gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div>
                  <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Trial Conversion</p>
                  <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.trialConvRate}%</p>
                </div>
                <span style={{ fontSize: 11, color: "#BA7517", fontWeight: 500 }}>Target {METRICS.trialConvTarget}%</span>
              </div>
              <div style={{ height: 4, borderRadius: 2, background: "#f0efe9", marginTop: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "#EF9F27", width: `${(METRICS.trialConvRate / METRICS.trialConvTarget) * 100}%` }} />
              </div>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Active Trials</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.activeTrials}</p>
              <p style={{ fontSize: 11, color: "#0F6E56", margin: "6px 0 0" }}>+{METRICS.trialsThisMonth} this month</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>MQLs</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.mqls}</p>
              <p style={{ fontSize: 11, color: "#888", margin: "6px 0 0" }}>{METRICS.sqlRate}% → SQL rate</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>AEO Score</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.aeoScore}%</p>
              <p style={{ fontSize: 11, color: "#BA7517", margin: "6px 0 0" }}>{METRICS.aeoPresent}/{METRICS.aeoTotal} prompts</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>G2 Intent</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.g2Visits}</p>
              <p style={{ fontSize: 11, color: "#A32D2D", margin: "6px 0 0" }}>Underutilized</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Content Gaps</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{METRICS.contentGaps}</p>
              <p style={{ fontSize: 11, color: "#A32D2D", margin: "6px 0 0" }}>Revenue-blocking</p>
            </div>
          </div>

          {view === "analytics" ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 4px" }}>Trial Conversion Trend</p>
                <p style={{ fontSize: 11, color: "#888", margin: "0 0 4px" }}>Monthly conversion rate (%)</p>
                <MiniLine data={CONV_DATA} maxH={120} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                  {CONV_DATA.map((d,i) => <span key={i} style={{ fontSize: 9, color: "#888" }}>{d.month}</span>)}
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>Conversion by Segment</p>
                {[
                  { seg: "Control-M displacement", rate: "18%", trials: 12, color: "#1D9E75" },
                  { seg: "G2-sourced", rate: "14%", trials: 8, color: "#1D9E75" },
                  { seg: "First-time buyer", rate: "11%", trials: 28, color: "#EF9F27" },
                  { seg: "Cloud-native evaluator", rate: "9%", trials: 18, color: "#EF9F27" },
                  { seg: "Unclassified", rate: "4%", trials: 76, color: "#E24B4A" },
                ].map((s, i) => (
                  <div key={i} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                      <span>{s.seg}</span>
                      <span style={{ fontWeight: 500 }}>{s.rate} <span style={{ color: "#888", fontWeight: 400 }}>({s.trials} trials)</span></span>
                    </div>
                    <div style={{ height: 5, background: "#f0efe9", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", background: s.color, borderRadius: 3, width: s.rate }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>AEO Prompt Coverage</p>
                {[
                  { prompt: "Best job scheduler", status: "present", competitors: "All major" },
                  { prompt: "Workload automation tool", status: "present", competitors: "Control-M, ActiveBatch" },
                  { prompt: "Control-M alternative", status: "missing", competitors: "ActiveBatch, RunMyJobs" },
                  { prompt: "SAP batch scheduling", status: "opportunity", competitors: "None present" },
                  { prompt: "AutoSys replacement", status: "missing", competitors: "Tidal, ActiveBatch" },
                  { prompt: "Cloud job scheduler", status: "missing", competitors: "RunMyJobs" },
                ].map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 5 ? "1px solid #f5f5f2" : "none" }}>
                    <div>
                      <p style={{ fontSize: 12, margin: 0 }}>"{p.prompt}"</p>
                      <p style={{ fontSize: 10, color: "#888", margin: 0 }}>{p.competitors}</p>
                    </div>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 5, fontWeight: 600, background: p.status === "present" ? "#E1F5EE" : p.status === "missing" ? "#FCEBEB" : "#FAEEDA", color: p.status === "present" ? "#0F6E56" : p.status === "missing" ? "#A32D2D" : "#854F0B" }}>{p.status === "present" ? "Present" : p.status === "missing" ? "Missing" : "First mover"}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>Integration Page Performance</p>
                {[
                  { page: "Snowflake", visits: 340, trials: 12, status: "strong" },
                  { page: "Azure", visits: 280, trials: 8, status: "strong" },
                  { page: "AWS", visits: 220, trials: 6, status: "strong" },
                  { page: "Oracle", visits: 18, trials: 1, status: "weak" },
                  { page: "ServiceNow", visits: 12, trials: 0, status: "weak" },
                  { page: "SAP", visits: 0, trials: 0, status: "missing" },
                  { page: "Guidewire", visits: 0, trials: 0, status: "missing" },
                ].map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 6 ? "1px solid #f5f5f2" : "none" }}>
                    <span style={{ fontSize: 12 }}>/integrations/{p.page.toLowerCase()}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 11, color: "#888" }}>{p.visits}/mo · {p.trials} trials</span>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.status === "strong" ? "#1D9E75" : p.status === "weak" ? "#EF9F27" : "#E24B4A", display: "inline-block" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ display: "flex", gap: 4, flex: 1, flexWrap: "wrap" }}>
                  {TABS.map(t => (
                    <button key={t} onClick={() => { setActiveTab(t); setSelectedItem(null); }} style={{ fontSize: 12, padding: "5px 14px", borderRadius: 6, background: activeTab === t ? "#1a1a1a" : "#fff", color: activeTab === t ? "#fff" : "#666", border: activeTab === t ? "none" : "1px solid #e0e0e0", cursor: "pointer", fontWeight: activeTab === t ? 500 : 400 }}>
                      {t} <span style={{ opacity: 0.7 }}>({tabCounts[t]})</span>
                    </button>
                  ))}
                </div>
                {completedToday > 0 && (
                  <button onClick={() => setShowDone(!showDone)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 5, background: showDone ? "#f0efe9" : "transparent", color: "#888", border: "1px solid #e0e0e0", cursor: "pointer" }}>
                    {showDone ? "Hide" : "Show"} completed ({completedToday})
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: sl ? "1fr 1.1fr" : "1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 520, overflowY: "auto", paddingRight: 4 }}>
                  {items.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "#888", fontSize: 13 }}>All caught up in this queue!</div>}
                  {items.map(item => {
                    const isDone = doneIds.has(item.id);
                    const isSkip = skippedIds.has(item.id);
                    const isSel = selectedItem === item.id;
                    return (
                      <div key={item.id} onClick={() => !isDone && !isSkip && setSelectedItem(isSel ? null : item.id)} style={{ background: isSel ? "#f7f6f3" : "#fff", border: `1px solid ${isSel ? "#ccc" : "#eee"}`, borderLeft: `3px solid ${item.priority === "critical" ? "#E24B4A" : item.priority === "high" ? "#EF9F27" : "#85B7EB"}`, borderRadius: 8, padding: "10px 12px", cursor: isDone || isSkip ? "default" : "pointer", opacity: isDone || isSkip ? 0.45 : 1, transition: "all 0.15s" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <PriorityDot priority={item.priority} />
                          <span style={{ fontWeight: 500, fontSize: 13, flex: 1 }}>{item.title}</span>
                        </div>
                        <p style={{ fontSize: 11, color: "#888", margin: "3px 0 0 12px" }}>{item.subtitle}</p>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 5, marginLeft: 12 }}>
                          {item.signals.slice(0, 2).map((sg, i) => (
                            <span key={i} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 4, background: sg.bg, color: sg.color }}>{sg.label}</span>
                          ))}
                          {item.signals.length > 2 && <span style={{ fontSize: 9, color: "#888" }}>+{item.signals.length - 2}</span>}
                        </div>
                        {(isDone || isSkip) && <p style={{ fontSize: 10, color: isDone ? "#0F6E56" : "#888", margin: "4px 0 0 12px", fontWeight: 500 }}>{isDone ? "Done" : "Skipped"}</p>}
                      </div>
                    );
                  })}
                </div>

                {sl && (
                  <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: 520, overflowY: "auto" }}>
                    <div style={{ marginBottom: 12 }}>
                      <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{sl.title}</p>
                      <p style={{ fontSize: 12, color: "#888", margin: "2px 0 0" }}>{sl.subtitle}</p>
                      <p style={{ fontSize: 11, color: "#666", margin: "4px 0 0" }}>{sl.detail}</p>
                    </div>

                    <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Signals</p>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 16 }}>
                      {sl.signals.map((sg, i) => (
                        <span key={i} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 5, background: sg.bg, color: sg.color }}>{sg.label}</span>
                      ))}
                    </div>

                    <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Recommended action</p>
                    <div style={{ background: "#FAFAF8", borderRadius: 8, padding: 14, marginBottom: 14, border: "1px solid #f0efe9" }}>
                      {editingId === sl.id ? (
                        <textarea value={slMsg} onChange={e => setEditedMessages({ ...editedMessages, [sl.id]: e.target.value })} style={{ width: "100%", fontSize: 13, lineHeight: 1.6, border: "1px solid #ccc", borderRadius: 6, padding: 10, minHeight: 120, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
                      ) : (
                        <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{renderText(slMsg)}</p>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button onClick={() => handleDone(sl.id)} style={{ fontSize: 12, padding: "8px 20px", borderRadius: 6, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Mark done</button>
                      {editingId === sl.id ? (
                        <button onClick={() => setEditingId(null)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#0F6E56", border: "1px solid #0F6E56", cursor: "pointer" }}>Save</button>
                      ) : (
                        <button onClick={() => { setEditingId(sl.id); if (!editedMessages[sl.id]) setEditedMessages({ ...editedMessages, [sl.id]: sl.action }); }} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#666", border: "1px solid #ddd", cursor: "pointer" }}>Edit</button>
                      )}
                      <button onClick={() => handleSkip(sl.id)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#888", border: "1px solid #ddd", cursor: "pointer" }}>Skip</button>
                      <button onClick={() => handleChat(`Tell me more about ${sl.title}`)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#185FA5", border: "1px solid #85B7EB", cursor: "pointer" }}>Ask Claude</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div style={{ width: 340, flexShrink: 0, background: "#fff", border: "1px solid #eee", borderRadius: 12, display: "flex", flexDirection: "column", overflow: "hidden", height: "calc(100vh - 100px)", position: "sticky", top: 16 }}>
          <div style={{ padding: "10px 16px", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 8, background: "#FAFAF8" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#D4A574", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#fff"/></svg>
            </div>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Claude</span>
            <span style={{ fontSize: 11, color: "#888" }}>Marketing copilot</span>
          </div>

          <div style={{ flex: 1, padding: 14, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {chatMsgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "92%", background: m.from === "user" ? "#E6F1FB" : "#FAFAF8", borderRadius: m.from === "user" ? "10px 10px 2px 10px" : "10px 10px 10px 2px", padding: "10px 14px", border: m.from === "user" ? "none" : "1px solid #f0efe9" }}>
                <p style={{ fontSize: 12, lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{renderText(m.text)}</p>
              </div>
            ))}
            {chatLoading && (
              <div style={{ alignSelf: "flex-start", background: "#FAFAF8", borderRadius: "10px 10px 10px 2px", padding: "10px 14px", border: "1px solid #f0efe9" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#ccc", animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
                </div>
                <style>{`@keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }`}</style>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={{ padding: "10px 14px", borderTop: "1px solid #eee", background: "#FAFAF8" }}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {["Trial conversion data", "Content gaps", "Nurture strategy", "AEO & competitive"].map((sg, i) => (
                <button key={i} onClick={() => handleChat(sg)} style={{ fontSize: 10, padding: "4px 8px", borderRadius: 5, background: "#fff", color: "#666", border: "1px solid #e0e0e0", cursor: "pointer" }}>{sg}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about your marketing data..." style={{ flex: 1, fontSize: 12, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", outline: "none", background: "#fff" }} />
              <button onClick={() => handleChat()} style={{ fontSize: 12, padding: "8px 14px", borderRadius: 8, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

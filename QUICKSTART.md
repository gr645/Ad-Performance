# Quick Start Guide

Get Ad Performance Intelligence v2 running in 5 minutes.

---

## 1. Prerequisites

- **Node.js** 16+ ([download](https://nodejs.org))
- **npm** or **pnpm** (comes with Node)
- **Git** (for cloning)

Check versions:
```bash
node --version    # Should be v16 or higher
npm --version     # Should be v7 or higher
```

---

## 2. Install Locally

### Clone the repository
```bash
git clone <repo-url>
cd ad-performance-intelligence
```

### Install dependencies
```bash
npm install
```

### Start development server
```bash
npm run dev
```

### Open in browser
```
http://localhost:3000
```

**You're live!** The dashboard loads and automatically fetches ad data from the API.

---

## 3. What You See

### First Load
- **Loading State**: "Building the ad intelligence layer" + sync status
- **Dashboard Tab**: Executive summary with key metrics
- **Data**: Auto-loads from Mosaic Fellowship API

### Key Metrics (visible after load)
- **Wasted Spend**: How much money mature losing ads are burning
- **Portfolio ROAS**: Your blended return across all ads
- **Portfolio at Risk**: % of spend that's underperforming

### Action Categories
- 🔴 **Kill**: Pause these immediately
- 🟢 **Scale**: Increase budget here
- 🔵 **Fix**: These need optimization first
- 🟡 **Watch**: Monitor these
- ⚪ **Test**: Too early to decide

---

## 4. Try the New Features

### A. View Trends (7-day history)
1. Click **"Trends"** tab in sidebar
2. See 3 mini-charts: Spend, ROAS, Waste
3. Check "Improving" or "Worsening" status

### B. Compare Cohorts
1. Click **"Cohorts"** tab
2. Left: Top audiences by ROAS
3. Right: Platform performance comparison
4. Answer: "Which audiences/platforms are best?"

### C. Track Workflow
1. Go back to **"Dashboard"** tab
2. In the decision table, click **Status** dropdown
3. Change from Pending → In Progress → Completed
4. Click **"Workflow"** tab to see progress

### D. Export Report
1. Click **"Export"** button (or tab if visible)
2. Choose: JSON (full data) or CSV (spreadsheet)
3. File downloads automatically
4. Share with stakeholders

### E. Set Auto-Refresh
1. Find **"Auto-Refresh"** dropdown in sidebar
2. Pick: 30s / 1m / 5m / 15m
3. Dashboard updates automatically
4. Try: Every 1 minute for live monitoring

---

## 5. Filter & Search

**Search box:** Find ads by ID, platform, creative, audience, brand
```
Search "Facebook" → Shows all Facebook ads
Search "Demo" → Shows ads with "Demo" in creative theme
```

**Action filter:** Show only specific recommendations
```
Select "Kill" → See only ads to pause
Select "Scale" → See only ads to invest in
```

**Platform filter:** Isolate specific ad platform
```
Select "Instagram" → Instagram ads only
```

**Sort options:**
- Highest Risk (default)
- Highest Spend
- Highest ROAS
- Highest Profit

---

## 6. Understanding Recommendations

Each ad has a **Diagnosis** column explaining the recommendation:

### Kill Example
```
"75,000₹ spent over 28 days with ROAS 0.8x. 
This has enough evidence to pause."
```
→ **Action**: Pause this ad immediately

### Scale Example
```
"Top-performance ROAS with 1,200 conversions. 
Move budget here before weaker ads."
```
→ **Action**: Increase budget

### Fix Example
```
"Clicks are arriving, but landing page score is 2.1. 
Fix the post-click experience."
```
→ **Action**: Improve landing page, then re-evaluate

### Test Example
```
"Only 6 days or low spend, so this needs more signal 
before a kill call."
```
→ **Action**: Wait another week, don't pause yet

---

## 7. Scoring Logic (How it works)

The system uses 4 steps:

**Step 1: Maturity Check**
- ✅ 14+ days running AND ≥50,000₹ spent = Mature
- ❌ Otherwise = Testing (not enough signal)

**Step 2: Separate Testing**
- Only mature ads get action recommendations
- Testing ads marked for observation

**Step 3: Portfolio Thresholds**
- Compare each ad to your portfolio average
- Example: If portfolio ROAS is 1.5x, ads >2.0x are "Scale" candidates

**Step 4: Explain Reasoning**
- Every recommendation includes specific numbers
- Transparency: You understand exactly why

---

## 8. Export Data for Meetings

### Export JSON
```json
{
  "timestamp": "2026-06-22T15:30:00Z",
  "summary": {
    "totalSpend": 5000000,
    "totalRevenue": 7500000,
    "portfolioRoas": 1.5,
    "wastedSpend": 850000,
    "wasteShare": 0.17
  },
  "ads": [...],
  "recommendations": {
    "kill": 12,
    "scale": 8,
    "optimize": 15
  }
}
```

### Export CSV
```
Ad ID,Platform,Creative,Audience,Action,Spend,ROAS,Days
FB_12345,Facebook,Product Demo,Tech 25-35,Kill,75000,0.8,28
IG_67890,Instagram,Testimonial,Women 30-45,Scale,45000,2.3,18
...
```

---

## 9. Deploy Online

### Option A: Vercel (Easiest)
```bash
npm install -g vercel
vercel
```
Follow prompts → Your dashboard is live in 1 minute

### Option B: Netlify
```bash
npm run build
# Upload 'out' folder to Netlify
```

### Option C: Heroku
```bash
npm install -g heroku
heroku create
git push heroku main
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

---

## 10. Common Tasks

### I want to see which ads are losing money
1. Go to **Dashboard** tab
2. Filter: Action = "Kill"
3. Sort by: Spend (highest first)
4. Review top ads with diagnosis

### I want to optimize budget allocation
1. Go to **Cohorts** tab
2. Look at "Top Audiences by ROAS"
3. Move budget from low-ROAS to high-ROAS audiences

### I want to track team progress
1. Go to **Workflow** tab
2. Check: Pending vs. In Progress vs. Completed
3. See completion rate

### I want historical performance
1. Go to **Trends** tab
2. Review 7-day spend, ROAS, and waste charts
3. See if things are improving

### I want to share findings with team
1. Click **Export** button
2. Download CSV
3. Share in email or add to presentation

---

## 11. Keyboard Shortcuts (v2.0)

```
Cmd/Ctrl + R    Refresh data manually
(More shortcuts coming in v2.1)
```

---

## 12. Troubleshooting

### Dashboard shows "Loading..." forever
**Fix:** 
- Wait 10 seconds (API might be slow)
- Check internet connection
- Click "Refresh live data"
- Check browser console (F12 → Console)

### I see numbers but no recommendations
**Fix:**
- Refresh the page
- Clear browser cache (Cmd/Ctrl + Shift + R)
- Try a different browser

### Search/filter not working
**Fix:**
- Reload page
- Try searching for fewer characters
- Check that filters are not too restrictive

### Export doesn't download
**Fix:**
- Disable popup blocker
- Try different browser
- Check downloads folder

---

## 13. Next Steps

### Now that you're running:

1. ✅ **Explore the Dashboard**
   - Understand your portfolio waste
   - Identify top winners and losers

2. ✅ **Review Recommendations**
   - Read the diagnosis for top "Kill" ads
   - List your "Scale" candidates

3. ✅ **Set Auto-Refresh**
   - Choose refresh interval (5m recommended)
   - Leave tab open during stand-ups

4. ✅ **Export Report**
   - Share CSV with your team
   - Add JSON to your data warehouse

5. ✅ **Start Taking Action**
   - Update workflow statuses
   - Track execution progress

6. ✅ **Deploy to Production**
   - Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Share link with stakeholders

---

## 14. Get Help

### Documentation Files
- **README.md** - Full feature overview
- **FEATURES.md** - Detailed feature breakdown
- **DEPLOYMENT.md** - Deployment options
- **QUICKSTART.md** - This file

### Browser Console (for debugging)
Press **F12** → **Console** tab to see any errors

### API Endpoint
- Public endpoint: `https://mosaicfellowship.in/api/data/content/ads`
- Test: Paste in browser to see raw data

---

## 15. What's Different in v2?

| Feature | v1 | v2 |
|---------|----|----|
| Core Analysis | ✅ | ✅ (unchanged) |
| Trends Tracking | ❌ | ✅ NEW |
| Export Reports | ❌ | ✅ NEW |
| Cohort Analysis | ❌ | ✅ NEW |
| Workflow Tracking | ❌ | ✅ NEW |
| Auto-Refresh | ❌ | ✅ NEW |
| Kill/Scale/Fix Logic | ✅ | ✅ |
| Live API Sync | ✅ | ✅ |

---

## Quick Reference

**5 Tabs:**
- 📊 **Dashboard** - Main analysis
- 📈 **Trends** - 7-day history
- 👥 **Cohorts** - Audience/platform comparison
- ✅ **Workflow** - Track team progress
- 📥 **Export** - Download reports

**5 Ad Actions:**
- 🔴 Kill - Pause immediately
- 🟢 Scale - Increase budget
- 🔵 Fix - Optimize then decide
- 🟡 Watch - Monitor
- ⚪ Test - Wait for more data

**3 Decision Filters:**
- By action type
- By platform
- By search text

**2 Data Exports:**
- JSON (full data)
- CSV (spreadsheet)

---

**Ready? Start by clicking "Refresh live data" in the sidebar!**

Questions? Check the other docs (README, FEATURES, DEPLOYMENT) for detailed info.

Happy analyzing! 🚀

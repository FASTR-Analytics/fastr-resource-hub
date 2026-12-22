---
marp: true
theme: fastr
paginate: true
---

## Data quality summary score

The outlier, completeness and consistency checks are combined into an overall DQA score for key indicators (Penta1, ANC1, OPD).

**Two complementary measures:**

- **Overall DQA score:** percentage of facility-months that pass **all** checks. A facility-month scores 100% only if every key indicator is complete, free of outliers and consistent
- **Mean DQA score:** average of the completeness-outlier score and the consistency score. Shows partial progress

**A facility-month has adequate data quality when:**

- All key indicators are reported (complete)
- No value is flagged as an outlier
- Consistency thresholds are met for the available indicator pairs (e.g., Penta1/Penta3, ANC1/ANC4; the BCG/delivery pair is not counted)

<!--
PRESENTER NOTES:
- DQA score combines all dimensions into one summary score
- 100% = complete + no outliers + consistent - the goal for quality data
- Use the heatmap to identify priority areas for data quality improvement
- This completes the DQA module - next we'll look at how to adjust for these issues
-->

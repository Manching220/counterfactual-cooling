# Q&A Bank — Likely Professor Questions / 答辩题库

Short English answers you can say directly, a Chinese explanation, and the backup slide to show. All numbers are from the final report and `outputs/final/` tables.

## A. Research question and framing

**1. Why is your question "where to plant", not "can AI beat simple rules"?**
*Answer:* The planning problem is where trees help residents most. Machine learning is a tool to estimate canopy, heat and cooling. The strategy comparison is one part of the answer, not the goal.
*中文：* 研究目的是规划问题（在哪里种树），机器学习是工具；策略比较是回答规划问题的一个环节。 *(Slide 3)*

**2. What is person-°C? Is it how hot people feel?**
*Answer:* No. It is residents times model-estimated land surface cooling, summed over all cells. It is a comparison index for scenarios. It is not air temperature and not personal heat exposure.
*中文：* person-°C 是人口×模型估计的地表降温之和，仅用于情景比较，不代表体感温度、气温或个人热暴露。 *(Slide 8)*

**3. What does "budget" mean? Is it money?**
*Answer:* No. The budget is additional canopy area: 50, 100, 200 or 400 hectares. Every strategy gets the same area.
*中文：* 预算是新增树冠面积（公顷），不是资金。 *(Slide 8, Appendix E)*

## B. Data and models

**4. Why did you use a U-Net instead of NDVI?**
*Answer:* NDVI is a single spectral threshold. A U-Net also uses shape and texture. On held-out test tiles, IoU was 0.699 for the U-Net and 0.528 for NDVI.
*中文：* U-Net 利用空间形状和纹理，而不只是光谱阈值；测试集 IoU 0.699 vs 0.528。 *(Appendix B)*

**5. How did you avoid spatial leakage in the U-Net?**
*Answer:* I split tiles by 4 km blocks: 927 training, 199 validation and 196 test tiles. Test blocks were never used for training or tuning.
*中文：* 按 4 公里区块划分训练/验证/测试，测试区块不参与训练和调参。 *(Appendix B)*

**6. Why LightGBM?**
*Answer:* It handles nonlinear relationships, it was the most accurate model on unseen blocks among the models using changeable features (R² 0.862 vs 0.859 for random forest), and it lets me add a monotone constraint on canopy.
*中文：* 非线性、空间交叉验证精度高，并且支持树冠的单调约束。随机森林精度接近。 *(Appendix C)*

**7. Is R² 0.862 inflated by spatial autocorrelation?**
*Answer:* I used spatial cross-validation with 1 km blocks. With 2 km blocks R² is 0.856, with 4 km blocks 0.847, and nested CV gives 0.862. So the result is stable.
*中文：* 使用了空间分块交叉验证，并检查了 2/4 公里区块和嵌套交叉验证，结果稳定。 *(Appendix C)*

**8. Why not use the model with NDVI and NDBI, which has R² 0.902?**
*Answer:* NDVI and NDBI are images of the outcome itself, not things a planner can change directly. For scenarios I need features I can change, like canopy and buildings.
*中文：* 情景模拟需要可以人为改变的变量；NDVI/NDBI 不是规划可直接操作的变量。 *(Appendix C)*

**9. What is the Landsat resolution?**
*Answer:* The 30 m is the product output grid. The native thermal resolution is 100 m for Landsat 8/9 and 120 m for Landsat 5. I aggregated to a 100 m grid.
*中文：* 30 米是产品输出网格，热红外原始分辨率为 100 米（Landsat 8/9）和 120 米（Landsat 5）。 *(Slide 4, Appendix A)*

**10. What does SHAP tell you? Does it prove canopy causes cooling?**
*Answer:* SHAP shows what the model uses: building cover and canopy within 300 m matter most. It describes the model, not a causal effect.
*中文：* SHAP 解释模型依赖哪些变量，不证明因果。 *(Appendix D)*

## C. Cooling estimates and causality

**11. Did you prove that trees cause cooling?**
*Answer:* No. The cooling values are model-based scenario estimates. The historical comparison is an observational check, not a causal test.
*中文：* 没有证明因果，结果是模型情景估计；历史比较只是观测性检验。 *(Slide 7)*

**12. Why is the model estimate larger than the historical association?**
*Answer:* The design cannot separate the reasons. Possible reasons are cross-sectional confounding, young new trees, differences between Landsat 5 and 8, and mixed thermal pixels. The gap holds in all checks: the ratio is 0.52 to 0.59.
*中文：* 可能原因包括横截面混杂、新树尚小、Landsat 5/8 差异和热像元混合；研究设计无法区分。 *(Appendix D)*

**13. Does the monotone constraint create the result?**
*Answer:* Not the size: the unconstrained model gives almost the same slope, −0.643. But the constraint fixes the direction, so agreement in sign with history is not independent evidence.
*中文：* 约束不影响幅度（无约束 −0.643），但决定了方向，所以方向一致不是独立证据。 *(Slide 7, Appendix D)*

**14. What does the negative control show?**
*Answer:* Cells with almost no canopy change still show −0.197 °C. So part of the historical change is not caused by canopy. Net of the control, the gain-cell cooling is small (−0.13 °C).
*中文：* 树冠几乎不变的网格也有 −0.197°C 的变化，说明历史变化中有与树冠无关的部分。 *(Appendix D)*

## D. Siting strategies

**15. How is the ranking score calculated?**
*Answer:* Residents in the 3×3-cell neighborhood times the estimated local cooling per unit of added canopy. Cells are filled in order until the budget is used. Each cell can gain at most 20 percentage points.
*中文：* 3×3 邻域人口 × 单位新增树冠的估计局部降温，按得分从高到低分配，直到预算用完；单元上限 20 个百分点。 *(Slide 8, Appendix E)*

**16. Is the model-targeted strategy an AI that makes the decision?**
*Answer:* No. It is a heuristic rule that I designed. It uses model-estimated cooling and population to rank cells. It is not a trained ranking model or an agent, and it is not a global optimum.
*中文：* 它是研究者设计的启发式规则，不是自主决策的 AI，也不保证全局最优。 *(Slide 8)*

**17. Why do simple population-based strategies perform better?**
*Answer:* Two reasons from the report. First, residents are concentrated in rowhouse areas, so population drives benefit. Second, the ranking assumes neighbor canopy is fixed, but the full model rewards clusters. Population-first happens to pick larger clusters (mean cooling 3.20 vs 2.89 °C at 200 ha).
*中文：* 人口集中分布；排序采用局部近似，忽略了聚集效应，而完整模型奖励成片种植。 *(Appendix E)*

**18. Is the result robust?**
*Answer:* Yes for the main evaluation: both population rules lead in all 19 variations, with different caps and tie orders. One exception: with the unconstrained evaluation model, model-targeted is 0.6 % above Population-first, but still below Population × Heat.
*中文：* 主评价下 19 种变体结论一致；无约束评价模型下有一个例外（+0.6%）。 *(Appendix E)*

**19. Why does cooling-only do worse than random at 200 ha?**
*Answer:* It ignores where people live. It spends canopy where cooling is large but few residents live. Its benefit is 127,763 person-°C versus 164,530 for random.
*中文：* 只看降温潜力而忽略人口，树冠被分配到人口稀少的地区。 *(Slide 9)*

**20. Could a better optimizer change the conclusion?**
*Answer:* Possibly. A cluster-aware optimizer might do better. I did not tune the method after seeing results, so this stays a limitation and future work.
*中文：* 可能。考虑聚集效应的优化方法或许更好；本研究未在看到结果后修改方法。 *(Appendix E)*

## E. Equity and planning use

**21. Why do the equity strategies lose total benefit?**
*Answer:* Older residents and residents in poverty live in different places from the total population. The recommended cells change: Jaccard similarity is 0.34 and 0.33. At 200 ha the 65+ variant gives +27.2 % for older residents and −13.6 % in total; the poverty variant gives +32.6 % and −14.1 %.
*中文：* 目标群体的空间分布与总人口不同，推荐网格变化（Jaccard 0.34/0.33），因此存在权衡。 *(Slide 10, Appendix F)*

**22. Is model-based equity siting better than a simple "most older residents" rule?**
*Answer:* I did not test that comparison. So I do not claim it.
*中文：* 没有做这个比较，因此不作此结论。 *(Appendix F)*

**23. Can trees really be planted in the recommended areas?**
*Answer:* Not yet known. The areas are candidates. There was no field survey of sidewalks, utilities, soil or ownership. The 20 pp cap is a scenario value.
*中文：* 推荐区域只是候选区，未做实地可行性调查。 *(Appendix G)*

**24. Why do you show the model-targeted map on slide 11 if it is not the best strategy?**
*Answer:* It is an example of how a model-based ranking becomes a map. 430 of its 1,030 cells are also chosen by both population rules, so those cells are robust candidates.
*中文：* 作为示例；其中 430 个网格也被两种人口规则选中，是更稳健的候选区。 *(Slide 11, Appendix G)*

**25. What would you do next?**
*Answer:* Possible next steps: use air-temperature or heat-exposure data, test a cluster-aware optimizer, add field feasibility data, and compare with simple group-priority rules.
*中文：* 使用气温或热暴露数据、测试考虑聚集的优化方法、加入实地可行性数据、比较简单的群体优先规则。

**26. What does LST measure, and why not air temperature?**
*Answer:* LST is the surface skin temperature at the late-morning Landsat overpass. It covers the whole city. It is not air temperature, night-time heat, or the heat people feel, which also depends on humidity, wind and shade.
*中文：* LST 是上午 Landsat 过境时的地表温度，覆盖全市；不等于气温、夜间温度或体感温度。 *(Slide 11 limitations)*

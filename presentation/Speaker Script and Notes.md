# Final Presentation — Speaker Script / 演讲稿

Counterfactual Cooling · AI for Urban Sustainability · University of Pennsylvania · December 2026

**Core question:** Where should we plant trees to maximize cooling benefits for Philadelphia residents?

## 1. 汇报时间分配表

| Slide | Title | Stage | Time | Words | Cumulative |
|---|---|---|---|---|---|
| 1 | Counterfactual Cooling (cover) | — | 0:20 | 33 | 0:20 |
| 2 | Is the Hottest Place the Best Place to Plant Trees? | Stage 1 | 0:45 | 55 | 1:05 |
| 3 | From Heat Mapping to Planting Decisions | Overview | 0:35 | 40 | 1:40 |
| 4 | Understanding Philadelphia | Stage 1 | 0:35 | 43 | 2:15 |
| 5 | Research Framework | Overview | 0:45 | 56 | 3:00 |
| 6 | Mapping Canopy and Predicting Urban Heat | Stage 2 | 0:45 | 59 | 3:45 |
| 7 | How Reliable Are the Cooling Estimates? | Stage 2 | 0:55 | 73 | 4:40 |
| 8 | Where Could Additional Trees Provide Cooling? | Stage 2→3 | 0:45 | 68 | 5:25 |
| 9 | Which Planting Strategy Delivers the Greatest Benefit? | Stage 3 | 1:10 | 73 | 6:35 |
| 10 | Who Benefits from Tree Planting? | Stage 4 | 1:05 | 65 | 7:40 |
| 11 | From Cooling Estimates to Planning Decisions | Conclusion | 0:55 | 86 | 8:35 |
| | **Total** | | **8:35** | **651** | |

约 75 词/分钟的语速，正式部分约 8:35，为 10 分钟汇报留出约 1.5 分钟用于停顿、切页和现场发挥。备用页 12–18 不计入时间，答辩时按需跳转。如果超时，第 4 页和第 6 页可以各缩短 10 秒（只读数字，不读数据来源）。

## 2. Continuous English script (651 words) — 可直接打印练习

**[1] Counterfactual Cooling (cover)** *(0:20)*  
Good afternoon. My project asks a simple planning question: Where should we plant trees to maximize cooling benefits for Philadelphia residents? To answer it, I combine machine learning, satellite imagery, and spatial analysis.

**[2] Is the Hottest Place the Best Place to Plant Trees?** *(0:45)*  
Let me start with the city. On the left, heat is uneven: some areas are much hotter. In the middle, tree canopy varies a lot between neighborhoods. On the right, residents are also unevenly distributed. So here is the planning tension: the hottest places are not always where new trees would help the most people.

**[3] From Heat Mapping to Planting Decisions** *(0:35)*  
I answer this in three steps. First, prediction: can we map tree canopy and predict surface temperature? Second, cooling potential: how much cooling could new canopy provide? Third, planning decisions and equity: which strategies give larger benefits, and who benefits?

**[4] Understanding Philadelphia** *(0:35)*  
The study area is the City of Philadelphia. I use a 100-meter grid with 35,230 analysis cells and about 1.59 million residents. I combine aerial imagery, Landsat surface temperature, buildings, the City's canopy history, and census data. Details are in the backup slides.

**[5] Research Framework** *(0:45)*  
This is the research framework. Step one: a U-Net, a deep learning model, maps tree canopy from aerial images. Step two: LightGBM, a machine learning model, predicts land surface temperature. Step three: I simulate added canopy and compare it with history. Step four: I compare siting strategies under the same canopy budget, and check who benefits.

**[6] Mapping Canopy and Predicting Urban Heat** *(0:45)*  
First, prediction. The U-Net reaches an IoU of 0.699, compared with 0.528 for a simple NDVI threshold. The temperature model reaches a spatial cross-validated R squared of 0.862. Neighborhood building cover and tree canopy are important predictors. So the models give a solid basis for the scenarios. But good prediction alone does not show what new trees would do.

**[7] How Reliable Are the Cooling Estimates?** *(0:55)*  
So, how reliable are the cooling estimates? I compared the model with real canopy changes from 2008 to 2018. For ten more percentage points of canopy, the model estimates minus 0.652 degrees. The historical association is minus 0.359. Both suggest cooling, but the model estimate is about 1.8 times larger. The model cannot predict warming from more canopy, so the shared direction is not independent proof. These are scenario estimates, not causal effects.

**[8] Where Could Additional Trees Provide Cooling?** *(0:45)*  
Next, where could new trees provide cooling? Map one shows how much canopy each cell can add, up to twenty percentage points. Map two shows the estimated local cooling. To rank locations, I multiply neighborhood population by estimated cooling per unit of added canopy, then fill the best cells until the budget is used. The budget is canopy area, not money. Then the full model evaluates every result.

**[9] Which Planting Strategy Delivers the Greatest Benefit?** *(1:10)*  
This is the main result. All eight strategies use the same 200-hectare budget and the same temperature model. Population times Heat gives 695 thousand person-degrees. Population-first gives 689 thousand. The model-targeted strategy gives 662 thousand. So the two population-based strategies achieve higher estimated benefits in the main scenarios. But the model-targeted strategy is still far better than HVI-first, hottest-first and canopy-gap-first. This suggests that where people live is very important in tree-planting decisions.

**[10] Who Benefits from Tree Planting?** *(1:05)*  
But maximizing total cooling is not the only planning goal. If we prioritize older residents or residents below the poverty line, the recommended locations change. The Jaccard similarity with the all-residents map is only 0.34 and 0.33. Prioritizing older residents raises their benefit by 27.2 percent, but total benefit falls by 13.6 percent. For the poverty group, it is plus 32.6 and minus 14.1 percent.

**[11] From Cooling Estimates to Planning Decisions** *(0:55)*  
So, where should we plant trees? First, consider people, not only heat. Second, use cooling estimates to compare scenarios, but remember they are uncertain. Third, define equity priorities clearly. In practice, start with transparent population rules, then test cooling scenarios and equity options. These are model estimates of surface temperature, and the map shows candidate areas that still need site checks. The goal is not simply to plant more trees, but to understand where additional trees could provide the greatest benefits, and for whom. Thank you.

## 3. 逐页中英文演讲稿（含提示词、指向、过渡句）

### Slide 1 — Counterfactual Cooling (cover)

*建议时间 0:20 · 33 words · —*

**English**  
Good afternoon. My project asks a simple planning question: Where should we plant trees to maximize cooling benefits for Philadelphia residents? To answer it, I combine machine learning, satellite imagery, and spatial analysis.

**中文翻译**  
大家下午好。我的项目提出一个简单的规划问题：我们应该在哪里种树，才能让费城居民获得最大的降温收益？为了回答这个问题，我结合了机器学习、卫星影像和空间分析。

- **Emergency cue words:** planning question · where to plant · Philadelphia residents · ML + satellite + spatial
- **图表指向：** 先指封面中间的研究问题框，再整体扫一眼右侧地表温度地图
- **过渡句 (transition):** *To answer it, I combine machine learning, satellite imagery, and spatial analysis.*

### Slide 2 — Is the Hottest Place the Best Place to Plant Trees?

*建议时间 0:45 · 55 words · Stage 1*

**English**  
Let me start with the city. On the left, heat is uneven: some areas are much hotter. In the middle, tree canopy varies a lot between neighborhoods. On the right, residents are also unevenly distributed. So here is the planning tension: the hottest places are not always where new trees would help the most people.

**中文翻译**  
我先从城市现状说起。左图显示热环境分布不均：一些区域明显更热。中间图显示不同社区的树冠覆盖差异很大。右图显示居民分布也不均匀。所以这里有一个规划矛盾：最热的地方，并不一定是新增树木能帮助最多居民的地方。

- **Emergency cue words:** heat uneven · canopy varies · residents uneven · hottest ≠ best
- **图表指向：** 依次指左（热）、中（树冠）、右（人口）三张地图，最后指底部橙色问题框
- **过渡句 (transition):** *So here is the planning tension: the hottest places are not always where new trees would help the most people.*

### Slide 3 — From Heat Mapping to Planting Decisions

*建议时间 0:35 · 40 words · Overview*

**English**  
I answer this in three steps. First, prediction: can we map tree canopy and predict surface temperature? Second, cooling potential: how much cooling could new canopy provide? Third, planning decisions and equity: which strategies give larger benefits, and who benefits?

**中文翻译**  
我分三步来回答这个问题。第一，预测：我们能否识别树冠并预测地表温度？第二，降温潜力：新增树冠可能带来多少降温？第三，规划决策与公平：哪些策略带来更大的收益，谁从中受益？

- **Emergency cue words:** 01 prediction · 02 cooling potential · 03 decisions and equity
- **图表指向：** 从左到右指三张卡片，再指下方四阶段路线条
- **过渡句 (transition):** *Third, planning decisions and equity: which strategies give larger benefits, and who benefits?*

### Slide 4 — Understanding Philadelphia

*建议时间 0:35 · 43 words · Stage 1*

**English**  
The study area is the City of Philadelphia. I use a 100-meter grid with 35,230 analysis cells and about 1.59 million residents. I combine aerial imagery, Landsat surface temperature, buildings, the City's canopy history, and census data. Details are in the backup slides.

**中文翻译**  
研究区是费城市。我使用 100 米网格，共 35,230 个分析单元，覆盖约 159 万居民。数据包括航拍影像、Landsat 地表温度、建筑数据、市政府的历史树冠数据和人口普查数据。详细信息在备用页面中。

- **Emergency cue words:** Philadelphia · 100 m grid · 35,230 cells · 1.59 million · public data
- **图表指向：** 左侧研究区地图 → 右上三个数字 → 三组数据卡片（不用逐条读）
- **过渡句 (transition):** *Details are in the backup slides.*

### Slide 5 — Research Framework

*建议时间 0:45 · 56 words · Overview*

**English**  
This is the research framework. Step one: a U-Net, a deep learning model, maps tree canopy from aerial images. Step two: LightGBM, a machine learning model, predicts land surface temperature. Step three: I simulate added canopy and compare it with history. Step four: I compare siting strategies under the same canopy budget, and check who benefits.

**中文翻译**  
这是研究框架。第一步：用深度学习模型 U-Net 从航拍影像中识别树冠。第二步：用机器学习模型 LightGBM 预测地表温度。第三步：模拟新增树冠，并与历史观测进行比较。第四步：在相同的树冠预算下比较选址策略，并检查谁受益。

- **Emergency cue words:** U-Net = canopy · LightGBM = temperature · scenarios + history · siting + equity
- **图表指向：** 沿箭头从模块 01 指到 04，每个模块指一下上方的小图
- **过渡句 (transition):** *Step four: I compare siting strategies under the same canopy budget, and check who benefits.*

### Slide 6 — Mapping Canopy and Predicting Urban Heat

*建议时间 0:45 · 59 words · Stage 2*

**English**  
First, prediction. The U-Net reaches an IoU of 0.699, compared with 0.528 for a simple NDVI threshold. The temperature model reaches a spatial cross-validated R squared of 0.862. Neighborhood building cover and tree canopy are important predictors. So the models give a solid basis for the scenarios. But good prediction alone does not show what new trees would do.

**中文翻译**  
首先是预测部分。U-Net 的 IoU 达到 0.699，而简单的 NDVI 阈值方法只有 0.528。地表温度模型的空间交叉验证 R² 为 0.862。邻域建筑覆盖率和树冠是重要的预测因子。因此模型为后续情景分析提供了可靠的基础。但预测准确，本身并不能说明新增树木会产生什么效果。

- **Emergency cue words:** IoU 0.699 vs 0.528 · R² 0.862 · buildings + canopy nearby · basis for scenarios
- **图表指向：** 左侧分割样本和两个数字 → 右侧 R² 图（蓝色条）→ 底部结论
- **过渡句 (transition):** *But good prediction alone does not show what new trees would do.*

### Slide 7 — How Reliable Are the Cooling Estimates?

*建议时间 0:55 · 73 words · Stage 2*

**English**  
So, how reliable are the cooling estimates? I compared the model with real canopy changes from 2008 to 2018. For ten more percentage points of canopy, the model estimates minus 0.652 degrees. The historical association is minus 0.359. Both suggest cooling, but the model estimate is about 1.8 times larger. The model cannot predict warming from more canopy, so the shared direction is not independent proof. These are scenario estimates, not causal effects.

**中文翻译**  
那么，降温估计有多可靠？我把模型与 2008 到 2018 年真实的树冠变化进行了比较。树冠每增加 10 个百分点，模型估计地表温度下降 0.652°C，而历史观测的关联是下降 0.359°C。两者都表明存在降温关系，但模型估计约为历史关联的 1.8 倍。模型被设定为树冠增加不会导致升温，所以方向一致并不是独立的证据。这些是情景估计，不是因果效应。

- **Emergency cue words:** 2008→2018 · −0.652 vs −0.359 · 1.8× · same direction built in · not causal
- **图表指向：** 左侧两个数字（蓝 vs 橙）→ 右侧置信区间图 → 底部橙色框
- **过渡句 (transition):** *These are scenario estimates, not causal effects.*

### Slide 8 — Where Could Additional Trees Provide Cooling?

*建议时间 0:45 · 68 words · Stage 2→3*

**English**  
Next, where could new trees provide cooling? Map one shows how much canopy each cell can add, up to twenty percentage points. Map two shows the estimated local cooling. To rank locations, I multiply neighborhood population by estimated cooling per unit of added canopy, then fill the best cells until the budget is used. The budget is canopy area, not money. Then the full model evaluates every result.

**中文翻译**  
接下来，新增树木可以在哪里带来降温？地图 1 显示每个网格最多还能增加多少树冠，上限为 20 个百分点。地图 2 显示估计的局部降温量。为了排序选址，我把邻域人口乘以单位新增树冠的估计降温量，然后从得分最高的网格开始分配，直到预算用完。这里的预算是新增树冠面积，不是钱。最后用完整模型评价每个方案的结果。

- **Emergency cue words:** capacity ≤ 20 pp · cooling potential · population × cooling · area budget · full-model evaluation
- **图表指向：** 三张地图从左到右 → 左下蓝色公式框 → 右下绿色评价框
- **过渡句 (transition):** *Then the full model evaluates every result.*

### Slide 9 — Which Planting Strategy Delivers the Greatest Benefit?

*建议时间 1:10 · 73 words · Stage 3*

**English**  
This is the main result. All eight strategies use the same 200-hectare budget and the same temperature model. Population times Heat gives 695 thousand person-degrees. Population-first gives 689 thousand. The model-targeted strategy gives 662 thousand. So the two population-based strategies achieve higher estimated benefits in the main scenarios. But the model-targeted strategy is still far better than HVI-first, hottest-first and canopy-gap-first. This suggests that where people live is very important in tree-planting decisions.

**中文翻译**  
这是最主要的研究结果。八种策略使用相同的 200 公顷预算和相同的温度模型。人口×热度策略得到 69.5 万 person-°C，人口优先得到 68.9 万，模型定向策略得到 66.2 万。因此在主要情景中，两种人口导向策略获得了更高的估计收益。但模型定向策略仍然明显优于 HVI 优先、最热优先和树冠缺口优先。这说明居民分布在种树决策中非常重要。

- **Emergency cue words:** same budget, same model · 695k / 689k / 662k · population leads · beats HVI, heat, gap · where people live
- **图表指向：** 左侧条形图前三名 → 右侧预算曲线（前三条线一直在上方）→ 底部结论
- **过渡句 (transition):** *This suggests that where people live is very important in tree-planting decisions.*

### Slide 10 — Who Benefits from Tree Planting?

*建议时间 1:05 · 65 words · Stage 4*

**English**  
But maximizing total cooling is not the only planning goal. If we prioritize older residents or residents below the poverty line, the recommended locations change. The Jaccard similarity with the all-residents map is only 0.34 and 0.33. Prioritizing older residents raises their benefit by 27.2 percent, but total benefit falls by 13.6 percent. For the poverty group, it is plus 32.6 and minus 14.1 percent.

**中文翻译**  
但最大化总降温并不是唯一的规划目标。如果优先考虑老年居民或贫困线以下居民，推荐区域就会发生变化。它们与全体居民方案地图的 Jaccard 相似度只有 0.34 和 0.33。优先考虑老年居民时，他们的收益提高 27.2%，但总收益下降 13.6%。对贫困人群来说，是 +32.6% 和 −14.1%。

- **Emergency cue words:** not the only goal · maps change · Jaccard 0.34 / 0.33 · +27.2 / −13.6 · +32.6 / −14.1
- **图表指向：** 三张地图（颜色不同）→ 右侧两张数字卡片 → 底部绿色结论框
- **过渡句 (transition):** *But maximizing total cooling is not the only planning goal.*

### Slide 11 — From Cooling Estimates to Planning Decisions

*建议时间 0:55 · 86 words · Conclusion*

**English**  
So, where should we plant trees? First, consider people, not only heat. Second, use cooling estimates to compare scenarios, but remember they are uncertain. Third, define equity priorities clearly. In practice, start with transparent population rules, then test cooling scenarios and equity options. These are model estimates of surface temperature, and the map shows candidate areas that still need site checks. The goal is not simply to plant more trees, but to understand where additional trees could provide the greatest benefits, and for whom. Thank you.

**中文翻译**  
那么，我们应该在哪里种树？第一，要考虑居民，而不只是温度。第二，用降温估计来比较不同情景，但要记住这些估计存在不确定性。第三，要明确设定公平优先级。在实践中，可以先使用透明的人口导向规则，再评估降温情景和以公平为导向的备选方案。这些都是对地表温度的模型估计，地图显示的是仍需实地评估的候选区域。我们的目标不只是种更多的树，而是理解新增树木在哪里能带来最大的收益，以及为谁带来收益。谢谢。

- **Emergency cue words:** people, not only heat · estimates uncertain · equity explicit · candidate areas · for whom
- **图表指向：** 左侧三条发现 → 右侧候选区域地图 → 底部结束语
- **过渡句 (transition):** *Thank you.*


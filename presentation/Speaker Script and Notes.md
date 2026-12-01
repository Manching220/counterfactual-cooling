# Final Presentation — Speaker Script / 演讲稿

Counterfactual Cooling · AI for Urban Sustainability · University of Pennsylvania · December 2026

## 1. 时间分配表

| Slide | Title | Time | Words | Cumulative |
|---|---|---|---|---|
| 1 | Counterfactual Cooling (title) | 0:15 | 32 | 0:15 |
| 2 | Is the Hottest Place the Best Place to Plant Trees? | 0:40 | 58 | 0:55 |
| 3 | From Heat Mapping to Planning Decisions | 0:35 | 47 | 1:30 |
| 4 | Study Area and Data | 0:40 | 56 | 2:10 |
| 5 | AI Framework for Counterfactual Cooling | 0:45 | 56 | 2:55 |
| 6 | AI Can Predict Urban Surface Temperature | 0:50 | 68 | 3:45 |
| 7 | Accurate Prediction Does Not Guarantee Accurate Intervention Estimates | 1:00 | 72 | 4:45 |
| 8 | Cooling Potential Varies Across Space | 0:45 | 66 | 5:30 |
| 9 | Better Predictions Do Not Always Lead to Better Decisions | 1:10 | 78 | 6:40 |
| 10 | Cooling Efficiency and Environmental Equity | 1:05 | 71 | 7:45 |
| 11 | What Should Urban Planners Take Away? | 0:45 | 61 | 8:30 |
| | **Total** | **8:30** | **665** | |

按约 80 词/分钟的语速，正式部分约 8.5 分钟，为 10 分钟汇报留出约 1.5 分钟缓冲。备用页 12–18 不计入时间，答辩时按需跳转。

## 2. English script (continuous, 665 words)

**Slide 1.** Good afternoon. My project is called Counterfactual Cooling. It asks where additional tree canopy could lower land surface temperature for the most Philadelphia residents, and whether AI really improves that planning decision.

**Slide 2.** Urban heat is not evenly distributed. On the left is summer surface temperature, in the middle tree canopy, and on the right where people live. The hottest cells are not always where most residents live. Because planting resources are limited, we need to prioritize. So my question is: where should additional canopy go to maximize population-weighted cooling benefits?

**Slide 3.** I organize the study into three levels. First, prediction: can AI accurately map canopy and predict surface temperature? Second, intervention: are the model's estimated cooling effects consistent with historical observations? Third, decision-making: can AI improve planting decisions under a fixed canopy budget, and what happens to equity?

**Slide 4.** The study area is the City of Philadelphia. I analyzed 35,230 grid cells at 100-meter resolution, covering about 1.59 million residents. I combined three groups of public data: remote sensing, including NAIP imagery and Landsat temperature; the built environment, including building footprints; and population and vulnerability data from the ACS and the City's Heat Vulnerability Index.

**Slide 5.** The framework has four modules. First, a U-Net maps present-day canopy from aerial imagery. Second, a LightGBM model predicts land surface temperature from canopy, buildings, water and terrain. Third, I test the model's cooling estimates against canopy change between 2008 and 2018. Finally, I simulate hypothetical canopy expansion and compare siting strategies under the same budget.

**Slide 6.** The prediction part works well. The U-Net reaches an IoU of 0.699, compared with 0.528 for an NDVI baseline. The temperature model reaches a spatial cross-validated R squared of 0.862, with an error of 1.66 degrees, compared with 0.701 for NDVI alone. SHAP shows that building cover and canopy within 300 meters matter most. But prediction accuracy alone does not tell us what happens when we add trees.

**Slide 7.** So I compared the model with history. In cells where canopy changed between 2008 and 2018, the model estimates minus 0.652 degrees per ten percentage points of canopy. The historical association is only minus 0.359. The direction is the same, but the model's cooling is about 1.8 times larger, and this gap remains under every robustness check. This is historical observational validation, not a causal test. Predictive accuracy does not establish causality.

**Slide 8.** Next, I added canopy as a hypothetical intervention. Each cell can gain at most twenty percentage points. The left map shows local cooling potential. The right map shows the 200-hectare AI scenario, where cooling also spreads to neighboring cells. To compare strategies, I use person-degrees: population times model-estimated surface cooling. It is a comparison index, not felt temperature, and the budget is canopy area, not money.

**Slide 9.** This is the key result. Across all budgets, the two population-based rules perform best. At 200 hectares, Population times Heat reaches 695 thousand person-degrees, Population-first 689 thousand, and the AI model-targeted ranking 662 thousand. AI clearly beats heat, HVI and canopy-gap rules, but not simple population rules. At 200 hectares, cooling potential alone does worse than random. This is not a failure. It is a controlled finding: complex AI methods should be tested against strong, transparent planning baselines.

**Slide 10.** Planning goals also change the map. When I target residents aged 65 and over, their benefit rises by 27.2 percent, but the total benefit falls by 13.6 percent. Targeting residents below the poverty line raises their benefit by 32.6 percent and lowers the total by 14.1 percent. The recommended areas overlap only about one third. Maximizing total cooling does not automatically serve vulnerable residents, so equity priorities must be chosen explicitly.

**Slide 11.** To conclude: AI supports accurate heat mapping, but accurate prediction does not guarantee reliable intervention estimates. Simple population-based strategies can outperform the AI ranking. And different planning objectives create different maps. These are model-based scenarios, using surface temperature and hypothetical planting capacity. The value of AI in planning is not only accurate prediction, but knowing when prediction improves decisions. Thank you.

## 3. 逐页中英对照、应急提示词与指向

### Slide 1 — Counterfactual Cooling (title)  (0:15)

**EN:** Good afternoon. My project is called Counterfactual Cooling. It asks where additional tree canopy could lower land surface temperature for the most Philadelphia residents, and whether AI really improves that planning decision.

**中文：** 大家下午好。我的项目叫 Counterfactual Cooling。它研究在费城，新增树冠放在哪里能为最多居民降低地表温度，以及 AI 是否真的能改进这个规划决策。

**Emergency cue words:** Counterfactual Cooling · Philadelphia · tree canopy · does AI help?

**指向：** 右侧地表温度地图（整体看一眼即可）

### Slide 2 — Is the Hottest Place the Best Place to Plant Trees?  (0:40)

**EN:** Urban heat is not evenly distributed. On the left is summer surface temperature, in the middle tree canopy, and on the right where people live. The hottest cells are not always where most residents live. Because planting resources are limited, we need to prioritize. So my question is: where should additional canopy go to maximize population-weighted cooling benefits?

**中文：** 城市热环境分布并不均匀。左边是夏季地表温度，中间是树冠覆盖，右边是居民分布。最热的网格并不总是居民最多的地方。由于种植资源有限，我们必须确定优先顺序。所以我的问题是：新增树冠应该放在哪里，才能让人口加权的降温收益最大？

**Emergency cue words:** uneven heat · canopy · people · limited resources · where to plant?

**指向：** 依次指向三张地图：热、树冠、人口；最后指向底部研究问题

### Slide 3 — From Heat Mapping to Planning Decisions  (0:35)

**EN:** I organize the study into three levels. First, prediction: can AI accurately map canopy and predict surface temperature? Second, intervention: are the model's estimated cooling effects consistent with historical observations? Third, decision-making: can AI improve planting decisions under a fixed canopy budget, and what happens to equity?

**中文：** 我把研究分成三个层次。第一，预测：AI 能否准确识别树冠并预测地表温度？第二，干预：模型估计的降温效果与历史观测是否一致？第三，决策：在固定的树冠预算下，AI 能否改进种植决策，公平性又会怎样？

**Emergency cue words:** 01 prediction · 02 intervention · 03 decision-making

**指向：** 从左到右依次指向三个模块

### Slide 4 — Study Area and Data  (0:40)

**EN:** The study area is the City of Philadelphia. I analyzed 35,230 grid cells at 100-meter resolution, covering about 1.59 million residents. I combined three groups of public data: remote sensing, including NAIP imagery and Landsat temperature; the built environment, including building footprints; and population and vulnerability data from the ACS and the City's Heat Vulnerability Index.

**中文：** 研究区是费城市。我分析了 35,230 个 100 米网格，覆盖约 159 万居民。数据分三类，均为公开数据：遥感数据，包括 NAIP 航拍影像和 Landsat 地表温度；建成环境数据，包括建筑轮廓；以及来自 ACS 和市政府热脆弱性指数的人口与脆弱性数据。

**Emergency cue words:** 35,230 cells · 100 m · 1.59 million · three data groups

**指向：** 左侧研究区地图，然后右侧三组数据卡片

### Slide 5 — AI Framework for Counterfactual Cooling  (0:45)

**EN:** The framework has four modules. First, a U-Net maps present-day canopy from aerial imagery. Second, a LightGBM model predicts land surface temperature from canopy, buildings, water and terrain. Third, I test the model's cooling estimates against canopy change between 2008 and 2018. Finally, I simulate hypothetical canopy expansion and compare siting strategies under the same budget.

**中文：** 研究框架有四个模块。第一，U-Net 从航拍影像中识别现状树冠。第二，LightGBM 模型根据树冠、建筑、水体和地形预测地表温度。第三，用 2008 到 2018 年的树冠变化检验模型估计的降温幅度。最后，模拟假设的树冠扩张，并在相同预算下比较选址策略。

**Emergency cue words:** U-Net · LightGBM · historical test · planning decisions

**指向：** 沿箭头从模块 1 指到模块 4，再指底部的验证说明

### Slide 6 — AI Can Predict Urban Surface Temperature  (0:50)

**EN:** The prediction part works well. The U-Net reaches an IoU of 0.699, compared with 0.528 for an NDVI baseline. The temperature model reaches a spatial cross-validated R squared of 0.862, with an error of 1.66 degrees, compared with 0.701 for NDVI alone. SHAP shows that building cover and canopy within 300 meters matter most. But prediction accuracy alone does not tell us what happens when we add trees.

**中文：** 预测部分效果很好。U-Net 的 IoU 为 0.699，而 NDVI 基线为 0.528。地表温度模型的空间交叉验证 R² 为 0.862，误差 1.66°C，只用 NDVI 时为 0.701。SHAP 显示，300 米范围内的建筑覆盖和树冠最重要。但预测准确并不能告诉我们新增树木后会发生什么。

**Emergency cue words:** IoU 0.699 vs 0.528 · R² 0.862 · 300 m neighborhood · prediction ≠ intervention

**指向：** 左上分割样本 → 两个大数字 → 右侧 R² 图 → SHAP 图 → 底部结论

### Slide 7 — Accurate Prediction Does Not Guarantee Accurate Intervention Estimates  (1:00)

**EN:** So I compared the model with history. In cells where canopy changed between 2008 and 2018, the model estimates minus 0.652 degrees per ten percentage points of canopy. The historical association is only minus 0.359. The direction is the same, but the model's cooling is about 1.8 times larger, and this gap remains under every robustness check. This is historical observational validation, not a causal test. Predictive accuracy does not establish causality.

**中文：** 因此我把模型和历史数据进行了比较。在 2008 到 2018 年树冠发生变化的网格中，模型估计每增加 10 个百分点树冠，地表温度下降 0.652°C，而历史观测的关联只有 0.359°C。方向一致，但模型的降温幅度约大 1.8 倍，而且在所有稳健性检验中差距都存在。这是历史观测验证，不是因果检验。预测准确不等于证明了因果关系。

**Emergency cue words:** −0.652 vs −0.359 · 1.8× · robust gap · not causal

**指向：** 左侧两个数字 → 右侧置信区间图（蓝色 vs 橙色）→ 底部句子

### Slide 8 — Cooling Potential Varies Across Space  (0:45)

**EN:** Next, I added canopy as a hypothetical intervention. Each cell can gain at most twenty percentage points. The left map shows local cooling potential. The right map shows the 200-hectare AI scenario, where cooling also spreads to neighboring cells. To compare strategies, I use person-degrees: population times model-estimated surface cooling. It is a comparison index, not felt temperature, and the budget is canopy area, not money.

**中文：** 接下来，我把新增树冠作为假设性干预。每个网格最多增加 20 个百分点。左图是局部降温潜力，右图是 200 公顷 AI 情景，降温也会扩散到相邻网格。为了比较策略，我使用 person-°C 指标：人口乘以模型估计的地表降温。它是比较指标，不是体感温度；预算是树冠面积，不是钱。

**Emergency cue words:** hypothetical · max 20 pp · spill-over · person-°C · not money

**指向：** 左图 → 右图的降温斑块 → 右侧 person-°C 定义框

### Slide 9 — Better Predictions Do Not Always Lead to Better Decisions  (1:10)

**EN:** This is the key result. Across all budgets, the two population-based rules perform best. At 200 hectares, Population times Heat reaches 695 thousand person-degrees, Population-first 689 thousand, and the AI model-targeted ranking 662 thousand. AI clearly beats heat, HVI and canopy-gap rules, but not simple population rules. At 200 hectares, cooling potential alone does worse than random. This is not a failure. It is a controlled finding: complex AI methods should be tested against strong, transparent planning baselines.

**中文：** 这是最关键的结果。在所有预算下，两种以人口为导向的规则表现最好。在 200 公顷情景下，人口×热度达到 69.5 万 person-°C，人口优先 68.9 万，AI 模型定向 66.2 万。AI 明显优于热度、热脆弱性和树冠缺口规则，但没有超过简单的人口规则。在 200 公顷时，只看降温潜力甚至比随机选址还差。这不是失败，而是严格对照得出的发现：复杂的 AI 方法应该与强大、透明的规划基准进行比较。

**Emergency cue words:** population rules lead · 695k / 689k / 662k · beats heat & HVI · test against baselines

**指向：** 左侧曲线（顶部三条线）→ 右侧条形图前三名 → 底部规划启示

### Slide 10 — Cooling Efficiency and Environmental Equity  (1:05)

**EN:** Planning goals also change the map. When I target residents aged 65 and over, their benefit rises by 27.2 percent, but the total benefit falls by 13.6 percent. Targeting residents below the poverty line raises their benefit by 32.6 percent and lowers the total by 14.1 percent. The recommended areas overlap only about one third. Maximizing total cooling does not automatically serve vulnerable residents, so equity priorities must be chosen explicitly.

**中文：** 规划目标也会改变推荐地图。当针对 65 岁以上居民时，他们的收益提高 27.2%，但总收益下降 13.6%。针对贫困线以下居民时，他们的收益提高 32.6%，总收益下降 14.1%。不同目标的推荐区域只有约三分之一重合。最大化总降温并不会自动惠及弱势居民，所以公平优先级需要明确选择。

**Emergency cue words:** different maps · +27.2 / −13.6 · +32.6 / −14.1 · one-third overlap · choose explicitly

**指向：** 上方三张地图（颜色不同）→ 下方收益变化图 → 底部结论

### Slide 11 — What Should Urban Planners Take Away?  (0:45)

**EN:** To conclude: AI supports accurate heat mapping, but accurate prediction does not guarantee reliable intervention estimates. Simple population-based strategies can outperform the AI ranking. And different planning objectives create different maps. These are model-based scenarios, using surface temperature and hypothetical planting capacity. The value of AI in planning is not only accurate prediction, but knowing when prediction improves decisions. Thank you.

**中文：** 总结：AI 能支持准确的热环境制图，但准确的预测不能保证可靠的干预估计。简单的人口导向策略可以优于 AI 排序。不同的规划目标会产生不同的地图。这些是基于模型的情景，使用地表温度和假设的种植容量。AI 在规划中的价值不仅在于准确预测，更在于理解预测何时能够改进决策。谢谢。

**Emergency cue words:** prediction ≠ intervention · simple rules win · objectives change maps · limitations · thank you

**指向：** 三个结论卡片 → 局限性框 → 底部结语

## 4. 制作与修改说明

**依据与数据来源**
- 依据最终冻结版本（run 3，提交 `b881a2d`）、`final_report.md`、`docs/RESULTS.md` 以及 `final_visualization/`。
- 所有数字取自 `outputs/final/` 的实验表格。没有新增模型或实验。

**结构**
- 正式部分 11 页，备用答辩页 7 页（Appendix A–G），页面比例 16:9（13.33 × 7.5 英寸）。
- 字体为 Arial：Aptos 在部分旧版 Office 中缺失，Arial 可以保证你的电脑上显示一致。
- 配色采用你给的方案：米白背景、深绿标题、热环境橙、AI 蓝。
- 策略颜色与报告图表保持一致：模型定向（AI）深蓝，人口×热度深橙，人口优先橙黄，其余策略在第 9 页条形图中弱化为灰色。

**图表**
- 所有正式页的地图和图片，都是用最终运行导出的原始数据按投影尺寸重新绘制的，字号不小于 14pt，并保留比例尺、指北针、图例和单位。
- 第 6、9、10 页的图表是 PowerPoint 原生图表，可以直接在 PowerPoint 里编辑数据和样式。
- 流程图（第 3、5 页）和所有文字框也都是可编辑的形状。
- 备用页使用报告原图，其中的图表文字约 7–9pt。关键数字另用 14pt 表格列出，答辩时可放大查看。

**科学表述**
- 全程使用 "historical observational validation"，不出现 "natural experiment"。
- 降温都写作 "model-estimated"；person-°C 写明是比较指标，不是体感温度；预算写明是树冠面积，不是钱；启发式选址不称最优；推荐网格注明未经实地核实。
- "Below poverty" 指 ACS B17001 定义的贫困线（100%）以下人口，不与其他低收入定义混用。

**需要你确认的地方**
- 封面姓名目前用的是 GitHub 用户名 "Manching220"（报告也是如此）。请在 PowerPoint 中改成你的真实姓名。
- 如果课程要求固定的日期格式，也请一并修改。

## 5. PPT 与最终报告的一致性检查

- **自动核对**：提取了 18 页全部可见文字（`deck_text.md`），把所有三位及以上的数字与最终报告、`RESULTS.md` 和 `outputs/final/` 的表格逐一比对。
  - 除下面两类情况外，全部可以在报告或表格中找到原值。
  - 第 9 页曲线图的数据点是按千位四舍五入的收益值，例如 1161.0 千 = 1,161,000，逐项与 `table_siting_strategies.csv` 核对一致。
  - 另有两个由表格四舍五入得到的值：随机森林 RMSE 1.679 → 1.68；400 公顷时 65+ 导向的全体损失 12.43% → −12.4%。
- **你指定的数字（已复核）**

| PPT 内容 | 最终结果 |
|---|---|
| U-Net IoU 0.699 / NDVI 0.528 | `table_unet_test.csv` ✔ |
| 空间交叉验证 R² 0.862，RMSE 1.66 °C，只用 NDVI 0.701 | `table_lst_model_cv.csv` ✔ |
| 模型 −0.652，历史 −0.359，约 1.8 倍（0.359 / 0.652 = 0.551） | `table_historical_validation.csv` ✔ |
| 200 公顷八种策略的收益（695,368 … 112,520） | `table_siting_strategies.csv` ✔，与你提供的数字完全一致 |
| 65+ 导向 +27.2% / −13.6%，贫困导向 +32.6% / −14.1% | `table_hypotheses_ext.csv`（0.2718 / 0.1357、0.3257 / 0.1408）✔ |
| 推荐区域重合度约三分之一（Jaccard 0.34 / 0.33） | `table_strategy_overlap_200ha.csv` ✔ |

- **与报告一致的结论**：H4 在 19 种变体下都不成立；AI 是热度、热脆弱性、树冠缺口规则的 2.5–5.9 倍；比例 0.52–0.59；200 公顷时只看降温潜力低于随机选址。

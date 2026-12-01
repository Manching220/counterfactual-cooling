# Final Presentation — Speaker Script / 演讲稿

Counterfactual Cooling · AI for Urban Sustainability · University of Pennsylvania · December 2026

**Core question:** Where should Philadelphia plant trees to maximize cooling benefits for residents? (cooling benefit = population-weighted, model-estimated land surface cooling)

## 1. 汇报时间分配表

| Slide | Title | Stage | Time | Words | Cumulative |
|---|---|---|---|---|---|
| 1 | Counterfactual Cooling (title) | Title | 0:20 | 40 | 0:20 |
| 2 | Is the Hottest Place the Best Place to Plant Trees? | Motivation | 0:45 | 66 | 1:05 |
| 3 | From Urban Heat Mapping to Planting Decisions | Research questions | 0:35 | 45 | 1:40 |
| 4 | Understanding Philadelphia | Study area | 0:30 | 40 | 2:10 |
| 5 | From Urban Data to Planting Recommendations | Framework | 0:40 | 48 | 2:50 |
| 6 | Mapping Trees and Predicting Surface Temperature | RQ1 | 1:10 | 106 | 4:00 |
| 7 | How Reliable Are the Cooling Estimates? | RQ2 | 0:55 | 70 | 4:55 |
| 8 | Estimating Cooling and Allocating New Canopy | Method (RQ2→RQ3) | 0:50 | 81 | 5:45 |
| 9 | Which Planting Strategy Provides the Greatest Benefit? | RQ3 | 1:10 | 83 | 6:55 |
| 10 | Where Should Philadelphia Plant Trees? | RQ3 result | 1:05 | 75 | 8:00 |
| 11 | What Can Urban Planners Learn from This Study? | Conclusion | 0:45 | 62 | 8:45 |
| | **Total** | | **8:45** | **716** | |

约 80 词/分钟的语速，正式部分约 8:45，为 10 分钟汇报留出约 1.5 分钟用于停顿、切页和现场发挥。备用页 12–20（Backup A–I）不计入时间，答辩时按需跳转。如果超时，可把第 4 页缩短到只读三个数字，第 6 页只讲 LightGBM 的“输入→输出→改变树冠”三步，各节省约 10 秒。

## 2. Continuous English script (716 words) — 可直接打印练习

**[1] Counterfactual Cooling (title)** *(0:20)*  
Good afternoon. My project is called Counterfactual Cooling. It asks one planning question: Where should Philadelphia plant trees to maximize cooling benefits for residents? By cooling benefits, I mean how much surface cooling residents could get, based on a model.

**[2] Is the Hottest Place the Best Place to Plant Trees?** *(0:45)*  
Let me start with the city. The left map shows summer surface temperature. Some areas are much hotter than others. The middle map shows tree canopy, which is very uneven. The right map shows where people live. These three maps do not match. The hottest place is not always where most people live. So the hottest place is not always the best place to plant trees.

**[3] From Urban Heat Mapping to Planting Decisions** *(0:35)*  
I answer the main question with three research questions. First, how accurately can we predict surface temperature? Second, how much cooling could new trees provide, and do the estimates agree with history? Third, which planting strategy gives the greatest benefit, and where should we plant?

**[4] Understanding Philadelphia** *(0:30)*  
The study area is the City of Philadelphia. I use a 100-meter grid with 35,230 cells and about 1.59 million residents. All the data are public: aerial images, Landsat temperature, buildings, terrain, census population, and the City's heat vulnerability index.

**[5] From Urban Data to Planting Recommendations** *(0:40)*  
Here is the research framework. I start with urban data. A U-Net maps tree canopy. LightGBM predicts surface temperature. Then I add canopy in the model to estimate cooling, and I check these estimates against history. Next, I compare eight planting strategies. Finally, I map the recommended locations.

**[6] Mapping Trees and Predicting Surface Temperature** *(1:10)*  
Now the two models. The U-Net is a deep learning model. It reads aerial images and draws a tree canopy map. Its IoU is 0.699, better than a simple NDVI method at 0.528. LightGBM is a machine learning model. It predicts surface temperature from urban features, such as tree canopy, buildings, water and elevation. It predicts temperature relative to the city average, and population is not an input. Once the model is trained, I can change the amount of tree canopy and estimate how surface temperature might change. In areas the model has not seen, R squared is 0.862, and the typical error is 1.66 degrees.

**[7] How Reliable Are the Cooling Estimates?** *(0:55)*  
But how reliable are these cooling estimates? I compared the model with real canopy changes from 2008 to 2018. For ten more percentage points of canopy, the model estimates minus 0.652 degrees. The historical association is minus 0.359 degrees. Both point to cooling, but the model estimate is about 1.8 times larger. So the result is partly consistent. I treat the model numbers as scenario estimates, not proven causal effects.

**[8] Estimating Cooling and Allocating New Canopy** *(0:50)*  
Next, how do I add canopy and choose locations? Each one-hectare cell can get at most twenty percentage points of new canopy, only on free space. The total budget is new canopy area, from 50 to 400 hectares. It is not money. Each strategy gives every cell a score and fills the highest scores first. Then the same temperature model calculates the cooling, and I multiply cooling by the number of residents. This gives person-degrees, a comparison index, not felt temperature.

**[9] Which Planting Strategy Provides the Greatest Benefit?** *(1:10)*  
This is the main result. All eight strategies use the same cells, the same budget and the same model. At 200 hectares, Population times Heat gives 695 thousand person-degrees. Population-first gives 689 thousand. The model-targeted strategy gives 662 thousand. So the two population-based strategies achieve higher estimated benefits in the main scenarios. All three are much better than choosing the hottest cells or the cells with the least canopy. Why? The hottest cells often have few residents. Where people live is very important.

**[10] Where Should Philadelphia Plant Trees?** *(1:05)*  
So, where should Philadelphia plant trees? This map shows the Population times Heat plan at 200 hectares. New canopy goes to dense, hot neighborhoods with few trees. The top areas include Lower Moyamensing, Cobbs Creek and Upper Kensington. The top ten neighborhoods receive more than half of the benefit. 430 cells are chosen by all three leading strategies. These are good places to start field checks. These are preliminary recommendations, not a final planting plan.

**[11] What Can Urban Planners Learn from This Study?** *(0:45)*  
To conclude, three lessons. First, machine learning can support canopy mapping and temperature prediction. Second, model-estimated cooling should be read carefully and checked against history. Third, population distribution is a key factor in tree-planting decisions. Effective tree planting is not only about where the city is hottest, but also where additional trees could provide the greatest cooling benefits for residents. Thank you.

## 3. 逐页中英文演讲稿（含提示词、指向、过渡句）

### Slide 1 — Counterfactual Cooling (title)

*建议时间 0:20 · 40 words · Title*

**English**  
Good afternoon. My project is called Counterfactual Cooling. It asks one planning question: Where should Philadelphia plant trees to maximize cooling benefits for residents? By cooling benefits, I mean how much surface cooling residents could get, based on a model.

**中文翻译**  
大家下午好。我的项目叫 Counterfactual Cooling。它提出一个规划问题：费城应该在哪里种树，才能让居民获得最大的降温收益？这里的降温收益，是指基于模型估计的、居民可能获得的地表降温。

- **Emergency cue words:** Counterfactual Cooling · where to plant · residents · model-based cooling
- **图表指向：** 先指标题下的问题，再指“cooling benefit”说明，最后扫一眼右侧地图
- **过渡句 (transition):** *By cooling benefits, I mean how much surface cooling residents could get, based on a model.*

### Slide 2 — Is the Hottest Place the Best Place to Plant Trees?

*建议时间 0:45 · 66 words · Motivation*

**English**  
Let me start with the city. The left map shows summer surface temperature. Some areas are much hotter than others. The middle map shows tree canopy, which is very uneven. The right map shows where people live. These three maps do not match. The hottest place is not always where most people live. So the hottest place is not always the best place to plant trees.

**中文翻译**  
我先从城市现状说起。左图是夏季地表温度，一些区域明显比其他区域更热。中间图是树冠覆盖，分布很不均匀。右图是居民分布。这三张图并不重合。最热的地方不一定是居民最多的地方。所以，最热的地方不一定是最适合种树的地方。

- **Emergency cue words:** hot areas · uneven canopy · where people live · maps do not match
- **图表指向：** 依次指左（热）、中（树冠）、右（人口）三张图，最后指底部问题框
- **过渡句 (transition):** *So the hottest place is not always the best place to plant trees.*

### Slide 3 — From Urban Heat Mapping to Planting Decisions

*建议时间 0:35 · 45 words · Research questions*

**English**  
I answer the main question with three research questions. First, how accurately can we predict surface temperature? Second, how much cooling could new trees provide, and do the estimates agree with history? Third, which planting strategy gives the greatest benefit, and where should we plant?

**中文翻译**  
我用三个研究问题来回答核心问题。第一，我们能多准确地预测地表温度？第二，新增树木可能带来多少降温，这些估计与历史观测是否一致？第三，哪种种树策略带来的收益最大，我们应该在哪里种？

- **Emergency cue words:** RQ1 prediction · RQ2 cooling + history · RQ3 strategies + locations
- **图表指向：** 从左到右指三张 RQ 卡片，再指下方六步故事线
- **过渡句 (transition):** *Third, which planting strategy gives the greatest benefit, and where should we plant?*

### Slide 4 — Understanding Philadelphia

*建议时间 0:30 · 40 words · Study area*

**English**  
The study area is the City of Philadelphia. I use a 100-meter grid with 35,230 cells and about 1.59 million residents. All the data are public: aerial images, Landsat temperature, buildings, terrain, census population, and the City's heat vulnerability index.

**中文翻译**  
研究区是费城市。我使用 100 米网格，共 35,230 个网格，约 159 万居民。所有数据都是公开数据：航拍影像、Landsat 地表温度、建筑、地形、人口普查数据，以及市政府的热脆弱性指数。

- **Emergency cue words:** 100 m grid · 35,230 cells · 1.59 million · public data
- **图表指向：** 左侧地图 → 右上三个数字 → 三组数据卡片（不用逐条读）
- **过渡句 (transition):** *All the data are public.*

### Slide 5 — From Urban Data to Planting Recommendations

*建议时间 0:40 · 48 words · Framework*

**English**  
Here is the research framework. I start with urban data. A U-Net maps tree canopy. LightGBM predicts surface temperature. Then I add canopy in the model to estimate cooling, and I check these estimates against history. Next, I compare eight planting strategies. Finally, I map the recommended locations.

**中文翻译**  
这是研究框架。我从城市数据开始。U-Net 识别树冠，LightGBM 预测地表温度。然后在模型中增加树冠来估计降温，并用历史数据检查这些估计。接着比较八种种树策略。最后绘制推荐种植位置地图。

- **Emergency cue words:** urban data · U-Net · LightGBM · add canopy · check history · 8 strategies · map
- **图表指向：** 沿箭头从左到右指七个步骤
- **过渡句 (transition):** *Finally, I map the recommended locations.*

### Slide 6 — Mapping Trees and Predicting Surface Temperature

*建议时间 1:10 · 106 words · RQ1*

**English**  
Now the two models. The U-Net is a deep learning model. It reads aerial images and draws a tree canopy map. Its IoU is 0.699, better than a simple NDVI method at 0.528. LightGBM is a machine learning model. It predicts surface temperature from urban features, such as tree canopy, buildings, water and elevation. It predicts temperature relative to the city average, and population is not an input. Once the model is trained, I can change the amount of tree canopy and estimate how surface temperature might change. In areas the model has not seen, R squared is 0.862, and the typical error is 1.66 degrees.

**中文翻译**  
接下来介绍两个模型。U-Net 是一个深度学习模型，它读取航拍影像并绘制树冠地图。它的 IoU 为 0.699，高于简单 NDVI 方法的 0.528。LightGBM 是一个机器学习模型，它根据树冠、建筑、水体和高程等城市特征预测地表温度。它预测的是相对于全市平均水平的温度，人口不是模型输入。模型训练完成后，我可以改变树冠数量，估计地表温度可能如何变化。在模型没见过的区域，R² 为 0.862，典型误差为 1.66°C。

- **Emergency cue words:** U-Net: image → canopy · IoU 0.699 · LightGBM: features → temperature · change canopy · R² 0.862, 1.66 °C
- **图表指向：** 左侧 U-Net 示例 → 右上 LightGBM 流程图（输入→模型→输出）→ 右中两次预测的差值 → 底部两个数字
- **过渡句 (transition):** *Once the model is trained, I can change the amount of tree canopy and estimate how surface temperature might change.*

### Slide 7 — How Reliable Are the Cooling Estimates?

*建议时间 0:55 · 70 words · RQ2*

**English**  
But how reliable are these cooling estimates? I compared the model with real canopy changes from 2008 to 2018. For ten more percentage points of canopy, the model estimates minus 0.652 degrees. The historical association is minus 0.359 degrees. Both point to cooling, but the model estimate is about 1.8 times larger. So the result is partly consistent. I treat the model numbers as scenario estimates, not proven causal effects.

**中文翻译**  
但这些降温估计有多可靠？我把模型与 2008 到 2018 年真实的树冠变化进行了比较。树冠每增加 10 个百分点，模型估计降温 0.652°C，而历史观测的关联是 0.359°C。两者都指向降温，但模型估计约为历史的 1.8 倍。所以结果是“部分一致”。我把模型数字看作情景估计，而不是已经证明的因果效应。

- **Emergency cue words:** 2008→2018 · −0.652 vs −0.359 · 1.8× · partly consistent · not causal
- **图表指向：** 左侧两个数字（蓝 vs 橙）→ 右侧置信区间图 → 底部结论框
- **过渡句 (transition):** *I treat the model numbers as scenario estimates, not proven causal effects.*

### Slide 8 — Estimating Cooling and Allocating New Canopy

*建议时间 0:50 · 81 words · Method (RQ2→RQ3)*

**English**  
Next, how do I add canopy and choose locations? Each one-hectare cell can get at most twenty percentage points of new canopy, only on free space. The total budget is new canopy area, from 50 to 400 hectares. It is not money. Each strategy gives every cell a score and fills the highest scores first. Then the same temperature model calculates the cooling, and I multiply cooling by the number of residents. This gives person-degrees, a comparison index, not felt temperature.

**中文翻译**  
接下来，我如何增加树冠并选择位置？每个一公顷网格最多增加 20 个百分点的树冠，而且只能用在空地上。总预算是新增树冠面积，从 50 到 400 公顷，不是钱。每种策略给每个网格打分，并从最高分开始分配。然后用同一个温度模型计算降温，再乘以居民人数，得到 person-°C。它是一个比较指标，不是体感温度。

- **Emergency cue words:** max +20 pp · area budget, not money · score → fill top cells · same model · residents × cooling
- **图表指向：** 三张地图 → 左下三种评分公式 → 右下收益公式
- **过渡句 (transition):** *This gives person-degrees, a comparison index, not felt temperature.*

### Slide 9 — Which Planting Strategy Provides the Greatest Benefit?

*建议时间 1:10 · 83 words · RQ3*

**English**  
This is the main result. All eight strategies use the same cells, the same budget and the same model. At 200 hectares, Population times Heat gives 695 thousand person-degrees. Population-first gives 689 thousand. The model-targeted strategy gives 662 thousand. So the two population-based strategies achieve higher estimated benefits in the main scenarios. All three are much better than choosing the hottest cells or the cells with the least canopy. Why? The hottest cells often have few residents. Where people live is very important.

**中文翻译**  
这是最主要的结果。八种策略使用相同的网格、相同的预算和相同的模型。在 200 公顷情景下，人口×热度得到 69.5 万 person-°C，人口优先得到 68.9 万，模型定向策略得到 66.2 万。因此在主要情景中，两种人口导向策略获得了更高的估计收益。这三种策略都远好于选最热的网格或树冠最少的网格。为什么？最热的网格往往居民很少。居民在哪里非常重要。

- **Emergency cue words:** same cells, budget, model · 695k / 689k / 662k · population leads · hottest cells = few people
- **图表指向：** 左侧条形图前三名 → 右侧预算曲线 → 底部结论
- **过渡句 (transition):** *Where people live is very important.*

### Slide 10 — Where Should Philadelphia Plant Trees?

*建议时间 1:05 · 75 words · RQ3 result*

**English**  
So, where should Philadelphia plant trees? This map shows the Population times Heat plan at 200 hectares. New canopy goes to dense, hot neighborhoods with few trees. The top areas include Lower Moyamensing, Cobbs Creek and Upper Kensington. The top ten neighborhoods receive more than half of the benefit. 430 cells are chosen by all three leading strategies. These are good places to start field checks. These are preliminary recommendations, not a final planting plan.

**中文翻译**  
那么，费城应该在哪里种树？这张图是 200 公顷情景下人口×热度策略的方案。新增树冠集中在人口密集、温度高、树木少的社区。排名靠前的地区包括 Lower Moyamensing、Cobbs Creek 和 Upper Kensington。前十个社区获得了一半以上的收益。有 430 个网格被三种领先策略同时选中，适合优先开展实地调查。这些是初步规划建议，不是最终的种植方案。

- **Emergency cue words:** Population × Heat, 200 ha · dense, hot, few trees · Lower Moyamensing, Cobbs Creek, Upper Kensington · top 10 > half · 430 shared cells
- **图表指向：** 地图上的绿色网格 → 编号 1、2、3 → 右侧社区条形图 → 底部限制说明
- **过渡句 (transition):** *These are preliminary recommendations, not a final planting plan.*

### Slide 11 — What Can Urban Planners Learn from This Study?

*建议时间 0:45 · 62 words · Conclusion*

**English**  
To conclude, three lessons. First, machine learning can support canopy mapping and temperature prediction. Second, model-estimated cooling should be read carefully and checked against history. Third, population distribution is a key factor in tree-planting decisions. Effective tree planting is not only about where the city is hottest, but also where additional trees could provide the greatest cooling benefits for residents. Thank you.

**中文翻译**  
总结一下，有三点结论。第一，机器学习可以支持树冠识别和温度预测。第二，模型估计的降温需要谨慎解读，并与历史观测进行比较。第三，人口分布是种树决策的关键因素。有效的种树规划不只是看城市哪里最热，还要看新增树木在哪里能为居民带来最大的降温收益。谢谢。

- **Emergency cue words:** ML supports mapping · check estimates · population is key · not only hottest · thank you
- **图表指向：** 三条结论 → 局限性 → 底部结束语
- **过渡句 (transition):** *Thank you.*


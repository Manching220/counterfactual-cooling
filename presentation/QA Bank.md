# Q&A Preparation — Likely Professor Questions / 答辩准备

Each question has a short English answer you can say directly, a detailed Chinese explanation, and the backup slide to show. Numbers come from the final report v2 and `outputs/final/`. You do not need to memorize any mathematics.

## A. Research question and design

**1. Why did you choose this research question?**
*Answer:* Cities have limited space and money for trees. Heat maps show where it is hot, but not where new trees help the most people. I wanted to answer a practical planning question: where should Philadelphia plant trees to give residents the largest cooling benefit?
*中文：* 城市种树资源有限。热力图只能说明哪里热，不能说明在哪里种树能让最多居民受益。所以我选择了一个可以直接服务规划的问题：费城应该在哪里种树，才能让居民获得最大的降温收益。这里的“降温收益”是人口加权的模型估计地表降温，不是健康收益。*(Slide 2–3)*

**2. What does "counterfactual" mean in your study?**
*Answer:* It means "what if". I ask what the surface temperature would be if we added trees that do not exist yet. The model compares the current situation with this hypothetical one.
*中文：* Counterfactual 即“反事实”或“假设情景”：如果在某处增加了现在并不存在的树冠，地表温度会是多少？我用同一个训练好的模型分别预测现状和假设情景，两者之差就是模型估计的降温。这是情景估计，不是已经发生或被证明的结果。*(Slide 6, 8)*

**3. Why did you remove the equity analysis?**
*Answer:* I wanted the project to focus on one question: where to plant trees for residents. The equity experiment is still in the repository as an archived exploratory analysis, and I report it in the appendix.
*中文：* 为了让研究更集中于种树选址这一核心问题，我在得出结果后（2026-12-01，修订 A3）把面向老年人和贫困人口的实验移出主线，作为探索性分析归档在附录中。原始实验、代码和结果都没有删除。HVI-first 仍作为八种策略之一保留。*(Report Appendix D)*

## B. Models

**4. Why did you use U-Net?**
*Answer:* The City's canopy map ends in 2018, and I needed present-day canopy. U-Net uses the shape and texture of trees, not only colour. On test tiles its IoU is 0.699, compared with 0.528 for a simple NDVI threshold.
*中文：* 市政府的树冠数据只到 2018 年，而选址需要现状树冠。U-Net 是一种图像分割深度学习模型，能利用形状和纹理信息，不只是简单的植被指数阈值。在空间上独立的测试区块中，IoU 为 0.699，而 NDVI 阈值为 0.528。它的作用是给温度模型提供更新的（2025 年）树冠数据。*(Backup B)*

**5. What is LightGBM?**
*Answer:* LightGBM is a machine learning model made of many small decision trees. Each new tree corrects the errors of the earlier ones. Here it works as a temperature prediction tool: it learns how urban features relate to surface temperature.
*中文：* LightGBM 是梯度提升决策树模型：它把很多棵小决策树组合起来，每棵新树修正前面树的误差，从而学习多个变量与目标之间的复杂、非线性关系。在本研究中，它只是一个“温度预测工具”，不是 AI Agent，也不会自动做规划决策。*(Slide 6)*

**6. What are the inputs and outputs of LightGBM?**
*Answer:* There are nine inputs:
- tree canopy in the cell and within 300 m and 700 m;
- building cover in the cell and within 300 m, and building height;
- water cover and distance to water;
- elevation.

The output is relative land surface temperature: degrees above or below the city median, for each 100 m cell. Population is not an input.

*中文：* 九个输入变量（代码中的 `M_COLS`）：本格树冠、300 米和 700 米邻域树冠、本格建筑覆盖、300 米邻域建筑覆盖、建筑高度、水体覆盖、到水体距离、高程。输出是每个 100 米网格的“相对地表温度”，即比全市中位数高或低多少度（2016–20 年夏季）。使用相对温度是为了消除不同日期天气的差异。人口不是模型输入，只在之后的选址评分和收益计算中使用。*(Slide 6)*

**7. Why did you choose LightGBM?**
*Answer:* It handles non-linear relationships between many urban variables and predicted well in unseen areas. Most importantly for this study, it allows a monotone constraint: more canopy can never raise the predicted temperature. Random forest was almost as accurate (0.859 vs 0.862), so I do not claim LightGBM is much better.
*中文：* 理由有三：可以处理多个城市变量之间的非线性关系；在空间交叉验证中表现良好；支持单调性约束，适合新增树冠情景模拟。随机森林的精度几乎相同（0.859 vs 0.862），所以不能说 LightGBM 明显更优。单调约束是研究者设定的假设，不是模型自己发现的规律。*(Backup C)*

**8. What is spatial cross-validation?**
*Answer:* I split the city into 1 km blocks and always test the model on whole blocks it has not seen. This is a fair test, because nearby cells are very similar. The R squared is 0.862 and the typical error is 1.66 degrees. With 4 km blocks, R squared is still 0.847.
*中文：* 相邻网格非常相似，如果随机划分训练集和测试集，模型会“偷看”到邻居，精度会被高估。空间交叉验证把城市分成 1 公里的区块，每次整块留出作测试。R² = 0.862 表示模型解释了未见区域之间地表温度差异的大部分，不是“86% 的预测完全正确”；RMSE 1.66°C 表示典型误差大小。用 2 公里、4 公里区块和嵌套交叉验证，结果分别为 0.856、0.847、0.862。*(Backup D)*

## C. Cooling estimates and causality

**9. How did you estimate cooling potential?**
*Answer:* I run the same trained model twice: once with today's canopy, and once with added canopy. The difference between the two predictions is the estimated cooling. When I add canopy, I also update the 300 m and 700 m canopy, so cooling can spread to neighbouring cells.
*中文：* 用同一个训练好的模型预测两次：一次输入现状树冠（2025），一次输入增加后的树冠（每个网格最多 +20 个百分点）。两次预测的差就是估计降温。完整评价时会重新计算 300 米和 700 米的邻域树冠，所以降温会“溢出”到相邻网格。*(Slide 6, 8)*

**10. Why did you conduct historical validation?**
*Answer:* Good prediction does not prove that the model's cooling estimates are right. So I checked them against real canopy changes between 2008 and 2018. The model estimates −0.652 °C per +10 percentage points of canopy; history shows −0.359. Same direction, but the model is about 1.8 times larger, so the result is partly consistent.
*中文：* 预测准确不代表“增加树冠后的降温估计”准确，所以要用真实历史变化来检查。模型估计：树冠每增加 10 个百分点，地表温度下降 0.652°C；历史观测关联为 0.359°C。方向一致但幅度相差约 1.8 倍，置信区间不重叠，结论是“部分一致”（partly consistent），不是“完全验证”。另外，树冠几乎没变的网格也变化了 −0.197°C（负对照），说明历史变化中有与树冠无关的部分。*(Slide 7, Backup F)*

**11. Can your model establish causality?**
*Answer:* No. The model learns associations between places. The historical check is observational, not an experiment. My cooling numbers are scenario estimates, not proven causal effects.
*中文：* 不能。模型学到的是不同地点之间的统计关联；历史比较也是观测数据，树冠变化不是随机分配的，可能有建设、拆迁等混杂因素。单调约束还会使方向一致成为“内置”的结果。因此所有降温数字都是模型情景估计，不是因果效应。要证明因果需要准实验设计（如真实种树记录对比）或实地测量。*(Slide 7)*

**12. What does person-°C mean?**
*Answer:* For each cell, I multiply the number of residents by the estimated surface cooling, and add this up over the city. It is an index to compare planting plans. It is not how much cooler people feel, and it is not a health benefit.
*中文：* person-°C = Σ（每个网格的居民数 × 模型估计的非负地表降温）。它是比较不同方案的指标，表示“人口加权的地表降温收益”。它不是体感温度或空气温度的下降，也不是健康收益，因为地表温度（LST）是卫星测得的地表温度。*(Slide 8)*

## D. Planting strategies and recommendations

**13. How did you design the model-targeted strategy?**
*Answer:* It is a simple scoring rule that I designed: residents in the nearby 3 × 3 cells times the estimated cooling per unit of added canopy. Cells with the highest scores get canopy first until the budget is used. It is not a trained ranking model, and it does not guarantee the best possible plan.
*中文：* 它是研究者设计的启发式评分规则：邻域（3×3 网格）居民数 × LightGBM 估计的单位新增树冠局部降温量。按得分从高到低分配树冠，直到用完面积预算。它不是独立训练的 AI 排序模型，也不保证全局最优。为了计算效率，排序时假设邻域树冠不变（局部近似），但最终评价使用完整模型。*(Slide 8, Backup G)*

**14. Why did population-based strategies perform better?**
*Answer:* There are two reasons. First, the number of residents varies much more between cells than the estimated cooling does, so where people live matters most. Second, my ranking looks at one cell at a time, but the model rewards clusters of trees. Population-first happened to choose bigger clusters.
*中文：* 原因一：在候选网格中，居民数量的差异（变异系数 1.07）比降温潜力的差异（0.65）大得多，所以人口分布决定了大部分收益。原因二：模型定向策略排序时只看单个网格（局部近似），忽略了成片种植的“聚集效应”，而完整模型会奖励成片树冠；人口优先策略恰好选中了更大的连片区域（200 公顷时被选网格平均降温 3.20 vs 2.89°C）。研究没有在看到结果后修改方法；考虑聚集效应的优化方法是未来工作。*(Slide 9, Backup G)*

**15. How did you ensure a fair comparison between strategies?**
*Answer:* Every strategy uses the same candidate cells, the same planting limit per cell, the same canopy-area budget, the same temperature model and the same benefit measure. Only the ranking rule changes. I also tested different planting caps, tie orders and an evaluation model without the constraint.
*中文：* 八种策略使用完全相同的候选网格（34,789 个）、每格上限（+20 个百分点）、面积预算、温度模型和收益计算方法，只有评分规则不同。稳健性检验包括：上限 0.1/0.2/0.3、三组不同的并列排序种子、无单调约束的评价模型。人口导向策略在主评价的 19 种变体中都领先；唯一例外是无约束评价模型下，模型定向比人口优先高 0.6%，但仍低于人口×热度。*(Backup H)*

**16. Where should Philadelphia prioritize planting trees?**
*Answer:* In dense, hot, low-canopy neighbourhoods. In the best plan, Population × Heat at 200 hectares, the top areas are Lower Moyamensing, Cobbs Creek and Upper Kensington. The top ten neighbourhoods get 56 percent of the benefit. I would start with the 430 cells chosen by all three leading strategies.
*中文：* 优先考虑人口密集、温度高、树冠少的社区。200 公顷情景下收益最高的人口×热度策略：被选网格平均每公顷 159 名居民（全市平均 45），地表温度 44.0°C（全市 39.7°C），树冠 6%（全市 19.5%）。收益最高的社区依次为 Lower Moyamensing、Cobbs Creek、Upper Kensington、Whitman、Rittenhouse、Hunting Park。前十个社区获得 56% 的收益。被三种领先策略共同选中的 430 个网格（主要在 Lower Moyamensing、Upper Kensington、Rittenhouse、Hunting Park 等）最适合优先做实地调查。社区名称来自 OpenDataPhilly 的社区边界数据。*(Slide 10, Backup I)*

**17. Can the recommended locations be implemented directly?**
*Answer:* No. They are preliminary planning recommendations from a model scenario. Before planting, the city must check sidewalks, underground and overhead utilities, soil, land ownership, maintenance and what residents want. New trees also need many years to grow.
*中文：* 不能直接实施。推荐区域是模型情景下的初步规划参考。“可种植空间”只是 1 − 树冠 − 建筑 − 水体，并设 20 个百分点上限，没有考虑道路、人行道宽度、地下和架空管线、土壤、产权、养护成本和居民意愿。而且收益假设树木已长成，实际需要几十年。上限从 0.2 改为 0.1 时，被选网格约一半会变化。*(Slide 10, Backup H)*

**18. What are the main limitations?**
*Answer:* There are four main limitations:
- the results are model estimates, not causal effects;
- land surface temperature is not the air temperature or the heat people feel;
- the data come from slightly different years;
- planting space and the ranking method are simplified.

*中文：* 主要局限：
- 非因果研究设计；
- 地表温度不等于空气温度或人体热暴露；
- 树冠、温度、人口和建筑数据年份不完全一致；
- 历史验证与模型训练期部分重叠；
- 人口按建筑面积分配，存在不确定性；
- 种植容量是简化假设；
- 贪心排序不保证全局最优；
- 树木生长需要时间，且需要实地可行性调查。

*(Slide 11, report Section 7)*

## E. Possible extra questions

**19. Why do you use relative LST, not absolute temperature?**
*Answer:* Each satellite image is taken on a different day with different weather. Subtracting the city median of each image removes most of that difference, so the model learns where it is hotter or cooler within the city.
*中文：* 每景影像的天气不同。用每景减去全市中位数得到相对温度，可以去掉大部分天气和传感器差异，让模型专注于“城市内部哪里更热”。所以模型输出是“比全市中位数高/低多少度”。

**20. Why is the model's cooling larger than history?**
*Answer:* The study cannot separate the reasons. Possible ones are:
- leafy areas also differ in other ways, such as housing age and soil;
- new trees are young and small;
- the two satellites are different;
- thermal pixels are coarse.
*中文：* 可能原因：横截面混杂（有树的地区在房龄、土壤湿度、地表材料等方面也不同）；新种的树还小；Landsat 5 和 Landsat 8 传感器不同；热红外像元较粗（100–120 米）。单调约束不是原因：无约束模型的斜率几乎相同（−0.643）。研究设计无法区分这些原因。

**21. Why do you still show the model-targeted strategy if it is not the best?**
*Answer:* It shows what the cooling estimate adds beyond population. It is still far better than heat, vulnerability and canopy-gap rules. Its cells also help show which areas are robust: 430 cells are chosen by all three leading strategies.
*中文：* 模型定向策略把“人口”和“降温潜力”结合，与只用人口的策略对比，可以检验降温估计是否带来额外价值（结论：在总收益上没有）。它仍远好于只看热度、HVI 或树冠缺口的规则（2.5–5.9 倍）。三种领先策略的空间重合度（430 个共同网格）帮助判断哪些区域是稳健的候选区。

**22. What would you do next?**
*Answer:* There are four possible next steps:
- measure air temperature;
- use records of real tree plantings;
- test a method that plans clusters of trees;
- add a parcel-level feasibility check.
*中文：* 下一步可以：使用空气温度和夜间测量；用真实种树记录做准实验验证；测试考虑聚集效应的优化方法；加入地块级可行性筛选；制作不确定性地图；进一步考虑不同人群的降温需求。
